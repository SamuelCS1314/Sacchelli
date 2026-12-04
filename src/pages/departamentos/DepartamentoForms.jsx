import { useState } from "react";
import { Form, Button, Row, Col } from "react-bootstrap";

const vazio = { nome: "", descricao: "", responsavel: "", email: "" };

export default function DepartamentoForm({ inicial = vazio, onSubmit }) {
  const [form, setForm] = useState(inicial);
  const [erros, setErros] = useState({});

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function validar() {
    const e = {};
    if (!form.nome.trim()) e.nome = "Informe o nome";
    if (!form.slug.trim()) e.slug = "Informe o slug";
    if (form.email && !/\S+@\S+\.\S+/.test(form.email)) e.email = "E-mail inválido";
    return e;
  }

  function handleSubmit(e) {
    e.preventDefault();
    const e2 = validar();
    setErros(e2);
    if (Object.keys(e2).length === 0) {
      onSubmit(form);
      setForm(vazio);
    }
  }

  return (
    <>
      <Form onSubmit={handleSubmit} noValidate>
        {/* Primeira Linha */}
        <Row>
          {/* Coluna Unica */}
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
       {/* Segunda Linha */}
       <Row>
           {/* Coluna da Esquerda */}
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
         {/* Coluna da Direita */}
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
       <Button variant="success" type="submit">Salvar e Concluir</Button>
    </Form>
    </> 
  );
}