import { describe, expect, it } from 'vitest';
import { drainPercent, groupByRepo, safeExternalUrl, sortByScore, sourceLink, visible } from './proposals-view.js';
import type { ProposalView } from './types.js';

function p(id: string, project: string, score: number, state: ProposalView['state'] = 'drafted'): ProposalView {
  return {
    id,
    project,
    learningIds: [`l-${id}`],
    title: `title ${id}`,
    summary: `summary ${id}`,
    evidenceTier: 'B',
    unverifiedClaims: [],
    grounding: {
      verdict: 'propose',
      reason: 'r',
      citations: [{ file: 'src/a.ts', line: 1, quote: 'q' }],
      files: ['src/a.ts'],
      newFiles: [],
      effort: 'S',
      risk: 'low',
      firstPr: 'pr'
    },
    score,
    createdAt: '2026-12-01T00:00:00.000Z',
    repoHead: 'abc',
    weekKey: '2026-W49',
    state
  };
}

const ids = (xs: ProposalView[]): string[] => xs.map((x) => x.id);

describe('groupByRepo', () => {
  it('groups by project, projects in name order, items in input order', () => {
    const groups = groupByRepo([p('1', 'yama', 0.5), p('2', 'atoms', 0.9), p('3', 'yama', 0.7)]);
    expect(groups.map((g) => g.project)).toEqual(['atoms', 'yama']);
    expect(ids(groups[1].items)).toEqual(['1', '3']);
    expect(ids(groups[0].items)).toEqual(['2']);
  });

  it('returns no groups for an empty list', () => {
    expect(groupByRepo([])).toEqual([]);
  });

  it('does not merge a project named like an Object prototype key', () => {
    const groups = groupByRepo([p('1', 'constructor', 1), p('2', '__proto__', 1)]);
    expect(groups.map((g) => g.project).sort()).toEqual(['__proto__', 'constructor']);
    expect(groups.every((g) => g.items.length === 1)).toBe(true);
  });
});

describe('sortByScore', () => {
  it('orders by score, highest first', () => {
    expect(ids(sortByScore([p('a', 'x', 0.2), p('b', 'x', 0.9), p('c', 'x', 0.5)]))).toEqual(['b', 'c', 'a']);
  });

  it('keeps input order for equal scores', () => {
    // Tie ids are deliberately out of name order, so sorting ties by id or reversing them is caught.
    expect(ids(sortByScore([p('c', 'x', 0.5), p('z', 'x', 0.9), p('a', 'x', 0.5), p('b', 'x', 0.5)]))).toEqual([
      'z',
      'c',
      'a',
      'b'
    ]);
  });

  it('does not mutate its input', () => {
    const input = [p('a', 'x', 0.1), p('b', 'x', 0.9)];
    sortByScore(input);
    expect(ids(input)).toEqual(['a', 'b']);
  });

  it('puts a non-numeric score last', () => {
    expect(ids(sortByScore([p('a', 'x', Number.NaN), p('b', 'x', 0.1)]))).toEqual(['b', 'a']);
  });

  it('returns an empty list for an empty list', () => {
    expect(sortByScore([])).toEqual([]);
  });
});

describe('drainPercent', () => {
  it('rounds to a whole percent', () => {
    expect(drainPercent({ answered: 1, total: 3 })).toBe(33);
    expect(drainPercent({ answered: 2, total: 3 })).toBe(67);
    expect(drainPercent({ answered: 5, total: 5 })).toBe(100);
  });

  it('is 0 when total is 0', () => {
    expect(drainPercent({ answered: 0, total: 0 })).toBe(0);
    expect(drainPercent({ answered: 4, total: 0 })).toBe(0);
  });

  it('clamps to 0..100', () => {
    expect(drainPercent({ answered: 12, total: 10 })).toBe(100);
    expect(drainPercent({ answered: -3, total: 10 })).toBe(0);
  });

  it('is 0 for a non-finite input', () => {
    expect(drainPercent({ answered: Number.NaN, total: 10 })).toBe(0);
    expect(drainPercent({ answered: 1, total: Number.POSITIVE_INFINITY })).toBe(0);
  });
});

describe('visible', () => {
  const items = [p('1', 'yama', 1, 'drafted'), p('2', 'atoms', 1, 'approved'), p('3', 'yama', 1, 'rejected')];

  it('filters by state', () => {
    expect(ids(visible(items, { state: 'drafted', project: null }))).toEqual(['1']);
  });

  it('treats "all" as every state', () => {
    expect(ids(visible(items, { state: 'all', project: null }))).toEqual(['1', '2', '3']);
  });

  it('filters by project', () => {
    expect(ids(visible(items, { state: 'all', project: 'yama' }))).toEqual(['1', '3']);
  });

  it('combines state and project', () => {
    expect(ids(visible(items, { state: 'rejected', project: 'yama' }))).toEqual(['3']);
    expect(ids(visible(items, { state: 'approved', project: 'yama' }))).toEqual([]);
  });

  it('shows nothing for an unknown state', () => {
    expect(visible(items, { state: 'bogus', project: null })).toEqual([]);
  });

  it('a null project means every project', () => {
    expect(visible(items, { state: 'all', project: null })).toHaveLength(3);
  });

  it('returns an empty list for an empty list', () => {
    expect(visible([], { state: 'all', project: null })).toEqual([]);
  });
});

describe('safeExternalUrl', () => {
  it('keeps http and https URLs', () => {
    expect(safeExternalUrl('https://github.com/a/b')).toBe('https://github.com/a/b');
    expect(safeExternalUrl('http://example.com/')).toBe('http://example.com/');
  });

  it('refuses every other scheme and non-URLs', () => {
    expect(safeExternalUrl('javascript:alert(1)')).toBeNull();
    expect(safeExternalUrl(' JavaScript:alert(1)')).toBeNull();
    expect(safeExternalUrl('data:text/html,<script>alert(1)</script>')).toBeNull();
    expect(safeExternalUrl('/video/1')).toBeNull();
    expect(safeExternalUrl('not a url')).toBeNull();
    expect(safeExternalUrl('')).toBeNull();
  });
});

describe('sourceLink', () => {
  it('links a learning id to its video page, encoded', () => {
    expect(sourceLink('abc 1/2')).toBe('/video/abc%201%2F2');
  });

  it('keeps an http(s) source as an external link', () => {
    expect(sourceLink('https://github.com/a/b')).toBe('https://github.com/a/b');
  });

  it('refuses a source with any other scheme', () => {
    expect(sourceLink('javascript:alert(1)')).toBeNull();
    expect(sourceLink('JAVASCRIPT:alert(1)')).toBeNull();
    expect(sourceLink('data:text/html,x')).toBeNull();
  });

  it('refuses an empty id', () => {
    expect(sourceLink('')).toBeNull();
  });
});
