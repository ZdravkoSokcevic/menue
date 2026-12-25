import Echo from 'laravel-echo';
import Pusher from 'pusher-js';
import { Store } from './reducers/Store';

const token = Store.getState().user.token ?? '';

(window as any).Pusher = Pusher;

export const echo = new Echo({
    broadcaster: 'reverb',
    key: import.meta.env.VITE_REVERB_APP_KEY,
    wsHost: import.meta.env.VITE_REVERB_HOST,
    wsPort: Number(import.meta.env.VITE_REVERB_PORT ?? 80),
    wssPort: Number(import.meta.env.VITE_REVERB_PORT ?? 443),
    forceTLS: (import.meta.env.VITE_REVERB_SCHEME ?? 'https') === 'https',
    enabledTransports: ['ws', 'wss'],
    auth: {
        headers: {
            Authorization: `Bearer ${token}`,
            Accept: 'application/json',
        }
    }
})


console.log('#### Laravel echo settings #### ');
console.log(echo);
console.log('#### Laravel echo settings #### ');