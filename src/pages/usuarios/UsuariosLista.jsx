
import { useEffect, useState } from "react"
import { Table } from "react-bootstrap"

export default function UsuariosLista() {
    const [dados, setDados] = useState();

    useEffect(() => {
        fetch("api/usuarios")
            .then((r) => r.json())
            .then((json) => {
                console.log("resposta da API:", json);
                setDados(Array.isArray(json) ? json : json.data ?? []);
            }).catch((err) => console.log("erro no fetch:", err));
        }, [])
    
    return(
        <>
            <Table striped hover responsive>
                <thead>
                    <tr>
                        <th>Nome</th>
                        <th>Matricula</th>
                        <th>E-mail</th>
                        <th>Telefone</th>
                        <th>Departamento</th>
                        <th>Tipo de Usuario</th>
                        <th>Data Inicial</th>
                        <th>Data Final</th>
                        <th>Observações</th>
                    </tr>
                </thead>
                <tbody>
                    {dados.map((item) => (
                        <tr key={item.id}>
                            <td>{item.nome}</td>
                            <td>{item.matricula}</td>
                            <td>{item.email}</td>
                            <td>{item.telefone}</td>
                            <td>{item.departamento}</td>
                            <td>{item.tipoUser}</td>
                            <td>{item.dataInicial}</td>
                            <td>{item.dataFinal}</td>
                            <td>{item.observacoes}</td>
                        </tr>
                    ))}
                </tbody>
            </Table>
        </>
    )
}