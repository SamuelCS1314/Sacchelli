import { useEffect, useState } from "react"
import { Row, Col, Card, Table, Form, Badge, Button } from "react-bootstrap"
import { supabase } from "../lib/supabase"

const INTERVALO = 5000

const normalizar = (texto) =>
    String(texto ?? "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()

const diaLocal = (iso) => new Date(iso).toLocaleDateString("sv-SE")

export default function Dashboard() {
    const [acessos, setAcessos] = useState([])
    const [busca, setBusca] = useState("")
    const [sentido, setSentido] = useState("")
    const [dia, setDia] = useState(diaLocal(new Date()))

    useEffect(() => {
        const carregar = async () => {
            try {
                const { data, error } = await supabase
                    .from("acessos")
                    .select("*")
                    .order("id", { ascending: false })
                    .limit(500)

                if (error) throw error
                setAcessos(data ?? [])
            } catch (err) {
                console.error("Erro ao carregar acessos no Dashboard:", err)
            }
        }
        carregar()
        const timer = setInterval(carregar, INTERVALO)
        return () => clearInterval(timer)
    }, [])

    // Registros do dia escolhido
    const doDia = acessos.filter((a) => !dia || (a.data_hora && diaLocal(a.data_hora) === dia))

    // Conta apenas entradas e saídas autorizadas
    const entradas = doDia.filter((a) => a.autorizado !== false && a.sentido === "entrada").length
    const saidas = doDia.filter((a) => a.autorizado !== false && a.sentido === "saida").length

    // Quem está dentro agora: último acesso autorizado de cada pessoa foi "entrada"
    const ultimoPorPessoa = new Map()
    for (const a of acessos) {
        if (a.autorizado === false) continue
        if (!ultimoPorPessoa.has(a.nome)) {
            ultimoPorPessoa.set(a.nome, a.sentido)
        }
    }
    const presentes = [...ultimoPorPessoa.values()].filter((s) => s === "entrada").length

    // Movimento por hora (0 a 23)
    const porHora = Array.from({ length: 24 }, (_, h) => ({
        hora: h,
        entradas: doDia.filter((a) => a.autorizado !== false && a.sentido === "entrada" && new Date(a.data_hora).getHours() === h).length,
        saidas: doDia.filter((a) => a.autorizado !== false && a.sentido === "saida" && new Date(a.data_hora).getHours() === h).length,
    }))
    const maxHora = Math.max(1, ...porHora.map((h) => h.entradas + h.saidas))

    // Tabela: dia + sentido/status + busca
    const termo = normalizar(busca)
    const filtrados = doDia.filter((a) => {
        const passaSentido =
            !sentido ||
            (sentido === "negado" ? a.autorizado === false : (a.autorizado !== false && a.sentido === sentido))

        const passaBusca =
            !termo ||
            [a.nome, a.dispositivo, a.numero_cartao].some((c) => normalizar(c).includes(termo))

        return passaSentido && passaBusca
    })

    const limpar = () => {
        setBusca("")
        setSentido("")
        setDia(diaLocal(new Date()))
    }

    return (
        <div className="d-flex flex-column h-100">
            <h2 className="mb-3">Dashboard</h2>

            {/* Cards de resumo */}
            <Row className="g-3 mb-3">
                <Col md={3}>
                    <Card body>
                        <small className="text-muted">Entradas</small>
                        <h3 className="m-0 text-success">{entradas}</h3>
                    </Card>
                </Col>
                <Col md={3}>
                    <Card body>
                        <small className="text-muted">Saídas</small>
                        <h3 className="m-0 text-secondary">{saidas}</h3>
                    </Card>
                </Col>
                <Col md={3}>
                    <Card body>
                        <small className="text-muted">Presentes agora</small>
                        <h3 className="m-0 text-primary">{presentes}</h3>
                    </Card>
                </Col>
                <Col md={3}>
                    <Card body>
                        <small className="text-muted">Total de registros</small>
                        <h3 className="m-0">{doDia.length}</h3>
                    </Card>
                </Col>
            </Row>

            {/* Gráfico por hora */}
            <Card body className="mb-3">
                <small className="text-muted">Movimento por hora</small>
                <div className="d-flex align-items-end gap-1 mt-2" style={{ height: 100 }}>
                    {porHora.map((h) => {
                        const total = h.entradas + h.saidas
                        return (
                            <div
                                key={h.hora}
                                className="flex-grow-1 d-flex flex-column justify-content-end"
                                style={{ height: "100%" }}
                                title={`${h.hora}h: ${h.entradas} entradas, ${h.saidas} saídas`}
                            >
                                <div style={{ height: `${(h.saidas / maxHora) * 100}%`, background: "#6c757d" }} />
                                <div style={{ height: `${(h.entradas / maxHora) * 100}%`, background: "#198754" }} />
                                {total === 0 && <div style={{ height: 2, background: "#dee2e6" }} />}
                            </div>
                        )
                    })}
                </div>
                <div className="d-flex justify-content-between small text-muted mt-1">
                    <span>0h</span><span>6h</span><span>12h</span><span>18h</span><span>23h</span>
                </div>
            </Card>

            {/* Filtros */}
            <Row className="mb-3 g-2 align-items-end">
                <Col md={4}>
                    <Form.Label className="small mb-1">Buscar</Form.Label>
                    <Form.Control
                        placeholder="Colaborador, cartão ou dispositivo"
                        value={busca}
                        onChange={(e) => setBusca(e.target.value)}
                    />
                </Col>
                <Col md={2}>
                    <Form.Label className="small mb-1">Dia</Form.Label>
                    <Form.Control type="date" value={dia} onChange={(e) => setDia(e.target.value)} />
                </Col>
                <Col md={2}>
                    <Form.Label className="small mb-1">Sentido / Status</Form.Label>
                    <Form.Select value={sentido} onChange={(e) => setSentido(e.target.value)}>
                        <option value="">Todos</option>
                        <option value="entrada">Entrada</option>
                        <option value="saida">Saída</option>
                        <option value="negado">Negado</option>
                    </Form.Select>
                </Col>
                <Col md="auto">
                    <Button variant="outline-secondary" onClick={limpar}>Limpar</Button>
                </Col>
                <Col className="text-end">
                    <small className="text-muted">{filtrados.length} de {doDia.length}</small>
                </Col>
            </Row>

            {/* Tabela de registros */}
            <Card className="flex-grow-1 overflow-hidden" style={{ minHeight: 200 }}>
                <div className="overflow-auto h-100">
                    <Table striped hover className="mb-0">
                        <thead className="sticky-top bg-white">
                            <tr>
                                <th>Data/Hora</th>
                                <th>Colaborador</th>
                                <th>Sentido</th>
                                <th>Dispositivo</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtrados.map((a) => {
                                const negado = a.autorizado === false
                                const labelSentido = a.sentido === "entrada" ? "Entrada" : "Saída"
                                return (
                                    <tr key={a.id} className={negado ? "table-danger" : ""}>
                                        <td>{new Date(a.data_hora).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" })}</td>
                                        <td>{a.nome}</td>
                                        <td>
                                            {negado ? (
                                                <Badge bg="danger">Negado ({labelSentido})</Badge>
                                            ) : (
                                                <Badge bg={a.sentido === "entrada" ? "success" : "secondary"}>
                                                    {labelSentido}
                                                </Badge>
                                            )}
                                        </td>
                                        <td>{a.dispositivo}</td>
                                    </tr>
                                )
                            })}

                            {filtrados.length === 0 && (
                                <tr>
                                    <td colSpan={4} className="text-center text-muted py-4">
                                        Nenhum registro encontrado.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </Table>
                </div>
            </Card>
        </div>
    )
}
