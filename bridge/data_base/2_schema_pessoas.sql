-- =====================================================================
-- Portaria Sacchelli | Schema v2: modelo inspirado no InControl
-- Substitui APENAS as tabelas pessoas e cartoes (e cria departamentos).
-- Dispositivos, credenciais, sync_jobs, eventos_acesso e as funções
-- enfileirar_* continuam como no schema.sql original.
--
-- ATENÇÃO: isto apaga pessoas/cartoes existentes. Se já tem dados
-- reais, me avise que eu faço uma migração com ALTER TABLE.
-- =====================================================================

drop table if exists cartoes cascade;
drop table if exists pessoas cascade;

-- ---------- Departamentos ----------
create table if not exists departamentos (
  id         bigint generated always as identity primary key,
  nome       varchar(30) not null unique,
  telefone   varchar(15),                 -- texto: telefone não é número (zeros, +55, etc.)
  created_at timestamptz not null default now()
);

-- ---------- Pessoas (usuários + terceirizados + visitantes) ----------
-- Uma tabela só: o "id" vira o UserID no aparelho e não pode repetir
-- entre usuários e visitantes. As telas "Usuários" e "Visitas" do painel
-- são apenas filtros por "tipo".
create sequence if not exists matricula_visitante_seq start 900000;

create table pessoas (
  id              bigint generated always as identity primary key,  -- UserID no aparelho
  nome            varchar(100) not null,
  tipo            text not null default 'normal'
                  check (tipo in ('normal','terceirizado','visitante')),
  matricula       int unique,                      -- visitante: gerada automaticamente
  departamento_id bigint references departamentos(id) on delete set null,
  cpf             varchar(11) check (cpf is null or cpf ~ '^[0-9]{11}$'),
  celular         varchar(15),
  email           varchar(60),
  observacao      varchar(200),
  limite_acessos  int,                             -- só visitante (UseTime no aparelho)
  valido_de       timestamptz not null default now(),
  valido_ate      timestamptz not null default '2037-01-01',
  ativo           boolean not null default true,   -- soft delete: false = remover do aparelho
  created_at      timestamptz not null default now(),
  check (valido_ate > valido_de),
  -- terceirizado e visitante precisam de data final definida de verdade
  check (tipo = 'normal' or valido_ate < '2037-01-01')
);

create index pessoas_tipo_idx on pessoas (tipo, ativo);

create or replace function pessoas_matricula_auto() returns trigger
language plpgsql as $$
begin
  if new.tipo = 'visitante' and new.matricula is null then
    new.matricula := nextval('matricula_visitante_seq');
  end if;
  return new;
end $$;

create trigger pessoas_matricula_trg
  before insert on pessoas
  for each row execute function pessoas_matricula_auto();

-- ---------- Credenciais (cartões) ----------
-- numero_cartao = número decimal impresso/mostrado no InControl.
-- card_no = HEX maiúsculo, gerado sozinho: é o que o bridge envia ao aparelho.
create table cartoes (
  id               bigint generated always as identity primary key,
  pessoa_id        bigint not null references pessoas(id) on delete cascade,
  nivel_credencial varchar(12) not null default 'normal',
  numero_cartao    bigint not null unique,          -- bigint: cartões podem passar de 2 bilhões
  card_no          text generated always as (upper(to_hex(numero_cartao))) stored,
  observacao       varchar(200),
  status           int not null default 0,          -- 0 normal, 1 cancelado, 2 congelado
  created_at       timestamptz not null default now()
);
create index cartoes_pessoa_idx on cartoes (pessoa_id);

-- ---------- RLS ----------
alter table departamentos enable row level security;
alter table pessoas       enable row level security;
alter table cartoes       enable row level security;

create policy "painel departamentos" on departamentos for all to authenticated using (true) with check (true);
create policy "painel pessoas"       on pessoas       for all to authenticated using (true) with check (true);
create policy "painel cartoes"       on cartoes       for all to authenticated using (true) with check (true);
