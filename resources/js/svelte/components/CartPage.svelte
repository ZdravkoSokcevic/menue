<script lang="ts">
    import { onDestroy } from 'svelte';
    import { cart, globalState } from '../store.svelte.js';
    import Order from "../api/Order.js"
    import { getDiscountPrice } from '../functions';
    import PreparingOrder from './parts/order/PerparingOrder.svelte'
    import ReceivedOrder from './parts/order/ReceivedOrder.svelte';
    import ReadyOrder from './parts/order/ReadyOrder.svelte';
    import CompletedOrder from './parts/order/CompletedOrder.svelte';
    import type { ICombo } from '@/types/Combo.js';
    import type { IPrice } from '@/types/Prices.js';
    import type { IDiscount } from '@/types/Discount.js';
    import { echo } from '@/echo.js';
    import { string } from 'yup';

    // -1 - not ordered
    // 0 - ordered / unprocessed
    // 1 - ordered / processed
    // 2 - processed / finished
    // 3 - paid
    let orderStatus = $state(-1);
    let currentOrder = $state(null)
    let apiInteval = $state(Math.random());
    let pollTimer: ReturnType<typeof setInterval> | null = null;
    let settings = globalState.appSettings;
    // Echo listener
    let channelName: string | null = null;
    console.log(settings);
    // $: orderStatus = globalState.currentOrderStatus;
    // $: orderStatus = 3;
    // (setTimeout(() => {
    //     orderStatus = 3;
    // }), 1000)

    function applyStatus(raw: unknown) {
        const status = Number(raw);
        if (Number.isNaN(status)) return;
        orderStatus = status;                       // this is what the {#if} blocks read
        globalState.setCurrentOrderStatus(status);
    }

    function stopPolling() {
        if (pollTimer) {
            clearInterval(pollTimer);
            pollTimer = null;
        }
    }
    onDestroy(stopPolling);     

    const isTrue = (v: unknown) => v === true || v === 1 || v === '1' || v === 'true';

    async function checkStatus(slug: string) {
        const response = await Order.checkStatus(slug);
        if (response?.success) {
            applyStatus(response.status);
            if (orderStatus === 3) stopPolling();
        } else {
            console.log(response);
            stopPolling();
            alert('An error occured');
        }
    }

    function stopListening() {
        if(channelName) {
            echo.leave(channelName);
            channelName = null;
        }

    }

    async function listenToOrder(slug: string) {
        channelName = `orders.${slug}`;
        console.log('Listening channel: ' + channelName);
        echo.channel(channelName)
            .listen('.status.updated', (e: {
                slug: string,
                status:null
            }) => {
                console.log('Echo listener detected. New status: ' + e.status);
                applyStatus(e.status);
                if(e.status === 3) 
                    stopListening();
            });
        void checkStatus(slug);
    }
    // Stop listening right before app is unmounted
    onDestroy(stopListening);

    async function createOrder(e: Event) {
        e.preventDefault();
        e.stopPropagation();
        let items = cart.items;
        const dataItems = items.map((item) => {
            if(item.cartType == 'menu-item') {
                // extract extras ids
                // extract preferences ids
                let extrasIds: any[] = [];
                let preferencesIds: any[] = [];
                item.extras.map(extra => extrasIds.push(extra.id));
                item.preferences.map(preference => preferencesIds.push(preference.id));
                return {
                    menu_id: item.id,
                    portion_id: item.selectedPortion!.id,
                    quantity: item.quantity,
                    extras: extrasIds,
                    preferences: preferencesIds,
                    note: item.note,
                }
            }else if(item.cartType == 'discount-item') {
                let extrasIds: any[] = [];
                let preferencesIds: any[] = [];
                item.extras.map(extra => extrasIds.push(extra.id));
                item.preferences.map(preference => preferencesIds.push(preference.id));
                return {
                    discount_id: item.id,
                    portion_id: item.selectedPortion?.id,
                    extras: extrasIds,
                    preferences: preferencesIds,
                    quantity: item.quantity,
                    note: item.note
                }

            }else if(item.cartType == 'combo-item') {
                return {
                    combo_id: item.id,
                    quantity: item.quantity,
                    note: item.note
                }
            }
        });
        let data = {
            items: dataItems,
            qrCodeSlug: globalState.code
        }
        // debugger;

        const response = await Order.create(data);
        if (response?.success && response.data) {
            currentOrder = response.data;
            applyStatus(response.data.status ?? 0);     // 0 is a valid status, so use ?? and not a truthy check
            cart.removeAll();                           // once, not on every poll

            if (isTrue(globalState.appSettings.isWebSocketEnabled)) {
                // the socket listener must call applyStatus(newStatus)
                console.log('Listener started');
                listenToOrder(response.data.slug);
            } else {
                pollTimer = setInterval(() => checkStatus(response.data.slug), 1000);
            }
        }

    }
</script>

<div class="mx-auto max-w-5xl p-4 md:p-8">

    <h1 class="mb-6 text-2xl font-bold">Your Cart</h1>
    {#if cart.items.length > 0}

        <div class="space-y-6">

            {#each cart.items as item, i(i)}
                <div class="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">

                    <div class="flex gap-4">

                        {#if item.cartType != 'combo-item'}
                        <!-- IMAGE -->
                        <img
                            src={cart.getCorrectPicture(item)}
                            class="h-24 w-24 rounded-xl object-cover"
                            alt={cart.getItemNameAndTranslation(item)}
                        />
                        {/if}
                        {#if item.cartType == 'combo-item'}
                            <div class="relative aspect-[4/3] h-24 w-24 bg-gray-200 rounded-xl object-cover">
                                <div
                                    class="grid h-full w-full gap-0.5 rounded-xl object-cover"
                                    style="grid-template-columns: repeat({(item.item as ICombo).items.length || 1}, minmax(0, 1fr));"
                                >
                                    {#each (item.item as ICombo).items || [] as comboItem, imgIndex}
                                        <div class="relative h-full w-full overflow-hidden bg-gray-100">
                                            <img
                                                src={comboItem.menu?.picture ? `/storage/${comboItem.menu.picture}` : ""}
                                                alt={comboItem.menu?.name || "Combo item"}
                                                loading={imgIndex < 2 ? "eager" : "lazy"}
                                                decoding="async"
                                                class="h-full w-full object-cover"
                                            />
                                        </div>
                                    {/each}
                                </div>
                            </div>
                        {/if}

                        <!-- CONTENT -->
                        <div class="flex-1">

                            <div class="flex justify-between">
                                <h3 class="font-bold text-lg">{cart.getItemNameAndTranslation(item)}</h3>

                                <button
                                    onclick={() => cart.remove(item.id)}
                                    class="text-red-500 text-sm font-bold"
                                >
                                    Remove
                                </button>
                            </div>

                            <div class="mt-2 flex flex-wrap gap-2 text-sm">
                                <span class="bg-gray-100 px-2 py-1 rounded-full">
                                <!-- TODO: FIX PORTION -->
                                    <!-- Portion: {item.portionSize} -->
                                </span>

                            <div class="flex items-center gap-2">
                                <button onclick={() => cart.decrease(item.id)}>-</button>
                                <span>{item.quantity}</span>
                                <button onclick={() => cart.increase(item.id)}>+</button>
                            </div>
                            </div>

                            <!-- EXTRAS -->
                            {#if item.extras?.length}
                                <div class="mt-3 text-sm text-gray-500">
                                    Extras:
                                    {#each item.extras as extra}
                                        <div class="flex justify-between">
                                            <span>{extra.name}</span>
                                            <span>
                                                ${(extra.prices![0].price * item.quantity).toFixed(2)}
                                            </span>
                                        </div>
                                    {/each}
                                </div>
                            {/if}

                        </div>

                    </div>

                    <!-- PRICE SECTION -->
                    <div class="mt-4 flex justify-between border-t pt-3">

                        <div class="text-sm text-gray-500">
                            
                            {#if item.cartType == 'menu-item'}
                                    <span>{item.quantity} × {item && item.selectedPortion && (item.selectedPortion.prices as IPrice).price ? (item.selectedPortion.prices as IPrice).price : 0}</span>
                            {/if}

                            {#if item.cartType == 'discount-item'}
                                <span>{item.quantity} × ${getDiscountPrice(item.item as IDiscount)} each</span>
                            {/if}
                        </div>

                        <div class="font-bold">
                            <!-- {#if item.cartType == 'menu-item'} -->
                                ${cart.totalSingle(item.item).toFixed(2)}
                            <!-- {/if} -->
                            <!-- {#if item.cartType == 'discount-item'} -->
                                <!-- ${cart.totalDiscountSingle(item).toFixed(2)} -->
                            <!-- {/if} -->
                        </div>

                    </div>

                </div>
            {/each}

        </div>

        <!-- TOTAL -->
        <div class="mt-8 rounded-2xl border bg-gray-50 p-6">

            <div class="flex justify-between mb-4">
                <span class="text-gray-500 font-semibold">Total</span>
                <span class="text-2xl font-bold">${cart.total.toFixed(2)}</span>
            </div>

            {#if orderStatus == -1}
            <button
                {...{'wire:navigate': true }}
                onclick={createOrder}
                class="block w-full rounded-2xl bg-blue-600 py-4 text-center font-bold text-white hover:bg-blue-700 active:scale-95 transition"
            >
                Order
            </button>
            {/if}

        </div>

    {:else}

        <!-- EMPTY STATE -->
        <div class="flex flex-col items-center justify-center text-center py-20">
            <span class="text-5xl mb-4">🛒</span>
            <p class="text-gray-400 italic">Your cart is empty</p>

            <a
                href="/"
                {...{'wire:navigate': true }}
                class="mt-4 text-blue-600 font-bold"
            >
                Go back to menu
            </a>
        </div>

    {/if}

    {#if orderStatus == 0}
        <ReceivedOrder 
            order={currentOrder}
        />
    {/if}

    {#if orderStatus == 1}
        <PreparingOrder 
            order={currentOrder}
        />
    {/if}

    {#if orderStatus == 2}
        <ReadyOrder 
            order={currentOrder}
        />
    {/if}

    {#if orderStatus == 3}
        <CompletedOrder 
            order={currentOrder}
        />
    {/if}

</div>