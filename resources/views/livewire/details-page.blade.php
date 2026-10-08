@php
    $backgroundCss = \App\Support\AppBackground::css($company->settings['appBackground'] ?? null);
@endphp
<div>
    @push('scripts')
        <script>
            window.LaravelData = {
                code: "{{ $code }}",
                item: "{{ $item }}",
                page: "{{ $page }}",
                company: @json($company),
                type: "{{ @$type }}"
            };
        </script>
    @endpush

    @push('styles')
        @vite([
            'resources/sass/frontapp/details.scss'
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

    <script id="menuitem-data"  type="application/ld+json">
        {!! json_encode($item) !!}
    </script>
    
    <div id="app-navbar" wire:ignore wire:key="svelte-navbar-unique"></div>

    <div id="menu-details" wire:ignore></div>
    <div id="lang-chooser" class="language-list-container"></div>   
</div>