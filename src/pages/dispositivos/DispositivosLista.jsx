import { useEffect, useState } from "react";
import { Table, Form, Button, Row, Col, Card, Badge, Modal } from "react-bootstrap";
import { supabase } from "../../lib/supabase";

const COLUNA = 6;
const LINHAS_MINIMAS = 1;

const normalizar = (texto) =>
    String(texto ?? "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase();

export default function DispositivosLista() {
    const [dados, setDados] = useState([]);
    const [busca, setBusca] = useState("");
    const [editando, setEditando] = useState(null);
    const [formEdicao, setFormEdicao] = useState({});
    const [salvando, setSalvando] = useState(false);

    const carregar = async () => {
        try {
            const { data, error } = await supabase
                .from("dispositivos")
                .select("*")
                .order("id", { ascending: true });

            if (error) throw error;
            setDados(data ?? []);
        } catch (err) {
            console.error("Erro ao carregar dispositivos:", err);
            setDados([]);
        }
    };

    useEffect(() => {
        carregar();
        const timer = setInterval(carregar, 4000);
        return () => clearInterval(timer);
    }, []);

    const abrirEdicao = (disp) => {
        setEditando(disp);
        setFormEdicao({
            nome: disp.nome || "",
            ip: disp.ip || "",
            porta: disp.porta || 80,
            usuario_api: disp.usuario_api || "admin",
            senha_api: disp.senha_api || "",
            ativo: disp.ativo !== false,
        });
    };

    const salvarEdicao = async () => {
        if (!editando) return;
        setSalvando(true);
        try {
            const { error } = await supabase
                .from("dispositivos")
                .update({
                    nome: formEdicao.nome.trim(),
                    ip: formEdicao.ip.trim(),
                    porta: Number(formEdicao.porta) || 80,
                    usuario_api: formEdicao.usuario_api.trim() || "admin",
                    senha_api: formEdicao.senha_api.trim(),
                    ativo: true,
                })
                .eq("id", editando.id);

            if (error) {
                alert(`Erro ao atualizar dispositivo: ${error.message}`);
                return;
            }
            setEditando(null);
            await carregar();
        } finally {
            setSalvando(false);
        }
    };

    const excluirDispositivo = async (disp) => {
        if (!window.confirm(`Deseja remover o dispositivo "${disp.nome}"?`)) return;
        await supabase.from("dispositivos").delete().eq("id", disp.id);
        await carregar();
    };

    const termo = normalizar(busca);
    const filtrados = dados.filter((item) =>
        !termo ||
        [item.nome, item.ip, item.modelo, item.localizacao]
            .some((campo) => normalizar(campo).includes(termo))
    );

    const vazias = Math.max(0, LINHAS_MINIMAS - filtrados.length);

    return (
        <>
            <Row className="mb-3 g-2 align-items-end">
                <Col md={6}>
                    <Form.Label className="small mb-1">Buscar</Form.Label>
                    <Form.Control
                        placeholder="Buscar por nome, IP ou localização"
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
                            <th>Nome</th>
                            <th>IP</th>
                            <th>Porta</th>
                            <th>Usuário API</th>
                            <th>Status</th>
                            <th>Ações</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filtrados.map((item) => (
                            <tr key={item.id}>
                                <td>{item.nome}</td>
                                <td>{item.ip}</td>
                                <td>{item.porta}</td>
                                <td>{item.usuario_api}</td>
                                <td>
                                    <Badge bg={item.ativo ? "success" : "danger"}>
                                        {item.ativo ? "Online / Ativo" : "Offline / Erro IP"}
                                    </Badge>
                                </td>
                                <td className="d-flex gap-2">
                                    <Button size="sm" variant="outline-primary" onClick={() => abrirEdicao(item)}>
                                        Editar
                                    </Button>
                                    <Button size="sm" variant="outline-danger" onClick={() => excluirDispositivo(item)}>
                                        Excluir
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

            <Modal show={!!editando} onHide={() => setEditando(null)} centered>
                <Modal.Header closeButton>
                    <Modal.Title>Editar Dispositivo</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Row className="g-3">
                        <Col md={12}>
                            <Form.Label>Nome</Form.Label>
                            <Form.Control
                                value={formEdicao.nome || ""}
                                onChange={(e) => setFormEdicao({ ...formEdicao, nome: e.target.value })}
                            />
                        </Col>
                        <Col md={8}>
                            <Form.Label>Endereço IP</Form.Label>
                            <Form.Control
                                value={formEdicao.ip || ""}
                                onChange={(e) => setFormEdicao({ ...formEdicao, ip: e.target.value })}
                            />
                        </Col>
                        <Col md={4}>
                            <Form.Label>Porta</Form.Label>
                            <Form.Control
                                type="number"
                                value={formEdicao.porta || 80}
                                onChange={(e) => setFormEdicao({ ...formEdicao, porta: e.target.value })}
                            />
                        </Col>
                        <Col md={6}>
                            <Form.Label>Usuário API</Form.Label>
                            <Form.Control
                                value={formEdicao.usuario_api || ""}
                                onChange={(e) => setFormEdicao({ ...formEdicao, usuario_api: e.target.value })}
                            />
                        </Col>
                        <Col md={6}>
                            <Form.Label>Senha API</Form.Label>
                            <Form.Control
                                type="password"
                                value={formEdicao.senha_api || ""}
                                onChange={(e) => setFormEdicao({ ...formEdicao, senha_api: e.target.value })}
                            />
                        </Col>
                    </Row>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => setEditando(null)}>Cancelar</Button>
                    <Button variant="success" onClick={salvarEdicao} disabled={salvando}>
                        {salvando ? "Salvando..." : "Salvar Alterações"}
                    </Button>
                </Modal.Footer>
            </Modal>
        </>
    );
}