<script lang="ts">
	import StatusScreen from './StatusScreen.svelte';

	const {order} = $props();

	const title = 'Your order is ready.';
	const message = 'Thank you for waiting. Your meal is ready to be served.';
	const onDone: (() => void) | null = null;
	const orderNumber = '1042';
</script>

<StatusScreen
	label="Order Ready"
	{title}
	{message}
	{orderNumber}
	{onDone}
	colors={{ from: '#8b5cf6', via: '#7c3aed', to: '#6d28d9', blob: '#ddd6fe' }}
	accent="#7c3aed"
>
	{#snippet icon()}
		<!-- service bell -->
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
			<g class="dome">
				<path d="M4 17a8 8 0 0 1 16 0Z" />
				<path d="M12 9V7" />
				<circle cx="12" cy="6" r="1" />
			</g>
			<path d="M2.5 20h19" />
		</svg>
	{/snippet}
</StatusScreen>

<style>
	.dome {
		transform-origin: 12px 20px;
		animation: ring-bell 2.4s ease-in-out 0.8s infinite;
	}

	@keyframes ring-bell {
		0%,
		40%,
		100% {
			transform: rotate(0deg);
		}
		8% {
			transform: rotate(-9deg);
		}
		16% {
			transform: rotate(9deg);
		}
		24% {
			transform: rotate(-5deg);
		}
		32% {
			transform: rotate(3deg);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.dome {
			animation: none;
		}
	}
</style>