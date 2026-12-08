<script lang="ts">
	import { page } from '$app/state';
	import '../app.css';
	import LangSwitch from '#lib/components/LangSwitch.svelte';
	import Logo from '#lib/components/Logo.svelte';
	import favicon from '#lib/assets/favicon.svg';

	let { children } = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<title>ParsonXam</title>
</svelte:head>

<div class="page">
	{#if page.route.id !== '/exam'}
		<header>
			<Logo />
			<LangSwitch />
		</header>
	{/if}
	{@render children()}
	<!-- On the exam screen the switch sits at the very bottom, away from the pieces and the timer bar. -->
	{#if page.route.id === '/exam'}
		<footer><LangSwitch quiet /></footer>
	{/if}
</div>

<style>
	.page {
		display: flex;
		flex-direction: column;
		min-height: 100vh;
		min-height: 100dvh;
	}
	header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		height: 64px;
		padding: 0 32px;
		background: var(--surface);
		border-bottom: 1px solid var(--border);
	}
	footer {
		display: flex;
		justify-content: flex-end;
		margin-top: auto;
		padding: 8px 32px 16px;
	}
	@media (max-width: 600px) {
		footer {
			padding: 8px 16px 16px;
		}
		header {
			padding: 0 16px;
		}
	}
</style>
