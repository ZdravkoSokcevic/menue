import { defineConfig, loadEnv } from 'vite';
import laravel from 'laravel-vite-plugin';
import react from '@vitejs/plugin-react';
import { svelte} from '@sveltejs/vite-plugin-svelte';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, process.cwd(), '');
    return {
        plugins: [
            tailwindcss(),
            laravel({
                // buildDirectory: 'public/js',
                input: [
                    'resources/sass/app.scss',
                    // FRONTAPP ROUTES
                    'resources/sass/frontapp/tailwind.css',
                    'resources/sass/frontapp/app.scss',
                    'resources/sass/frontapp/home.scss',
                    'resources/sass/frontapp/footer.scss',
                    'resources/sass/frontapp/details.scss',
                    'resources/sass/frontapp/cart.scss',
                    'resources/sass/menu.scss',
                    'resources/sass/discounts.scss',
                    'resources/sass/menu_translation.scss',
                    // WEBSITE STYLES
                    'resources/sass/website/app.scss',
                    'resources/js/app.js', // React admin entry
                    'resources/js/svelte/App.ts', // Svelte entry
                    'resources/js/svelte/functions.ts', // Svelte functions
                    'resources/js/libs/alpine.js',
                ],
                refresh: false,
            }),
            react(),
            svelte({
                // force to check extensions .svelte
                extensions: ['.svelte']
            }),
        ],

        resolve: {
            alias: {
                '@': '/resources/js',
            },
        },

        build: {
            rollupOptions: {
                output: {
                    manualChunks: {
                        reactVendor: ["react", "react-dom"],
                        svelteVendor: ["svelte"]
                    }
                }
            },
            // outDir: './public/js'
        },
        css: {
            preprocessorOptions: {
                scss: {
                    api: 'modern-compiler',
                    silenceDeprecations: [
                        'color-functions',
                        'global-builtin',
                        'mixed-decls',
                        'import'
                    ]
                }
            }
        },
        server: {
            fs: {
                allow: ['..']
            },
            watch: {
                // Ignore everything EXCEPT .js and .ts files
                ignored: ['!**/*.js', '!**/*.ts', '**/*.php'],
            },
            cors: true,
            host: '0.0.0.0',
            // host: true, // Tells Vite to listen on all local network addresses
            // // strictPort: true,
            // port: 8080,
            hmr: {
                host: env.VITE_HMR_HOST,
                // port: 8080
            }
        },
        define: {
            _global: ({})
        }
    }
});
