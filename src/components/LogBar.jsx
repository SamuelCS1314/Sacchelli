import { useEffect, useRef, useState  } from "react"
import { Badge } from "react-bootstrap"

const INTERVALO = 2000

export default function LogBar() {
    const [acessos, setAcessos] = useState([])
    const ultimoId = useRef(0)

    useEffect (() => {
        const buscar = async () => {
            try {
                const resp = await fetch(`/api/acessos?desdeId=${ultimoId.current}`)
                if (!resp.ok) return
                const novos = await resp.json()
                if(!Array.isArray(novos) || novos.length === 0) return
            
                ultimoId.current = Math.max(...novos.map((a) => a.id))
                setAcessos((prev) => [...novos, ...prev].slice(0, 200))
            } catch (err) {
                console.error("Falha ao buscar acessos:", err)  
           }   
        }
        buscar()
        const timer = setInterval(buscar, INTERVALO)
        return () => clearInterval(timer)
    }, [])


    return (
        <section
            className="bg-white border-start flex-colum"
            style={{ width: 320}}
        >
            <div className="d-flex align-items-center justify-content-between border-bottom p-3">
                <h6 className="m-0">Acessos</h6>
                <small className="text-muted">{acessos.length}</small>
            </div>

            <div className="flex-grow-1 overflow-auto" style={{ minHeight: 0}}>
                {acessos.length === 0 ? (
                    <small className="text-muted p-3 d-block">Nenhum Acesso registrado</small>
                ) : (
                    acessos.map((a) => (
                        <div key={a.id}  className="border-bottom px-3 py-2 small">
                            <div className="d-flex justify-content-between align-items-center">
                                <strong>{a.nome}</strong>
                                <Badge bg={a.sentido === "entrada" ? "success" : "secondary"}>
                                    {a.sentido === "entrada" ? "Entrada" : "Saída"}
                                </Badge>
                            </div>
                            <div className="text-muted">
                                {new Date(a.dataHora).toLocaleTimeString("pt-br")} . {a.dispositivo}
                            </div>
                        </div>
                    ))
                 )}
            </div>
        </section>
    )
}