export interface IPrice {
    id?: string;
    name?: string;
    price: number;
    currency_id: string;   
}

export interface IPortionPrice {
    id?: string;
    name: string;
    portion_size: number;
    portion_unit?: string;
    price: number | IPrice;
    prices: Array<IPrice> | IPrice;
}


export type TPrices = Array<IPortionPrice>;