-- =====================================================================
-- Portaria Sacchelli  |  Integração Intelbras (catracas / faciais)
-- Rode no SQL Editor do Supabase.
-- =====================================================================

-- ---------- Dispositivos (catracas / leitores) ----------
create table if not exists dispositivos (
  id              bigint generated always as identity primary key,
  nome            text    not null,
  modelo          text    not null,              -- ex: 'CT 3000 2PB', 'SS 3532 MF W'
  ip              text    not null,              -- IP na rede LOCAL da empresa
  porta           int     not null default 80,
  ativo           boolean not null default true,
  online          boolean,
  ultimo_contato  timestamptz,
  created_at      timestamptz not null default now()
);

-- Credenciais ficam em tabela separada: o front NUNCA consegue ler.
-- (RLS ligada e sem nenhuma policy = só a service_role do bridge enxerga)
create table if not exists dispositivos_credenciais (
  dispositivo_id bigint primary key references dispositivos(id) on delete cascade,
  usuario        text not null,
  senha          text not null
);
alter table dispositivos_credenciais enable row level security;

-- ---------- Pessoas e cartões ----------
create table if not exists pessoas (
  id              bigint generated always as identity primary key, -- vira o UserID no aparelho
  nome            text not null,
  tipo            text not null default 'funcionario'
                  check (tipo in ('funcionario','visitante','prestador')),
  departamento_id bigint,
  limite_acessos  int,                           -- só para visitante (UseTime no aparelho)
  valido_de       timestamptz not null default now(),
  valido_ate      timestamptz not null default '2037-01-01',
  ativo           boolean not null default true, -- use soft delete: false = remover do aparelho
  created_at      timestamptz not null default now()
);

create table if not exists cartoes (
  id         bigint generated always as identity primary key,
  pessoa_id  bigint not null references pessoas(id) on delete cascade,
  card_no    text   not null unique
             check (card_no ~ '^[0-9A-F]+$'),    -- HEXADECIMAL em MAIÚSCULO (exigência do aparelho)
  status     int    not null default 0,          -- 0 normal, 1 cancelado, 2 congelado
  created_at timestamptz not null default now()
);

-- ---------- Fila de sincronização (site -> bridge -> aparelho) ----------
create table if not exists sync_jobs (
  id             bigint generated always as identity primary key,
  dispositivo_id bigint not null references dispositivos(id) on delete cascade,
  pessoa_id      bigint,
  acao           text not null
                 check (acao in ('upsert_pessoa','remover_pessoa','remover_cartao','abrir_porta')),
  payload        jsonb not null default '{}',
  status         text not null default 'pendente'
                 check (status in ('pendente','processando','ok','erro')),
  tentativas     int  not null default 0,
  erro           text,
  executar_apos  timestamptz not null default now(),
  created_at     timestamptz not null default now(),
  processado_em  timestamptz
);
create index if not exists sync_jobs_fila_idx on sync_jobs (status, executar_apos);

-- ---------- Eventos de passagem (aparelho -> bridge -> site) ----------
create table if not exists eventos_acesso (
  id             bigint generated always as identity primary key,
  dispositivo_id bigint references dispositivos(id) on delete set null,
  user_id        text not null default '',
  card_no        text not null default '',
  pessoa_id      bigint,
  liberado       boolean,
  sentido        text,                           -- 'Entry' | 'Exit'
  metodo         int,
  error_code     int,
  ocorrido_em    timestamptz not null,
  raw            jsonb,
  unique (dispositivo_id, ocorrido_em, user_id, card_no)  -- o aparelho pode reenviar
);

-- ---------- Funções chamadas pelo front ----------
-- Enfileira a pessoa em TODOS os dispositivos ativos.
create or replace function enfileirar_pessoa(p_pessoa_id bigint) returns void
language sql as $$
  insert into sync_jobs (dispositivo_id, pessoa_id, acao)
  select d.id, p.id,
         case when p.ativo then 'upsert_pessoa' else 'remover_pessoa' end
  from dispositivos d, pessoas p
  where d.ativo and p.id = p_pessoa_id;
$$;

create or replace function enfileirar_remocao_cartao(p_card_no text) returns void
language sql as $$
  insert into sync_jobs (dispositivo_id, acao, payload)
  select d.id, 'remover_cartao', jsonb_build_object('card_no', p_card_no)
  from dispositivos d where d.ativo;
$$;

-- Dispositivo novo: manda todas as pessoas ativas para ele.
create or replace function sincronizar_dispositivo(p_dispositivo_id bigint) returns void
language sql as $$
  insert into sync_jobs (dispositivo_id, pessoa_id, acao)
  select p_dispositivo_id, p.id, 'upsert_pessoa' from pessoas p where p.ativo;
$$;

-- Grava usuário/senha do aparelho sem nunca devolvê-los ao front.
create or replace function salvar_credencial(p_dispositivo_id bigint, p_usuario text, p_senha text)
returns void language sql security definer set search_path = public as $$
  insert into dispositivos_credenciais (dispositivo_id, usuario, senha)
  values (p_dispositivo_id, p_usuario, p_senha)
  on conflict (dispositivo_id) do update set usuario = excluded.usuario, senha = excluded.senha;
$$;

-- ---------- RLS: usuários logados no painel ----------
alter table dispositivos    enable row level security;
alter table pessoas         enable row level security;
alter table cartoes         enable row level security;
alter table sync_jobs       enable row level security;
alter table eventos_acesso  enable row level security;

create policy "painel dispositivos" on dispositivos   for all to authenticated using (true) with check (true);
create policy "painel pessoas"      on pessoas        for all to authenticated using (true) with check (true);
create policy "painel cartoes"      on cartoes        for all to authenticated using (true) with check (true);
create policy "painel sync ler"     on sync_jobs      for select to authenticated using (true);
create policy "painel sync criar"   on sync_jobs      for insert to authenticated with check (true);
create policy "painel eventos"      on eventos_acesso for select to authenticated using (true);
-- O bridge usa a service_role key, que ignora RLS.
