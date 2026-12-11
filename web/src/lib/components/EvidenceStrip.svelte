<script lang="ts">
  import { sourceLink } from '#lib/proposals-view.js';
  import type { Citation, EvidenceTier } from '#lib/types.js';

  interface Props {
    tier: EvidenceTier;
    learningIds: string[];
    citations: Citation[];
    unverifiedClaims: string[];
  }

  const { tier, learningIds, citations, unverifiedClaims }: Props = $props();

  // Mirrors gradeEvidence in src/proposals/evidence.ts.
  const TIER_TEXT: Record<EvidenceTier, string> = {
    A: 'live, licensed repo with a commit this year',
    B: 'verified, or a live link',
    C: 'unverified source'
  };

  const sources = $derived(learningIds.map((id) => ({ id, href: sourceLink(id) })));
</script>

<div class="strip">
  <div class="row">
    <span class="tier" data-tier={tier}>Tier {tier}</span>
    <span class="tier-text">{TIER_TEXT[tier] ?? 'unknown tier'}</span>
  </div>

  {#if sources.length}
    <div class="row sources">
      <span class="lbl">Sources</span>
      {#each sources as s, i (i)}
        {#if s.href}
          <a class="src" href={s.href} target="_blank" rel="noopener noreferrer">{s.id}</a>
        {:else}
          <span class="src blocked" title="Not a safe link">{s.id}</span>
        {/if}
      {/each}
    </div>
  {/if}

  {#if citations.length}
    <ul class="cites" aria-label="Citations">
      {#each citations as c, i (i)}
        <li>
          <span class="loc">{c.file}:{c.line}</span>
          <q class="quote">{c.quote}</q>
        </li>
      {/each}
    </ul>
  {/if}

  {#if unverifiedClaims.length}
    <div class="unverified">
      <span class="warn-lbl">Unverified claims</span>
      <ul>
        {#each unverifiedClaims as claim, i (i)}
          <li>{claim}</li>
        {/each}
      </ul>
    </div>
  {/if}
</div>

<style>
  .strip {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    font-size: var(--fs-0);
    min-width: 0;
  }
  .row {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: var(--space-1) var(--space-2);
    min-width: 0;
  }
  .tier {
    --tier-color: var(--neutral);
    padding: 1px 8px;
    border-radius: var(--radius-pill);
    font-weight: var(--fw-semibold);
    color: var(--tier-color);
    background: color-mix(in srgb, var(--tier-color) 12%, transparent);
    border: 1px solid color-mix(in srgb, var(--tier-color) 35%, transparent);
  }
  .tier[data-tier='A'] {
    --tier-color: var(--ok);
  }
  .tier[data-tier='B'] {
    --tier-color: var(--accent);
  }
  .tier[data-tier='C'] {
    --tier-color: var(--warn);
  }
  .tier-text,
  .lbl {
    color: var(--muted);
  }
  .src {
    min-width: 0;
    overflow-wrap: anywhere;
  }
  .src.blocked {
    color: var(--faint);
    text-decoration: line-through;
  }
  .cites {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
  }
  .cites li {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }
  .loc {
    font-family: var(--snippet-font-family);
    color: var(--muted);
    overflow-wrap: anywhere;
  }
  .quote {
    color: var(--text);
    padding-left: var(--space-2);
    border-left: 2px solid var(--border);
    overflow-wrap: anywhere;
    white-space: pre-wrap;
  }
  .unverified {
    padding: var(--space-2) var(--space-3);
    border-left: 3px solid var(--warn);
    background: var(--warn-bg);
    border-radius: var(--radius-sm);
    min-width: 0;
  }
  .warn-lbl {
    color: var(--warn);
    font-weight: var(--fw-semibold);
  }
  .unverified ul {
    margin: var(--space-1) 0 0;
    padding-left: var(--space-4);
    color: var(--text);
  }
  .unverified li {
    overflow-wrap: anywhere;
  }
</style>
