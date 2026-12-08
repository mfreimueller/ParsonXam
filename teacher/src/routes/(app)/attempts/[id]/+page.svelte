<script lang="ts">
	import { goto } from '$app/navigation';
	import { api } from '#lib/api.js';
	import Badge from '#lib/components/Badge.svelte';
	import Button from '#lib/components/Button.svelte';
	import PageHeader from '#lib/components/PageHeader.svelte';
	import TemplateReview from '#lib/components/TemplateReview.svelte';
	import { errorMessage } from '#lib/errors.js';
	import { t } from '#lib/i18n.svelte.js';
	import { formatPercent, scoreTone } from '#lib/score.js';
	import { formatDateTime, formatDuration } from '#lib/time.js';
	import type { ReviewLine } from '#lib/types.js';

	let { data } = $props();
	const attempt = $derived(data.attempt);

	let picked = $state(0);
	// A different student starts on puzzle 1 again.
	$effect(() => {
		void data.attempt.id;
		picked = 0;
	});
	const puzzle = $derived(attempt.puzzles[Math.min(picked, attempt.puzzles.length - 1)]);

	const at = $derived(data.siblings.indexOf(attempt.id));
	const prev = $derived(at > 0 ? data.siblings[at - 1] : undefined);
	const next = $derived(at >= 0 && at < data.siblings.length - 1 ? data.siblings[at + 1] : undefined);

	const key = (l: ReviewLine) => `${l.indent}:${l.code}`;
	/** Lines the student placed that do not belong, and solution lines they left out. */
	const problems = $derived.by(() => {
		if (!puzzle || puzzle.kind !== 'lines') return null;
		const wanted = new Map<string, number>();
		for (const l of puzzle.solution) wanted.set(key(l), (wanted.get(key(l)) ?? 0) + 1);
		const extra: ReviewLine[] = [];
		for (const l of puzzle.submission) {
			const n = wanted.get(key(l)) ?? 0;
			if (n > 0) wanted.set(key(l), n - 1);
			else extra.push(l);
		}
		const missing = puzzle.solution.filter((l) => (wanted.get(key(l)) ?? 0) > 0);
		const herringCodes = new Set(puzzle.redHerrings.map((l) => l.code));
		return { herrings: extra.filter((l) => herringCodes.has(l.code)), missing };
	});
	const note = $derived.by(() => {
		if (!problems) return null;
		const parts: string[] = [];
		if (problems.herrings.length)
			parts.push(t('attempt.herringUsed', { lines: problems.herrings.map((l) => `“${l.code.trim()}”`).join(', ') }));
		if (problems.missing.length)
			parts.push(
				t(problems.missing.length === 1 ? 'attempt.missingOne' : 'attempt.missingMany', {
					lines: problems.missing.map((l) => l.code.trim()).join(', ')
				})
			);
		return parts.join(' ') || null;
	});
	const correct = $derived(puzzle?.kind === 'lines' ? puzzle.submission.filter((l) => l.correct).length : 0);

	let confirmDelete = $state(false);
	let busy = $state(false);
	let error = $state<string | null>(null);

	async function remove() {
		if (!confirmDelete) {
			confirmDelete = true;
			return;
		}
		busy = true;
		error = null;
		try {
			await api(`/teacher/attempts/${attempt.id}`, { method: 'DELETE' });
			await goto(`/exams/${data.exam.id}/results`);
		} catch (err) {
			error = errorMessage(err);
			busy = false;
		}
	}

	const submittedLine = $derived(
		attempt.status === 'submitted'
			? [
					t('attempt.submitted', { when: formatDateTime(attempt.submittedAt) }),
					attempt.submitReason === 'timeout'
						? t('attempt.timeout')
						: t('attempt.took', { duration: formatDuration(attempt.startedAt, attempt.submittedAt) })
				].join(' · ')
			: attempt.status === 'in_progress'
				? t('attempt.working')
				: t('attempt.notStarted')
	);
</script>

<svelte:head><title>{attempt.studentName} · {t('app.name')}</title></svelte:head>

<PageHeader
	title={attempt.scorePercent === null ? attempt.studentName : `${attempt.studentName} · ${formatPercent(attempt.scorePercent)}`}
	subtitle={submittedLine}
	crumbs={[
		{ label: t('nav.classes'), href: '/classes' },
		{ label: data.cls.name, href: `/classes/${data.cls.id}` },
		{ label: data.exam.title, href: `/exams/${data.exam.id}` },
		{ label: t('results.title'), href: `/exams/${data.exam.id}/results` }
	]}
>
	{#snippet actions()}
		{#if prev}<Button variant="secondary" href="/attempts/{prev}">{t('attempt.previous')}</Button>{/if}
		{#if next}<Button variant="secondary" href="/attempts/{next}">{t('attempt.next')}</Button>{/if}
	{/snippet}
</PageHeader>

{#if attempt.status === 'submitted' && attempt.submitReason === 'timeout'}
	<p class="timeout"><Badge tone="warn">{t('attempt.timeout')}</Badge> {t('attempt.timeoutNote')}</p>
{/if}

{#if puzzle}
	<div class="tabs" role="tablist">
		{#each attempt.puzzles as p, i (p.id)}
			<button role="tab" aria-selected={i === picked} class:active={i === picked} onclick={() => (picked = i)}>
				{t('attempt.puzzleTab', { n: i + 1, percent: formatPercent(p.scorePercent) })}
			</button>
		{/each}
	</div>

	<h2>{t('attempt.puzzleHeading', { n: picked + 1, title: puzzle.title })}</h2>

	{#if puzzle.kind === 'template'}
		<section class="template">
			<header>
				<h3>{t('attempt.answerWithSolution')}</h3>
				<Badge tone={scoreTone(puzzle.scorePercent) === 'good' ? 'success' : 'warn'}>{formatPercent(puzzle.scorePercent)}</Badge>
			</header>
			<TemplateReview lines={puzzle.lines} redHerrings={puzzle.redHerrings} />
		</section>
	{:else}
		<div class="panels">
			<section>
				<header>
					<h3>{t('attempt.submission')}</h3>
					<Badge tone={scoreTone(puzzle.scorePercent) === 'good' ? 'success' : 'warn'}>
						{t('attempt.linesCorrect', { n: correct, total: puzzle.solution.length })}
					</Badge>
				</header>
				{#if puzzle.submission.length === 0}
					<p class="muted">{t('attempt.nothingPlaced')}</p>
				{:else}
					<ul>
						{#each puzzle.submission as l, i (i)}
							<li class={l.correct ? 'right' : 'wrong'}>
								<span class="grip" aria-hidden="true">⠿</span>
								<code style="padding-left: {l.indent * 28}px">{l.code}</code>
								<span class="sr">{l.correct ? t('attempt.correct') : t('attempt.wrong')}</span>
							</li>
						{/each}
					</ul>
				{/if}
			</section>
			<section>
				<header>
					<h3>{t('attempt.solution')}</h3>
					<Badge tone="success">{t('attempt.correctSolution')}</Badge>
				</header>
				<ul>
					{#each puzzle.solution as l, i (i)}
						<li>
							<span class="grip" aria-hidden="true">⠿</span>
							<code style="padding-left: {l.indent * 28}px">{l.code}</code>
						</li>
					{/each}
				</ul>
			</section>
		</div>

	{/if}

	{#if note}<p class="note">{note}</p>{/if}
{/if}

{#if error}<p class="error" role="alert">{error}</p>{/if}

<div class="danger">
	<Button variant="danger" disabled={busy} onclick={remove}>{confirmDelete ? t('attempt.deleteConfirm') : t('attempt.delete')}</Button>
	<span class="muted">{t('attempt.deleteHelp')}</span>
</div>

<style>
	.timeout {
		display: flex;
		align-items: center;
		gap: 10px;
		margin: -12px 0 20px;
		color: var(--text-muted);
		font-size: 13px;
	}
	.tabs {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
		margin-bottom: 28px;
	}
	.tabs button {
		padding: 8px 16px;
		border: 1px solid var(--border-strong);
		border-radius: 100px;
		background: var(--surface);
		color: var(--text-muted);
		font-weight: 600;
		cursor: pointer;
	}
	.tabs button.active {
		border-color: var(--primary);
		background: var(--primary);
		color: var(--text-inverse);
	}
	h2 {
		margin-bottom: 20px;
		font-size: 18px;
		font-weight: 600;
	}
	.template {
		display: flex;
		flex-direction: column;
	}
	.panels {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 24px;
	}
	section {
		padding: 24px;
		border: 1px solid var(--border);
		border-radius: var(--radius-lg);
		background: var(--surface);
	}
	section header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 12px;
		margin-bottom: 16px;
	}
	h3 {
		font-size: 16px;
		font-weight: 600;
	}
	ul {
		display: flex;
		flex-direction: column;
		gap: 10px;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	li {
		display: flex;
		align-items: center;
		gap: 10px;
		padding: 9px 12px;
		border: 1px solid var(--border-strong);
		border-radius: 6px;
		background: var(--surface);
	}
	li.right {
		border-color: var(--success);
		background: var(--success-soft);
	}
	li.wrong {
		border-color: var(--danger);
		background: var(--danger-soft);
	}
	.grip {
		color: var(--text-muted);
	}
	code {
		font: 400 14px var(--font-mono);
		white-space: pre;
		overflow-x: auto;
	}
	.sr {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
	}
	.muted {
		color: var(--text-muted);
		font-size: 13px;
	}
	.note {
		margin-top: 24px;
		padding: 12px;
		border-radius: 6px;
		background: var(--warn-soft);
		color: var(--warn);
		font-size: 13px;
	}
	.danger {
		display: flex;
		align-items: center;
		gap: 16px;
		margin-top: 40px;
	}
	.error {
		margin-top: 16px;
		color: var(--danger);
		font-size: 13px;
	}
	@media (max-width: 800px) {
		.panels {
			grid-template-columns: 1fr;
		}
	}
</style>
