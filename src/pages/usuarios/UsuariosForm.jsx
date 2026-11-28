import { useState } from "react"
import { Tabs, Tab, Button } from "react-bootstrap"
import ParametrosBasicos from "./ParametrosBasicos"
import Detalhes from "./Detalhes"

const FORM_INICIAL = {
    nome: "",
    matricula: "",
    grupoAcesso: "",
    departamento: "",
    email: "",
    telefone: "",
    observacoes: "",
};

export default function Usuarios() {
    const [ form, setForm ] = useState(FORM_INICIAL)

    // Uma função só serve para todos os campos
    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value}));
    }

    const handleSalvar = () => {
        if(!form.nome.trim()){
          alert(`{nome} é obrigatório`)
          return;  
        }
        console.log("Enviado tudo de uma vez:", form);
        //aqui vai o fetch/axios para a API
    };


    return (
        <>
            <Tabs defaultActiveKey="basicos" className="mb-3">
                <Tab eventKey="basicos" title="Parâmetros Básicos"> 
                    <ParametrosBasicos form={form} onChange={handleChange} />
               </Tab>
               <Tab eventKey="detalhes" title="Detalhes">  
                    <ParametrosBasicos form={form} onChange={handleChange} />
                </Tab>
            </Tabs>
            <div className="d-flex gap-2">
                <Button variant="success" onClick={handleSalvar} > 
                    Salvar e Concluir
                </Button>

            </div>

        </>
    )
}