import { NavLink, Outlet } from "react-router-dom"
import {  Button } from "react-bootstrap"

export default function Usuarios() {
    return (
        <>
            <div className="d-flex align-itens-center justify-content-between mb-3">
                <h2 className="m-o"> Usuários </h2>

                <div className="d-flex gap-2">
                    <Button as={NavLink} to="adicionar" variant="success"> Adicionar </Button>
                </div>
            </div>

            <Outlet />

        </>
    )
}