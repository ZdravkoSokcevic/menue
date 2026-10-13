<script lang="ts">
	const {order} = $props();
	let orderNumber = $state(order.status);
	const title = 'Your order has been sent successfully.';
	const message = 'We’ve received your order and it will be reviewed shortly.';
	const onDone: (() => void) | null = null;
	if(!orderNumber)
		orderNumber = '1042';
</script>

<!-- STATUS 2: full screen, over the fixed navbar (z-50) -->
<section
	class="received fixed inset-0 z-[60] flex flex-col items-center justify-center overflow-hidden px-6 text-center text-white"
	style="padding-top: env(safe-area-inset-top); padding-bottom: env(safe-area-inset-bottom)"
	aria-live="polite"
>
	<!-- decorative light blobs -->
	<div class="blob blob-1" aria-hidden="true"></div>
	<div class="blob blob-2" aria-hidden="true"></div>

	<div class="relative flex flex-col items-center">
		<!-- icon: paper plane -->
		<div class="icon-pop relative mb-8 grid h-32 w-32 place-items-center">
			<span class="ring absolute inset-0 rounded-full bg-white/30" aria-hidden="true"></span>
			<span class="relative grid h-32 w-32 place-items-center rounded-full bg-white shadow-2xl">
				<svg
					viewBox="0 0 24 24"
					class="h-16 w-16 text-blue-500"
					fill="none"
					stroke="currentColor"
					stroke-width="1.8"
					stroke-linecap="round"
					stroke-linejoin="round"
					aria-hidden="true"
				>
					<path class="draw" d="m22 2-7 20-4-9-9-4Z" />
					<path class="draw" d="M22 2 11 13" />
				</svg>
			</span>
		</div>

		<p
			class="fade-up text-sm font-semibold uppercase tracking-[0.25em] text-white/80"
			style="animation-delay: 0.35s"
		>
			Order Received
		</p>

		<h1
			class="fade-up mt-3 max-w-md text-4xl font-black leading-tight sm:text-5xl"
			style="animation-delay: 0.45s"
		>
			{title}
		</h1>

		<p class="fade-up mt-4 max-w-sm text-lg text-white/85" style="animation-delay: 0.55s">
			{message}
		</p>

		<div
			class="fade-up mt-6 rounded-full bg-white/20 px-5 py-2 text-sm font-semibold backdrop-blur"
			style="animation-delay: 0.65s"
		>
			Order #{orderNumber}
		</div>

		{#if onDone}
			<button
				type="button"
				onclick={onDone}
				class="fade-up mt-8 rounded-full bg-white px-8 py-3 font-bold text-blue-700 shadow-lg transition active:scale-95"
				style="animation-delay: 0.75s"
			>
				Back to menu
			</button>
		{/if}
	</div>
</section>

<style>
	.received {
		background: linear-gradient(160deg, #3b82f6 0%, #2563eb 55%, #1d4ed8 100%);
	}

	.blob {
		position: absolute;
		border-radius: 9999px;
		background: #fff;
		filter: blur(60px);
		opacity: 0.3;
		pointer-events: none;
	}
	.blob-1 {
		width: 18rem;
		height: 18rem;
		top: -5rem;
		left: -5rem;
	}
	.blob-2 {
		width: 22rem;
		height: 22rem;
		bottom: -8rem;
		right: -6rem;
		background: #bfdbfe;
	}

	.icon-pop {
		animation: pop 0.6s cubic-bezier(0.2, 1.4, 0.4, 1) both;
	}
	.ring {
		animation: ring 2s ease-out 0.6s infinite;
	}
	.draw {
		stroke-dasharray: 70;
		stroke-dashoffset: 70;
		animation: draw 0.7s ease-out 0.45s forwards;
	}
	.fade-up {
		opacity: 0;
		animation: fade-up 0.6s ease-out forwards;
	}

	@keyframes pop {
		from {
			transform: scale(0.3);
			opacity: 0;
		}
		to {
			transform: scale(1);
			opacity: 1;
		}
	}
	@keyframes ring {
		0% {
			transform: scale(1);
			opacity: 0.6;
		}
		100% {
			transform: scale(1.7);
			opacity: 0;
		}
	}
	@keyframes draw {
		to {
			stroke-dashoffset: 0;
		}
	}
	@keyframes fade-up {
		from {
			opacity: 0;
			transform: translateY(14px);
		}
		to {
			opacity: 1;
			transform: none;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.icon-pop,
		.draw,
		.fade-up {
			animation: none;
			opacity: 1;
			stroke-dashoffset: 0;
		}
		.ring {
			display: none;
		}
	}
</style>