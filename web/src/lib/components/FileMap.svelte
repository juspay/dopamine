<script lang="ts">
  import type { Citation } from '#lib/types.js';

  interface Props {
    files: string[];
    newFiles?: string[];
    citations?: Citation[];
  }

  const { files, newFiles = [], citations = [] }: Props = $props();

  interface Entry {
    name: string;
    isNew: boolean;
    lines: number[];
  }

  // Grouped by directory so a change that touches one area reads as one area.
  const dirs = $derived.by(() => {
    const cited = new Map<string, number[]>();
    for (const c of citations) cited.set(c.file, [...(cited.get(c.file) ?? []), c.line]);
    const byDir = new Map<string, Entry[]>();
    const add = (path: string, isNew: boolean) => {
      const i = path.lastIndexOf('/');
      const dir = i < 0 ? '.' : path.slice(0, i);
      const name = i < 0 ? path : path.slice(i + 1);
      const list = byDir.get(dir) ?? [];
      if (list.some((e) => e.name === name)) return;
      list.push({ name, isNew, lines: [...(cited.get(path) ?? [])].sort((a, b) => a - b) });
      byDir.set(dir, list);
    };
    for (const f of files) add(f, false);
    for (const f of newFiles) add(f, true);
    return [...byDir.entries()].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  });
</script>

{#if dirs.length}
  <ul class="map">
    {#each dirs as [dir, entries] (dir)}
      <li class="dir">
        <span class="dirname">{dir}/</span>
        <ul>
          {#each entries as e (e.name)}
            <li class="file">
              <span class="fname">{e.name}</span>
              {#if e.isNew}<span class="tag new">new</span>{/if}
              {#if e.lines.length}<span class="lines">line {e.lines.join(', ')}</span>{/if}
            </li>
          {/each}
        </ul>
      </li>
    {/each}
  </ul>
{:else}
  <p class="none">No files named.</p>
{/if}

<style>
  .map,
  .map ul {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .map {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
    font-family: var(--snippet-font-family);
    font-size: var(--fs-0);
  }
  .map ul {
    padding-left: var(--space-3);
    border-left: 1px solid var(--border);
    margin-left: var(--space-1);
  }
  .dirname {
    color: var(--muted);
    overflow-wrap: anywhere;
  }
  .file {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 0 var(--space-2);
    min-width: 0;
  }
  .fname {
    color: var(--text);
    overflow-wrap: anywhere;
    min-width: 0;
  }
  .tag.new {
    color: var(--ok);
    font-family: inherit;
  }
  .lines {
    color: var(--faint);
  }
  .none {
    margin: 0;
    font-size: var(--fs-0);
    color: var(--faint);
  }
</style>
