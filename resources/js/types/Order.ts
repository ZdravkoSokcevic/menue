import { ICombo } from "./Combo";
import { IDiscount } from "./Discount";
import { TMenu } from "./Menu";
import { ICompanyTable } from "./TCompanyTables";
import TUser from "./TUser";

export type OrderItemKind = "menu-item" | "combo-item" | "discount-item";

export interface OrderItem
{
    id: string;
    order_id: string;
    menu_id?: string;
    combo_id?: string;
    discount_id?: string;
    portion_id: string;
    quantity: string;
    // TODO: status can be enum
    status: string;
    prep_time: string;
    note?: string;
    menu?: TMenu;
    combo?: ICombo;
    discount?: IDiscount;
}
export type OrderItems = Array<OrderItem>;

export interface IOrder
{
    id: string;
    slug: string;
    waiter_id: TUser,
    order_received_at: string;
    order_processed_at: string;
    prep_time: string;
    // TODO: status can be enum
    status: string; 
    items: OrderItems;
    created_at: Date;
    updated_at: Date;
    table: ICompanyTable;
    note?: string;
}

export type TOrders = Array<IOrder>;



