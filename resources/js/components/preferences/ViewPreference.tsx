import { IPreference } from "@/types/Preference";
import { ICountry } from "@/types/TCountries";
import React from "react";

/**
 * Fields this view reads, all optional and listed in one place.
 * If your backend names something differently, edit this block.
 */
interface ITranslation {
    name?: string;
    countries?: ICountry[];
}

interface IPreferenceView {
    name?: string;
    description?: string;
    translations?: Record<string, ITranslation>;
}

interface IProps {
    currentItem: IPreference;
    closeModal: Function;
}

class ViewPreference extends React.Component<IProps> {
    getFlags = (translation: ITranslation): string =>
        (translation.countries ?? [])
            .map((country) => country.flag as string)
            .filter(Boolean)
            .join(" ");

    render(): React.ReactNode {
        const preference = this.props.currentItem as unknown as IPreferenceView;
        const translations = Object.entries(preference.translations ?? {});

        return (
            <div className="form-page">
                <div className="modal-header">
                    <h2>{preference.name}</h2>
                    <button className="close-btn" onClick={() => this.props.closeModal()}>
                        &times;
                    </button>
                </div>

                {/* CONTENT */}
                <div className="d-flex flex-column modal-form-content">
                    <div className="modal-scroll-body">
                        <div className="p-3 p-md-4">
                            {/* DESCRIPTION */}
                            <div className="mb-4">
                                <div className="small text-uppercase text-body-secondary mb-1">Description</div>
                                {preference.description ? (
                                    <p className="mb-0">{preference.description}</p>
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

export default ViewPreference;