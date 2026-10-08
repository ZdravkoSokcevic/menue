export enum MenuItemAppearanceGridType {
    Single = "single",
    Double = "double"
}

export enum MenuItemAppearanceType {
    Clean = "clean",
    Compact = "compact"
}

export enum OrderCardButtonStyle {
    Compact = 'plus-button',
    Button = 'bottom-button'
}

export type BACKGROUND_PRESET_ID = 'plain' | 'dots' | 'waves' | 'pale' | 'floor' | 'custom';
export const BACKGROUND_IDS: BACKGROUND_PRESET_ID[] = ['plain', 'dots', 'waves', 'pale', 'floor', 'custom'] as const;
export type BackgroundOption =
  | { id: BACKGROUND_PRESET_ID; label: string; kind: 'tile'; src: string; tileSize: number; color?: string }
  | { id: BACKGROUND_PRESET_ID; label: string; kind: 'cover'; src: string };

export interface TCompanySettings {
    theme?: string;
    actionType?: ''; // modal or page
    menuItemsAppearanceGrid? : MenuItemAppearanceGridType; 
    menuItemsAppearance?: MenuItemAppearanceType;
    selectedOrderCardButtonStyle: OrderCardButtonStyle;
    appBackground?: BackgroundOption;
}

export interface ICompanySettingsAxiosResponseType {
    settings? : TCompanySettings | Array<TCompanySettings>;
}

export interface ICompanySettingsAPIResponseType
{
    success: boolean;
    settings? : Array<TCompanySettings> | TCompanySettings;
    reason?: string;
}