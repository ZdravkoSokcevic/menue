import OrderHelper from "@/helpers/OrderHelper";
import { TMenu } from "@/types/Menu";
import { IOrder, OrderItem, OrderItemKind } from "@/types/Order";
import React from "react";

/**
 * ASSUMED SHAPE of an order. I could not see your real IOrder, so every field
 * the view reads is listed here, all optional. Rename fields in this block
 * (and in the small helpers below) to match your backend, nothing else needs to change.
 */
interface IOrderExtra {
    name?: string;
    price?: number;
}

interface IOrderView {
    id?: string | number;
    slug?: string;
    status?: number | string;
    table?: { name?: string } | string | null;
    table_name?: string;
    created_at?: string;
    items?: IOrder[];
    total?: number;
    note?: string;
    payment_method?: string;
}

const STEPS = [
    { label: "Received", badge: "text-bg-primary", bar: "bg-primary" },
    { label: "Preparing", badge: "text-bg-warning", bar: "bg-warning" },
    { label: "Ready", badge: "text-bg-info", bar: "bg-info" },
    { label: "Completed", badge: "text-bg-success", bar: "bg-success" },
];



const money = (n: number): string => `$${n.toFixed(2)}`;

const kindOf = (line: OrderItem): OrderItemKind => {
    let type = OrderHelper.getOrderType(line);
    return type;
};

const nameOf = (line: OrderItem): string => line.menu?.name ?? line.menu?.name ?? "Item";

const extrasSum = (line: OrderItem): number =>
    1
    // (line.extras ?? []).reduce((sum, e) => sum + (e.price ?? 0), 0);

const lineTotal = (line: OrderItem): number =>
    // ((line.price ?? 0) + extrasSum(line)) * (line.quantity ?? 1);
    1

const tableName = (order: IOrder): string => {
    if(!order.table) return '';
    if (order.table.name) return order.table.name;
    if (typeof order.table === "string") return order.table;
    return order.table?.name ?? "—";
};

const formatDateTime = (iso?: string): { date: string; time: string } => {
    if (!iso) return { date: "—", time: "—" };
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return { date: iso, time: "—" };
    return {
        date: d.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }),
        time: d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" }),
    };
};

interface IProps {
    currentItem: IOrder;
    onClose?: () => void;
}

class ViewOrder extends React.Component<IProps> {
    renderLine = (item: OrderItem, index: number): React.ReactNode => {
        const kind = kindOf(item);
        const qty = parseInt(item.quantity) ?? 1;
        const original = kind === "discount-item" ? item.menu?.prices?.at(0)?.price : undefined;
        const showOriginal = original !== undefined && (original as number) > (item.discount?.portion?.price as number ?? 0);
        return (
            <li key={item.id ?? index} className="list-group-item px-0">
                <div className="d-flex align-items-start gap-3">
                    <span className="badge text-bg-light border">{qty}×</span>

                    <div className="flex-grow-1" style={{ minWidth: 0 }}>
                        <div className="fw-semibold text-break">
                            {nameOf(item)}
                            {kind === "combo-item" && <span className="badge text-bg-secondary ms-2">Combo</span>}
                            {kind === "discount-item" && <span className="badge text-bg-danger ms-2">Discount</span>}
                        </div>


                        {OrderHelper.hasOrderItemPortion(item) && (
                            <div className="small text-body-secondary">Portion: TODO: get portion size</div>
                        )}

                        {kind === "combo-item" && item.combo?.items && (
                            <ul className="small text-body-secondary ps-3 mb-0 mt-1">
                                {item.combo.items.map((sub, i) => (
                                    <li key={sub.id ?? i}>
                                        {sub.quantity ?? 1}× {nameOf(item)}
                                        {sub.portion ? ` (${sub.portion})` : ""}
                                    </li>
                                ))}
                            </ul>
                        )}

                        {/* {item.extras && item.extras.length > 0 && (
                            <div className="small text-body-secondary">
                                {item.extras
                                    .map((e) => `+ ${e.name ?? "Extra"}${e.price ? ` (${money(e.price)})` : ""}`)
                                    .join(", ")}
                            </div>
                        )} */}

                        {item.note && (
                            <div className="small fst-italic text-body-secondary">“{item.note}”</div>
                        )}
                    </div>

                    <div className="text-end">
                        <div className="fw-semibold">{money(lineTotal(item))}</div>
                        {showOriginal && (
                            <div className="small text-body-secondary text-decoration-line-through">
                                {money(original as number * (qty as number))}
                            </div>
                        )}
                        {qty > 1 && (
                            <div className="small text-body-secondary">{money(0)} each</div>
                        )}
                    </div>
                </div>
            </li>
        );
    };

    render(): React.ReactNode {
        // the cast keeps this file independent of the exact IOrder definition
        const order = this.props.currentItem as unknown as IOrder;
        const items = order.items ?? [];
        const statusIndex = Number(order.status);
        const step = STEPS[statusIndex];
        const { date, time } = (order.created_at) ? formatDateTime(order.created_at.toString()) : { date: Date.now().toLocaleString(), time: Date.now().toLocaleString() };
        const total = order && items.reduce((sum, line) => sum + lineTotal(line), 0);
        const displayId = order.id ?? order.slug?.slice(0, 8) ?? "";

        const info: Array<[string, string]> = [
            ["Table", tableName(order)],
            ["Date", date],
            ["Time", time],
        ];

        return (
            <div className="p-3 p-md-4">
                {/* HEADER */}
                <div className="d-flex justify-content-between align-items-start gap-3 mb-3">
                    <div style={{ minWidth: 0 }}>
                        <div className="text-uppercase small text-body-secondary">Order</div>
                        <h4 className="mb-0 text-break">#{displayId}</h4>
                        {order.slug && (
                            <div className="small text-body-secondary font-monospace text-break">{order.slug}</div>
                        )}
                    </div>

                    <div className="d-flex align-items-center gap-2">
                        {step && <span className={`badge fs-6 ${step.badge}`}>{step.label}</span>}
                        {this.props.onClose && (
                            <button
                                type="button"
                                className="btn-close"
                                aria-label="Close"
                                onClick={this.props.onClose}
                            />
                        )}
                    </div>
                </div>

                {/* STATUS PROGRESS */}
                {step && (
                    <div className="mb-4">
                        <div className="d-flex gap-1">
                            {STEPS.map((s, i) => (
                                <div
                                    key={s.label}
                                    className={`flex-fill rounded-pill ${i <= statusIndex ? s.bar : "bg-body-secondary"}`}
                                    style={{ height: 6 }}
                                />
                            ))}
                        </div>
                        <div className="d-flex small text-body-secondary mt-1">
                            {STEPS.map((s, i) => (
                                <span
                                    key={s.label}
                                    className={`flex-fill text-center ${i === statusIndex ? "fw-semibold text-body" : ""}`}
                                >
                                    {s.label}
                                </span>
                            ))}
                        </div>
                    </div>
                )}

                {/* TABLE, DATE, TIME */}
                <div className="row row-cols-1 row-cols-sm-3 g-2 mb-4">
                    {info.map(([label, value]) => (
                        <div className="col" key={label}>
                            <div className="border rounded-3 p-2 h-100">
                                <div className="small text-uppercase text-body-secondary">{label}</div>
                                <div className="fw-semibold">{value}</div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* ITEMS */}
                <h6 className="text-uppercase small text-body-secondary mb-0">Items ({items.length})</h6>
                <div style={{ maxHeight: "45vh", overflowY: "auto" }}>
                    {items.length > 0 ? (
                        <ul className="list-group list-group-flush">{items.map((item: OrderItem, i: number) => this.renderLine(item, i))}</ul>
                    ) : (
                        <p className="text-body-secondary fst-italic py-3 mb-0">This order has no items.</p>
                    )}
                </div>

                {/* NOTE AND PAYMENT, only when present */}
                {order.note && (
                    <div className="alert alert-warning py-2 mt-3 mb-0">
                        <div className="small text-uppercase fw-semibold">Customer note</div>
                        {order.note}
                    </div>
                )}

                {/* TOTAL */}
                <div className="d-flex justify-content-between align-items-center border-top pt-3 mt-3">
                    <div>
                        <span className="text-uppercase small text-body-secondary fw-semibold">Total</span>
                        {false && (order as any).payment_method && (
                            <span className="badge text-bg-light border ms-2">{(order as any).payment_method}</span>
                        )}
                    </div>
                    <span className="fs-4 fw-bold">{money(total)}</span>
                </div>
            </div>
        );
    }
}

export default ViewOrder;