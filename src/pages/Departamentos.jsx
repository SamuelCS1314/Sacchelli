import { Outlet, NavLink } from "react-router-dom";
import { Button } from "react-bootstrap";
import "./style/Campos.css" 

export default function Departamentos() {
    return (
            <div className="d-flex flex-column h-100">
                <h2 className="m-0"> Departamentos </h2>

                <div className="flex-grow-1 d-flex flex-column" style={{ minHeight: 0}}>
                    <Outlet />
                </div>

                <footer className="bg-white border-top p-3 mt-3 d-flex gap-2">
                    <Button as={NavLink} to="adicionar" variant="success"> Adicionar </Button>
                </footer>
            </div>
    )
}