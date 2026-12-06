import { NavLink, Outlet, useOutletContext } from "react-router-dom"
import { Button } from "react-bootstrap"

export default function Usuarios() {
      const context = useOutletContext(); 
    return (
            <div className="d-flex flex-column h-100">
                <h2 className="m-0"> Usuários </h2>

                <div className="flex-grow-1 d-flex flex-column" style={{ minHeight: 0}}>
                    <Outlet context={context}/>
                </div>

                <footer className="bg-white border-top p-3 mt-3 d-flex gap-2">
                    <Button as={NavLink} to="adicionar" variant="success"> Adicionar </Button>
                </footer>
            </div>
    )
}