import { Form, Row, Col } from "react-bootstrap"

export default function ParametrosBasicos({ form, onChange, departamentos = [] }) {
    return (
        <>
            <Form>
                {/* Primeira  */}
                <Row>
                    {/* Coluna da Esquerda */}
                    <Col>
                        <Form.Group className="mb-3">
                            <Form.Label className="form-label">Nome Completo *</Form.Label>
                            <Form.Control className="campo " name="nome" value={form.nome} onChange={onChange} />
                        </Form.Group>
                    </Col>

                    {/* Coluna da Direita */}
                    <Col>
                        <Form.Group className="mb-3">
                            <Form.Label className="form-label">Matricula *</Form.Label>
                            <Form.Control className="campo " name="matricula" value={form.matricula} onChange={onChange} />
                        </Form.Group>
                    </Col>
                </Row>
                {/* Segunda Linha */}
                <Row>
                    {/* Coluna da Esquerda */}
                    <Col>
                        <Form.Group className="mb-3">
                            <Form.Label className="form-label">E-mail *</Form.Label>
                            <Form.Control className="campo" name="email" value={form.email} onChange={onChange} />


                        </Form.Group>
                    </Col>
                    {/* Coluna da Direita */}
                    <Col>
                        <Form.Group>
                            <Form.Label className="form-label">Telefone *</Form.Label>
                            <Form.Control className="campo" name="telefone" value={form.telefone} onChange={onChange} />
                        </Form.Group>
                    </Col>
                </Row>
                {/* Terceira Linha */}
                <Row>
                    {/*  Coluna da Esquerda */}
                    <Col>
                        {/* Coluna da Direita */}
                        <Form.Group className="mb-3">
                            <Form.Label className="form-label">Departamento </Form.Label>
                            <Form.Select className="campo" name="departamento" value={form.departamento} onChange={onChange}>
                                <option value=""> </option>
                                {departamentos.map((d) => (
                                    <option key={d.id} value={d.id}>{d.nome}</option>
                                ))}
                            </Form.Select>
                        </Form.Group>
                    </Col>
                </Row>
            </Form >

        </>
    )
};