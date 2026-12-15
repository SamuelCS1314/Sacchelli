import { useEffect, useState } from "react"
import { Tabs, Tab, Button } from "react-bootstrap"
import ParametrosBasicos from "./ParametrosBasicos"
import Detalhes from "./Detalhes"
import "../style/Campos.css"
import { useNavigate } from "react-router-dom"
import { supabase } from "../../lib/supabase"

const FORM_INICIAL = {
    nome: "",
    matricula: "",
    cpf: "",
    email: "",
    telefone: "",
    departamento: "",
    tipoUser: "colaborador",
    dataInicial: "",
    dataFinal: "",
    numeroCartao: "",
    observacoes: "",
};

export default function Usuarios() {
    const [form, setForm] = useState(FORM_INICIAL);
    const [departamentos, setDepartamentos] = useState([]);
    const [salvando, setSalvando] = useState(false);

    const navigate = useNavigate();

    // Carrega departamentos do Supabase para o select de Parâmetros Básicos
    useEffect(() => {
        const carregarDepartamentos = async () => {
            const { data } = await supabase
                .from("departamentos")
                .select("id, nome")
                .order("nome");
            if (data) setDepartamentos(data);
        };
        carregarDepartamentos();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((prev) => {
            const novo = { ...prev, [name]: value };

            if (name === "dataInicial" && novo.dataFinal && novo.dataFinal < value) {
                novo.dataFinal = "";
            }

            return novo;
        });
    };

    const handleSalvar = async () => {
        if (!form.nome.trim() || !form.matricula.trim()) {
            alert("Preencha pelo menos o Nome e a Matrícula.");
            return;
        }

        setSalvando(true);
        try {
            const payload = {
                nome: form.nome.trim(),
                matricula: form.matricula.trim(),
                cpf: form.cpf || null,
                email: form.email || null,
                telefone: form.telefone || null,
                departamento_id: form.departamento ? Number(form.departamento) : null,
                tipo_user: form.tipoUser || "colaborador",
                data_inicial: form.dataInicial || null,
                data_final: form.dataFinal || null,
                numero_cartao: form.numeroCartao ? form.numeroCartao.trim().toUpperCase() : null,
                observacoes: form.observacoes || null,
                sincronizado_placa: false,
            };

            const { data, error } = await supabase
                .from("usuarios")
                .insert([payload])
                .select();

            if (error) {
                console.error("Erro Supabase:", error);
                alert(`Erro ao cadastrar usuário: ${error.message}`);
                return;
            }

            console.log("Salvo com sucesso:", data);
            navigate("/usuarios");
        } catch (erro) {
            console.error("Falha de rede:", erro);
            alert("Falha de conexão ao salvar usuário.");
        } finally {
            setSalvando(false);
        }
    };

    return (
        <>
            <Tabs defaultActiveKey="basicos" className="mb-3">
                <Tab eventKey="basicos" title="Parâmetros Básicos">
                    <ParametrosBasicos form={form} onChange={handleChange} departamentos={departamentos} />
                </Tab>
                <Tab eventKey="detalhes" title="Detalhes">
                    <Detalhes form={form} onChange={handleChange} />
                </Tab>
            </Tabs>

            <Button variant="success" onClick={handleSalvar} disabled={salvando}>
                {salvando ? "Salvando..." : "Salvar e Concluir"}
            </Button>
        </>
    );
}