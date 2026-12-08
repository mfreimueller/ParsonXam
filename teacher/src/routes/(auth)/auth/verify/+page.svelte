<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import { api } from '#lib/api.js';
	import { auth, type Teacher } from '#lib/auth.svelte.js';
	import Button from '#lib/components/Button.svelte';
	import { errorMessage as messageFor } from '#lib/errors.js';
	import { t } from '#lib/i18n.svelte.js';

	let phase = $state<'checking' | 'expired' | 'invalid' | 'error'>('checking');
	let failure = $state<unknown>(null);

	onMount(async () => {
		// New links carry the token in the fragment (never sent to servers); links mailed earlier use ?token=.
		const hash = new URLSearchParams(window.location.hash.replace(/^#/, ''));
		const token = hash.get('token') ?? page.url.searchParams.get('token');
		// Drop it from the address bar and history right away.
		history.replaceState(history.state, '', window.location.pathname);
		if (!token) {
			phase = 'invalid';
			return;
		}
		try {
			const res = await api<{ expiresAt: string; teacher: Teacher }>('/teacher/auth/verify', {
				method: 'POST',
				body: { token },
				auth: false
			});
			auth.set(res.teacher);
			await goto('/classes', { replaceState: true });
		} catch (err) {
			const code = (err as { code?: string }).code;
			if (code === 'LINK_EXPIRED') phase = 'expired';
			else if (code === 'LINK_INVALID') phase = 'invalid';
			else {
				phase = 'error';
				failure = err;
			}
		}
	});
</script>

<svelte:head><title>{t('auth.verify.title')} · {t('app.name')}</title></svelte:head>

{#if phase === 'checking'}
	<p class="checking" role="status">{t('auth.verify.checking')}</p>
{:else if phase === 'expired'}
	<div class="icon warn" aria-hidden="true">⏲</div>
	<div class="head">
		<h1>{t('auth.verify.expiredTitle')}</h1>
		<p>{t('auth.verify.expiredText')}</p>
	</div>
	<Button block href="/login">{t('auth.verify.newLink')}</Button>
{:else if phase === 'invalid'}
	<div class="icon warn" aria-hidden="true">⏲</div>
	<div class="head">
		<h1>{t('auth.verify.invalidTitle')}</h1>
		<p>{t('auth.verify.invalidText')}</p>
	</div>
	<Button block href="/login">{t('auth.verify.newLink')}</Button>
{:else}
	<div class="head">
		<h1>{t('auth.verify.failedTitle')}</h1>
		<p>{messageFor(failure)}</p>
	</div>
	<Button block href="/login">{t('auth.verify.backToLogin')}</Button>
{/if}

<style>
	.checking {
		color: var(--text-muted);
		font-size: 15px;
	}
	.icon {
		display: grid;
		place-items: center;
		width: 56px;
		height: 56px;
		border-radius: 50%;
		font-size: 26px;
	}
	.warn {
		background: var(--warn-soft);
		color: var(--warn);
	}
	.head {
		display: flex;
		flex-direction: column;
		gap: 8px;
	}
	h1 {
		font-size: 30px;
		font-weight: 700;
	}
	.head p {
		color: var(--text-muted);
		font-size: 15px;
	}
</style>
