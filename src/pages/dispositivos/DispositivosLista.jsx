import { useEffect, useState } from "react" 
import { Table } from "react-bootstrap"

const COLUNA = 3
const LINHAS_MINIMAS = 1

export default function DispositivosLista() {
    const [ dados, setDados ] = useState([]);
    const [ carregando, setCarregando ] = useState(true)

    useEffect(() => {
        const carregar = async () => {
            try {
                const resp = await fetch("/api/dispotivos")
                if(!resp.ok) throw new Error(`Erro ${resp.status}`)
                
                const json = await resp.json()
                setDados(Array.isArray(json) ? json : json.data ?? [])
            } catch (err) {
                console.error("Erro no fetch:", err)
                setDados([])
            } finally {
                setCarregando(false)
            }
        }
        carregar()

    }, [])

    const vazias = Math.max(0, LINHAS_MINIMAS - dados.length)

    return(
        <Table striped hover responsive>
            <thead>
                <tr>
                    <th>Modelo</th>
                    <th>Nome</th>
                    <th>IP</th>
                </tr>
            </thead>
            <tbody>
               {dados.map((item) => {
                <tr key={item.id}>
                    <td>{item.modelo}</td>
                    <td>{item.nome}</td>
                    <td>{item.ip}</td>
                </tr>
            })}

            {/* Linhas em branco quando não há informação */}
               {Array.from({length: vazias}).map((_, i) => (
                    <tr key={`vazias-${i}`}>
                        {Array.from({length: COLUNA }).map((_, j) => (
                            <td key={j}>&nbsp;</td>
                        ))}
                    </tr>

               ))}
            
        </tbody>
        </Table>
    
    )    
}