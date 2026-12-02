// Cliente da API local Intelbras (HTTP/CGI + Digest Auth).
// Endpoints conforme https://portal-integracao.intelbras.com.br
import DigestFetch from 'digest-fetch'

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
    this.client = new DigestFetch(usuario, senha)
  }

  async _req(path, json) {
    const res = await this.client.fetch(this.base + path, {
      method: json ? 'POST' : 'GET',
      headers: json ? { 'Content-Type': 'application/json' } : undefined,
      body: json ? JSON.stringify(json) : undefined,
      signal: AbortSignal.timeout(15_000),
    })
    const text = (await res.text()).trim()
    if (!res.ok) throw new Error(`HTTP ${res.status} em ${path.split('?')[0]}: ${text}`)
    return text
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
