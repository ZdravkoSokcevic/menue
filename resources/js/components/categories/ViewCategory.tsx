import { ICategory } from "@/types/Categories";
import { ICountry } from "@/types/TCountries";
import React from "react";
import { FaUtensils } from "react-icons/fa6";

/**
 * Fields this view reads, all optional and listed in one place.
 * If your backend names something differently, edit this block.
 */
interface IMenuRow {
    id?: string | number;
    name?: string;
    description?: string;
    picture?: unknown;
    prep_time?: number | string;
}

interface ITranslation {
    name?: string;
    description?: string;
    countries?: ICountry[];
}

interface ICategoryView {
    name?: string;
    picture?: unknown;
    menus?: IMenuRow[];
    translations?: Record<string, ITranslation>;
}

interface IProps {
    currentItem: ICategory;
    closeModal: Function;
}

// A stored picture is a path on the server. A File object (from a form) has no URL here.
const pictureUrl = (picture: unknown): string | null =>
    typeof picture === "string" && picture ? `/storage/${picture}` : null;

interface IThumbProps {
    src: string | null;
    alt: string;
    width: number | string;
    height: number;
    placeholder?: boolean; // show an icon box when there is no image or it fails to load
}

const Thumb: React.FC<IThumbProps> = ({ src, alt, width, height, placeholder = true }) => {
    const [failed, setFailed] = React.useState(false);

    if (!src || failed) {
        if (!placeholder) return null;
        return (
            <div
                className="bg-body-secondary text-body-secondary rounded-3 d-flex align-items-center justify-content-center flex-shrink-0"
                style={{ width, height }}
                aria-hidden="true"
            >
                <FaUtensils />
            </div>
        );
    }

    return (
        <img
            src={src}
            alt={alt}
            loading="lazy"
            className="rounded-3 flex-shrink-0"
            style={{ width, height, objectFit: "cover" }}
            onError={() => setFailed(true)}
        />
    );
};

class ViewCategory extends React.Component<IProps> {
    getFlags = (translation: ITranslation): string =>
        (translation.countries ?? [])
            .map((country) => country.flag as string)
            .filter(Boolean)
            .join(" ");

    render(): React.ReactNode {
        const category = this.props.currentItem as unknown as ICategoryView;
        const menus = Array.isArray(category.menus) ? category.menus : [];
        const translations = Object.entries(category.translations ?? {});
        const banner = pictureUrl(category.picture);

        return (
            <div className="form-page">
                <div className="modal-header">
                    <h2>{category.name}</h2>
                    <button className="close-btn" onClick={() => this.props.closeModal()}>
                        &times;
                    </button>
                </div>

                <div className="d-flex flex-column modal-form-content">
                    <div className="modal-scroll-body">
                        <div className="p-3 p-md-4">
                            {/* BANNER */}
                            {banner && (
                                <div className="mb-4">
                                    <Thumb
                                        src={banner}
                                        alt={category.name ?? "Category"}
                                        width="100%"
                                        height={160}
                                        placeholder={false}
                                    />
                                </div>
                            )}

                            {/* MENUS */}
                            <div className="mb-4">
                                <div className="d-flex align-items-center gap-2 mb-1">
                                    <span className="small text-uppercase text-body-secondary">Menus</span>
                                    <span className="badge text-bg-light border">{menus.length}</span>
                                </div>

                                {menus.length === 0 ? (
                                    <p className="text-body-secondary fst-italic mb-0">
                                        No menus in this category.
                                    </p>
                                ) : (
                                    <ul className="list-group list-group-flush">
                                        {menus.map((menu, i) => {
                                            const prep = Number(menu.prep_time);
                                            return (
                                                <li
                                                    key={menu.id ?? i}
                                                    className="list-group-item d-flex align-items-center gap-3 px-0"
                                                >
                                                    <Thumb
                                                        src={pictureUrl(menu.picture)}
                                                        alt={menu.name ?? "Menu"}
                                                        width={56}
                                                        height={56}
                                                    />

                                                    <div className="flex-grow-1" style={{ minWidth: 0 }}>
                                                        <div className="fw-semibold text-truncate">{menu.name}</div>
                                                        {menu.description && (
                                                            <div className="small text-body-secondary text-truncate">
                                                                {menu.description}
                                                            </div>
                                                        )}
                                                    </div>

                                                    {prep > 0 && (
                                                        <span className="badge text-bg-light border flex-shrink-0">
                                                            {prep} min
                                                        </span>
                                                    )}
                                                </li>
                                            );
                                        })}
                                    </ul>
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

export default ViewCategory;