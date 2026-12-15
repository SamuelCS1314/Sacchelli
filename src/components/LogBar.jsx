import { useEffect, useRef, useState } from "react"
import { Badge } from "react-bootstrap"
import { supabase } from "../lib/supabase"

const INTERVALO = 2000

export default function LogBar() {
    const [acessos, setAcessos] = useState([])
    const ultimoId = useRef(0)
    const buscando = useRef(false)

    useEffect(() => {
        const buscar = async () => {
            if (buscando.current) return
            buscando.current = true
            try {
                const { data, error } = await supabase
                    .from("acessos")
                    .select("*")
                    .gt("id", ultimoId.current)
                    .order("id", { ascending: false })
                    .limit(50)

                if (error || !data || data.length === 0) return

                ultimoId.current = Math.max(ultimoId.current, ...data.map((a) => a.id))
                setAcessos((prev) => {
                    const idsAtuais = new Set(prev.map((item) => item.id))
                    const unicos = data.filter((item) => !idsAtuais.has(item.id))
                    return [...unicos, ...prev].slice(0, 200)
                })
            } catch (err) {
                console.error("Falha ao buscar acessos:", err)
            } finally {
                buscando.current = false
            }
        }
        buscar()
        const timer = setInterval(buscar, INTERVALO)
        return () => clearInterval(timer)
    }, [])

    return (
        <section
            className="bg-white border-start d-flex flex-column"
            style={{ width: 320 }}
        >
            <div className="d-flex align-items-center justify-content-between border-bottom p-3">
                <h6 className="m-0">Acessos em Tempo Real</h6>
            </div>

            <div className="flex-grow-1 overflow-auto" style={{ minHeight: 0 }}>
                {acessos.length === 0 ? (
                    <small className="text-muted p-3 d-block">Nenhum Acesso registrado</small>
                ) : (
                    acessos.map((a) => {
                        const negado = a.autorizado === false;
                        const labelSentido = a.sentido === "entrada" ? "Entrada" : "Saída";

                        return (
                            <div
                                key={a.id}
                                className={`border-bottom px-3 py-2 small ${negado ? "bg-danger bg-opacity-10" : ""}`}
                            >
                                <div className="d-flex justify-content-between align-items-center">
                                    <strong className={negado ? "text-danger" : ""}>{a.nome}</strong>
                                    {negado ? (
                                        <Badge bg="danger">Negado ({labelSentido})</Badge>
                                    ) : (
                                        <Badge bg={a.sentido === "entrada" ? "success" : "secondary"}>
                                            {labelSentido}
                                        </Badge>
                                    )}
                                </div>
                                 <div className="text-muted">
                                    {new Date(a.data_hora).toLocaleTimeString("pt-BR", { timeZone: "America/Sao_Paulo" })} • {a.dispositivo}
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
        </section>
    )
}