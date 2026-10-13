<script lang="ts">
	import StatusScreen from './StatusScreen.svelte';

	const {order} = $props();

	const title = 'We’re preparing your order.';
	const message = 'Your meal is being prepared. Sit back and relax.';
	const onDone: (() => void) | null = null;
	const orderNumber = '1042';
</script>

<StatusScreen
	label="Order Preparing"
	{title}
	{message}
	{orderNumber}
	{onDone}
	colors={{ from: '#f59e0b', via: '#d97706', to: '#b45309', blob: '#fde68a' }}
	accent="#d97706"
>
	{#snippet icon()}
		<!-- cooking pot with steam -->
		<svg
			viewBox="0 0 24 24"
			class="h-16 w-16"
			fill="none"
			stroke="currentColor"
			stroke-width="1.8"
			stroke-linecap="round"
			stroke-linejoin="round"
			aria-hidden="true"
		>
			<path d="M5 11h14v6a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3v-6Z" />
			<path d="M5 13H3M19 13h2" />
			<path class="steam steam-1" d="M9 8c-1.2-1.2 1.2-2.3 0-3.5" />
			<path class="steam steam-2" d="M12 8c-1.2-1.2 1.2-2.3 0-3.5" />
			<path class="steam steam-3" d="M15 8c-1.2-1.2 1.2-2.3 0-3.5" />
		</svg>
	{/snippet}
</StatusScreen>

<style>
	.steam {
		opacity: 0;
		animation: steam 2s ease-in-out 0.6s infinite;
	}
	.steam-2 {
		animation-delay: 1s;
	}
	.steam-3 {
		animation-delay: 1.4s;
	}

	@keyframes steam {
		0% {
			opacity: 0;
			transform: translateY(2px);
		}
		40% {
			opacity: 1;
		}
		100% {
			opacity: 0;
			transform: translateY(-3px);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.steam {
			animation: none;
			opacity: 1;
		}
	}
</style>