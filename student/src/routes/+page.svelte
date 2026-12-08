<script lang="ts">
	import { go, goForAttempt } from '#lib/nav.js';
			import { onMount } from 'svelte';
	import { api, ApiError } from '#lib/api.js';
	import { errorMessage } from '#lib/errors.js';
	import { loadAttempt } from '#lib/attempt.js';
	import Button from '#lib/components/Button.svelte';
	import Card from '#lib/components/Card.svelte';
	import { t } from '#lib/i18n.svelte.js';
	import { session, type Found } from '#lib/session.svelte.js';

	let code = $state('');
	// A function, so the text is looked up again (in the current language) every time it is shown.
	let problem = $state<(() => string) | null>(null);
	let notFound = $state(false);
	let checking = $state(false);
	let resuming = $state(session.token !== null);

	// A tablet that was closed mid-exam picks up where it was.
	onMount(async () => {
		if (!session.token) return;
		try {
			const view = await loadAttempt();
			await goForAttempt(view, { replaceState: true });
		} catch {
			// Expired or unreachable: show the code screen.
		} finally {
			resuming = false;
		}
	});

	// "k7m2qx" -> "K7M-2QX" while typing
	function format(raw: string): string {
		const clean = raw.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
		return clean.length > 3 ? `${clean.slice(0, 3)}-${clean.slice(3)}` : clean;
	}

	function onInput(e: Event) {
		code = format((e.currentTarget as HTMLInputElement).value);
		problem = null;
		notFound = false;
	}

	async function submit(e: SubmitEvent) {
		e.preventDefault();
		if (code.replace('-', '').length < 6) {
			problem = () => t('join.tooShort');
			return;
		}
		checking = true;
		problem = null;
		notFound = false;
		try {
			const res = await api<Omit<Found, 'code'>>('/student/lookup', { method: 'POST', body: { code } });
			session.setFound({ ...res, code });
			await go('/name');
		} catch (err) {
			if (err instanceof ApiError && err.code === 'EXAM_NOT_OPEN') {
				session.setNotice({ examTitle: err.data.examTitle as string, opensAt: err.data.opensAt as string });
				await go('/not-open');
			} else if (err instanceof ApiError && err.code === 'EXAM_CLOSED') {
				session.setNotice({ examTitle: err.data.examTitle as string, closesAt: err.data.closesAt as string });
				await go('/closed');
			} else {
				notFound = err instanceof ApiError && err.code === 'CODE_NOT_FOUND';
				problem = () => errorMessage(err);
			}
		} finally {
			checking = false;
		}
	}
</script>

<svelte:head><title>{t('join.title')} · ParsonXam</title></svelte:head>

<Card>
	{#if resuming}
		<p class="muted" role="status">{t('join.looking')}</p>
	{:else}
		<div class="head">
			<h1>{t('join.heading')}</h1>
			<p>{t('join.intro')}</p>
		</div>
		<form onsubmit={submit} novalidate>
			<div class="field">
				<label class="sr" for="code">{t('join.codeLabel')}</label>
				<input
					id="code"
					class="code"
					class:bad={problem !== null}
					value={code}
					oninput={onInput}
					placeholder={t('join.codePlaceholder')}
					autocomplete="off"
					autocapitalize="characters"
					autocorrect="off"
					spellcheck="false"
					enterkeyhint="go"
					aria-invalid={problem ? 'true' : undefined}
					aria-describedby={problem ? 'code-error' : undefined}
				/>
				{#if problem}
					<p class="error" id="code-error" role="alert">
						<span aria-hidden="true">⚠</span>
						{problem()}
					</p>
				{/if}
			</div>
			<Button type="submit" block loading={checking}>{t('join.continue')}</Button>
		</form>
		{#if notFound}
			<div class="help">
				<strong>{t('join.checkTitle')}</strong>
				<ul>
					<li>{t('join.check1')}</li>
					<li>{t('join.check2')}</li>
					<li>{t('join.check3')}</li>
				</ul>
			</div>
		{/if}
		<p class="hint">{t('join.hint')}</p>
	{/if}
</Card>

<style>
	.head {
		display: flex;
		flex-direction: column;
		gap: 8px;
	}
	h1 {
		font-size: 26px;
		font-weight: 700;
	}
	.head p,
	.muted {
		color: var(--text-muted);
		font-size: 15px;
	}
	form {
		display: flex;
		flex-direction: column;
		gap: 24px;
	}
	.field {
		display: flex;
		flex-direction: column;
		gap: 10px;
	}
	.sr {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip: rect(0 0 0 0);
	}
	.code {
		width: 100%;
		height: 72px;
		border: 2px solid var(--primary);
		border-radius: 12px;
		background: var(--surface);
		font: 700 32px var(--font-mono);
		letter-spacing: 0.05em;
		text-align: center;
		text-transform: uppercase;
	}
	.code::placeholder {
		color: var(--border-strong);
	}
	.code.bad {
		border-color: var(--danger);
		background: var(--danger-soft);
	}
	.error {
		color: var(--danger);
		font-size: 14px;
		font-weight: 500;
	}
	.help {
		padding: 16px;
		border-radius: 10px;
		background: var(--surface-alt);
		color: var(--text-muted);
		font-size: 13px;
	}
	.help strong {
		color: var(--text);
	}
	.help ul {
		margin: 8px 0 0;
		padding-left: 20px;
		line-height: 1.7;
	}
	.hint {
		color: var(--text-muted);
		font-size: 13px;
		text-align: center;
	}
</style>
