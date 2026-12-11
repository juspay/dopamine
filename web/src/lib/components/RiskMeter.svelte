<script lang="ts">
  import type { Grounding } from '#lib/types.js';

  interface Props {
    risk: Grounding['risk'];
    effort: Grounding['effort'];
  }

  const { risk, effort }: Props = $props();

  const LEVEL: Record<Grounding['risk'], number> = { low: 1, medium: 2, high: 3 };
  const level = $derived(LEVEL[risk] ?? 0);
  const EFFORT: Record<Grounding['effort'], string> = { S: 'small', M: 'medium', L: 'large' };
</script>

<div class="meter" data-risk={risk}>
  <span class="lbl">Risk</span>
  <span class="segs" aria-hidden="true">
    {#each [1, 2, 3] as n}
      <span class="seg" class:on={n <= level}></span>
    {/each}
  </span>
  <span class="val">{risk}</span>
  <span class="sep" aria-hidden="true">·</span>
  <span class="lbl">Effort</span>
  <span class="val">{EFFORT[effort] ?? effort}</span>
</div>

<style>
  .meter {
    --risk-color: var(--neutral);
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-2);
    font-size: var(--fs-0);
  }
  .meter[data-risk='low'] {
    --risk-color: var(--ok);
  }
  .meter[data-risk='medium'] {
    --risk-color: var(--warn);
  }
  .meter[data-risk='high'] {
    --risk-color: var(--bad);
  }
  .lbl {
    color: var(--muted);
  }
  .val {
    color: var(--text);
  }
  .segs {
    display: inline-flex;
    gap: 3px;
  }
  .seg {
    width: 14px;
    height: 6px;
    border-radius: var(--radius-pill);
    background: var(--elevated);
    border: 1px solid var(--border);
  }
  .seg.on {
    background: var(--risk-color);
    border-color: var(--risk-color);
  }
  .sep {
    color: var(--faint);
  }
</style>
