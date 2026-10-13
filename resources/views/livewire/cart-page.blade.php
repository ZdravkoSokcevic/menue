@php
    $backgroundCss = \App\Support\AppBackground::css($company->settings['appBackground'] ?? null);
@endphp
<div>
    @push('scripts')
        <script>
            window.LaravelData = {
                code: "{{ $code }}",
                page: "{{ $page }}",
                company: @json($company),
                appSettings: @json(config('settings'))
            };
        </script>
    @endpush

    @push('styles')
        @vite([
            'resources/sass/frontapp/cart.scss'
        ])
        <style>
            :root {
                --app-background: {!! $backgroundCss !!}
            }
            body {
                background: var(--app-background);
            }
        </style>
    @endpush
    
    <div id="app-navbar" wire:ignore wire:key="svelte-navbar-unique" class="mb-15"></div>

    <div id="cart-details" wire:ignore></div>  
    <div id="lang-chooser" class="language-list-container"></div> 
</div>