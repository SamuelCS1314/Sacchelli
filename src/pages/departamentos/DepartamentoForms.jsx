import { useState } from "react";
import { Form, Button, Row, Col } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { supabase } from "../../lib/supabase";

const vazio = { nome: "", descricao: "", responsavel: "", email: "" };

export default function DepartamentoForm({ inicial = vazio, onSubmit }) {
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
    if (!form.nome.trim()) e.nome = "Informe o nome";
    if (form.email && !/\S+@\S+\.\S+/.test(form.email)) e.email = "E-mail inválido";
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
        responsavel: form.responsavel.trim() || null,
        email: form.email.trim() || null,
        observacoes: form.descricao.trim() || null,
      };

      const { error } = await supabase.from("departamentos").insert([payload]);
      if (error) {
        alert(`Erro ao salvar departamento: ${error.message}`);
        return;
      }

      if (onSubmit) onSubmit(form);
      setForm(vazio);
      navigate("/departamentos");
    } catch (err) {
      console.error("Erro ao salvar departamento:", err);
      alert("Falha de conexão ao salvar departamento.");
    } finally {
      setSalvando(false);
    }
  }

  return (
    <>
      <Form onSubmit={handleSubmit} noValidate>
        <Row>
          <Col>
            <Form.Group className="mb-3" controlId="nome">
              <Form.Label>Nome</Form.Label>
              <Form.Control
                className="campo"
                name="nome"
                value={form.nome}
                onChange={handleChange}
                isInvalid={!!erros.nome}
              />
            </Form.Group>
          </Col>
        </Row>
        <Row>
          <Col>
            <Form.Group className="mb-3" controlId="responsavel">
              <Form.Label>Responsável</Form.Label>
              <Form.Control
                className="campo"
                name="responsavel"
                value={form.responsavel}
                onChange={handleChange}
              />
            </Form.Group>
          </Col>
          <Col>
            <Form.Group className="mb-3" controlId="email">
              <Form.Label>E-mail</Form.Label>
              <Form.Control
                className="campo"
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                isInvalid={!!erros.email}
              />
            </Form.Group>
          </Col>
        </Row>
        <Row>
          <Form.Group className="mb-3" controlId="descricao">
            <Form.Label>Descrição</Form.Label>
            <Form.Control
              className="campo"
              as="textarea"
              rows={3}
              name="descricao"
              value={form.descricao}
              onChange={handleChange}
            />
          </Form.Group>
        </Row>
        <Button variant="success" type="submit" disabled={salvando}>
          {salvando ? "Salvando..." : "Salvar e Concluir"}
        </Button>
      </Form>
    </>
  );
}
