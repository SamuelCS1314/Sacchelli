import { Outlet, NavLink } from "react-router-dom";
import { Button } from "react-bootstrap";
import "./style/Campos.css" 

export default function Departamentos() {
    return (
        <>
            <div className="d-flex align-items-center justify-content-between mb-3">
                <h2 className="m-0">Departamentos</h2>
            </div>

            <Outlet />

            <footer className="d-flex gap-2 mt-5">
                <Button as={NavLink} to="adicionar" variant="success">Adicionar</Button>
            </footer>
        </>
    )
}