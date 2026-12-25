import { AxiosResponse } from "axios";
import { TComponentProps } from "./TComponentProps";
import { TMenuItems } from "./Menu";

export interface ICategoryTranslation {
    name: string;
}

export interface ICategoryTranslations {
    [lang: string]: ICategoryTranslation;
} 

export interface ICategoryDataTranslations {
    category_id: string;
    translations: ICategoryTranslations;
}

export interface ICategory extends TComponentProps{
    name: string;
    picture?: File | String | null;
    company_id?: string;
    translations?: ICategoryTranslations;
    new?: boolean;
    menus?: TMenuItems;
}

export type TCategories = Array<ICategory>

export interface ICategoriesResponseItem {
    item: ICategory
}

