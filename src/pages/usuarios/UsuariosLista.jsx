import { useEffect, useState } from "react"
import { Table, Form, Row, Col, Button, Card, Modal } from "react-bootstrap"
import { supabase } from "../../lib/supabase"

const COLUNA = 9
const LINHAS_MINIMAS = 1

const normalizar = (texto) =>
    String(texto ?? "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()

const formatarDataBr = (dataIso) => {
    if (!dataIso) return "-"
    const [ano, mes, dia] = String(dataIso).split("-")
    return dia && mes && ano ? `${dia}/${mes}/${ano}` : dataIso
}

export default function UsuariosLista() {
    const [dados, setDados] = useState([])
    const [departamentos, setDepartamentos] = useState([])
    const [carregando, setCarregando] = useState(true)
    const [filtroTipo, setFiltroTipo] = useState("")
    const [busca, setBusca] = useState("")

    // Estados do modal de edição completa
    const [usuarioEditando, setUsuarioEditando] = useState(null)
    const [formEdicao, setFormEdicao] = useState({})
    const [salvando, setSalvando] = useState(false)

    const carregar = async () => {
        try {
            const [{ data, error }, { data: deps }] = await Promise.all([
                supabase.from("usuarios").select("*, departamentos(nome)").order("id", { ascending: false }),
                supabase.from("departamentos").select("id, nome").order("nome"),
            ])

            if (error) throw error
            setDados(data ?? [])
            if (deps) setDepartamentos(deps)
        } catch (err) {
            console.error("Erro ao carregar usuários:", err)
            setDados([])
        } finally {
            setCarregando(false)
        }
    }

    useEffect(() => {
        carregar()
    }, [])

    const abrirModalEdicao = (usuario) => {
        setUsuarioEditando(usuario)
        setFormEdicao({
            nome: usuario.nome || "",
            matricula: usuario.matricula || "",
            email: usuario.email || "",
            telefone: usuario.telefone || "",
            departamento_id: usuario.departamento_id || "",
            tipo_user: usuario.tipo_user || "colaborador",
            data_inicial: usuario.data_inicial || "",
            data_final: usuario.data_final || "",
            numero_cartao: usuario.numero_cartao || "",
        })
    }

    const handleChangeEdicao = (e) => {
        const { name, value } = e.target
        setFormEdicao((prev) => ({ ...prev, [name]: value }))
    }

    const salvarEdicao = async () => {
        if (!usuarioEditando) return
        if (!formEdicao.nome.trim() || !formEdicao.matricula.trim()) {
            alert("Nome e Matrícula são obrigatórios.")
            return
        }

        setSalvando(true)
        try {
            const cartaoFormatado = formEdicao.numero_cartao.trim().toUpperCase() || null
            const cartaoAntigo = usuarioEditando.numero_cartao || null
            const precisaRemoverAntigo = cartaoAntigo && cartaoAntigo !== cartaoFormatado ? cartaoAntigo : null

            const { error } = await supabase
                .from("usuarios")
                .update({
                    nome: formEdicao.nome.trim(),
                    matricula: formEdicao.matricula.trim(),
                    email: formEdicao.email.trim() || null,
                    telefone: formEdicao.telefone.trim() || null,
                    departamento_id: formEdicao.departamento_id ? Number(formEdicao.departamento_id) : null,
                    tipo_user: formEdicao.tipo_user || "colaborador",
                    data_inicial: formEdicao.data_inicial || null,
                    data_final: formEdicao.data_final || null,
                    numero_cartao: cartaoFormatado,
                    cartao_remover: precisaRemoverAntigo,
                    sincronizado_placa: false, // Reenvia dados e validade atualizados para a catraca
                })
                .eq("id", usuarioEditando.id)

            if (error) {
                alert(`Erro ao salvar alterações: ${error.message}`)
                return
            }

            setUsuarioEditando(null)
            await carregar()
        } catch (err) {
            console.error("Erro ao atualizar usuário:", err)
            alert("Falha de conexão ao salvar alterações.")
        } finally {
            setSalvando(false)
        }
    }

    const desvincularCartao = async () => {
        if (!usuarioEditando || !usuarioEditando.numero_cartao) return
        setSalvando(true)
        try {
            const { error } = await supabase
                .from("usuarios")
                .update({
                    cartao_remover: usuarioEditando.numero_cartao,
                    numero_cartao: null,
                    sincronizado_placa: false,
                })
                .eq("id", usuarioEditando.id)

            if (error) {
                alert(`Erro ao desvincular cartão: ${error.message}`)
                return
            }

            setUsuarioEditando(null)
            await carregar()
        } catch (err) {
            console.error("Erro ao desvincular cartão:", err)
            alert("Falha de conexão ao desvincular cartão.")
        } finally {
            setSalvando(false)
        }
    }

    const tipo = [...new Set(dados.map((d) => d.tipo_user).filter(Boolean))]

    const termo = normalizar(busca)
    const filtrados = dados.filter((item) => {
        const passaTipo = !filtroTipo || item.tipo_user === filtroTipo
        const passaBusca =
            !termo ||
            [item.nome, item.matricula, item.email, item.telefone, item.numero_cartao]
                .some((campo) => normalizar(campo).includes(termo))
        return passaTipo && passaBusca
    })

    const vazias = Math.max(0, LINHAS_MINIMAS - filtrados.length)
    const temFiltro = busca !== "" || filtroTipo !== ""

    const limpar = () => {
        setBusca("")
        setFiltroTipo("")
    }

    return (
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
                    <Form.Label className="small mb-1">Tipo de Usuário</Form.Label>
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
                            <th>Tipo de Usuário</th>
                            <th>Data Inicial</th>
                            <th>Data Final</th>
                            <th>Cartão / Editar</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filtrados.map((item) => (
                            <tr key={item.id}>
                                <td>{item.nome}</td>
                                <td>{item.matricula}</td>
                                <td>{item.email}</td>
                                <td>{item.telefone}</td>
                                <td>{item.departamentos?.nome || "-"}</td>
                                <td>{item.tipo_user}</td>
                                <td>{formatarDataBr(item.data_inicial)}</td>
                                <td>{formatarDataBr(item.data_final)}</td>
                                <td>
                                    <Button
                                        size="sm"
                                        variant={item.numero_cartao ? "outline-success" : "outline-primary"}
                                        onClick={() => abrirModalEdicao(item)}
                                    >
                                        {item.numero_cartao ? `${item.numero_cartao} (Editar)` : "Editar / Cartão"}
                                    </Button>
                                </td>
                            </tr>
                        ))}

                        {Array.from({ length: vazias }).map((_, i) => (
                            <tr key={`vazia-${i}`}>
                                {Array.from({ length: COLUNA }).map((_, j) => (
                                    <td key={j}>&nbsp;</td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </Table>
            </Card>

            {/* Modal Completo: Editar Cadastro, Validade (Data Final) e Cartão */}
            <Modal show={!!usuarioEditando} onHide={() => setUsuarioEditando(null)} size="lg" centered>
                <Modal.Header closeButton>
                    <Modal.Title>Editar Cadastro — {usuarioEditando?.nome}</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Row className="g-3">
                        <Col md={8}>
                            <Form.Group>
                                <Form.Label>Nome Completo</Form.Label>
                                <Form.Control
                                    name="nome"
                                    value={formEdicao.nome || ""}
                                    onChange={handleChangeEdicao}
                                />
                            </Form.Group>
                        </Col>
                        <Col md={4}>
                            <Form.Group>
                                <Form.Label>Matrícula</Form.Label>
                                <Form.Control
                                    name="matricula"
                                    value={formEdicao.matricula || ""}
                                    onChange={handleChangeEdicao}
                                />
                            </Form.Group>
                        </Col>

                        <Col md={6}>
                            <Form.Group>
                                <Form.Label>E-mail</Form.Label>
                                <Form.Control
                                    type="email"
                                    name="email"
                                    value={formEdicao.email || ""}
                                    onChange={handleChangeEdicao}
                                />
                            </Form.Group>
                        </Col>
                        <Col md={6}>
                            <Form.Group>
                                <Form.Label>Telefone</Form.Label>
                                <Form.Control
                                    name="telefone"
                                    value={formEdicao.telefone || ""}
                                    onChange={handleChangeEdicao}
                                />
                            </Form.Group>
                        </Col>

                        <Col md={6}>
                            <Form.Group>
                                <Form.Label>Departamento</Form.Label>
                                <Form.Select
                                    name="departamento_id"
                                    value={formEdicao.departamento_id || ""}
                                    onChange={handleChangeEdicao}
                                >
                                    <option value="">Sem departamento</option>
                                    {departamentos.map((dep) => (
                                        <option key={dep.id} value={dep.id}>{dep.nome}</option>
                                    ))}
                                </Form.Select>
                            </Form.Group>
                        </Col>
                        <Col md={6}>
                            <Form.Group>
                                <Form.Label>Tipo de Usuário</Form.Label>
                                <Form.Select
                                    name="tipo_user"
                                    value={formEdicao.tipo_user || "colaborador"}
                                    onChange={handleChangeEdicao}
                                >
                                    <option value="colaborador">Colaborador</option>
                                    <option value="terceirizado">Terceirizado</option>
                                    <option value="visitante">Visitante</option>
                                </Form.Select>
                            </Form.Group>
                        </Col>

                        <Col md={4}>
                            <Form.Group>
                                <Form.Label>Data Inicial</Form.Label>
                                <Form.Control
                                    type="date"
                                    name="data_inicial"
                                    value={formEdicao.data_inicial || ""}
                                    onChange={handleChangeEdicao}
                                />
                            </Form.Group>
                        </Col>
                        <Col md={4}>
                            <Form.Group>
                                <Form.Label>Data Final (Validade)</Form.Label>
                                <Form.Control
                                    type="date"
                                    name="data_final"
                                    value={formEdicao.data_final || ""}
                                    onChange={handleChangeEdicao}
                                />
                            </Form.Group>
                        </Col>
                        <Col md={4}>
                            <Form.Group>
                                <Form.Label>Número do Cartão / Tag</Form.Label>
                                <Form.Control
                                    name="numero_cartao"
                                    placeholder="Ex: 8339803F"
                                    value={formEdicao.numero_cartao || ""}
                                    onChange={handleChangeEdicao}
                                />
                            </Form.Group>
                        </Col>
                    </Row>
                </Modal.Body>
                <Modal.Footer className="d-flex justify-content-between">
                    <div>
                        {usuarioEditando?.numero_cartao && (
                            <Button
                                variant="outline-danger"
                                onClick={desvincularCartao}
                                disabled={salvando}
                            >
                                Desvincular Cartão
                            </Button>
                        )}
                    </div>
                    <div className="d-flex gap-2">
                        <Button variant="secondary" onClick={() => setUsuarioEditando(null)}>
                            Cancelar
                        </Button>
                        <Button variant="success" onClick={salvarEdicao} disabled={salvando}>
                            {salvando ? "Sincronizando..." : "Salvar Alterações"}
                        </Button>
                    </div>
                </Modal.Footer>
            </Modal>
        </>
    )
}