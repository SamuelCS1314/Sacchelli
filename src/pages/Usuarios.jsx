import { NavLink, Outlet, useOutletContext } from "react-router-dom"
import { Button } from "react-bootstrap"

export default function Usuarios() {
      const context = useOutletContext(); 
    return (
        <>
            <div className="d-flex align-itens-center justify-content-between mb-3">
                <h2 className="m-o"> Usuários </h2>


            </div>

            <div className="flex-grow-1" >
                <Outlet context={context}/>
            </div>

            <footer className="sticky-bottom bg-white d-flex gap-2 mt-5">
                <Button as={NavLink} to="adicionar" variant="success"> Adicionar </Button>
            </footer>
        </>
    )
}