import { Form, Row, Col } from "react-bootstrap"    

export default function ParametrosBasicos({ form, onChange }) {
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
                        <Form.Group className="mb-3">

                            <Form.Label className="form-label">Grupo de Acesso</Form.Label>
                            <Form.Control className="campo" name="grupoAcesso" value={form.grupoAcesso} onChange={onChange} />

                        </Form.Group>
                    </Col>
                    {/* Coluna da Direita */}
                    <Col>
                        <Form.Group className="mb-3">
                            <Form.Label className="form-label">Departamento </Form.Label>
                            <Form.Select className="campo" name="departamento" value={form.departamento} onChange={onChange}>
                                <option value=""> </option>
                                <option value="TI">T.I</option>
                                <option value="Financeiro">Financeiro</option>
                                <option value="Recursos Humanos">Recursos Humanos</option>
                                <option value="Comercial">Comercial</option>
                                <option value="Logistica">Logistica</option>
                                <option value="Operacional">Operacional</option>
                            </Form.Select>
                        </Form.Group>
                    </Col>
                </Row>
            </Form>
        </>
    )
};