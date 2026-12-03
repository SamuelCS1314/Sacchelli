import { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Header from "./Header";
import LogBar from "./Logbar";

export default function Layout() {
    const [logs, setLogs] = useState([]);
    const [showLogs, setShowLogs] = useState(false);

    const addLog = (mensagem) =>
        setLogs((prev) => [`${new Date().toLocaleTimeString()} - ${mensagem}`, ...prev]);

    return (
        <div className="d-flex vh-100">
            <Sidebar />

            <div className="d-flex flex-column flex-grow-1" style={{ minWidth: 0 }}>
                <Header onToggleLog={() => setShowLogs((s) => !s)} />

                <div className="d-flex flex-grow-1 overflow-hidden">
                    <main className="flex-grow-1 px-4 pt-4 pb-0 overflow-auto bg-light" style={{ minWidth: 0 }}>
                        <Outlet context={{ addLog }} />
                    </main>

                    <LogBar show={showLogs} onClose={() => setShowLogs(false)} logs={logs} />
                </div>
            </div>
        </div>
    );
}