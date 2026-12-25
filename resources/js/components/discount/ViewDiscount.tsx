import { IDiscount, DISCOUNT_TYPE, DayOfWeek } from "@/types/Discount"; // adjust the path
import { ICountry } from "@/types/TCountries";
import React from "react";
import { FaUtensils } from "react-icons/fa6";

/**
 * Not declared on your types, so they are listed here in one place:
 * - the portion's name and price (IPrice), read as `name` and `price`
 * - the `countries` (flags) that translations carry in your other views
 * If your backend names them differently, edit this block.
 */
interface IPortionView {
    name?: string;
    price?: number | string;
}

interface ITranslation {
    name?: string;
    countries?: ICountry[];
}

interface IProps {
    currentItem: IDiscount;
    closeModal: Function;
}

const money = (n: number): string => `$${n.toFixed(2)}`;

const pictureUrl = (picture: unknown): string | null =>
    typeof picture === "string" && picture ? `/storage/${picture}` : null;

const formatDate = (value?: string): string => {
    if (!value) return "—";
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return value;
    return d.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
};

// "09:00:00" becomes "09:00"
const formatTime = (value?: string): string => (value ? value.slice(0, 5) : "—");

const statusOf = (d: IDiscount): { label: string; badge: string } => {
    if (!d.is_active) return { label: "Inactive", badge: "text-bg-secondary" };

    const now = Date.now();
    const start = d.start_at ? new Date(d.start_at).getTime() : NaN;
    let end = d.end_at ? new Date(d.end_at).getTime() : NaN;
    // an end date without a time means "until the end of that day"
    if (/^\d{4}-\d{2}-\d{2}$/.test(d.end_at ?? "") && !Number.isNaN(end)) end += 24 * 60 * 60 * 1000;

    if (!Number.isNaN(start) && now < start) return { label: "Scheduled", badge: "text-bg-info" };
    if (!Number.isNaN(end) && now > end) return { label: "Expired", badge: "text-bg-danger" };
    return { label: "Active", badge: "text-bg-success" };
};

interface IThumbProps {
    src: string | null;
    alt: string;
    width: number | string;
    height: number;
    placeholder?: boolean;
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

class ViewDiscount extends React.Component<IProps> {
    getFlags = (translation: ITranslation): string =>
        (translation.countries ?? [])
            .map((country) => country.flag as string)
            .filter(Boolean)
            .join(" ");

    render(): React.ReactNode {
        const discount = this.props.currentItem;
        const menu = discount.menu;
        const portion = discount.portion as unknown as IPortionView | undefined;

        const isPercent = discount.type === DISCOUNT_TYPE.PERCENT;
        const value = Number(discount.value);
        const valueLabel = Number.isNaN(value) ? discount.value : isPercent ? `${value}%` : money(value);
        const status = statusOf(discount);

        // price preview, only when the portion has a numeric price
        const original = Number(portion?.price);
        const hasPrice = portion?.price !== undefined && !Number.isNaN(original) && !Number.isNaN(value);
        const discounted = hasPrice ? Math.max(0, isPercent ? original * (1 - value / 100) : original - value) : 0;

        const banner = pictureUrl(discount.picture) ?? pictureUrl(menu?.picture);
        const translations = Object.entries((discount.translations ?? {}) as Record<string, ITranslation>);
        const activeDays = discount.times ?? [];

        return (
            <div className="form-page">
                <div className="modal-header">
                    <h2>{menu?.name ?? "Discount"}</h2>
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
                                        alt={menu?.name ?? "Discount"}
                                        width="100%"
                                        height={160}
                                        placeholder={false}
                                    />
                                </div>
                            )}

                            {/* VALUE AND STATUS */}
                            <div className="card border-0 bg-body-tertiary mb-4">
                                <div className="card-body d-flex justify-content-between align-items-center gap-3">
                                    <div>
                                        <div className="small text-uppercase text-body-secondary">Discount</div>
                                        <div className="display-6 fw-bold lh-1">{valueLabel} off</div>
                                        <div className="small text-body-secondary mt-1">
                                            {isPercent ? "Percentage" : "Fixed amount"}
                                        </div>
                                    </div>
                                    <span className={`badge fs-6 ${status.badge}`}>{status.label}</span>
                                </div>
                            </div>

                            {/* MENU AND PRICE */}
                            {menu && (
                                <div className="d-flex align-items-center gap-3 mb-4">
                                    <Thumb src={pictureUrl(menu.picture)} alt={menu.name} width={56} height={56} />
                                    <div className="flex-grow-1" style={{ minWidth: 0 }}>
                                        <div className="fw-semibold text-truncate">{menu.name}</div>
                                        {portion?.name && (
                                            <div className="small text-body-secondary">Portion: {portion.name}</div>
                                        )}
                                    </div>
                                    {hasPrice && (
                                        <div className="text-end flex-shrink-0">
                                            <div className="small text-body-secondary text-decoration-line-through">
                                                {money(original)}
                                            </div>
                                            <div className="fs-5 fw-bold text-success">{money(discounted)}</div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* SCHEDULE */}
                            <div className="row row-cols-2 g-2 mb-3">
                                {[
                                    ["Valid from", formatDate(discount.start_at)],
                                    ["Valid until", formatDate(discount.end_at)],
                                    ["Time of day", `${formatTime(discount.time_from)} – ${formatTime(discount.time_to)}`],
                                    ["Active times", String(discount.active_times ?? "—")],
                                ].map(([label, text]) => (
                                    <div className="col" key={label}>
                                        <div className="border rounded-3 p-2 h-100">
                                            <div className="small text-uppercase text-body-secondary">{label}</div>
                                            <div className="fw-semibold">{text}</div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* DAYS OF THE WEEK */}
                            <div className="mb-4">
                                <div className="small text-uppercase text-body-secondary mb-1">Days</div>
                                <div className="d-flex flex-wrap gap-1">
                                    {Object.values(DayOfWeek).map((day) => (
                                        <span
                                            key={day}
                                            className={`badge ${activeDays.includes(day) ? "text-bg-primary" : "text-bg-light border text-body-secondary"}`}
                                        >
                                            {day.slice(0, 3)}
                                        </span>
                                    ))}
                                </div>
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

export default ViewDiscount;