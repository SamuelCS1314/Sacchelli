import { Button } from "react-bootstrap"

const LARGURA = "15%";

export default function LogBar({ show, onClose, logs = [] }) {
    return (
        <section
            className={`bg-white flex-shrink-0 overflow-hidden ${show ? "border-start" : ""}`}
            style={{ width: show ? LARGURA: "0%", transition: "width 0.3s ease" }}
        >
            <div className="h-100 d-flex flex-column"  style={{ width: LARGURA }}>
                <div className="d-flex align-items-center justify-content-between border-bottom p-3">
                    <h6 className="m-0">Logs</h6>
                    <Button variant="close" aria-label="Fechar" onClick={onClose} />
                </div>

                <div className="flex-grow-1 overflow-autop-3">
                    {log.length === 0 ?( 
                        <small className="text-muted">Nenhuma log ainda.</small> 
                    ) : (
                        log.map((log, i) => (
                            <div key={i} className="border-bottom py-2 small">
                                {log}
                            </div>
                        ))
                    )}
                </div>
            </div>
        </section>
    )
}