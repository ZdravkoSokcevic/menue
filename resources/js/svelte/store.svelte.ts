// resources/js/data.svelte.js

import { persisted } from 'svelte-persisted-store';
import { get } from 'svelte/store'
import { getComboPrice, getDiscountPrice, isCombo, isDiscount, isMenuItem } from './functions';
import { CartItemType, ICart, TCart } from "@/svelte/types/TCart";
import { TCompany } from '@/types/TCompanies';
import { TAppSettings } from '@/types/TAppSettings'
import { IAPILanguage, ILanguage, TAPILanguages, TLanguages } from '@/types/TLanguages';
import {TMenu} from '@/types/Menu';
import {IIngridient} from '@/types/Ingridient';
import {IAllergen} from '@/types/Allergen';
import {IDiscount} from '@/types/Discount';
import {ICombo} from '@/types/Combo';
import { IPrice } from '@/types/Prices';
import AppSettings from '@/pages/admin/AppSettings';

interface AppPreferences {
    cart: TCart;
    code: string;
    page: string;
    company: TCompany;
    languages?: TAPILanguages;
    selectedLanguage: IAPILanguage;
    appSettings: TAppSettings;
}

interface IGlobalState {
    code: string;
    items: TCart;
    cartModalSelectedItem: CartItemType;
    cartDiscountModalSelectedItem : CartItemType | null;
    cartComboModalSelectedItem: CartItemType | null;
    currentOrder: string;
    currentOrderStatus?: number;
    currentPage?: string;
    languages: TAPILanguages;
    selectedLanguage?: IAPILanguage;
    isLanguageModalOpened: boolean;
    type: string;
    company?: TCompany;
    appSettings: TAppSettings;
    setLanguages: Function;
    setCode: Function;
    setCurrentPage: Function;
    setCompany: Function;
    setType: Function;
    setCartModalSelectedItem: Function;
    setSelectedLanguage: Function;
    setIsLanguageModalOpened: Function;
    getNameTranslation: Function;
    getDescriptionTranslation: Function;
    getDiscountNameTranslation: Function;
    getDiscountDescriptionTranslation: Function;
    getComboNameTranslated: Function;
    getComboDescriptionTranslated: Function;
    getComboItemDescriptionTranslation: Function;
    setCartDiscountSelectedItem: Function;
    setCartComboSelectedItem: Function;
    setAppSettings: Function;
    setCurrentOrderStatus: Function;
}

export const appPreferences = persisted<AppPreferences>('preferences', {
    cart: [] as TCart,
    code: '',
    page: '',
    company: {} as TCompany,
    appSettings: {} as TAppSettings,
    languages: [],
    selectedLanguage: {} as IAPILanguage
})
export const addWholeItemsToPersistedStore  = (cartItems: TCart) => {
    
    appPreferences.update(state => ({
        ...state,
        cart: cartItems 
    }));
}

export const removeAllItemsFromPersistedStore = () => {
    appPreferences.update(state => ({
        ...state,
        cart: [] as TCart
    }));
}

export const addCodeToPersistedStore = (code: string) => {
    appPreferences.update(state => ({
        ...state,
        code: code
    }));
}

export const addPageToPersisted = (page: string) => {
    appPreferences.update(state => ({
        ...state,
        page: page
    }));
}

export const addLanguagesToPersisted = (languages: TAPILanguages) => {
    appPreferences.update(state => ({
        ...state,
        languages
    }))
}

export const addCompanyToPersisted = (company: TCompany) => {
    appPreferences.update(state => ({
        ...state,
        company
    }));
}

export const addSelectedLanguageToPersisted = (language: IAPILanguage) => {
    appPreferences.update(state => ({
        ...state,
        selectedLanguage: language
    }))
}

export const addAppSettingsToPersisted = (appSettings: TAppSettings) => {
    appPreferences.update(state => ({
        ...state,
        appSettings: appSettings
    }));
}

// import { writable } from 'svelte/store';
// import { browser } from '$app/environment';
// const cartItems = browser ? localStorage.getItem('cart') || [] : [];
// const myStore = writable(cartItems);
// if(browser) {
//     myStore.subscribe(value => {
//         localStorage.setItem('cart', value);
//     })
// }

export const globalState: IGlobalState = $state({
    code: get(appPreferences).code || '',
    appSettings: get(appPreferences).appSettings || {} as TAppSettings,
    items: [],
    cartModalSelectedItem: {} as CartItemType,
    cartDiscountModalSelectedItem: {} as CartItemType,
    cartComboModalSelectedItem: {} as CartItemType,
    currentOrder: '',
    currentOrderStatus: -1,
    currentPage: '',
    languages: get(appPreferences).languages || [],
    selectedLanguage: get(appPreferences).selectedLanguage || {},
    isLanguageModalOpened: false as boolean,
    // for details page type
    type: '',
    company: {} as TCompany,
    setCartModalSelectedItem(item: CartItemType) {
        this.cartModalSelectedItem = item;
    },
    setCartDiscountSelectedItem(item: CartItemType | null) {
        this.cartDiscountModalSelectedItem = item as CartItemType;
    },
    setCartComboSelectedItem(item: CartItemType) {
        this.cartComboModalSelectedItem = item;
    },
    // This allows you to set the code from anywhere (Blade or Svelte)
    setCode(newCode: string) {
        this.code = newCode;
        addCodeToPersistedStore(newCode);
    },
    setCompany(company: TCompany) {
        this.company = company;
        addCompanyToPersisted(company)
    },
    setAppSettings(appSettings: TAppSettings) {
        this.appSettings = appSettings;
        addAppSettingsToPersisted(appSettings);
    },
    setCurrentOrder(id: string) {
        this.currentOrder = id;
    },
    setCurrentOrderStatus(status: number | string) {
        this.currentOrderStatus = status as number;
    },
    setCurrentPage(page: string) {
        // debugger;
        this.currentPage = page;
        addPageToPersisted(page);
    },
    setType(type: string) {
        this.type = type;
    },
    // get currentPage() {
    //     // this.currentPage = get('persisted').page;
    //     return get(appPreferences).page
    // },
    setLanguages(data: TAPILanguages) {
        addLanguagesToPersisted(data);
        this.languages = data;
    },
    setSelectedLanguage(language: IAPILanguage) {
        addSelectedLanguageToPersisted(language);
        this.selectedLanguage = language;
    },
    setIsLanguageModalOpened(value: boolean) {
        this.isLanguageModalOpened = value;
    },
    getNameTranslation(item: TMenu) {
        let code = (globalState.selectedLanguage && globalState.selectedLanguage.language) ? globalState.selectedLanguage.language.code : null;
        if(!code)
            return item.name;
        if(item.translations && item.translations[code] && item.translations[code].name)
            return item.translations[code].name;
        else return item.name;
    },
    getDescriptionTranslation(item: TMenu) {
        let code = (globalState.selectedLanguage && globalState.selectedLanguage.language) ? globalState.selectedLanguage.language.code : null;
        if(!code)
            return item.name;
        if(item.translations && item.translations[code] && item.translations[code].description)
            return item.translations[code].description;
        else return item.description;
    },
    getDiscountNameTranslation(item: IDiscount) {
        let code = (globalState.selectedLanguage && globalState.selectedLanguage.language) ? globalState.selectedLanguage.language.code : null;
        if(!code)
            return item?.menu?.name;

        let menu = item.menu;
        let translations = menu?.translations

        if(menu && code && translations && translations[code] && translations[code].name)
            return translations[code].name;

        else return item.menu?.name;
    },
    getDiscountDescriptionTranslation(item: IDiscount) {
        let code = (globalState.selectedLanguage && globalState.selectedLanguage.language) ? globalState.selectedLanguage.language.code : null;
        if(!code)
            return item?.menu?.description;

        let menu = item.menu;
        let translations = menu?.translations

        if(menu && translations && translations[code] && translations[code].description)
            return translations[code].description;

        else return item.menu!.description;
    },
    getComboNameTranslated(item: ICombo) {
        let str = '';
        let code = (globalState.selectedLanguage && globalState.selectedLanguage.language) ? globalState.selectedLanguage.language.code : null;
        if(code == null)
            code = '';
        if(item.items)
        {
            item.items.map((comboItem, index) => {
                // fetchTranslation if exists
                let itemName = comboItem.menu?.name;
                let itemMenu = comboItem.menu;
                let translations = itemMenu?.translations;
                let itemNameTranslation = (itemMenu && translations && translations[code] && translations[code].name) ? translations[code].name : itemName;

                str += ' ' + itemNameTranslation;
                if(index < item.items!.length -1)
                    str += ' +';
            })
        }
        return str;
    },
    getComboDescriptionTranslated(item: ICombo) {
        let str = '<ul class="list-disc">';
        let code = (globalState.selectedLanguage && globalState.selectedLanguage.language) ? globalState.selectedLanguage.language.code : null;
        code = (code == null) ? '' : code;
        if(item.items)
        {
            item.items.map((comboItem, index) => {
                // fetchTranslation if exists
                let itemName = comboItem.menu?.description;
                let itemMenu = comboItem.menu;
                let translations = itemMenu?.translations;
                let itemNameTranslation = (itemMenu && translations && translations[code] && translations[code].description) ? translations[code].description : itemName;

                str += '<li>' + itemNameTranslation + '</li>';
                if(index < item.items!.length -1)
                    str += '';
            })
        }
        str += '</ul>';
        return str;
    },
    getComboItemDescriptionTranslation(item: ICombo) {
        // debugger;
        let str = '';
        let code = (globalState.selectedLanguage && globalState.selectedLanguage.language) ? globalState.selectedLanguage.language.code : null;
        // if(!code)
        code = (code == null) ? '' : code;

        if(item.items)
        {
            item.items.map((comboItem, index) => {
                // fetchTranslation if exists
                let itemName = comboItem.menu?.description;
                let itemMenu = comboItem.menu;
                let translations = itemMenu?.translations;
                let itemNameTranslation = (itemMenu && translations && translations[code] && translations[code].description) ? translations[code].description : itemName;

                str +=  itemNameTranslation;
                if(index < item.items!.length -1)
                    str += '';
            })
        }
        str += '';
        return str;

        // let menu = item.menu;
        // let translations = menu?.translations

        // if(menu && translations && translations[code] && translations[code].description)
        //     return translations[code].description;

        // else return item.menu.description;
    },

    // add data to cart:
});

export const cart = $state({
    items: get(appPreferences).cart || [],
    add(newCartItem: ICart) {
        const newItem = newCartItem.item;
        console.log('#### ADD CART ITEM ####');
        console.log(newItem);
        console.log('#### /ADD CART ITEM #####')
        console.log('### NEW CART ITEM ###')
        console.log(newCartItem);
        console.log('### /NEW CART ITEM ###');
        // Check if item already exists in cart
        const existingItem = this.items.find(i =>
            i.id === newItem.id &&
            i.selectedPortion?.id === newCartItem.selectedPortion?.id &&
            i.specialOccasion === newCartItem.specialOccasion &&
            newCartItem.cartType == 'menu-item'
        );
        
        if (existingItem) {
            existingItem.quantity += newCartItem.quantity;
        } else {
            // Add new item with quantity 1
            this.items.push({ 
                item: newItem, 
                quantity: newCartItem.quantity, 
                selectedPortion: newCartItem.selectedPortion,
                extras: newCartItem.extras,
                preferences: newCartItem.preferences,
                cartType: 'menu-item',
                specialOccasion: newCartItem.specialOccasion,
                total: newCartItem.total,
                id: newItem.id
            });
            addWholeItemsToPersistedStore(this.items);
        }
    },
    addDiscount(newDiscountItem: ICart) {
        const newItem = newDiscountItem.item;
        const existingItem = this.items.find(i =>
            i.id === newItem.id &&
            i.selectedPortion?.id === newDiscountItem.selectedPortion?.id &&
            i.specialOccasion === newDiscountItem.specialOccasion &&
            newDiscountItem.cartType == 'discount-item'
        );

        if (existingItem) {
            existingItem.quantity += newDiscountItem.quantity;
        } else {
            // Add new item with quantity 1
            this.items.push({ 
                item: newItem, 
                quantity: newDiscountItem.quantity, 
                selectedPortion: newDiscountItem.selectedPortion,
                extras: newDiscountItem.extras,
                preferences: newDiscountItem.preferences,
                cartType: 'discount-item',
                specialOccasion: newDiscountItem.specialOccasion,
                total: newDiscountItem.total,
                id: newDiscountItem.id
            });
            addWholeItemsToPersistedStore(this.items);
        }
    },

    addCombo(newComboItem: ICart) {
        const newItem = newComboItem.item;
        const existingItem = this.items.find(i =>
            i.id === newItem.id &&
            i.specialOccasion === newComboItem.specialOccasion &&
            newComboItem.cartType == 'combo-item'
        );

        if (existingItem) {
            existingItem.quantity += newComboItem.quantity;
        } else {
            // Add new item with quantity 1
            this.items.push({ 
                item: newItem, 
                quantity: newComboItem.quantity, 
                selectedPortion: undefined,
                extras: newComboItem.extras,
                preferences: newComboItem.preferences,
                cartType: 'combo-item',
                specialOccasion: newComboItem.specialOccasion,
                total: newComboItem.total,
                id: newComboItem.id
            });
            addWholeItemsToPersistedStore(this.items);
        }
    },

    removeAll() {
        this.items = [];
        removeAllItemsFromPersistedStore();
    },

    remove(id: string) {
        this.items = this.items.filter(i => i.id !== id);
        addWholeItemsToPersistedStore(this.items);
    },

    get total() {
        // Here needs to observe extras, and prices
        let total = 0;
        this.items.map((item) => {
            let totalBase = 0;
            let totalExtra = 0;
            // need to match combos and discounts
            if(item.cartType == 'menu-item')
                totalBase = (
                    item && 
                    item.selectedPortion && 
                    item.selectedPortion.prices
                ) ? (item.selectedPortion.prices as IPrice).price as number : 0;
            else if(item.cartType == 'discount-item') {
                let discountItem = item.item as IDiscount;
                totalBase = getDiscountPrice(discountItem) as number;
            }else if(item.cartType == 'combo-item') {
                let comboItem = item.item as ICombo;
                totalBase = getComboPrice(comboItem) as number;
            }

            total += (totalBase * item.quantity);

            item.extras && item.extras.map((extra) => {
                if(extra && extra.prices && extra.prices[0] && extra.prices[0].price)
                    totalExtra += extra.prices[0].price;
            })
            total += (totalExtra * item.quantity);
        })
        return total;
    },

    totalSingle(searchedItem: CartItemType) {
        let total = 0;
        this.items.map((item) => {
                if(searchedItem.id == item.id) {
                    console.log('TOTAL SINGLE ITEM');
                    console.log(item)
                    console.log('///TOTAL SINGLE ITEM')
                let totalBase = 0;
                let totalExtra = 0;
                // need to match combo and discount
                if(item.cartType == 'menu-item') {
                    totalBase = (
                        item && 
                        item.selectedPortion && 
                        item.selectedPortion.prices && 
                        (item.selectedPortion.prices as IPrice).price
                    ) ? (item.selectedPortion.prices as IPrice).price : 0;
                }else if (item.cartType == 'discount-item') {
                    let discountItem = item.item as IDiscount
                    totalBase = getDiscountPrice(discountItem) as number;
                }else if (item.cartType == 'combo-item') {
                    let comboItem = item.item as ICombo;
                    totalBase = getComboPrice(comboItem) as number;
                }
                total += (totalBase * item.quantity);
                item.extras && item.extras.map((extra) => {
                    if(extra && extra.prices && extra.prices[0] && extra.prices[0].price)
                        totalExtra += extra.prices[0].price;
                })
                total += (totalExtra * item.quantity);   
            }
        })

        return total;
    },

    increase(id: string) {
        this.items.map((item, index) => {
            if(item.id == id) {
                cart.items[index] = {
                    ...cart.items[index],
                    quantity: cart.items[index].quantity + 1
                }
                cart.items = cart.items;
            }
        })
    },

    decrease(id: string) {
        this.items.map((item, index) => {
            if(item.id == id && cart.items[index].quantity > 0) {
                cart.items[index] = {
                    ...cart.items[index],
                    quantity: cart.items[index].quantity - 1
                }
                cart.items = cart.items;
            }
        })
    },

    get itemCount() {
        return this.items.reduce((sum: number, item: ICart) => sum + item.quantity, 0);
    },

    get getItems() {
        return get(appPreferences).cart;
    },

    getItemNameAndTranslation(item: ICart) {
        let type = item.cartType;
        // debugger;
        if(type == 'menu-item') {
            let menuItem = item.item as TMenu;
            return globalState.getNameTranslation(menuItem);
        }
        else if(type == 'discount-item') {
            let dItem = item.item as IDiscount;
            return globalState.getDiscountNameTranslation(dItem)
        }
        else if(type == 'combo-item') {
            let cItem = item.item as ICombo;
            return globalState.getComboNameTranslated(cItem);
        }
    },

    getCorrectPicture(item: ICart): string | undefined {
        if(isMenuItem(item.item)) return `/storage/` + item.item.picture as string;
        if(isDiscount(item.item)) return `/storage/` + item.item.menu?.picture as string;
        if(isCombo(item.item)) return ``;
        return undefined;
    },

    getCorrectPrice(item: ICart) {

    },
    getAllergenCount(selectedMenuItem: ICart) {
        let allergensNumber = 0;
        this.items.map((item) => {
            const menuItem: TMenu = item.item as TMenu;
            if(selectedMenuItem.id == item.id) {
                menuItem.ingridients!.forEach((ingridient: IIngridient) => {
                    ingridient.allergens!.forEach((allergen: IAllergen) => {
                        allergensNumber++;
                    });
                });
            }
        });
        return allergensNumber;
    }
})