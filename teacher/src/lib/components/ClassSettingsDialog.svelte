<script lang="ts">
	import { goto, invalidateAll } from '$app/navigation';
	import { api } from '#lib/api.js';
	import { errorMessage } from '#lib/errors.js';
	import { t } from '#lib/i18n.svelte.js';
	import type { ClassView } from '#lib/types.js';
	import Button from './Button.svelte';
	import Dialog from './Dialog.svelte';
	import TextField from './TextField.svelte';

	let { cls, open = $bindable() }: { cls: ClassView; open: boolean } = $props();

	let name = $state('');
	let term = $state('');
	let error = $state<string | null>(null);
	let busy = $state(false);
	let confirmDelete = $state(false);

	$effect(() => {
		if (open) {
			name = cls.name;
			term = cls.term;
			error = null;
			confirmDelete = false;
		}
	});

	async function save(e: SubmitEvent) {
		e.preventDefault();
		busy = true;
		error = null;
		try {
			await api(`/teacher/classes/${cls.id}`, { method: 'PATCH', body: { name, term } });
			await invalidateAll();
			open = false;
		} catch (err) {
			error = (err as { code?: string }).code === 'VALIDATION' ? t('classes.nameRequired') : errorMessage(err);
		} finally {
			busy = false;
		}
	}

	async function remove() {
		if (!confirmDelete) {
			confirmDelete = true;
			return;
		}
		busy = true;
		try {
			await api(`/teacher/classes/${cls.id}`, { method: 'DELETE' });
			open = false;
			await goto('/classes');
		} catch (err) {
			error = errorMessage(err);
			busy = false;
		}
	}
</script>

<Dialog bind:open title={t('settings.title')} width={440}>
	<form onsubmit={save} novalidate>
		<TextField label={t('classes.name')} bind:value={name} required />
		<TextField label={t('classes.term')} bind:value={term} />
		{#if error}<p class="error" role="alert">{error}</p>{/if}
		<div class="buttons">
			<Button variant="secondary" onclick={() => (open = false)}>{t('common.cancel')}</Button>
			<Button type="submit" loading={busy}>{t('common.save')}</Button>
		</div>
	</form>
	<div class="danger">
		<div>
			<strong>{t('settings.deleteTitle')}</strong>
			<p>
				{confirmDelete ? t('settings.deleteWarning') : t('settings.deleteText')}
			</p>
		</div>
		<Button variant="danger" disabled={busy} onclick={remove}>{confirmDelete ? t('settings.deleteConfirm') : t('settings.delete')}</Button>
	</div>
</Dialog>

<style>
	form {
		display: flex;
		flex-direction: column;
		gap: 16px;
	}
	.buttons {
		display: flex;
		justify-content: flex-end;
		gap: 10px;
	}
	.error {
		color: var(--danger);
		font-size: 13px;
	}
	.danger {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
		padding-top: 20px;
		border-top: 1px solid var(--border);
	}
	.danger p {
		color: var(--text-muted);
		font-size: 12px;
		line-height: 1.5;
	}
</style>
