import { TServerTranslations, TServerUpdatePost, TServerUpdateTranslations, TTranslations } from "@/types/Translations";
import Api from "./api";
import { AxiosResponse } from "axios";
import { showToast } from "@/helpers/Toast";

class TranslationsAPI extends Api
{

    static async getAdminAll(): Promise<TServerTranslations>
    {
        let translations: TServerTranslations = {} as TServerTranslations;
        try {
            const response: AxiosResponse<TServerTranslations> = await this.get('api/app_all_admin_translations', {}, {});
            if(response && response.data) 
                translations = response.data;
        }catch(err) {
            return Promise.resolve({translations: []});
        } finally {
            return Promise.resolve(translations);
        }
    }

    static async getAll(): Promise<TServerTranslations>
    {
        let translations: TServerTranslations = {} as TServerTranslations;
        try {
            const response: AxiosResponse<TServerTranslations> = await this.get('api/app_translations_admin', {}, {});
            if(response && response.data) 
                translations = response.data;
        }catch(err) {
            return Promise.resolve({translations: []});
        } finally {
            return Promise.resolve(translations);
        } 
    }

    static async update(data: TServerUpdatePost): Promise<boolean>
    {
        try {
            const response: AxiosResponse<TServerUpdateTranslations> = await this.post('/api/app_translations', data, {});
            if(response && response.data.success == true)
                return Promise.resolve(true);
            else {
                showToast.error(response.data.message);
                return Promise.resolve(false);
            }
        }catch(err) {
            return Promise.resolve(false);
        }
    }
}

export default TranslationsAPI;