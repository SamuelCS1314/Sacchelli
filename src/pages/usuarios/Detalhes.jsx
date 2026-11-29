import { Form, Row, Col } from "react-bootstrap"
import { useState } from "react"
import "./style/UsuariosForm.css"

export default function Detalhes({ form, onChange }) {
    const [ contador, useContador ] = useState("");
    

    return (
        <>
            <Form>
                <Row>
                    <Col>
                        <Form.Group>
                            <Form.Label className="form-label">Tipo de Cadastro</Form.Label>
                            <Form.Select className="campo" name="TipoUser" value={form.tipoUser} onChange={onChange} />
                        </Form.Group>
                    </Col>
                </Row>
                <Row>
                    <Col>
                        <Form.Group>
                            <Form.Label className="form-label"> Data Inicial</Form.Label>
                            <Form.Control className="campo" name="DataInicial" type="date" value={form.dataInicial} onChange={onChange} />
                        </Form.Group>
                    </Col>
                    <Col>
                        <Form.Group>
                            <Form.Label className="form-label"> Data Final </Form.Label>
                            <Form.Control className="campo" name="DataFinal" type="date" value={form.dataFinal} onChange={onChange} />
                        </Form.Group>
                    </Col>
                </Row>
                <Row>
                    <Col>
                        <Form.Group>
                            <Form.Label classNmae="form-label"> Observações </Form.Label>
                            <Form.Control 
                                className="textarea" 
                                name="observacoes" 
                                as="textarea" 
                                rows={4} 
                                value={form.observacoes} onChange={onChange} 
                                placeholder="Insira observações sobre o usúarios" /> 
                            <div className="text-end">
                                <span className="text-muted small">
                                    `{form.observacoes.length} / 300`
                                </span>
                            </div>
                        </Form.Group>
                    </Col>
                </Row>
            </Form>
        </>
    )
};