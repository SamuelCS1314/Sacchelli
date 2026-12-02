import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import { defineConfig } from 'vite'

// Mesmas chaves do FORM_INICIAL
const CAMPOS = [
  'nome', 'matricula', 'email', 'telefone', 'grupoAcesso',
  'departamento', 'tipoUser', 'dataInicial', 'dataFinal', 'observacoes',
]

function apiMock() {
  const usuarios = []   // banco em memória (zera ao reiniciar o Vite)
  let proximoId = 1

  const enviar = (res, status, dados) => {
    res.statusCode = status
    res.setHeader('Content-Type', 'application/json; charset=utf-8')
    res.end(JSON.stringify(dados))
  }

  const lerBody = (req) =>
    new Promise((resolve) => {
      let texto = ''
      req.on('data', (parte) => (texto += parte))
      req.on('end', () => {
        try { resolve(JSON.parse(texto || '{}')) } catch { resolve(null) }
      })
    })

  const validar = (body) => {
    if (!body) return { erro: 'JSON inválido' }
    const faltando = CAMPOS.filter((c) => !(c in body))
    const sobrando = Object.keys(body).filter((k) => !CAMPOS.includes(k))
    if (faltando.length || sobrando.length) {
      return { erro: 'Campos diferentes do FORM_INICIAL', faltando, sobrando }
    }
    if (!String(body.nome).trim()) return { erro: 'nome é obrigatório' }
    return null
  }

  return {
    name: 'api-mock',
    configureServer(server) {
      server.middlewares.use('/api/usuarios', async (req, res) => {
        const id = Number(req.url.replace('/', '').split('?')[0]) || null

        if (req.method === 'GET' && !id) return enviar(res, 200, usuarios)

        if (req.method === 'GET' && id) {
          const u = usuarios.find((x) => x.id === id)
          return u ? enviar(res, 200, u) : enviar(res, 404, { erro: 'Não encontrado' })
        }

        if (req.method === 'POST') {
          const body = await lerBody(req)
          console.log('\n[API] POST /api/usuarios recebeu:', body)
          const erro = validar(body)
          if (erro) {
            console.log('[API] REJEITADO:', erro)
            return enviar(res, 400, erro)
          }
          const novo = { id: proximoId++, ...body }
          usuarios.push(novo)
          console.log('[API] SALVO:', novo)
          return enviar(res, 201, novo)
        }

        if (req.method === 'PUT' && id) {
          const body = await lerBody(req)
          console.log(`\n[API] PUT /api/usuarios/${id} recebeu:`, body)
          const erro = validar(body)
          if (erro) return enviar(res, 400, erro)
          const i = usuarios.findIndex((x) => x.id === id)
          if (i === -1) return enviar(res, 404, { erro: 'Não encontrado' })
          usuarios[i] = { id, ...body }
          return enviar(res, 200, usuarios[i])
        }

        if (req.method === 'DELETE' && id) {
          const i = usuarios.findIndex((x) => x.id === id)
          if (i === -1) return enviar(res, 404, { erro: 'Não encontrado' })
          usuarios.splice(i, 1)
          return enviar(res, 204, {})
        }

        enviar(res, 405, { erro: 'Método não suportado' })
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] }),
    apiMock(),
  ],
  // server: {
  //   proxy: {
  //     "/api": "LINK P/ RENDER"
  //   }
  // }
})