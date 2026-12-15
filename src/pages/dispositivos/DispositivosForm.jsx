import { useState } from "react";
import { Form, Button, Row, Col } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { supabase } from "../../lib/supabase";

const vazio = {
    nome: "",
    ip: "",
    porta: "80",
    usuarioApi: "admin",
    senhaApi: "",
    modelo: "Intelbras CT 3000",
    localizacao: "",
    observacoes: "",
};

export default function DispositivosForm({ inicial = vazio, onSubmit }) {
    const [form, setForm] = useState(inicial);
    const [erros, setErros] = useState({});
    const [salvando, setSalvando] = useState(false);
    const navigate = useNavigate();

    function handleChange(e) {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    }

    function validar() {
        const e = {};
        if (!form.nome.trim()) e.nome = "Informe o nome do dispositivo";
        if (!form.ip.trim()) e.ip = "Informe o endereço IP";
        if (!form.senhaApi.trim()) e.senhaApi = "Informe a senha da API";
        return e;
    }

    async function handleSubmit(e) {
        e.preventDefault();
        const e2 = validar();
        setErros(e2);
        if (Object.keys(e2).length > 0) return;

        setSalvando(true);
        try {
            const payload = {
                nome: form.nome.trim(),
                ip: form.ip.trim(),
                porta: Number(form.porta) || 80,
                usuario_api: (form.usuarioApi || "admin").trim(),
                senha_api: form.senhaApi.trim(),
                modelo: form.modelo?.trim() || "Intelbras CT 3000",
                localizacao: form.localizacao?.trim() || null,
                observacoes: form.observacoes?.trim() || null,
                ativo: true,
            };

            const { error } = await supabase.from("dispositivos").insert([payload]);
            if (error) {
                alert(`Erro ao salvar dispositivo: ${error.message}`);
                return;
            }

            if (onSubmit) onSubmit(form);
            setForm(vazio);
            navigate("/dispositivos");
        } catch (err) {
            console.error("Erro ao salvar dispositivo:", err);
            alert("Falha de conexão ao salvar dispositivo.");
        } finally {
            setSalvando(false);
        }
    }

    return (
        <Form onSubmit={handleSubmit} noValidate>
            <Row>
                <Col md={8}>
                    <Form.Group className="mb-3" controlId="nome">
                        <Form.Label>Nome do Dispositivo</Form.Label>
                        <Form.Control
                            className="campo"
                            name="nome"
                            placeholder="Ex: Catraca Principal (CT 3000)"
                            value={form.nome}
                            onChange={handleChange}
                            isInvalid={!!erros.nome}
                        />
                    </Form.Group>
                </Col>
                <Col md={4}>
                    <Form.Group className="mb-3" controlId="modelo">
                        <Form.Label>Modelo</Form.Label>
                        <Form.Control
                            className="campo"
                            name="modelo"
                            value={form.modelo}
                            onChange={handleChange}
                        />
                    </Form.Group>
                </Col>
            </Row>

            <Row>
                <Col md={5}>
                    <Form.Group className="mb-3" controlId="ip">
                        <Form.Label>Endereço IP</Form.Label>
                        <Form.Control
                            className="campo"
                            name="ip"
                            placeholder="Ex: 192.168.1.201"
                            value={form.ip}
                            onChange={handleChange}
                            isInvalid={!!erros.ip}
                        />
                    </Form.Group>
                </Col>
                <Col md={2}>
                    <Form.Group className="mb-3" controlId="porta">
                        <Form.Label>Porta</Form.Label>
                        <Form.Control
                            className="campo"
                            name="porta"
                            type="number"
                            value={form.porta}
                            onChange={handleChange}
                        />
                    </Form.Group>
                </Col>
                <Col md={2}>
                    <Form.Group className="mb-3" controlId="usuarioApi">
                        <Form.Label>Usuário API</Form.Label>
                        <Form.Control
                            className="campo"
                            name="usuarioApi"
                            value={form.usuarioApi}
                            onChange={handleChange}
                        />
                    </Form.Group>
                </Col>
                <Col md={3}>
                    <Form.Group className="mb-3" controlId="senhaApi">
                        <Form.Label>Senha API</Form.Label>
                        <Form.Control
                            className="campo"
                            type="password"
                            name="senhaApi"
                            placeholder="Ex: intelbras"
                            value={form.senhaApi}
                            onChange={handleChange}
                            isInvalid={!!erros.senhaApi}
                        />
                    </Form.Group>
                </Col>
            </Row>

            <Row>
                <Col>
                    <Form.Group className="mb-3" controlId="observacoes">
                        <Form.Label>Observações</Form.Label>
                        <Form.Control
                            className="campo"
                            as="textarea"
                            rows={3}
                            name="observacoes"
                            value={form.observacoes}
                            onChange={handleChange}
                        />
                    </Form.Group>
                </Col>
            </Row>

            <Button variant="success" type="submit" disabled={salvando}>
                {salvando ? "Salvando..." : "Salvar e Concluir"}
            </Button>
        </Form>
    );
}
