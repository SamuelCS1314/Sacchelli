import { Form } from "react-bootstrap"

export default function ParametrosBasicos({form, onChange}) {
    return (
            <>
                <Form>
                    <Form.Group className="mb-3">
                        <Form.Label>E-mail</Form.Label>
                        <Form.Control name="email" value={form.email} onChange={onChange} />
                    </Form.Group>
                    <Form.Group className="mb-3">
                        <Form.Label>telefone</Form.Label>
                        <Form.Control name="telefone" value={form.telefone} onChange={onChange} />
                    </Form.Group>
                </Form>
            </>
            )
} ;