<script>
    import { globalState } from '../store.svelte.js';
    import Cart from './Cart.svelte'; // Simply import it here
    
    let isCartOpen = $state(false);

    const toggleLanguagesModal = () => {
        let opened = globalState.isLanguageModalOpened;
        globalState.setIsLanguageModalOpened(!opened);
    }

    const isLanguageChoosen = () => {
        // console.log(Object.keys(globalState.selectedLanguage).length);
        return Object.keys(globalState.selectedLanguage).length == 0;
    }
    const NAV_HEIGHT = '3.5 rem';
</script>
<!-- {globalState.company} -->

<header
  class="fixed inset-x-0 top-0 z-50 border-b border-gray-200 bg-white/90 backdrop-blur"
  style="padding-top: env(safe-area-inset-top)"
>
<nav class="mx-auto flex items-center navbar justify-between px-4" style="height: {NAV_HEIGHT}">
    <a href="/shorts/{globalState.code}" {...{'wire:navigate': true }}>
        <img src="/storage/{globalState.company.logo}" alt="{globalState.company.name}" class="logo"/>
    </a>
    
    <div class="nav-links">
        <a href="/shorts/{globalState.code}" wire:navigate>Home</a>
        <a href="/details?code={globalState.code}" wire:navigate>Details</a>
    </div>

    <div class="nav-actions">
        <button 
            style="padding: 5pt"
            class="action-btn"
            onclick={toggleLanguagesModal}
            aria-label="Language selection"
        >
            {#if (isLanguageChoosen()) == 1}
                <img src='/icons/translation.svg' alt="Missing photo" class="action-icon">
            {/if}
            {#if (isLanguageChoosen()) == 0}
                <span class="flag-icon">{globalState.selectedLanguage.flag}</span>
            {/if}
        </button>
        <button
            style="action-btn cart-btn" 
            onclick={() => isCartOpen = !isCartOpen}
            aria-label="Toggle cart"    
        >🛒</button>
        
    </div>
</nav>
</header>
{#if isCartOpen}
    <Cart closeCart={() => isCartOpen = false}/>
{/if}
<div aria-hidden="true" style="height: calc({NAV_HEIGHT} + env(safe-area-inset-top))"></div>
{#if globalState.currentPage != 'home' }

    <div>
        <button
            onclick={() => history.back()}
            {...{'wire:navigate': true }}
            class="inline-flex items-center gap-2 rounded-2xl border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-700 shadow-sm transition-all hover:-translate-x-1 hover:border-gray-300 hover:bg-gray-50 hover:shadow-md active:scale-95"
        >
            <svg
                xmlns="http://www.w3.org/2000/svg"
                class="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                stroke-width="2"
            >
                <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    d="M15 19l-7-7 7-7"
                />
            </svg>
            
            Back
        </button>
        
    </div>

{/if}
