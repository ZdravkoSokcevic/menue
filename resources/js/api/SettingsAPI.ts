import Api from "./api";
import { Store } from "@/reducers/Store";
import { AxiosResponse } from "axios";
import { ICompanyTable, TTables } from "@/types/TCompanyTables";
import { IResponseItem } from "@/types/Api";
import { ICompanySettingsAPIResponseType, ICompanySettingsAxiosResponseType, TCompanySettings } from "@/types/TCompanySettings";
import { IAppSettingsResponseType, TAppSettings } from "@/types/TAppSettings";

class SettingsAPI extends Api
{
    static async getSettings(): Promise<ICompanySettingsAPIResponseType>
    {
        try {
            let response = await this.get('/api/company/settings', {}, {});
            if(response && response.data) {
                return {
                    success: true, 
                    settings: response.data
                };
            }
            
            return { 
                success: false, 
                settings: [] 
            };
        }catch(err) {
            // debugger;
            return { 
                success: false, 
                reason: (err as Error).cause as string 
            };
        }
    }

    static async saveCompanySettings(data: {}): Promise<ICompanySettingsAPIResponseType>
    {
        let reqData: any = {
            settings: data
        };
        try {
            let response: AxiosResponse<ICompanySettingsAxiosResponseType> = await this.post('/api/company/settings', reqData, {}, true);
            console.info(response);
            if(response && response.data)
                return { 
                    success:true, 
                    settings: response.data.settings 
                };
            return { 
                success:false, 
                settings: {} as TCompanySettings, 
                reason: 'Unexpected error occured' 
            }
        }catch(err: any) {
            const errorMessage = err?.response?.data?.message || (err as Error)?.message || 'An unexpected error occured';
            return { 
                success:false, 
                settings: {} as TCompanySettings, 
                reason: errorMessage
            }
        }
    }

    static async getAppSettings(): Promise<IAppSettingsResponseType>
    {
        try {
            let response = await this.get('/api/settings', {}, {});
            if(response && response.data) {
                return {
                    success: true, 
                    settings: response.data.settings
                };
            }
            
            return { 
                success: false, 
                settings: {} as TAppSettings
            };
        }catch(err) {
            // debugger;
            return { 
                success: false, 
                reason: (err as Error).cause as string 
            };
        }
    }

    static async saveSettings(data: {}): Promise<IAppSettingsResponseType>
    {
        // let reqData: any = {
        //     settings: data
        // };
        // debugger;
        try {
            let response: AxiosResponse<IAppSettingsResponseType> = await this.post('/api/settings', data, {}, true);
            console.info(response);
            if(response && response.data)
                return { 
                    success:true, 
                    settings: response.data.settings 
                };
            return { 
                success:false, 
                settings: {} as TAppSettings, 
                reason: 'Unexpected error occured' 
            }
        }catch(err: any) {
            const errorMessage = err?.response?.data?.message || (err as Error)?.message || 'An unexpected error occured';
            return { 
                success:false, 
                settings: {} as TAppSettings, 
                reason: errorMessage
            }
        }
    }
}

export default SettingsAPI;