import AppHelper from "@/helpers/AppHelper";
import { ICompanyTable } from "@/types/TCompanyTables";
import React from "react";
import { FaLink, FaDownload } from "react-icons/fa6";
import { saveAs } from "file-saver";

interface IProps {
    currentItem: ICompanyTable;
    closeModal: Function;
}

interface IState {
    isAdminLoggedIn: boolean;
    qrFailed: boolean;
}

class ViewCompanyTable extends React.Component<IProps, IState> {
    constructor(props: IProps) {
        super(props);
        this.state = {
            isAdminLoggedIn: AppHelper.isAdmin(),
            qrFailed: false,
        };
    }

    getQrUrl = (): string | null => {
        const qr = this.props.currentItem.code?.qr_code;
        return qr ? `/storage/${qr}.svg` : null;
    };

    downloadQRImage = () => {
        const url = this.getQrUrl();
        if (!url) return;
        // keep the file name safe for every operating system
        const safeName =
            (this.props.currentItem.name ?? "table").replace(/[^\w\- ]+/g, "").trim() || "table";
        saveAs(url, `${safeName}.svg`);
    };

    render(): React.ReactNode {
        const item = this.props.currentItem;
        const code = item.code?.code;
        const qrUrl = this.getQrUrl();
        const siteUrl = code ? `${window.location.origin}/shorts/${code}` : null;

        return (
            <div className="form-page">
                <div className="modal-header">
                    <h2>Table overview</h2>
                    <button className="close-btn" onClick={() => this.props.closeModal()}>
                        &times;
                    </button>
                </div>

                <div className="d-flex flex-column modal-form-content">
                    <div className="modal-scroll-body">
                        <div className="p-3 p-md-4">
                            {/* NAME */}
                            <div className="text-center mb-4">
                                <div className="text-uppercase small text-body-secondary">Table</div>
                                <h3 className="fw-bold mb-0 text-break">{item.name}</h3>
                                {this.state.isAdminLoggedIn && code && (
                                    <span className="badge text-bg-light border font-monospace mt-2">
                                        Code: {code}
                                    </span>
                                )}
                            </div>

                            {/* QR CODE */}
                            <div className="card border-0 shadow-sm mx-auto mb-4" style={{ maxWidth: 320 }}>
                                <div className="card-body text-center p-4">
                                    {qrUrl && !this.state.qrFailed ? (
                                        <img
                                            src={qrUrl}
                                            alt={`QR code for ${item.name ?? "this table"}`}
                                            className="img-fluid bg-white p-2 rounded-3 border"
                                            style={{ maxWidth: 240 }}
                                            onError={() => this.setState({ qrFailed: true })}
                                        />
                                    ) : (
                                        <p className="text-body-secondary fst-italic my-4">
                                            QR code is not available.
                                        </p>
                                    )}
                                    <p className="small text-body-secondary mt-3 mb-0">
                                        Scan to open the menu
                                    </p>
                                </div>
                            </div>

                            {/* LINK */}
                            {siteUrl && (
                                <div className="mb-3">
                                    <label className="form-label small text-uppercase text-body-secondary">
                                        Link
                                    </label>
                                    <div className="input-group">
                                        <span className="input-group-text">
                                            <FaLink />
                                        </span>
                                        <input
                                            type="text"
                                            className="form-control"
                                            readOnly
                                            value={siteUrl}
                                            onFocus={(e) => e.target.select()}
                                        />
                                    </div>
                                </div>
                            )}

                            {/* ACTIONS */}
                            <div className="d-grid gap-2 d-sm-flex">
                                {siteUrl && (
                                    <a
                                        className="btn btn-primary flex-fill"
                                        href={`/shorts/${code}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        <FaLink className="me-2" />
                                        Open site
                                    </a>
                                )}
                                <button
                                    type="button"
                                    className="btn btn-outline-primary flex-fill"
                                    onClick={this.downloadQRImage}
                                    disabled={!qrUrl || this.state.qrFailed}
                                >
                                    <FaDownload className="me-2" />
                                    Download QR
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }
}

export default ViewCompanyTable;