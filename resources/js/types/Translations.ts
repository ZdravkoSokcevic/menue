import { ILanguage } from "./TLanguages";

export interface ITranslation
{
    key: string;
    fallback: string;
    translation: string;
    company_id?: string;
    language_id: string;
    type: boolean;
    isNew?: boolean;
}

export interface IServerTranslation {
    key: string;
    fallback: string;
    translation: string;
    language: ILanguage;
    type: boolean;
}
// export type TServerTranslations = { [languageCode: string]: IServerTranslation[] };
export interface TServerTranslations {
    translations: Array<IServerTranslation>
}

export type TTranslations = Array<ITranslation>;

export interface TServerUpdatePost
{
    company_id?: string;
    translations: TTranslations;
}

export interface TServerUpdateTranslations
{
    message: string;
    success: boolean;
    translations: TTranslations;
}

