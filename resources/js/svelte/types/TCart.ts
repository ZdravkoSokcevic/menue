import { ICombo } from "@/types/Combo";
import { IDiscount } from "@/types/Discount";
import { TExtras } from "@/types/Extra";
import { TMenu } from "@/types/Menu";
import { TPreferences } from "@/types/Preference";
import { IPortionPrice } from "@/types/Prices";

export type CartItemType = IDiscount | TMenu | ICombo;

export interface ICart
{
    id: string;
    item: CartItemType;
    quantity: number;
    selectedPortion?: IPortionPrice;
    extras: TExtras;
    preferences: TPreferences;
    specialOccasion: string;
    total: string;
    cartType: string;
    note?: string;
} 

export type TCart = Array<ICart>;