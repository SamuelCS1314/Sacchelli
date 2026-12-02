import { useState } from "react"
import { Tabs, Tab, Button } from "react-bootstrap"
import ParametrosBasicos from "./ParametrosBasicos"
import Detalhes from "./Detalhes"
import "./style/UsuariosForm.css"
import { useNavigate } from "react-router-dom"

const FORM_INICIAL = {
    nome: "",
    matricula: "",
    email: "",
    telefone: "",
    departamento: "",
    tipoUser: "",
    dataInicial: "",
    dataFinal: "",
    observacoes: "",
};

// const API_URL = "localhost:8000/api"

export default function Usuarios() {
    const [ form, setForm ] = useState(FORM_INICIAL)

    // Uma função só serve para todos os campos
    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((prev) => {
            const novo = { ...prev, [name]: value };

            // Data inicial ficou depois da final: zera a final
            if (name === "dataInicial" && novo.dataFinal && novo.dataFinal < value) {
                novo.dataFinal = "";
            }

            return novo;
        });
    }

    const navigate = useNavigate();
     
    const handleSalvar = async () => {
        try {
            const resp = await fetch ("/api/usuarios", {
                method: "POST",
                headers: { "Content-Type" : "application/json"},
                body: JSON.stringify(form),
            });

            const dados = await resp.jons();

            if (!resp.ok) {
                console.error("API recusou: ", dados);
                alert(dados.erro);
                return;
            }

            console.log("Salvo com sucesso:", dados);
            navigate("/usuarios");
        } catch (erro){
            console.log("Falhad de rede")
       }
    }

    return (
        <>
            <Tabs defaultActiveKey="basicos" className="mb-3">
                <Tab eventKey="basicos" title="Parâmetros Básicos"> 
                    <ParametrosBasicos form={form} onChange={handleChange} />
               </Tab>
               <Tab eventKey="detalhes" title="Detalhes">  
                    <Detalhes form={form} onChange={handleChange} />
                </Tab>
            </Tabs>


            
            <Button variant="success" onClick={handleSalvar}> Salvar e Concluir </Button> 
        </>
    )
}