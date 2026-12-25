// helpers/translate.tsx  (.tsx, because it contains JSX)
import React, { useCallback } from 'react';
import { useSelector } from 'react-redux';
import { Store } from '@/reducers/Store';
import TranslationsAPI from '@/api/TranslationsAPI';
import { IServerTranslation, TServerTranslations, TTranslations } from '@/types/Translations';
import { setTranslations } from '@/reducers/appSlice';

type RootState = ReturnType<typeof Store.getState>;
type TDict = Record<string, string>;
export type TParams = Record<string, string | number>;
export type TFunction = (key: string, fallback?: string, params?: TParams) => string;


export const loadTranslations = async () => {
        const response = await TranslationsAPI.getAll();
        const translations: TServerTranslations = response;
        const transformedTranslations: TTranslations = [];
        translations.translations.map((translation: IServerTranslation) => {
            transformedTranslations.push({
                key: translation.key,
                fallback: translation.fallback,
                translation: translation.translation,
                language_id: translation.language?.id as string,
                type: translation.type
            });
        })
        Store.dispatch(setTranslations(transformedTranslations));
    }

// accepts either { key: text } or an array of { key, translation } records
const dictCache = new WeakMap<object, TDict>();
function toDict(translations: unknown): TDict {
    if (!translations || typeof translations !== 'object') return {};
    if (!Array.isArray(translations)) return translations as TDict;

    let dict = dictCache.get(translations);
    if (!dict) {
        dict = {};
        for (const t of translations as Array<{ key?: string; translation?: string }>) {
            if (t?.key && t.translation) dict[t.key] = t.translation;
        }
        dictCache.set(translations, dict);   // built once per array, reused by every label
    }
    return dict;
}

function fill(text: string, params?: TParams): string {
    if (!params) return text;
    return text.replace(/\{(\w+)\}/g, (m, p) => (params[p] !== undefined ? String(params[p]) : m));
}

// the core: translation if it exists, otherwise the fallback, otherwise the key
export function translateFrom(translations: unknown, key: string, fallback?: string, params?: TParams): string {
    return fill(toDict(translations)[key] || fallback || key, params);
}

// non-reactive, for code outside components (toasts, helpers)
export const translate: TFunction = (key, fallback, params) =>
    translateFrom(Store.getState().app.translations, key, fallback, params);

// component: <T k="orders.title" fallback="Orders" />
export const T: React.FC<{ k: string; fallback?: string; params?: TParams }> = ({ k, fallback, params }) => {
    const text = useSelector((s: RootState) => translateFrom(s.app.translations, k, fallback, params));
    return <>{text}</>;
};

// hook: const t = useT(); t('orders.search', 'Search...')
export function useT(): TFunction {
    const translations = useSelector((s: RootState) => s.app.translations);
    return useCallback(
        (key, fallback, params) => translateFrom(translations, key, fallback, params),
        [translations]
    );
}

// class components: injects a `t` prop
export interface WithT { t: TFunction; }

export function withT<P extends WithT>(Component: React.ComponentType<P>) {
    function Wrapped(props: Omit<P, keyof WithT>) {
        const t = useT();
        return <Component {...(props as P)} t={t} />;
    }
    Wrapped.displayName = `withT(${Component.displayName ?? Component.name ?? 'Component'})`;
    return Wrapped;
}