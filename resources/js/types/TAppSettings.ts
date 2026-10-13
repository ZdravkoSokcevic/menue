
export interface TAppSettings {
    isWebSocketEnabled: boolean | string;
}

export interface IAppSettingsResponseType {
    success: boolean;
    settings? : TAppSettings;
    reason?: string;

}