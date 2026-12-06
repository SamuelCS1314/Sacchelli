import { useEffect, useState } from "react" 
import { Table, Row, Col, Card, Form, Button, InputGroup } from "react-bootstrap"

const COLUNA = 3
const LINHAS_MINIMAS = 1

// Faz com que "joao" retorne "João" 
const normalizar = (texto) =>
    String(texto ?? "")
        .normalize("NFD")
        .replace(/[\e0300-\u036f]/g, "")
        .toLowerCase()

export default function DispositivosLista() {
    const [ dados, setDados ] = useState([]);
    const [ carregando, setCarregando ] = useState(true)
    const [busca, setBusca] = useState("");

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

    // Lista filtrada: recalcula a cada render, sem estado prório
    const termo = normalizar(busca)
    const filtrados = dados.filter((item) => 
        !termo ||
        [item.nome, item.modelo, item.ip,]
            .some((campo) => normalizar(campo).includes(termo))
    )

    const vazias = Math.max(0, LINHAS_MINIMAS - dados.length)

    return(
        <>
            <Row className="mb-3 g-2 align-items-end">
                <Col md={6}>
                    <Form.Label className="small mb-1">Buscar</Form.Label>
                    <Form.Control
                        placeholder="Buscar por nome, IP ou modelo"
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
            <Card>
                <Table striped hover responsive>
                    <thead>
                        <tr>
                            <th>Modelo</th>
                            <th>Nome</th>
                            <th>IP</th>
                        </tr>
                    </thead>
                    <tbody>
                       {filtrados.map((item) => (
                        <tr key={item.id}>
                            <td>{item.modelo}</td>
                            <td>{item.nome}</td>
                            <td>{item.ip}</td>
                        </tr>
                    ))}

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
            </Card>
        </>
)    
}