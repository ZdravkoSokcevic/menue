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
            type: "{{ @$type }}",
            appSettings: @json(config('settings'))
        };
    </script>
    @endpush

    @push('styles')
    @vite([
        'resources/sass/frontapp/home.scss',
        'resources/sass/frontapp/footer.scss',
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


    <div class="app-layout">

        <h1 class="text-center text-3xl font-bold my-6 text-gray-800">
            {{$company->name}}
        </h1>

        <!-- DISCOUNTS COMPONENT -->
        <script id="menu-discounts" type="application/ld+json">
            {!! json_encode($discountItems) !!}
        </script>
        <div class="discount-content" id="menudiscounts-component" wire:ignore></div>
        
        <!-- COMBOS COMPONENT -->
        <script id="menu-combos" type="application/ld+json">
            {!! json_encode($comboItems) !!}
        </script>
        <div class="combos-component" id="menucombos-component" wire:ignore></div>

        <!-- MENU ITEMS COMPONENT -->
        <script id="menu-data" type="application/ld+json">
            {!! json_encode($menuItems) !!}
        </script>
        <div class="main-content" id="menuitems-component" wire:ignore></div>

        <div id="lang-chooser" class="language-list-container"></div> 

        <div id="cart-button" class="cart-choose-button"></div>

        <!-- FOOTER ITEMS -->
        @include('components.footer', ['company' => $company])
    </div>


</div>