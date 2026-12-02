import { Form, Row, Col } from "react-bootstrap"
import "./style/UsuariosForm.css"

export default function Detalhes({ form, onChange }) {
    const dataInvalida = form.dataInicial && form.dataFinal && form.dataFinal < form.dataInicial;
    return (
        <>
            <Form>
                <Row>
                    <Col>
                        <Form.Group>
                            <Form.Label className="form-label">Tipo de Cadastro</Form.Label>
                            <Form.Select className="campo" name="tipoUser" value={form.tipoUser} onChange={onChange}>
                                <option value=""> </option>
                                <option value="colaborador"> Colaborador </option>
                                <option value="terceirizado"> Terceirizado </option>
                            </Form.Select>
                        </Form.Group>
                    </Col>
                </Row>
                <Row>
                    <Col>
                        <Form.Group>
                            <Form.Label className="form-label"> Data Inicial</Form.Label>
                            <Form.Control className="campo" name="dataInicial" type="date" value={form.dataInicial} onChange={onChange} />
                        </Form.Group>
                    </Col>
                    <Col>
                        <Form.Group>
                            <Form.Label className="form-label"> Data Final </Form.Label>
                            <Form.Control.Feedback type="invalid">
                                A data final não pode ser anterior à inicial.
                            </Form.Control.Feedback>
                            <Form.Control
                                className="campo"
                                name="dataFinal"
                                min={form.dataInicial}
                                type="date"
                                value={form.dataFinal}
                                onChange={onChange}
                                isInvalid={dataInvalida}
                            />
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
                                    {form.observacoes.length} / 300
                                </span>
                            </div>
                        </Form.Group>
                    </Col>
                </Row>
            </Form>
        </>
    )
};