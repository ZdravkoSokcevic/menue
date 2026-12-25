import { removeDefaultCompany, setDefaultCompany } from "@/reducers/appSlice";
import { Store } from "@/reducers/Store";
import Storage from "./Storage";
import TUser from "@/types/TUser";
import Api from "@/api/api";
import { ImageDownloadResponse } from "@/types/Media";
import { ADMIN_ROLE, AGENT_ROLE } from "@/types/Roles";
import { BackgroundOption } from "@/types/TCompanySettings";

class AppHelper
{
    static isAdmin(): boolean
    {
        const userSettings = Store.getState().user;
        const user: TUser = userSettings.user;
        const isLoggedIn: boolean = userSettings.isLoggedIn;
        return isLoggedIn &&
            user.role === ADMIN_ROLE
    }

    static isAdminOrAgent(): boolean
    {
        const userSettings = Store.getState().user;
        const user: TUser = userSettings.user;
        const isLoggedIn: boolean = userSettings.isLoggedIn;
        return isLoggedIn &&
            (
                user.role === ADMIN_ROLE ||
                user.role === AGENT_ROLE
            );
    }

    static getActiveCompanyId(): string | undefined
    {
        return Store.getState().app.defaultCompany?.id;
    }

    static async downloadImage(imageSrc: string): Promise<ImageDownloadResponse>
    {
        let img = await Api.get(imageSrc, {}, {});
        if(img && img.data) {
            const reader = new window.FileReader();
            reader.readAsDataURL(img.data);
            reader.onload = () => {
                const result = reader.result;
                return Promise.resolve(result);
                // document?.getElementById("img").setAttribute("src", reader.result);
            }; 
        }else return Promise.resolve(null);
    }

    // TODO: read from store to obtain default company currency
    static getDefaultCurrency(): string
    {
        return 'USD';
    }

    // TODO: read from store to obtain default weight
    static getDefaultWeightMeasurment(): string
    {
        return 'g';
    }

    // TODO: read from store to obtain default company language
    // TODO: upgrade: read first from user settings, and if not set, read from company
    static getLanguage(): string
    {
        return 'en';
    }

    static getTodayAtMidnight = () => {
        const today = new Date();
        today.setDate(today.getDate() - 1);
        today.setHours(0, 0, 0, 0);
        return today;
    };

    static backgroundToCss = (bg: BackgroundOption): string => {
    if (bg.kind === 'cover') {
        return `url("${bg.src}") center / cover no-repeat`;
    }

    // here bg is a tile
    const color = bg.color ?? 'transparent';
    if (!bg.src) return color;   // plain colour tile

    const size = bg.tileSize > 0 ? `${bg.tileSize}px` : 'auto';
    return `${color} url("${bg.src}") 0 0 / ${size} repeat`;
    };
}

export default AppHelper;