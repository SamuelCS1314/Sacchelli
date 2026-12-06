import { useEffect, useState } from "react";
import { Table, Form, InputGroup, Button, Row, Col } from "react-bootstrap";

const COLUNA = 4
const LINHAS_MINIMAS = 1

// Faz com que "joao" retorne "João"
const normalizar = (texto) =>
    String(texto ?? "")
        .normalize("NFD")
        .replace(/[\e0300-\u036f]/g, "")
        .toLowerCase

export default function DepartamentoLista() {
    const [dados, setDados] = useState([]);
    const [carregando, setCarregando] = useState(true);
    const [busca, setBusca] = useState("");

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


    //  Lista Filtrada: recalcula a cada render, sem estado próprio
    const termo = normalizar(busca)
    const filtrados = dados.filter((item) =>
        !termo ||
        [item.nome, item.responsavel, item.email]
    )

    const vazias = Math.max(0, LINHAS_MINIMAS - dados.length)

    return(
        <>
           <Row className="mb-3 g-2 align-items-end">
                <Col md={6}>
                    <Form.Label className="small mb-1">Buscar</Form.Label>
                    <Form.Control 
                        placeholder="Buscar por nome, responsavel ou e-mail"
                        value={busca}
                        onChange={(e) => setBusca(e.target.value)}
                    />
                </Col>
                <Col md="auto">
                    <Button
                        variant="outline-secondary"
                        onClick={() => setBusca("")}
                        disabled={busca === ""}
                    >
                        Limpar
                    </Button>
                </Col>
                <Col className="text-end">
                    <small className="text-muted">
                        {filtrados.length} de {dados.length}
                    </small>
                </Col>
           </Row>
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
        </>
    )
}