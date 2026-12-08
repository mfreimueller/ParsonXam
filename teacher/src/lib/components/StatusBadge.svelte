<script lang="ts">
	import type { ExamStatus } from '#lib/types.js';
	import { t, type MessageKey } from '#lib/i18n.svelte.js';
	import Badge from './Badge.svelte';

	let { status }: { status: ExamStatus } = $props();
	const map: Record<ExamStatus, ['neutral' | 'primary' | 'success' | 'warn', MessageKey]> = {
		draft: ['neutral', 'status.draft'],
		scheduled: ['primary', 'status.scheduled'],
		live: ['success', 'status.live'],
		over: ['warn', 'status.over']
	};
	const entry = $derived(map[status]);
</script>

<Badge tone={entry[0]}>● {t(entry[1])}</Badge>
