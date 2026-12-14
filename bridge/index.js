// Bridge: roda DENTRO da rede da empresa (PC/mini-servidor/Raspberry sempre ligado).
//  1) Lê a fila sync_jobs do Supabase e envia para os aparelhos (API Intelbras local)
//  2) Recebe os eventos de passagem que os aparelhos enviam (POST) e grava no Supabase
import 'dotenv/config'
import http from 'node:http'
import { createClient } from '@supabase/supabase-js'
import { IntelbrasDevice, fmtData } from './intelbras.js'

const {
  SUPABASE_URL,
  SUPABASE_SERVICE_ROLE_KEY,
  EVENT_PORT = '3000',
  POLL_MS = '3000',
} = process.env

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
})

const MAX_TENTATIVAS = 8
const agora = () => new Date().toISOString()

// ---------------------------------------------------------------------
// Dispositivos
// ---------------------------------------------------------------------
async function carregarDispositivo(id) {
  const { data: d, error } = await supabase
    .from('dispositivos')
    .select('*, dispositivos_credenciais(usuario, senha)')
    .eq('id', id)
    .single()
  if (error) throw error
  const cred = Array.isArray(d.dispositivos_credenciais)
    ? d.dispositivos_credenciais[0]
    : d.dispositivos_credenciais
  if (!cred) throw new Error(`Dispositivo ${id} sem credenciais cadastradas`)
  return new IntelbrasDevice({ ip: d.ip, porta: d.porta, usuario: cred.usuario, senha: cred.senha })
}

// ---------------------------------------------------------------------
// Ações da fila
// ---------------------------------------------------------------------
async function upsertPessoa(job, dev) {
  const { data: p, error } = await supabase
    .from('pessoas')
    .select('*, cartoes(card_no, status)')
    .eq('id', job.pessoa_id)
    .single()
  if (error) throw error

  const user = {
    UserID: String(p.id),
    UserName: p.nome,
    UserType: p.tipo === 'visitante' ? 2 : 0, // 0 comum, 2 visitante
    ...(p.tipo === 'visitante' ? { UseTime: p.limite_acessos ?? 2 } : {}),
    Doors: [0, 1, 2, 3],
    TimeSections: [255],
    ValidFrom: fmtData(p.valido_de),
    ValidTo: fmtData(p.valido_ate),
  }

  // Não sabemos se o aparelho recusa insert duplicado: tenta inserir, senão atualiza.
  try {
    await dev.insertUsers([user])
  } catch (e) {
    console.log(`[fila] insert do usuário ${user.UserID} falhou (${e.message}); tentando atualizar`)
    await dev.updateUsers([user])
  }

  // Cartão não tem "update": remove e insere de novo.
  const ativos = p.cartoes.filter((c) => c.status === 0).map((c) => c.card_no)
  const inativos = p.cartoes.filter((c) => c.status !== 0).map((c) => c.card_no)

  if (inativos.length) await dev.removeCards(inativos).catch(() => {})
  if (ativos.length) {
    await dev.removeCards(ativos).catch(() => {}) // ignora "não existe"
    await dev.insertCards(
      ativos.map((CardNo) => ({ UserID: String(p.id), CardNo, CardType: 0, CardStatus: 0 })),
    )
  }
}

async function removerPessoa(job, dev) {
  const { data: cartoes } = await supabase
    .from('cartoes')
    .select('card_no')
    .eq('pessoa_id', job.pessoa_id)
  if (cartoes?.length) await dev.removeCards(cartoes.map((c) => c.card_no)).catch(() => {})
  await dev.removeUsers([String(job.pessoa_id)])
}

async function executar(job, dev) {
  switch (job.acao) {
    case 'upsert_pessoa':
      return upsertPessoa(job, dev)
    case 'remover_pessoa':
      return removerPessoa(job, dev)
    case 'remover_cartao':
      return dev.removeCards([job.payload.card_no])
    case 'abrir_porta':
      return dev.openDoor(job.payload?.channel ?? 1, job.payload?.user_id ?? '')
    default:
      throw new Error(`Ação desconhecida: ${job.acao}`)
  }
}

// ---------------------------------------------------------------------
// Loop da fila
// ---------------------------------------------------------------------
async function processarFila() {
  const { data: jobs, error } = await supabase
    .from('sync_jobs')
    .select('*')
    .eq('status', 'pendente')
    .lte('executar_apos', agora())
    .order('id')
    .limit(20)
  if (error) return console.error('[fila] erro ao ler:', error.message)

  for (const job of jobs ?? []) {
    // "reserva" o job (evita processar duas vezes)
    const { data: reservado } = await supabase
      .from('sync_jobs')
      .update({ status: 'processando' })
      .eq('id', job.id)
      .eq('status', 'pendente')
      .select()
      .maybeSingle()
    if (!reservado) continue

    try {
      const dev = await carregarDispositivo(job.dispositivo_id)
      await executar(job, dev)
      await supabase
        .from('sync_jobs')
        .update({ status: 'ok', erro: null, processado_em: agora() })
        .eq('id', job.id)
      console.log(`[fila] #${job.id} ${job.acao} OK`)
    } catch (e) {
      const tentativas = job.tentativas + 1
      const espera = Math.min(300, 15 * tentativas) // backoff até 5 min
      await supabase
        .from('sync_jobs')
        .update({
          status: tentativas >= MAX_TENTATIVAS ? 'erro' : 'pendente',
          tentativas,
          erro: String(e.message ?? e),
          executar_apos: new Date(Date.now() + espera * 1000).toISOString(),
        })
        .eq('id', job.id)
      console.error(`[fila] #${job.id} ${job.acao} falhou (${tentativas}):`, e.message)
    }
  }
}

async function loopFila() {
  try {
    await processarFila()
  } finally {
    setTimeout(loopFila, Number(POLL_MS))
  }
}

// ---------------------------------------------------------------------
// Status online/offline dos aparelhos
// ---------------------------------------------------------------------
async function heartbeat() {
  const { data: lista } = await supabase.from('dispositivos').select('id').eq('ativo', true)
  for (const { id } of lista ?? []) {
    let online = false
    try {
      await (await carregarDispositivo(id)).ping()
      online = true
    } catch {
      /* offline */
    }
    await supabase
      .from('dispositivos')
      .update({ online, ...(online ? { ultimo_contato: agora() } : {}) })
      .eq('id', id)
  }
}

// ---------------------------------------------------------------------
// Receptor de eventos (aparelho -> bridge)
// Configure o aparelho com Address=<IP deste PC>, Port=EVENT_PORT, Uploadpath=/notification
// ---------------------------------------------------------------------
let cacheDisp = { em: 0, porIp: new Map() }
async function dispositivoPorIp(ip) {
  if (Date.now() - cacheDisp.em > 30_000) {
    const { data } = await supabase.from('dispositivos').select('id, ip')
    cacheDisp = { em: Date.now(), porIp: new Map((data ?? []).map((d) => [d.ip, d.id])) }
  }
  return cacheDisp.porIp.get(ip) ?? null
}

// O corpo é multipart (JSON + fotos JPEG). Só queremos o JSON da parte name="info".
function extrairInfo(buf, contentType = '') {
  const boundary = /boundary=([^;]+)/i.exec(contentType)?.[1]?.replace(/"/g, '') ?? 'myboundary'
  const raw = buf.toString('latin1') // preserva bytes das imagens sem corromper
  for (const parte of raw.split(`--${boundary}`)) {
    if (!parte.includes('name="info"')) continue
    const json = parte.slice(parte.indexOf('\r\n\r\n') + 4).trim()
    return JSON.parse(Buffer.from(json, 'latin1').toString('utf8')) // acentos em UTF-8
  }
  return null
}

async function salvarEventos(info, dispositivoId) {
  const linhas = (info.Events ?? [])
    .filter((e) => e.Code === 'AccessControl' && e.Data)
    .map((e) => {
      const d = e.Data
      return {
        dispositivo_id: dispositivoId,
        user_id: String(d.UserID ?? ''),
        card_no: String(d.CardNo ?? ''),
        pessoa_id: /^\d+$/.test(String(d.UserID ?? '')) ? Number(d.UserID) : null,
        liberado: d.Status === 1,
        sentido: d.Type ?? null,
        metodo: d.Method ?? null,
        error_code: d.ErrorCode ?? null,
        ocorrido_em: new Date((d.UTC ?? d.CreateTime) * 1000).toISOString(),
        raw: { ...e, Data: { ...d, ImageInfo: undefined } },
      }
    })
  if (!linhas.length) return
  const { error } = await supabase
    .from('eventos_acesso')
    .upsert(linhas, {
      onConflict: 'dispositivo_id,ocorrido_em,user_id,card_no',
      ignoreDuplicates: true,
    })
  if (error) throw error
}

http
  .createServer((req, res) => {
    if (req.method !== 'POST' || !req.url.startsWith('/notification')) {
      res.writeHead(404).end()
      return
    }
    const chunks = []
    req.on('data', (c) => chunks.push(c))
    req.on('end', async () => {
      try {
        const ip = req.socket.remoteAddress?.replace('::ffff:', '')
        const info = extrairInfo(Buffer.concat(chunks), req.headers['content-type'])
        if (info) await salvarEventos(info, await dispositivoPorIp(ip))
        res.writeHead(200).end('OK') // 200 = o aparelho considera entregue
      } catch (e) {
        console.error('[evento] erro:', e.message)
        // 500 => o aparelho guarda o evento e tenta de novo depois
        res.writeHead(500).end('ERRO')
      }
    })
  })
  .listen(Number(EVENT_PORT), () => console.log(`[evento] ouvindo na porta ${EVENT_PORT}`))

// ---------------------------------------------------------------------
// Start
// ---------------------------------------------------------------------
// Se o bridge caiu no meio de um job, devolve para a fila.
await supabase.from('sync_jobs').update({ status: 'pendente' }).eq('status', 'processando')
loopFila()
setInterval(heartbeat, 30_000)
heartbeat()
