<script lang="ts">
  import { cardError, decide, isPending, MAX_REASON, MIN_REJECT_REASON, reasonIsValid } from '#lib/proposals.svelte.js';
  import type { ProposalView } from '#lib/types.js';
  import EvidenceStrip from './EvidenceStrip.svelte';
  import FileMap from './FileMap.svelte';
  import RiskMeter from './RiskMeter.svelte';

  interface Props {
    proposal: ProposalView;
    selected: boolean;
    /** True while a bulk action runs: every card's buttons wait for it. */
    locked?: boolean;
    onselect: (id: string, selected: boolean) => void;
  }

  const { proposal, selected, locked = false, onselect }: Props = $props();

  const busy = $derived(isPending(proposal.id) || locked);
  const err = $derived(cardError(proposal.id));
  const uid = $derived(`p-${proposal.id.replace(/[^A-Za-z0-9_-]/g, '_')}`);

  let rejecting = $state(false);
  let reason = $state('');
  const reasonOk = $derived(reasonIsValid(reason));

  async function submitReject(e: SubmitEvent): Promise<void> {
    e.preventDefault();
    if (busy || !reasonOk) return;
    if (await decide(proposal.id, 'reject', reason)) {
      rejecting = false;
      reason = '';
    }
  }
</script>

<article class="card" data-state={proposal.state} aria-labelledby="{uid}-title">
  <header class="top">
    <label class="pick">
      <input
        type="checkbox"
        checked={selected}
        disabled={busy}
        onchange={(e) => onselect(proposal.id, e.currentTarget.checked)}
      />
      <span class="sr-only">Select for bulk reject: {proposal.title}</span>
    </label>
    <div class="titles">
      <h3 id="{uid}-title" class="title">{proposal.title}</h3>
      <p class="idea">{proposal.summary}</p>
    </div>
    <div class="badges">
      <span class="state" data-state={proposal.state}>{proposal.state}</span>
      <span class="score" title="Score">{Number.isFinite(proposal.score) ? proposal.score.toFixed(2) : '—'}</span>
    </div>
  </header>

  <RiskMeter risk={proposal.grounding.risk} effort={proposal.grounding.effort} />

  <section class="block">
    <h4>Files</h4>
    <FileMap files={proposal.grounding.files} newFiles={proposal.grounding.newFiles} citations={proposal.grounding.citations} />
  </section>

  <section class="block">
    <h4>Evidence</h4>
    <EvidenceStrip
      tier={proposal.evidenceTier}
      learningIds={proposal.learningIds}
      citations={proposal.grounding.citations}
      unverifiedClaims={proposal.unverifiedClaims}
    />
  </section>

  <section class="block">
    <h4>First PR</h4>
    <p class="first-pr">{proposal.grounding.firstPr}</p>
  </section>

  {#if err}
    <p class="err" role="alert">{err}</p>
  {/if}

  {#if rejecting}
    <form class="reject" onsubmit={submitReject}>
      <label for="{uid}-reason">Reason for rejecting</label>
      <input
        id="{uid}-reason"
        type="text"
        bind:value={reason}
        maxlength={MAX_REASON}
        minlength={MIN_REJECT_REASON}
        required
        aria-describedby="{uid}-hint"
        disabled={busy}
      />
      <span id="{uid}-hint" class="hint">At least {MIN_REJECT_REASON} characters.</span>
      <div class="actions">
        <button type="submit" class="btn danger" disabled={busy || !reasonOk}>Confirm reject</button>
        <button type="button" class="btn" disabled={busy} onclick={() => ((rejecting = false), (reason = ''))}>Cancel</button>
      </div>
    </form>
  {:else}
    <div class="actions">
      <button
        type="button"
        class="btn primary"
        disabled={busy || proposal.state === 'approved'}
        onclick={() => decide(proposal.id, 'approve')}>Approve</button
      >
      <button type="button" class="btn" disabled={busy || proposal.state === 'rejected'} onclick={() => (rejecting = true)}
        >Reject…</button
      >
      <button
        type="button"
        class="btn"
        disabled={busy || proposal.state === 'deferred'}
        onclick={() => decide(proposal.id, 'defer')}>Defer</button
      >
      {#if isPending(proposal.id)}<span class="saving">Saving…</span>{/if}
    </div>
  {/if}
</article>

<style>
  .card {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
    padding: var(--space-4);
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius-card);
    min-width: 0;
  }
  .card[data-state='approved'] {
    border-color: color-mix(in srgb, var(--ok) 45%, var(--border));
  }
  .card[data-state='rejected'] {
    opacity: 0.75;
  }
  .top {
    display: flex;
    gap: var(--space-3);
    align-items: flex-start;
    min-width: 0;
  }
  .pick {
    display: flex;
    align-items: center;
    justify-content: center;
    min-width: 24px;
    min-height: 24px;
    padding-top: 2px;
  }
  .pick input {
    width: 16px;
    height: 16px;
    accent-color: var(--accent);
  }
  .titles {
    flex: 1;
    min-width: 0;
  }
  .title {
    margin: 0;
    font-size: var(--fs-2);
    font-weight: var(--fw-semibold);
    line-height: var(--lh-tight);
    overflow-wrap: anywhere;
  }
  .idea {
    margin: var(--space-1) 0 0;
    color: var(--muted);
    font-size: var(--fs-1);
    overflow-wrap: anywhere;
  }
  .badges {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: var(--space-1);
    flex-shrink: 0;
  }
  .state {
    font-size: var(--fs-0);
    padding: 1px 8px;
    border-radius: var(--radius-pill);
    color: var(--muted);
    background: var(--neutral-bg);
  }
  .state[data-state='approved'] {
    color: var(--ok);
    background: var(--ok-bg);
  }
  .state[data-state='rejected'] {
    color: var(--bad);
    background: var(--bad-bg);
  }
  .state[data-state='deferred'] {
    color: var(--warn);
    background: var(--warn-bg);
  }
  .score {
    font-size: var(--fs-0);
    color: var(--faint);
    font-variant-numeric: tabular-nums;
  }
  .block {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
    min-width: 0;
  }
  h4 {
    margin: 0;
    font-size: var(--fs-0);
    font-weight: var(--fw-medium);
    color: var(--faint);
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }
  .first-pr {
    margin: 0;
    font-size: var(--fs-1);
    overflow-wrap: anywhere;
    white-space: pre-wrap;
  }
  .err {
    margin: 0;
    padding: var(--space-2) var(--space-3);
    border-left: 3px solid var(--bad);
    background: var(--bad-bg);
    font-size: var(--fs-0);
    overflow-wrap: anywhere;
  }
  .reject {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
    font-size: var(--fs-0);
  }
  .reject label {
    color: var(--text);
  }
  .reject input {
    font: inherit;
    font-size: var(--fs-1);
    padding: var(--space-2);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    background: var(--bg);
    color: var(--text);
    min-width: 0;
  }
  .hint {
    color: var(--faint);
  }
  .actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-2);
  }
  .btn {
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
  .btn:hover:not(:disabled) {
    background: var(--elevated);
  }
  .btn.primary {
    background: var(--accent);
    border-color: var(--accent);
    color: var(--surface);
  }
  .btn.primary:hover:not(:disabled) {
    background: var(--accent-press);
  }
  .btn.danger {
    border-color: var(--bad);
    color: var(--bad);
  }
  .btn:disabled {
    opacity: 0.45;
    cursor: default;
  }
  .saving {
    font-size: var(--fs-0);
    color: var(--muted);
  }
  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }
</style>
