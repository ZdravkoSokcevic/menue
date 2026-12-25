import { IExtra } from "@/types/Extra";
import { ICountry } from "@/types/TCountries";
import React from "react";

/**
 * Fields this view reads. They are all optional and listed in one place, so if
 * your backend names something differently you only edit this block.
 * The price comes from `prices[].price` (the shape your cart uses for extras).
 */
interface ITranslation {
    name?: string;
    description?: string;
    countries?: ICountry[];
}

interface IExtraView {
    name?: string;
    description?: string;
    prices?: Array<{ price?: number | string }>;
    translations?: Record<string, ITranslation>;
}

interface IProps {
    currentItem: IExtra;
    closeModal: Function;
}

const money = (n: number): string => `$${n.toFixed(2)}`;

class ViewExtra extends React.Component<IProps> {
    getFlags = (translation: ITranslation): string =>
        (translation.countries ?? [])
            .map((country) => country.flag as string)
            .filter(Boolean)
            .join(" ");

    render(): React.ReactNode {
        const extra = this.props.currentItem as unknown as IExtraView;

        const prices = (extra.prices ?? [])
            .map((p) => Number(p.price))
            .filter((n) => !Number.isNaN(n));

        const translations = Object.entries(extra.translations ?? {});

        return (
            <div className="d-flex flex-column form-page">
                <div className="modal-header">
                    <h2>{extra.name}</h2>
                    <button className="close-btn" onClick={() => this.props.closeModal()}>
                        &times;
                    </button>
                </div>

                <div className="d-flex flex-column modal-form-content">
                    <div className="modal-scroll-body">
                        <div className="p-3 p-md-4">
                            {/* PRICE */}
                            {prices.length > 0 && (
                                <div className="mb-4">
                                    <div className="small text-uppercase text-body-secondary mb-1">Price</div>
                                    <div className="d-flex flex-wrap gap-2">
                                        {prices.map((price, i) => (
                                            <span key={i} className="badge text-bg-success fs-6 fw-semibold">
                                                {money(price)}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* DESCRIPTION */}
                            <div className="mb-4">
                                <div className="small text-uppercase text-body-secondary mb-1">Description</div>
                                {extra.description ? (
                                    <p className="mb-0">{extra.description}</p>
                                ) : (
                                    <p className="mb-0 text-body-secondary fst-italic">No description.</p>
                                )}
                            </div>

                            {/* TRANSLATIONS */}
                            <div>
                                <div className="d-flex align-items-center gap-2 mb-2">
                                    <span className="small text-uppercase text-body-secondary">Translations</span>
                                    <span className="badge text-bg-light border">{translations.length}</span>
                                </div>

                                {translations.length === 0 ? (
                                    <p className="text-body-secondary fst-italic mb-0">No translations yet.</p>
                                ) : (
                                    <div className="row row-cols-1 row-cols-md-2 g-3">
                                        {translations.map(([lang, translation]) => (
                                            <div className="col" key={lang} data-lang={lang}>
                                                <div className="card h-100 border shadow-sm">
                                                    <div className="card-body">
                                                        <div className="d-flex align-items-center gap-2 mb-2">
                                                            <span className="badge text-bg-primary">
                                                                {lang.toUpperCase()}
                                                            </span>
                                                            <span className="fs-5">{this.getFlags(translation)}</span>
                                                        </div>

                                                        <div className="fw-semibold text-break">
                                                            {translation.name || "-"}
                                                        </div>
                                                        <div className="small text-body-secondary text-break">
                                                            {translation.description || "-"}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }
}

export default ViewExtra;