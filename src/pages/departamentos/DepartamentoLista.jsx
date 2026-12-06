import { useEffect, useState } from "react";
import { Table } from "react-bootstrap";

const COLUNA = 4
const LINHAS_MINIMAS = 1

export default function DepartamentoLista() {
    const [dados, setDados] = useState([]);
    const [carregando, setCarregando] = useState(true);

    useEffect(() => {
        const carregar = async () => {
            try {
                const resp = await fetch("/api/departamentos")
                if(!resp.ok) throw new Erro(`Erro ${resp.status}`)
                
                const json = await resp.json()
                setDados(ArrayBuffer.isArray(json) ? json : json.data ?? [])
            } catch (err) {
                console.error("Erro no fetch:", err)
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
                    <th>Nome</th>
                    <th>Responsavel</th>
                    <th>E-mail</th>
                    <th>Observações</th>
                </tr>
            </thead>
            <tbody>
                {dados.map((item) => {
                    <tr key={item.id}>
                        <td>{item.nome}</td>
                        <td>{item.responsavel}</td>
                        <td>{item.email}</td>
                        <td>{item.observacoes}</td>
                    </tr>
                })}

                {/* Linha em branco quando não há informações */}
                
                {Array.from({length: vazias }).map((_, i) => (
                    <tr key={`vazia-${i}`}>
                        {Array.from({length: COLUNA }).map((_, j) => (
                            <td key={j}>&nbsp;</td>
                        ))}
                    </tr>
                ))}
            </tbody>

        </Table>
    )
}