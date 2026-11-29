import { useState } from "react";
import { NavLink, Outlet } from "react-router-dom"
import { Button } from "react-bootstrap"

export default function Usuarios() {
    const [ form, setForm ] = useState(FORM_INICIAL)
    
    // Uma função só serve para todos os campos
    const handleChange = (e) => {
        const { name, value } = e.target;
        console.log(name , value)
        setForm((prev) => ({ ...prev, [name]: value}));
    }
    const handleSalvar = () => {
        if(!form.nome.trim()){
          alert(`${nome} é obrigatório`)
          return;  
        }
        console.log("Enviado tudo de uma vez:", form);
        //aqui vai o fetch/axios para a API
    };
    
    return (
        <>
            <div className="d-flex align-itens-center justify-content-between mb-3">
                <h2 className="m-o"> Usuários </h2>

            </div>

            <div className="flex-grow-1" >
                <Outlet />
            </div>

            <footer className="d-flex gap-2 mt-5">
                <Button as={NavLink} to="adicionar" variant="success"> Adicionar </Button>

                <Button variant="success" onClick={handleSalvar}> Salvar e Concluir </Button>
            </footer>
        </>
    )
}