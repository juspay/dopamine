<script lang="ts">
  /**
   * Proposals — the owner's queue of grounded change ideas from the backlog drain. Approve, reject (with a
   * reason) or defer each one; the decisions land in proposal_decisions.json through the dashboard server.
   *
   * Every string in a proposal is model or owner text, so it is rendered only through text bindings.
   */
  import { onMount } from 'svelte';
  import {
    bulkReject,
    getProgress,
    getProposals,
    loadProposals,
    MAX_REASON,
    MIN_REJECT_REASON,
    proposalsError,
    proposalsLoaded,
    proposalsLoading,
    reasonIsValid,
    statusMessage
  } from '#lib/proposals.svelte.js';
  import { groupByRepo, sortByScore, visible } from '#lib/proposals-view.js';
  import type { ProposalState } from '#lib/types.js';
  import Breadcrumbs from '#lib/components/Breadcrumbs.svelte';
  import DrainBar from '#lib/components/DrainBar.svelte';
  import EmptyState from '#lib/components/EmptyState.svelte';
  import ProposalCard from '#lib/components/ProposalCard.svelte';
  import Spinner from '#lib/components/Spinner.svelte';

  // onMount, not $effect: loading writes state, and an effect would re-run on it.
  onMount(() => {
    loadProposals();
  });

  const all = $derived(getProposals());
  const progress = $derived(getProgress());
  const loaded = $derived(proposalsLoaded());
  const err = $derived(proposalsError());

  const STATES: ProposalState[] = [
    'drafted',
    'approved',
    'rejected',
    'deferred',
    'implementing',
    'pr-open',
    'merged',
    'closed',
    'failed'
  ];

  let stateFilter = $state<string>('all');
  // '' in the select means every project; the helper takes null for that.
  let projectFilter = $state('');

  const projects = $derived([...new Set(all.map((p) => p.project))].sort());
  const shown = $derived(visible(sortByScore(all), { state: stateFilter, project: projectFilter || null }));
  const groups = $derived(groupByRepo(shown));
  const shortRepos = $derived((progress?.repos ?? []).filter((r) => r.shortfall > 0));

  let selected = $state<Record<string, true>>({});
  // Only cards on screen can be bulk rejected: a filter change must not leave hidden cards selected.
  const selectedIds = $derived(shown.filter((p) => selected[p.id]).map((p) => p.id));
  let bulkReason = $state('');
  let bulkBusy = $state(false);
  const bulkReasonOk = $derived(reasonIsValid(bulkReason));

  function onselect(id: string, on: boolean): void {
    if (on) selected = { ...selected, [id]: true };
    else {
      const { [id]: _off, ...rest } = selected;
      selected = rest;
    }
  }

  async function submitBulk(e: SubmitEvent): Promise<void> {
    e.preventDefault();
    if (bulkBusy || !bulkReasonOk || selectedIds.length === 0) return;
    bulkBusy = true;
    try {
      const failed = new Set(await bulkReject(selectedIds, bulkReason));
      const next: Record<string, true> = {};
      for (const id of failed) next[id] = true;
      selected = next;
      if (failed.size === 0) bulkReason = '';
    } finally {
      bulkBusy = false;
    }
  }

  const breadcrumbs = [{ label: 'Home', href: '/' }, { label: '→ Proposals' }];
</script>

<svelte:head><title>Proposals — Dopamine</title></svelte:head>

<div class="proposals">
  <Breadcrumbs items={breadcrumbs} />

  <header class="head">
    <h1>Proposals</h1>
    <p class="sub">
      Changes the backlog drain grounded in your repos. Approve the ones worth building, reject the rest with a
      reason, or defer them for 30 days.
    </p>
  </header>

  <p class="status" aria-live="polite" role="status">{statusMessage()}</p>

  {#if err}
    <div class="err" role="alert">
      <span>{err}. The dashboard server must be running for proposals to load.</span>
      <button type="button" class="seg" onclick={() => loadProposals()} disabled={proposalsLoading()}>Retry</button>
    </div>
  {/if}

  {#if !loaded}
    <Spinner label="Loading proposals…" />
  {:else if !err}
    {#if progress && progress.repos.length}
      <section class="drain" aria-labelledby="drain-h">
        <h2 id="drain-h">Backlog drain</h2>
        <p class="meta">
          {progress.tokensUsedToday.toLocaleString()} of {progress.dailyBudget.toLocaleString()} tokens used today{#if progress.updatedAt}<span
              class="sep">·</span
            >last answer {new Date(progress.updatedAt).toLocaleString()}{/if}
        </p>
        {#if shortRepos.length}
          <p class="note">
            Below this week's minimum in {shortRepos.length} repo{shortRepos.length === 1 ? '' : 's'}: {shortRepos
              .map((r) => `${r.project} (${r.shortfall} short)`)
              .join(', ')}. The drain had too few grounded ideas worth proposing there.
          </p>
        {/if}
        <div class="bars">
          {#each progress.repos as repo (repo.project)}
            <DrainBar {repo} />
          {/each}
        </div>
      </section>
    {/if}

    {#if all.length === 0}
      <EmptyState
        message="No proposals yet: they appear after `npm run proposals:drain` grounds mapped learnings in your enrolled repos."
      />
    {:else}
      <div class="controls">
        <label class="group">
          <span class="lbl">State</span>
          <select bind:value={stateFilter}>
            <option value="all">all</option>
            {#each STATES as s}<option value={s}>{s}</option>{/each}
          </select>
        </label>
        <label class="group">
          <span class="lbl">Project</span>
          <select bind:value={projectFilter}>
            <option value="">any</option>
            {#each projects as p}<option value={p}>{p}</option>{/each}
          </select>
        </label>
        <span class="count">{shown.length} of {all.length} shown</span>
      </div>

      {#if selectedIds.length}
        <form class="bulk" onsubmit={submitBulk} aria-label="Bulk reject">
          <span class="bulk-count">{selectedIds.length} selected</span>
          <label class="bulk-field">
            <span>Shared reason for rejecting</span>
            <input
              type="text"
              bind:value={bulkReason}
              maxlength={MAX_REASON}
              minlength={MIN_REJECT_REASON}
              required
              disabled={bulkBusy}
              placeholder="At least {MIN_REJECT_REASON} characters"
            />
          </label>
          <div class="bulk-actions">
            <button type="submit" class="seg danger" disabled={bulkBusy || !bulkReasonOk}>
              {bulkBusy ? 'Rejecting…' : `Reject ${selectedIds.length}`}
            </button>
            <button type="button" class="seg" disabled={bulkBusy} onclick={() => (selected = {})}>Clear selection</button>
          </div>
        </form>
      {/if}

      {#if groups.length === 0}
        <p class="done">No proposals match these filters.</p>
      {:else}
        {#each groups as g, gi (g.project)}
          <section class="repo" aria-labelledby="repo-{gi}">
            <h2 id="repo-{gi}">
              {g.project} <span class="n">{g.items.length}</span>
            </h2>
            <div class="cards">
              {#each g.items as p (p.id)}
                <ProposalCard proposal={p} selected={selected[p.id] === true} locked={bulkBusy} {onselect} />
              {/each}
            </div>
          </section>
        {/each}
      {/if}
    {/if}
  {/if}
</div>

<style>
  .proposals {
    max-width: var(--content-max, 72rem);
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
    min-width: 0;
  }
  .head h1 {
    margin: 0;
    font-size: var(--fs-4);
  }
  .sub {
    margin: var(--space-1) 0 0;
    color: var(--muted);
    font-size: var(--fs-1);
    max-width: 62ch;
  }
  h2 {
    margin: 0;
    font-size: var(--fs-3);
    overflow-wrap: anywhere;
  }
  .n {
    font-size: var(--fs-1);
    color: var(--faint);
    font-weight: var(--fw-regular);
  }
  .err {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-2) var(--space-3);
    padding: var(--space-2) var(--space-3);
    border-left: 3px solid var(--bad);
    background: var(--elevated);
    font-size: var(--fs-0);
    overflow-wrap: anywhere;
  }
  .drain {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
    padding: var(--space-4);
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius-card);
  }
  .meta {
    margin: 0;
    font-size: var(--fs-0);
    color: var(--muted);
  }
  .sep {
    margin: 0 0.4rem;
    opacity: 0.5;
  }
  .note {
    margin: 0;
    padding: var(--space-2) var(--space-3);
    border-left: 3px solid var(--warn);
    background: var(--warn-bg);
    font-size: var(--fs-0);
    overflow-wrap: anywhere;
  }
  .bars {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 240px), 1fr));
    gap: var(--space-4);
  }
  .controls {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-3) var(--space-4);
    align-items: center;
  }
  .group {
    display: flex;
    align-items: center;
    gap: var(--space-2);
  }
  .lbl,
  .count {
    font-size: var(--fs-0);
    color: var(--muted);
  }
  select {
    font: inherit;
    font-size: var(--fs-0);
    padding: 0.2rem 0.4rem;
    border: 1px solid var(--border);
    border-radius: var(--radius);
    background: var(--surface);
    color: var(--text);
    max-width: 100%;
  }
  .bulk {
    position: sticky;
    top: 62px;
    z-index: var(--z-raised);
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    gap: var(--space-2) var(--space-3);
    padding: var(--space-3);
    background: var(--elevated);
    border: 1px solid var(--border);
    border-radius: var(--radius-card);
    font-size: var(--fs-0);
  }
  .bulk-count {
    font-weight: var(--fw-semibold);
    align-self: center;
  }
  .bulk-field {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
    flex: 1 1 220px;
    min-width: 0;
    color: var(--muted);
  }
  .bulk-field input {
    font: inherit;
    font-size: var(--fs-1);
    padding: var(--space-2);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    background: var(--bg);
    color: var(--text);
    min-width: 0;
  }
  .bulk-actions {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
  }
  .seg {
    font: inherit;
    font-size: var(--fs-0);
    min-height: 32px;
    padding: 0.25rem 0.9rem;
    border: 1px solid var(--border);
    background: var(--surface);
    color: var(--text);
    border-radius: var(--radius-pill);
    cursor: pointer;
    transition: all var(--t-fast);
  }
  .seg.danger {
    border-color: var(--bad);
    color: var(--bad);
  }
  .seg:disabled {
    opacity: 0.45;
    cursor: default;
  }
  .repo {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
    min-width: 0;
  }
  .cards {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 380px), 1fr));
    gap: var(--space-4);
    align-items: start;
  }
  .status {
    margin: 0;
    font-size: var(--fs-0);
    color: var(--muted);
    overflow-wrap: anywhere;
  }
  .status:empty {
    display: none;
  }
  .done {
    color: var(--muted);
    font-size: var(--fs-1);
  }
</style>
