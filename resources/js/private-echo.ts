import Echo from "laravel-echo";
import Pusher from "pusher-js";
import { Store } from "./reducers/Store";

let instance: Echo<'reverb'> | null = null;
let pending: Promise<Echo<'reverb'>> | null = null;
console.log('echo token:', Store.getState().user);

(window as any).Pusher = Pusher;

export function whenTokenReady(): Promise<string> {
	return new Promise((resolve) => {
		const check = (): boolean => {
			const s = Store.getState().user;
			if (s._persist?.rehydrated && s.token) {
				resolve(s.token);
				return true;
			}
			return false;
		};

		if (check()) return;
		const unsubscribe = Store.subscribe(() => {
            const token = Store.getState().user.token;
            debugger;
			if (check()) unsubscribe();
		});
	});
}

export async function getPrivateEcho() {
    await whenTokenReady();
    if(instance) return Promise.resolve(instance);

    if(!pending) {
        pending = whenTokenReady().then((token) => {
            instance = new Echo({
                broadcaster: 'reverb',
                key: import.meta.env.VITE_REVERB_APP_KEY,
                wsHost: import.meta.env.VITE_REVERB_HOST,
                wsPort: Number(import.meta.env.VITE_REVERB_PORT ?? 80),
                wssPort: Number(import.meta.env.VITE_REVERB_PORT ?? 443),
                forceTLS: (import.meta.env.VITE_REVERB_SCHEME ?? 'https') === 'https',
                enabledTransports: ['ws', 'wss'],
                authEndpoint: '/broadcasting/auth',
                auth: {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        Accept: 'application/json',
                    }
                }
            });

            return instance;
        })
    }

    return pending;
}

export function leavePrivateChannel(name: string) {
	instance?.leave(name);
}

export function resetPrivateEcho() {
    instance?.disconnect();
    instance = null;
    pending = null;
}

