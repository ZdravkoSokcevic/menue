<script lang="ts">
	import StatusScreen from './StatusScreen.svelte';

	const {order} = $props();

	const title = 'Payment completed successfully.';
	const message = 'Thank you for your order. Enjoy your meal!';
	const onDone: (() => void) | null = null;
	const orderNumber = '1042';
</script>

<StatusScreen
	label="Order Completed"
	{title}
	{message}
	{orderNumber}
	{onDone}
	colors={{ from: '#10b981', via: '#059669', to: '#047857', blob: '#a7f3d0' }}
	accent="#059669"
	shouldShowCloseBtn={true}
>
	{#snippet icon()}
		<!-- check mark, drawn in -->
		<svg
			viewBox="0 0 52 52"
			class="h-16 w-16"
			fill="none"
			stroke="currentColor"
			stroke-width="4"
			stroke-linecap="round"
			stroke-linejoin="round"
			aria-hidden="true"
		>
			<path class="check" d="M14 27l8 8 16-17" />
		</svg>
	{/snippet}
</StatusScreen>

<style>
	.check {
		stroke-dasharray: 40;
		stroke-dashoffset: 40;
		animation: draw 0.5s ease-out 0.45s forwards;
	}

	@keyframes draw {
		to {
			stroke-dashoffset: 0;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.check {
			animation: none;
			stroke-dashoffset: 0;
		}
	}
</style>