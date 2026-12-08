<script lang="ts">
	import { page } from '$app/state';
	import Button from '#lib/components/Button.svelte';
	import { errorMessage } from '#lib/errors.js';
	import { t } from '#lib/i18n.svelte.js';
</script>

<div class="box">
	<h1>{page.status === 404 ? t('page.errorNotFoundTitle') : t('page.errorTitle')}</h1>
	<p>
		{page.status === 404 && !page.error?.code
			? t('page.errorNotFoundText')
			: errorMessage({ code: page.error?.code, status: page.status, message: page.error?.message })}
	</p>
	<Button href="/classes">{t('page.backToClasses')}</Button>
</div>

<style>
	.box {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 12px;
	}
	h1 {
		font-size: 28px;
		font-weight: 700;
	}
	p {
		color: var(--text-muted);
	}
</style>
