const ROUTE_TITLES: Record<string, string> = {
    '/':            'Dashboard',
    '/users':       'Users',
    '/categories':  'Categories',
    '/orders':      'Orders',
    '/tables':      'Tables',
    '/rooms':       'Rooms',
    '/menu':        'Menu',
    '/discounts':   'Discounts',
    '/combos':      'Combos',
    '/allergens':   'Allergens',
    '/ingridients': 'Ingredients',
    '/extras':      'Extras',
    '/preferences': 'Preferences',
    '/settings':    'Settings',
    '/app-settings':'App Settings', 
}

export function getPageTitle(pathname: string): string 
{
    if(ROUTE_TITLES[pathname]) return ROUTE_TITLES[pathname];

    const base = '/' + pathname.split('/').filter(Boolean)[0];
    return ROUTE_TITLES[base] ?? '';
}