import { useEffect, useState } from "react";
import { Table, Form, Button, Row, Col, Card } from "react-bootstrap";
import { supabase } from "../../lib/supabase";

const COLUNA = 4
const LINHAS_MINIMAS = 1

const normalizar = (texto) =>
    String(texto ?? "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()

export default function DepartamentoLista() {
    const [dados, setDados] = useState([]);
    const [carregando, setCarregando] = useState(true);
    const [busca, setBusca] = useState("");

    useEffect(() => {
        const carregar = async () => {
            try {
                const { data, error } = await supabase
                    .from("departamentos")
                    .select("*")
                    .order("id", { ascending: false })

                if (error) throw error
                setDados(data ?? [])
            } catch (err) {
                console.error("Erro ao carregar departamentos:", err)
            } finally {
                setCarregando(false)
            }
        }
        carregar()
    }, [])

    const termo = normalizar(busca)
    const filtrados = dados.filter((item) =>
        !termo ||
        [item.nome, item.responsavel, item.email]
            .some((campo) => normalizar(campo).includes(termo))
    )

    const vazias = Math.max(0, LINHAS_MINIMAS - filtrados.length)

    return (
        <>
            <Row className="mb-3 g-2 align-items-end">
                <Col md={6}>
                    <Form.Label className="small mb-1">Buscar</Form.Label>
                    <Form.Control
                        placeholder="Buscar por nome, responsável ou e-mail"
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
                            <th>Responsável</th>
                            <th>E-mail</th>
                            <th>Observações</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filtrados.map((item) => (
                            <tr key={item.id}>
                                <td>{item.nome}</td>
                                <td>{item.responsavel}</td>
                                <td>{item.email}</td>
                                <td>{item.observacoes}</td>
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
        </>
    )
}
