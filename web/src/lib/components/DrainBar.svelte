<script lang="ts">
  import { drainPercent } from '#lib/proposals-view.js';
  import type { RepoProgress } from '#lib/types.js';

  interface Props {
    repo: RepoProgress;
  }

  const { repo }: Props = $props();

  const pct = $derived(drainPercent(repo));
</script>

<div class="drain">
  <div class="head">
    <span class="name">{repo.project}</span>
    <span class="count">{repo.answered} / {repo.total} answered · {pct}%</span>
  </div>
  <div
    class="track"
    role="progressbar"
    aria-label="{repo.project} backlog answered"
    aria-valuemin={0}
    aria-valuemax={100}
    aria-valuenow={pct}
  >
    <div class="fill" style="width:{pct}%"></div>
  </div>
  <div class="foot">
    <span>{repo.proposed} proposed</span>
    {#if repo.shortfall > 0}
      <span class="short">{repo.shortfall} short of this week's minimum</span>
    {/if}
  </div>
</div>

<style>
  .drain {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
    min-width: 0;
  }
  .head,
  .foot {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: var(--space-1) var(--space-3);
    font-size: var(--fs-0);
    color: var(--muted);
  }
  .name {
    color: var(--text);
    font-weight: var(--fw-medium);
    font-size: var(--fs-1);
    min-width: 0;
    overflow-wrap: anywhere;
  }
  .count {
    font-variant-numeric: tabular-nums;
  }
  .track {
    height: 6px;
    border-radius: var(--radius-pill);
    background: var(--elevated);
    overflow: hidden;
  }
  .fill {
    height: 100%;
    background: var(--accent);
    border-radius: inherit;
    transition: width var(--t);
  }
  .short {
    color: var(--warn);
  }
</style>
