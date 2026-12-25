
export interface ILanguage 
{
    id?: string;
    name: string;
    code: string;
}

export interface IAPILanguage 
{
    id?: string;
    country_id?: string;
    mandatory?: boolean;
    frequent?: boolean;
    flag?: string;
    language: ILanguage;
    code: string;
    name: string;
}

export type TLanguages = Array<ILanguage>;

export type TAPILanguages = Array<IAPILanguage>;