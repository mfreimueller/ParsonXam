<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { api } from '#lib/api.js';
	import Button from '#lib/components/Button.svelte';
	import TextField from '#lib/components/TextField.svelte';
	import { errorMessage } from '#lib/errors.js';
	import { i18n, t, type MessageKey } from '#lib/i18n.svelte.js';

	let email = $state('');
	let error = $state<string | null>(null);
	let sending = $state(false);

	// Set when a single-sign-on round trip ended back here with an error code.
	const SSO_ERRORS: Record<string, MessageKey> = {
		NOT_REGISTERED: 'auth.login.NOT_REGISTERED',
		ACCOUNT_DISABLED: 'auth.login.ACCOUNT_DISABLED'
	};
	const code = page.url.searchParams.get('error');
	const ssoError = $derived(
		code ? t(Object.hasOwn(SSO_ERRORS, code) ? SSO_ERRORS[code]! : 'auth.login.LOGIN_FAILED') : null
	);

	async function submit(e: SubmitEvent) {
		e.preventDefault();
		error = null;
		sending = true;
		try {
			await api('/teacher/auth/request-link', { method: 'POST', body: { email, locale: i18n.locale }, auth: false });
			await goto(`/login/sent?email=${encodeURIComponent(email.trim())}`);
		} catch (err) {
			error = (err as { code?: string }).code === 'VALIDATION' ? t('auth.login.invalidEmail') : errorMessage(err);
		} finally {
			sending = false;
		}
	}
</script>

<svelte:head><title>{t('auth.login.title')} · {t('app.name')}</title></svelte:head>

<div class="head">
	<h1>{t('auth.login.title')}</h1>
	<p>{t('auth.login.intro')}</p>
</div>

{#if ssoError}<p class="note" role="alert">{ssoError}</p>{/if}

<form onsubmit={submit} novalidate>
	<TextField label={t('auth.login.email')} type="email" autocomplete="email" bind:value={email} {error} required />
	<Button type="submit" block loading={sending}>{t('auth.login.send')}</Button>
</form>

<p class="note">{t('auth.login.note')}</p>

<style>
	.head {
		display: flex;
		flex-direction: column;
		gap: 8px;
	}
	h1 {
		font-size: 30px;
		font-weight: 700;
	}
	.head p,
	.note {
		color: var(--text-muted);
		font-size: 15px;
		line-height: 1.5;
	}
	.note {
		font-size: 13px;
	}
	form {
		display: flex;
		flex-direction: column;
		gap: 16px;
	}
</style>
