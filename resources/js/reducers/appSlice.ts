import {TCompany, TCompaniesArr} from "@/types/TCompanies";
import { ICountry } from "@/types/TCountries";
import { ICurrency } from "@/types/TCurrencies";
import { ILanguage } from "@/types/TLanguages";
import { TTranslations } from "@/types/Translations";
// import TComp from "@/types/TCompanies";

import {createSlice, PayloadAction} from "@reduxjs/toolkit"

export const appSlice = createSlice({
    name: 'app',
    initialState: {
        refreshKey: Math.random(),
        animationRefreshKey: Math.random(),
        isLoading: false,
        defaultCompany: { } as TCompany,
        translations: [] as TTranslations,
        settings: {
            theme: '',
            style: '',
            useModals: true,
            isWebSocketEnabled: true,
        },
        // admin panel language
        language: '' as string,
    },
    reducers: {
        animatedRefresh(state, action) {
            state.animationRefreshKey = Math.random();
        },
        setDefaultCompany(state, action: PayloadAction<TCompany>) {
            console.log('setDefaultCompany');
            console.log(action.payload);
            console.log('setDefaultCompany');
            state.defaultCompany = action.payload;
        },
        removeDefaultCompany(state,action) {
            console.log('removeDefaultCompany');
            state.defaultCompany = {} as TCompany 
        },
        setLanguage(state, action) {
            state.language = action.payload;
        },
        enableLoading(state, action) {
            state.isLoading = true;
            // setTimeout(() => {
            //     // 10s loading
            //     // We need to disable it after
            //     state.isLoading = false;
            // }, 10000);
        },
        disableLoading(state, action) {
            state.isLoading = false;
        },
        enableModals(state, action) {
            state.settings.useModals = true;
        },
        disableModals(state, action) {
            state.settings.useModals = false;
        },
        // setAppSettins(state, action) {
        //     state.settings = action.payload;
        // },
        setIsWebSocketEnabled(state, action) {
            state.settings.isWebSocketEnabled = action.payload.value;
        },
        setTranslations(state, action: PayloadAction<TTranslations>)
        {
            state.translations = action.payload;
        }
    }
})

export const {  
    animatedRefresh,
    setDefaultCompany,
    removeDefaultCompany,
    enableLoading,
    disableLoading,
    enableModals,
    disableModals,
    setIsWebSocketEnabled,
    setTranslations
} = appSlice.actions;

export default appSlice.reducer;