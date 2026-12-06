
import { useEffect, useState } from "react"
import { Table } from "react-bootstrap"

const COLUNA = 9
const LINHAS_MINIMAS = 1

export default function UsuariosLista() {
    const [dados, setDados] = useState([]);
    const [carregando, setCarregando] = useState(true)

    useEffect(() => {
        const carregar = async () => {
            try {
                const resp = await fetch("/api/usuarios")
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
                    <th>Nome</th>
                    <th>Matrícula</th>
                    <th>E-mail</th>
                    <th>Telefone</th>
                    <th>Departamento</th>
                    <th>Tipo de Usúario</th>
                    <th>Data Inicial</th>
                    <th>Data Final</th>
                    <th>Observaçõe</th>
                </tr>
            </thead>
            <tbody>
                {dados.map((item) => {
                    <tr key={item.id}>
                        <td>{item.nome}</td>
                        <td>{item.matricula}</td>
                        <td>{item.email}</td>
                        <td>{item.telefone}</td>
                        <td>{item.departamento}</td>
                        <td>{item.tipoUser}</td>
                        <td>{item.dataInicial}</td>
                        <td>{item.dataFinal}</td>
                        <td>{item.obervacoes}</td>
                    </tr>
                 })}

                {/* Linha em branco quadno não há informação */}
                
                {Array.from({ length: vazias }).map((_, i) => (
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