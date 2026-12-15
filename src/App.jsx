import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout";
import Usuarios from "./pages/Usuarios";
import UsuariosForm from "./pages/usuarios/UsuariosForm";
import UsuariosLista from "./pages/usuarios/UsuariosLista";
import Departamentos from "./pages/Departamentos";
import DepartamentoLista from "./pages/departamentos/DepartamentoLista";
import DepartamentoForm from "./pages/departamentos/DepartamentoForms";
import Dispositivos from "./pages/Dispositivos";
import DispositivosLista from "./pages/dispositivos/DispositivosLista";
import DispositivosForm from "./pages/dispositivos/DispositivosForm";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import { useState } from "react";

export default function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <Routes>
                    {/* Pública */}
                    <Route path="/login" element={<Login />} />

                    {/* Protegida */}
                    <Route element={<ProtectedRoute />}>
                        <Route path="/" element={<Layout />}>
                            <Route index element={<Navigate to="/usuarios" replace />} />

                            {/* Usuários */}
                            <Route path="usuarios" element={<Usuarios />}>
                                <Route index element={<UsuariosLista />} />
                                <Route path="adicionar" element={<UsuariosForm />} />
                            </Route>

                            {/* Departamentos */}
                            <Route path="departamentos" element={<Departamentos />}>
                                <Route index element={<DepartamentoLista />} />
                                <Route path="adicionar" element={<DepartamentoForm />} />
                            </Route>

                            {/* Dispositivos: agora DENTRO do Layout */}
                            <Route path="dispositivo" element={<Dispositivos />}>
                                <Route index element={<DispositivosLista />} />
                                <Route path="adicionar" element={<DispositivosForm />} />
                            </Route>

                            {/* Dashboard */}
                            <Route path="dashboard" element={<Dashboard />} />
                        </Route>
                    </Route>

                    {/* Qualquer outra URL */}
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </AuthProvider>
        </BrowserRouter>
    );
}
