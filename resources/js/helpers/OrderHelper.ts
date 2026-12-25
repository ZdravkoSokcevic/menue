import { ICombo } from "@/types/Combo";
import { IDiscount } from "@/types/Discount";
import { TMenu } from "@/types/Menu";
import { IOrder, OrderItem, OrderItemKind } from "@/types/Order";
import { IPortionPrice, IPrice } from "@/types/Prices";

class OrderHelper
{
    static getOrderType(item: OrderItem): OrderItemKind
    {
        let orderItemType: OrderItemKind = 'menu-item';
        if(item.combo_id)
            orderItemType = 'combo-item';
        else if(item.discount_id)
            orderItemType = 'discount-item';

        return orderItemType;
    }

    static async orderTotal(order: IOrder)
    {
        let total = 0;
        order.items.map((item) => {
            const orderItemType = this.getOrderType(item);
            // need to match combos and discounts
            // if(orderItemType == 'menu-item') {
            //     const oItem = item.menu as TMenu;
            //     totalBase = (
            //         item && 
            //         item.portion_id && 
            //         item.portion.prices
            //     ) ? (item.portion.prices as IPrice).price as number : 0;

            // }
            // else if(item.cartType == 'discount-item') {
            //     let discountItem = item.item as IDiscount;
            //     totalBase = getDiscountPrice(discountItem) as number;
            // }else if(item.cartType == 'combo-item') {
            //     let comboItem = item.item as ICombo;
            //     totalBase = getComboPrice(comboItem) as number;
            // }

            // total += (totalBase * item.quantity);

            // item.extras && item.extras.map((extra) => {
            //     if(extra && extra.prices && extra.prices[0] && extra.prices[0].price)
            //         totalExtra += extra.prices[0].price;
            // })
            // total += (totalExtra * item.quantity);
        })
        return total;
    }

    static hasOrderItemPortion(orderItem: OrderItem)
    {
        const type = this.getOrderType(orderItem);
        var hasPortion = false;
        switch(type)
        {
            case 'menu-item': {
                var menuItem: TMenu = orderItem.menu as TMenu; 
                hasPortion = menuItem.portions?.length as number > 0;
                break;  
            }
            case 'combo-item' : {
                var comboItem: ICombo = orderItem.combo as ICombo;
                hasPortion = comboItem.portion != undefined;
                break;
            }
            case 'discount-item': {
                var discountItem: IDiscount = orderItem.discount as IDiscount;
                hasPortion = discountItem.portion != undefined;
                break;
            }
        }

        return hasPortion;
    }
}

export default OrderHelper;