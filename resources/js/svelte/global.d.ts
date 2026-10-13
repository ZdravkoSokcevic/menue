import { TCompany } from "@/types/TCompanies";

export {};

interface LaravelPayload {
    code: string;
    page: string;
    company: TCompany;
    type: string;
    appSettings: boolean | string;
}

declare global {
    interface Window {
        LaravelData: LaravelPayload;
        svelteInitialized: boolean;
    }
}