
import { useEffect, useState } from "react"
import { Table, Form, Row, Col, Button, Card } from "react-bootstrap"

const COLUNA = 9
const LINHAS_MINIMAS = 1

// Faz com que "joao" retorne "João"
const normalizar = (texto) =>
    String(texto ?? "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()

export default function UsuariosLista() {
    const [dados, setDados] = useState([]);
    const [carregando, setCarregando] = useState(true)
    const [filtroTipo, setFiltroTipo] = useState("")
    const [busca, setBusca] = useState("")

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

    // Opção de Select, gerada a partir dos proprios dados (Não eu não tenho ideia de como funciona)
    const tipo = [...new Set(dados.map((d) => d.tipoUser).filter(Boolean))]

    // Lista filtrada: recalculada a cada render, sem estado próprio (Wtf does that mean?)
    const termo = normalizar(busca)
    const filtrados = dados.filter((item) => {
        const passaTipo = !filtroTipo || item.tipoUser === filtroTipo
        
        const passaBusca =
            !termo ||
            [item.nome, item.matricula, item.email, item.telefone]
                .some((campo) => normalizar(campo).includes(termo))
        
        return passaTipo && passaBusca
    })

    const vazias = Math.max(0, LINHAS_MINIMAS - filtrados.length)
    const temFiltro = busca !== "" || filtroTipo !== ""

    const limpar = () => {
        setBusca("")
        setFiltroTipo("")
    }

    return(
        <>
            <Row className="mb-3 g-2 align-items-end">
                <Col md={5}>
                    <Form.Label className="small mb-1">Buscar</Form.Label>
                    <Form.Control 
                        placeholder="Nome, Matrícula, E-mail ou Telefone"
                        value={busca}
                        onChange={(e) => setBusca(e.target.value)}
                    />
                </Col>
                <Col md={3}>
                    <Form.Label className="small mb-1">Tipo de Usúario</Form.Label>
                    <Form.Select value={filtroTipo} onChange={(e) => setFiltroTipo(e.target.value)}>
                        <option value="">Todos</option>
                        {tipo.map((t) => (
                            <option key={t} value={t}>{t}</option>
                        ))}
                    </Form.Select>
                </Col>
                <Col md="auto">
                    <Button variant="outline-secondary" onClick={limpar} disabled={!temFiltro}>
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
                        {filtrados.map((item) => (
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
            </Card>
        </>
    )
}