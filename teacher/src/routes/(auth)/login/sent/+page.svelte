<script lang="ts">
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import { api } from '#lib/api.js';
	import Button from '#lib/components/Button.svelte';
	import { errorMessage } from '#lib/errors.js';
	import { i18n, t } from '#lib/i18n.svelte.js';

	const email = $derived(page.url.searchParams.get('email') ?? '');
	const COOLDOWN = 45;

	let seconds = $state(COOLDOWN);
	let message = $state<string | null>(null);
	let resending = $state(false);

	onMount(() => {
		const id = setInterval(() => {
			if (seconds > 0) seconds -= 1;
		}, 1000);
		return () => clearInterval(id);
	});

	async function resend() {
		resending = true;
		message = null;
		try {
			await api('/teacher/auth/request-link', { method: 'POST', body: { email, locale: i18n.locale }, auth: false });
			seconds = COOLDOWN;
			message = t('auth.sent.resent');
		} catch (err) {
			message = errorMessage(err);
		} finally {
			resending = false;
		}
	}

	const label = $derived(
		seconds > 0 ? t('auth.sent.resendIn', { s: String(seconds).padStart(2, '0') }) : t('auth.sent.resend')
	);
</script>

<svelte:head><title>{t('auth.sent.title')} · {t('app.name')}</title></svelte:head>

<div class="icon" aria-hidden="true">✉</div>
<div class="head">
	<h1>{t('auth.sent.title')}</h1>
	<p>
		{t('auth.sent.before')}<strong>{email || t('auth.sent.yourAddress')}</strong>{t('auth.sent.after')}
	</p>
</div>
<p class="tip">{t('auth.sent.spam')}</p>
<div class="actions">
	<Button variant="secondary" block disabled={seconds > 0} loading={resending} onclick={resend}>{label}</Button>
	<Button variant="ghost" block href="/login">{t('auth.sent.different')}</Button>
</div>
<p class="status" role="status">{message ?? ''}</p>

<style>
	.icon {
		display: grid;
		place-items: center;
		width: 56px;
		height: 56px;
		border-radius: 50%;
		background: var(--primary-soft);
		color: var(--primary);
		font-size: 26px;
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
	.tip {
		padding: 14px;
		border-radius: 10px;
		background: var(--surface-alt);
		color: var(--text-muted);
		font-size: 13px;
	}
	.actions {
		display: flex;
		flex-direction: column;
		gap: 10px;
	}
	.status {
		min-height: 1.5em;
		color: var(--text-muted);
		font-size: 13px;
	}
</style>
