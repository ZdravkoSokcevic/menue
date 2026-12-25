<script lang="ts">
    import { globalState } from '@/svelte/store.svelte';
	import type { Snippet } from 'svelte';

	let closeHref = '/shorts/' + globalState.code;


	let {
		label,
		title,
		message,
		orderNumber,
		colors,
		accent,
		icon,
		onDone = null,
		shouldShowCloseBtn = false,
		onClose
	}: {
		label: string;
		title: string;
		message: string;
		orderNumber: string | number;
		colors: { from: string; via: string; to: string; blob: string };
		accent: string; // icon and button text color
		icon: Snippet;
		onDone?: (() => void) | null;
		shouldShowCloseBtn: boolean;
		onClose?: (() => void) | null;
	} = $props();
</script>

<!-- full screen, over the fixed navbar (z-50) -->
<section
	class="status fixed inset-0 z-[60] flex flex-col items-center justify-center overflow-hidden px-6 text-center text-white"
	style="--from: {colors.from}; --via: {colors.via}; --to: {colors.to}; --blob: {colors.blob}; padding-top: env(safe-area-inset-top); padding-bottom: env(safe-area-inset-bottom)"
	aria-live="polite"
>
	<!-- decorative light blobs -->
	<div class="blob blob-1" aria-hidden="true"></div>
	<div class="blob blob-2" aria-hidden="true"></div>

	{#if shouldShowCloseBtn }
		<a
			href={closeHref}
			{...{ 'wire:navigate': true }}
			onclick={onClose}
			aria-label="Close and go to the home page"
			class="fade-up absolute right-4 z-10 grid h-11 w-11 place-items-center rounded-full bg-white/20 text-white backdrop-blur transition active:scale-95"
			style="top: calc(env(safe-area-inset-top) + 1rem); animation-delay: 0.6s"
		>
			<svg
				viewBox="0 0 24 24"
				class="h-6 w-6"
				fill="none"
				stroke="currentColor"
				stroke-width="2.5"
				stroke-linecap="round"
				aria-hidden="true"
			>
				<path d="M6 6l12 12M18 6L6 18" />
			</svg>
		</a>
	{/if}

	<div class="relative flex flex-col items-center">
		<!-- icon -->
		<div class="icon-pop relative mb-8 grid h-32 w-32 place-items-center">
			<span class="ring absolute inset-0 rounded-full bg-white/30" aria-hidden="true"></span>
			<span
				class="relative grid h-32 w-32 place-items-center rounded-full bg-white shadow-2xl"
				style="color: {accent}"
			>
				{@render icon()}
			</span>
		</div>

		<p
			class="fade-up text-sm font-semibold uppercase tracking-[0.25em] text-white/80"
			style="animation-delay: 0.35s"
		>
			{label}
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
				class="fade-up mt-8 rounded-full bg-white px-8 py-3 font-bold shadow-lg transition active:scale-95"
				style="color: {accent}; animation-delay: 0.75s"
			>
				Back to menu
			</button>
		{/if}
	</div>
</section>

<style>
	.status {
		background: linear-gradient(160deg, var(--from) 0%, var(--via) 55%, var(--to) 100%);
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
		background: var(--blob);
	}

	.icon-pop {
		animation: pop 0.6s cubic-bezier(0.2, 1.4, 0.4, 1) both;
	}
	.ring {
		animation: ring 2s ease-out 0.6s infinite;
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
		.fade-up {
			animation: none;
			opacity: 1;
		}
		.ring {
			display: none;
		}
	}
</style>