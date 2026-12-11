/**
 * Pure view helpers for the Proposals page. No runes and no DOM, so the root vitest run covers them.
 */

import type { ProposalView } from './types.js';

/** Proposals per project, projects in name order, each group keeping the input order. */
export function groupByRepo(items: ProposalView[]): { project: string; items: ProposalView[] }[] {
  const groups = new Map<string, ProposalView[]>();
  for (const item of items) {
    const list = groups.get(item.project);
    if (list) list.push(item);
    else groups.set(item.project, [item]);
  }
  return [...groups.entries()]
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([project, list]) => ({ project, items: list }));
}

const scoreOf = (p: ProposalView): number => (Number.isFinite(p.score) ? p.score : Number.NEGATIVE_INFINITY);

/** Highest score first; equal scores keep their input order. Returns a new array. */
export function sortByScore(items: ProposalView[]): ProposalView[] {
  return [...items].sort((a, b) => {
    const sa = scoreOf(a);
    const sb = scoreOf(b);
    return sa === sb ? 0 : sb > sa ? 1 : -1;
  });
}

/** answered / total as a whole percent in 0..100; 0 when total is 0 or either side is not a finite number. */
export function drainPercent(p: { answered: number; total: number }): number {
  if (!Number.isFinite(p.answered) || !Number.isFinite(p.total) || p.total <= 0) return 0;
  return Math.min(100, Math.max(0, Math.round((p.answered / p.total) * 100)));
}

/** `state` "all" matches every state, any other value matches exactly; a null `project` matches every project. */
export function visible(items: ProposalView[], filter: { state: string; project: string | null }): ProposalView[] {
  return items.filter(
    (p) => (filter.state === 'all' || p.state === filter.state) && (filter.project === null || p.project === filter.project)
  );
}

/** The URL when it is an absolute http(s) URL, otherwise null. Anything a proposal names is untrusted. */
export function safeExternalUrl(raw: string): string | null {
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    return null;
  }
  return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : null;
}

const SCHEME_RE = /^\s*[A-Za-z][A-Za-z0-9+.-]*:/;

/**
 * Where a proposal's source (a learning id) links to: its video page, or the source itself when it is an
 * http(s) URL. Null for an empty id or any other scheme (javascript:, data:, ...), which is shown as text.
 */
export function sourceLink(learningId: string): string | null {
  if (learningId.trim() === '') return null;
  if (SCHEME_RE.test(learningId)) return safeExternalUrl(learningId);
  return `/video/${encodeURIComponent(learningId)}`;
}
