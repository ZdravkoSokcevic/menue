import { IDiscount } from "@/types/Discount";
import { globalState } from "./store.svelte";
import { CartItemType, ICart } from "@/svelte/types/TCart"
import { ICombo } from "@/types/Combo";
import { IPrice } from "@/types/Prices";
import { TMenu } from "@/types/Menu";

export function getDiscountPrice(item: IDiscount) {
    console.log(item);
    // @ts-expect-error
    let regularPrice = item?.portion?.prices?.price || 0.0;
    let discountedValue = item?.value;
    let discountType = item.type;
    if(discountType == 'fixed')
        return parseInt(discountedValue);
    else if(discountType == 'percent') {
        let price = parseFloat(regularPrice) / 100 * (100 - parseFloat(discountedValue));
        return price;
        // return '0.0';
    }
}

export function getComboName(item: ICart) {
    const comboCartItem: ICombo = item.item as ICombo;
    let str = '';
    if(comboCartItem.items)
    {
        comboCartItem.items.map((comboItem, index) => {
            str += ' ' + comboItem.menu?.name;
            if(index < comboCartItem.items.length -1)
                str += ' +';
        })
    }
    return str;
}

export function getComboPrice(item: ICombo) {
    let quantity = item?.quantity as number || 0;
    return ((item?.price as IPrice)?.price ?? 0) * quantity; 
}

export function isMenuItem(item: CartItemType): item is TMenu {
    return 'picture' in item;
}

export function isDiscount(item: CartItemType): item is IDiscount {
    return 'menu' in item;
}

export function isCombo(item: CartItemType): item is ICombo {
    return 'items' in item;
}
