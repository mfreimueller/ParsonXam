<script lang="ts">
	import { i18n, LOCALES, setLocale, t } from '#lib/i18n.svelte.js';

	// Purely client-side: changing language re-renders text only. It never touches the autosaver,
	// the exam timer or the attempt, so it is safe to use mid-exam.
	let { quiet = false }: { quiet?: boolean } = $props();
</script>

<div class="switch" class:quiet role="group" aria-label={t('lang.switch')}>
	{#each LOCALES as code (code)}
		<button
			type="button"
			lang={code}
			aria-pressed={i18n.locale === code}
			aria-label={t(`lang.${code}`)}
			onclick={() => setLocale(code)}
		>
			{code.toUpperCase()}
		</button>
	{/each}
</div>

<style>
	.switch {
		display: inline-flex;
		padding: 2px;
		border: 1px solid var(--border);
		border-radius: 100px;
		background: var(--surface);
	}
	button {
		min-width: 40px;
		min-height: 32px;
		padding: 0 10px;
		border: 0;
		border-radius: 100px;
		background: none;
		color: var(--text-muted);
		font-size: 12px;
		font-weight: 600;
		letter-spacing: 0.04em;
		cursor: pointer;
	}
	button[aria-pressed='true'] {
		background: var(--primary-soft);
		color: var(--primary);
	}
	.quiet {
		border-color: transparent;
		background: none;
		opacity: 0.7;
	}
	.quiet button[aria-pressed='true'] {
		background: var(--surface-alt);
		color: var(--text-muted);
	}
</style>
