// Diagnóstico: descobre qual formato de usuário a controladora aceita.
// Uso (dentro da pasta bridge):  node teste-usuario.js admin SUA_SENHA [IP]
// Cria um usuário de teste (UserID 999) e apaga em seguida.
import { IntelbrasDevice, fmtData } from './intelbras.js'

const [, , usuario, senha, ip = '192.168.1.201'] = process.argv
if (!usuario || !senha) {
  console.log('Uso: node teste-usuario.js USUARIO SENHA [IP]')
  process.exit(1)
}

const dev = new IntelbrasDevice({ ip, usuario, senha })
const agora = fmtData(new Date())
const fim = fmtData('2030-01-01')

const variantes = [
  {
    nome: '1) igual ao bridge (Doors, TimeSections, datas)',
    u: { UserID: '999', UserName: 'TESTE API', UserType: 0, Doors: [0], TimeSections: [255], ValidFrom: agora, ValidTo: fim },
  },
  {
    nome: '2) com Authority: 2',
    u: { UserID: '999', UserName: 'TESTE API', UserType: 0, Authority: 2, Doors: [0], TimeSections: [255], ValidFrom: agora, ValidTo: fim },
  },
  {
    nome: '3) sem Doors e TimeSections',
    u: { UserID: '999', UserName: 'TESTE API', UserType: 0, ValidFrom: agora, ValidTo: fim },
  },
  {
    nome: '4) sem datas de validade',
    u: { UserID: '999', UserName: 'TESTE API', UserType: 0, Doors: [0], TimeSections: [255] },
  },
  {
    nome: '5) mínimo (só ID, nome e tipo)',
    u: { UserID: '999', UserName: 'TESTE API', UserType: 0 },
  },
  {
    nome: '6) com Authority, sem datas',
    u: { UserID: '999', UserName: 'TESTE API', UserType: 0, Authority: 2, Doors: [0], TimeSections: [255] },
  },
]

console.log(`Testando em ${ip} com o usuário "${usuario}"...\n`)

try {
  await dev.ping()
  console.log('Conexão e login: OK\n')
} catch (e) {
  console.log('Falhou antes de testar usuários:', e.message)
  process.exit(1)
}

let funcionou = null
for (const v of variantes) {
  await dev.removeUsers(['999']).catch(() => {})
  try {
    await dev.insertUsers([v.u])
    console.log(`✔ ACEITOU  ${v.nome}`)
    funcionou = v
    break
  } catch (e) {
    console.log(`✘ recusou  ${v.nome}\n           ${e.message}`)
  }
}

await dev.removeUsers(['999']).catch(() => {})

if (funcionou) {
  console.log('\nFormato aceito:', JSON.stringify(funcionou.u))
  console.log('Me mande essa linha para eu ajustar o bridge.')
} else {
  console.log('\nNenhuma variação foi aceita. Me mande toda a saída acima.')
}
