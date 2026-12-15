import time
import requests
from requests.auth import HTTPDigestAuth
from datetime import datetime, timezone, timedelta
from supabase import create_client, Client

SUPABASE_URL = "https://cwmmkwuuarhbbpwjkuco.supabase.co"
SUPABASE_KEY = "sb_publishable_SaxHX1LKqYyLbT7w5ZunWA_trI00B0F"


supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

def get_dispositivo():
    resp = supabase.table("dispositivos").select("*").order("id", desc=False).limit(1).execute()
    return resp.data[0] if resp.data else None

def remover_acesso_placa(base_url, auth, user_id, cartao_remover):
    r1 = requests.get(f"{base_url}/cgi-bin/AccessUser.cgi?action=removeAll", auth=auth, timeout=10)
    r2 = requests.get(f"{base_url}/cgi-bin/AccessCard.cgi?action=removeAll", auth=auth, timeout=10)
    print(f"[Limpar Placa ao Desvincular] Users: {r1.text.strip()} | Cards: {r2.text.strip()}")

    ativos = supabase.table("usuarios").select("id").not_.is_("numero_cartao", "null").execute()
    for item in ativos.data:
        supabase.table("usuarios").update({"sincronizado_placa": False}).eq("id", item["id"]).execute()

def sincronizar_usuario_placa(disp, usuario):
    base_url = f"http://{disp['ip']}:{disp['porta']}"
    auth = HTTPDigestAuth(disp['usuario_api'], disp['senha_api'])

    user_id = str(usuario['matricula'])
    nome = usuario['nome']
    user_type = 2 if usuario.get('tipo_user') == 'visitante' else 0
    dt_ini = f"{usuario.get('data_inicial') or '2025-01-01'} 00:00:00"
    dt_fim = f"{usuario.get('data_final') or '2037-01-01'} 23:59:59"

    cartao_remover = (usuario.get('cartao_remover') or '').strip().upper()
    cartao = (usuario.get('numero_cartao') or '').strip().upper()

    if cartao_remover or not cartao:
        remover_acesso_placa(base_url, auth, user_id, cartao_remover)
        if not cartao:
            return True

    url_user = f"{base_url}/cgi-bin/AccessUser.cgi?action=insertMulti"
    payload_user = {
        "UserList": [{
            "UserID": user_id,
            "UserName": nome,
            "UserType": user_type,
            "Authority": 2,
            "Doors": list((0, 1)),
            "TimeSections": list((255,)),
            "ValidFrom": dt_ini,
            "ValidTo": dt_fim
        }]
    }
    r_user = requests.post(url_user, auth=auth, json=payload_user, timeout=10)
    print(f"[Usuário {nome}] Placa:", r_user.status_code, r_user.text.strip())

    url_card = f"{base_url}/cgi-bin/AccessCard.cgi?action=insertMulti"
    payload_card = {
        "CardList": [{
            "UserID": user_id,
            "CardNo": cartao,
            "CardType": 2 if user_type == 2 else 0,
            "CardStatus": 0
        }]
    }
    r_card = requests.post(url_card, auth=auth, json=payload_card, timeout=10)
    print(f"[Cartão {cartao}] Placa:", r_card.status_code, r_card.text.strip())

    return r_user.status_code == 200

def ler_pagina(disp, offset, count=50):
    base_url = f"http://{disp['ip']}:{disp['porta']}"
    auth = HTTPDigestAuth(disp['usuario_api'], disp['senha_api'])
    url = f"{base_url}/cgi-bin/recordFinder.cgi?action=find&name=AccessControlCardRec&StartTime=0&EndTime=2147483647&offset={offset}&count={count}"
    r = requests.get(url, auth=auth, timeout=10)
    if r.status_code != 200:
        return []

    registros = {}
    for linha in r.text.splitlines():
        if linha.startswith("records[") and "=" in linha:
            chave, valor = linha.split("=", 1)
            idx = int(chave.split("[")[1].split("]")[0])
            campo = chave.split(".")[1]
            registros.setdefault(idx, {})[campo] = valor.strip()
    return [registros[k] for k in sorted(registros.keys())]

if __name__ == "__main__":
    print("Ponte Intelbras CT 3000 <-> Supabase iniciada!")
    offset_atual = 0
    ultimo_rec_no = 0
    ultimo_toque = {}

    try:
        disp_ini = get_dispositivo()
        if disp_ini:
            while True:
                lote = ler_pagina(disp_ini, offset_atual, 50)
                if not lote:
                    break
                ultimo_rec_no = max(int(r.get("RecNo", 0)) for r in lote)
                if len(lote) < 50:
                    break
                offset_atual += 50
            print(f"Pronto! Catraca {disp_ini['ip']} conectada (evento #{ultimo_rec_no}).")
    except Exception:
        print("Aguardando conexão de rede com o dispositivo cadastrado no site...")

    while True:
        disp = None
        try:
            disp = get_dispositivo()
            if not disp:
                time.sleep(5)
                continue

            pendentes = supabase.table("usuarios").select("*").eq("sincronizado_placa", False).execute()
            for u in pendentes.data:
                if sincronizar_usuario_placa(disp, u):
                    supabase.table("usuarios").update({
                        "sincronizado_placa": True,
                        "cartao_remover": None
                    }).eq("id", u["id"]).execute()

            lote = ler_pagina(disp, offset_atual, 50)

            # Se respondeu sem erro, garante que o status no site fique Online (ativo = True)
            if not disp.get("ativo"):
                supabase.table("dispositivos").update({"ativo": True}).eq("id", disp["id"]).execute()

            for rec in lote:
                rec_no = int(rec.get("RecNo", 0))
                if rec_no <= ultimo_rec_no:
                    continue

                ultimo_rec_no = max(ultimo_rec_no, rec_no)
                cartao = rec.get("CardNo", "").strip().upper()
                user_id = rec.get("UserID", "").strip()
                reader_id = str(rec.get("ReaderID", "1")).strip()
                status_placa = str(rec.get("Status", "1")).strip()

                agora = time.time()
                chave_toque = f"{cartao}_{reader_id}"
                if agora - ultimo_toque.get(chave_toque, 0) < 4:
                    continue
                ultimo_toque[chave_toque] = agora

                nome_exibicao = f"Cartão {cartao or 'Desconhecido'}"
                usuario_db_id = None

                if cartao:
                    u = supabase.table("usuarios").select("id, nome").eq("numero_cartao", cartao).limit(1).execute()
                    if u.data:
                        nome_exibicao = u.data[0]["nome"]
                        usuario_db_id = u.data[0]["id"]
                elif user_id:
                    u = supabase.table("usuarios").select("id, nome").eq("matricula", user_id).limit(1).execute()
                    if u.data:
                        nome_exibicao = u.data[0]["nome"]
                        usuario_db_id = u.data[0]["id"]

                autorizado = (status_placa == "1") and (usuario_db_id is not None)
                sentido = "entrada" if reader_id in ["0", "1"] else "saida"
                fuso_br = timezone(timedelta(hours=-3))

                supabase.table("acessos").insert({
                    "rec_no": rec_no,
                    "usuario_id": usuario_db_id,
                    "nome": nome_exibicao,
                    "numero_cartao": cartao,
                    "sentido": sentido,
                    "dispositivo": disp["nome"],
                    "autorizado": autorizado,
                    "data_hora": datetime.now(fuso_br).isoformat()
                }).execute()

                status_txt = "LIBERADO" if autorizado else "NEGADO"
                print(f"[Acesso #{rec_no}] {nome_exibicao} | Cartão: {cartao} -> {sentido.upper()} ({status_txt})")

            if len(lote) == 50:
                offset_atual += 50

        except Exception as e:
            print("Erro:", e)
            # Se falhou a conexão ou IP errado, muda automaticamente no site para Offline / Erro IP
            if disp and disp.get("ativo"):
                supabase.table("dispositivos").update({"ativo": False}).eq("id", disp["id"]).execute()
        time.sleep(1.5)