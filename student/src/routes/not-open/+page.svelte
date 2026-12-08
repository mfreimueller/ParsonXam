<script lang="ts">
	import { go } from '#lib/nav.js';
			import { onMount } from 'svelte';
	import Button from '#lib/components/Button.svelte';
	import Card from '#lib/components/Card.svelte';
	import { t } from '#lib/i18n.svelte.js';
	import { session } from '#lib/session.svelte.js';
	import { formatDateTime } from '#lib/time.js';

	const notice = session.flow.notice;

	onMount(() => {
		if (!notice) go('/', { replaceState: true });
	});

	function again() {
		session.clear();
		go('/');
	}
</script>

<svelte:head><title>{t('notOpen.title')} · ParsonXam</title></svelte:head>

{#if notice}
	<Card>
		<div class="center">
			<div class="icon primary" aria-hidden="true">⏲</div>
			<h1>{t('notOpen.title')}</h1>
			<p>{t('notOpen.body', { exam: notice.examTitle, when: formatDateTime(notice.opensAt ?? null) })}</p>
		</div>
		<Button variant="secondary" block onclick={again}>{t('notice.otherCode')}</Button>
	</Card>
{/if}

<style>
	.center {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 16px;
		text-align: center;
	}
	.icon {
		display: grid;
		place-items: center;
		width: 64px;
		height: 64px;
		border-radius: 50%;
		font-size: 30px;
	}
	.primary {
		background: var(--primary-soft);
		color: var(--primary);
	}
	h1 {
		font-size: 26px;
		font-weight: 700;
	}
	p {
		color: var(--text-muted);
		font-size: 15px;
		line-height: 1.5;
	}
</style>
