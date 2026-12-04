import { useState } from "react";
import { Form, Button, Row, Col } from "react-bootstrap";
import { useNavigate } from "react-router-dom";

const FORM_INICIAL = {
    modelo: "",
    nome: "",
    area: "",
    ip: "",
};

export default function DispositivosForm() {
    const [form, setForm] = useState(FORM_INICIAL);
    const navigate = useNavigate();

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    };

    const handleSalvar = () => {
        console.log("Dispositivo:", form);
        navigate("/dispositivos");
    };

    return (
        <>
            <Form>
                {/* Primeira Linha */}
                <Row>
                    {/* Coluna da Direita */}
                    <Col>
                        <Form.Group className="mb-3">
                            <Form.Label>Modelo</Form.Label>
                            <Form.Control className="campo" name="modelo" value={form.modelo} onChange={handleChange} />
                        </Form.Group>
                    </Col>
                    {/* Coluna da Esquerda */}
                    <Col>
                        <Form.Group className="mb-3">
                            <Form.Label>Nome</Form.Label>
                            <Form.Control className="campo" name="nome" value={form.nome} onChange={handleChange} />
                        </Form.Group>
                    </Col>
                </Row>

                {/* Segunda linha */}
                <Row>
                    {/* Coluna da Esquerda */}
                    <Col>
                        <Form.Group className="mb-3">
                            <Form.Label>Senha</Form.Label>
                            <Form.Control className="campo" type="password" name="senha" value={form.senha} onChange={handleChange} />
                        </Form.Group>
                    </Col>

                    {/* Coluna da Direita */}
                    <Col>

                        <Form.Group className="mb-3">
                            <Form.Label>IP</Form.Label>
                            <Form.Control className="campo" name="ip" value={form.ip} onChange={handleChange} />
                        </Form.Group>

                    </Col>
                </Row>

                <Button variant="success" onClick={handleSalvar}>Salvar e Concluir</Button>
            </Form>
        </>
    );
}