// Cliente da API local Intelbras (HTTP/CGI + Digest Auth).
// Endpoints conforme https://portal-integracao.intelbras.com.br
//
// As chamadas são feitas pelo programa "curl" (já incluso no Windows 10/11, Linux e macOS).
// Motivo: a controladora CT 3000 recusa (HTTP 400) os POSTs montados pelo fetch do Node,
// mas aceita os do curl. Testado na prática com a catraca real.
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { writeFile, unlink } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { randomUUID } from 'node:crypto'

const exec = promisify(execFile)
const CURL = process.platform === 'win32' ? 'curl.exe' : 'curl'

// Formato exigido pelo aparelho: "2019-01-02 00:00:00"
export const fmtData = (d) =>
  new Date(d).toLocaleString('sv-SE', { timeZone: 'America/Sao_Paulo' })

const em_lotes = (arr, n = 10) => {
  // Doc: no máximo 10 usuários / 10 cartões por chamada
  const out = []
  for (let i = 0; i < arr.length; i += n) out.push(arr.slice(i, i + n))
  return out
}

export class IntelbrasDevice {
  constructor({ ip, porta = 80, usuario, senha }) {
    this.base = `http://${ip}:${porta}`
    this.credencial = `${usuario}:${senha}`
  }

  async _req(path, json) {
    // -g: aceita [ ] na URL | -sS: silencioso, mas mostra erros | -w: devolve o código HTTP no fim
    const args = ['-sS', '-g', '--max-time', '15', '--digest', '-u', this.credencial, '-w', '\n%{http_code}']
    let arquivo = null
    if (json) {
      // O corpo vai por arquivo temporário (igual ao teste que funcionou: -d @arquivo)
      arquivo = join(tmpdir(), `intelbras-${randomUUID()}.json`)
      await writeFile(arquivo, JSON.stringify(json))
      args.push('-X', 'POST', '-H', 'Content-Type: application/json', '-d', `@${arquivo}`)
    }
    args.push(this.base + path)

    try {
      const { stdout } = await exec(CURL, args, { maxBuffer: 10 * 1024 * 1024 })
      const i = stdout.lastIndexOf('\n')
      const text = stdout.slice(0, i).trim()
      const status = Number(stdout.slice(i + 1))
      if (status < 200 || status >= 300) {
        throw new Error(`HTTP ${status} em ${path.split('?')[0]}: ${text}`)
      }
      return text
    } catch (e) {
      if (e.code === 'ENOENT') throw new Error('Programa "curl" não encontrado no computador')
      if (e.stderr) throw new Error(`Falha de conexão com o aparelho: ${String(e.stderr).trim()}`)
      throw e
    } finally {
      if (arquivo) await unlink(arquivo).catch(() => {})
    }
  }

  // Sucesso = HTTP 200 e corpo "OK"
  async _ok(path, json) {
    const text = await this._req(path, json)
    if (text !== 'OK') throw new Error(`Resposta inesperada do aparelho: ${text}`)
  }

  // ---- Conectividade ----
  async ping() {
    await this._req('/cgi-bin/global.cgi?action=getCurrentTime')
  }

  // ---- Usuários ----
  async insertUsers(users) {
    for (const lote of em_lotes(users))
      await this._ok('/cgi-bin/AccessUser.cgi?action=insertMulti', { UserList: lote })
  }
  async updateUsers(users) {
    for (const lote of em_lotes(users))
      await this._ok('/cgi-bin/AccessUser.cgi?action=updateMulti', { UserList: lote })
  }
  async removeUsers(ids) {
    for (const lote of em_lotes(ids)) {
      const q = lote.map((id, i) => `UserIDList[${i}]=${encodeURIComponent(id)}`).join('&')
      await this._ok(`/cgi-bin/AccessUser.cgi?action=removeMulti&${q}`)
    }
  }

  // ---- Cartões (CardNo em HEX maiúsculo; o usuário precisa existir antes) ----
  async insertCards(cards) {
    for (const lote of em_lotes(cards))
      await this._ok('/cgi-bin/AccessCard.cgi?action=insertMulti', { CardList: lote })
  }
  async removeCards(cardNos) {
    for (const lote of em_lotes(cardNos)) {
      const q = lote.map((c, i) => `CardNoList[${i}]=${encodeURIComponent(c)}`).join('&')
      await this._ok(`/cgi-bin/AccessCard.cgi?action=removeMulti&${q}`)
    }
  }

  // ---- Acionamento (catraca CT 3000: channel 1 = entrada, 2 = saída) ----
  async openDoor(channel = 1, userId = '') {
    await this._ok(
      `/cgi-bin/accessControl.cgi?action=openDoor&channel=${channel}` +
        `&UserID=${encodeURIComponent(userId)}&Type=Remote`,
    )
  }
}
