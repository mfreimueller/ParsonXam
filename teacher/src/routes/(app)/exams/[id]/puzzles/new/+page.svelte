<script lang="ts">
	import { t } from '#lib/i18n.svelte.js';
	import PuzzleEditor from '#lib/components/PuzzleEditor.svelte';

	let { data } = $props();
</script>

<svelte:head><title>{t('editor.newTitle')} · {t('app.name')}</title></svelte:head>

<PuzzleEditor exam={data.exam} cls={data.cls} puzzle={null} />
