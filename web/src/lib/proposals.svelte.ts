/**
 * Proposals and drain progress from the dashboard server's /api/proposals endpoints, plus the owner's
 * decisions. Unlike labels this is NOT optimistic: a decision is a ruling the implementer acts on later, so
 * the card shows the state the server answered with, never a guess.
 */

import type { DecisionResult, DrainProgress, ProposalDecision, ProposalView } from './types.js';

/** The server's own minimum (proposals-routes.ts MIN_REJECT_REASON), counted the way it cleans a reason. */
export const MIN_REJECT_REASON = 3;
export const MAX_REASON = 500;

let proposals = $state<ProposalView[]>([]);
let progress = $state<DrainProgress | null>(null);
let loaded = $state(false);
let loading = $state(false);
let error = $state<string | null>(null);
let pending = $state<Record<string, true>>({});
let cardErrors = $state<Record<string, string>>({});
let status = $state('');
// Plain, not $state: a caller's $effect must not subscribe to it, or every load would schedule the next one.
let inflight: Promise<void> | null = null;

/** Whitespace collapsed and trimmed, as the server does before it counts. */
export function cleanReason(reason: string): string {
  return reason.replace(/\s+/g, ' ').trim();
}

export function reasonIsValid(reason: string): boolean {
  const n = Array.from(cleanReason(reason)).length;
  return n >= MIN_REJECT_REASON && n <= MAX_REASON;
}

/** The server's JSON `{error}` when there is one, else the HTTP status. */
async function failure(res: Response): Promise<Error> {
  try {
    const body = (await res.json()) as { error?: unknown };
    if (typeof body.error === 'string' && body.error) return new Error(`${body.error} (HTTP ${res.status})`);
  } catch {
    // not JSON: fall through to the status
  }
  return new Error(`HTTP ${res.status}`);
}

const message = (e: unknown): string => (e instanceof Error ? e.message : String(e));

/** Load (or reload) proposals and progress. A call while a load is running joins that load. */
export function loadProposals(): Promise<void> {
  inflight ??= load().finally(() => {
    inflight = null;
  });
  return inflight;
}

async function load(): Promise<void> {
  loading = true;
  error = null;
  try {
    const [pRes, gRes] = await Promise.all([fetch('/api/proposals'), fetch('/api/proposals/progress')]);
    if (!pRes.ok) throw await failure(pRes);
    if (!gRes.ok) throw await failure(gRes);
    const list = (await pRes.json()) as unknown;
    const prog = (await gRes.json()) as DrainProgress;
    if (!Array.isArray(list)) throw new Error('unexpected response from /api/proposals');
    proposals = list as ProposalView[];
    progress = prog && Array.isArray(prog.repos) ? prog : { updatedAt: null, tokensUsedToday: 0, dailyBudget: 0, repos: [] };
  } catch (e) {
    error = `Proposals unavailable: ${message(e)}`;
  } finally {
    loaded = true;
    loading = false;
  }
}

/** Reactive getters: read inside $derived or markup to track. */
export const getProposals = (): ProposalView[] => proposals;
export const getProgress = (): DrainProgress | null => progress;
export const proposalsLoaded = (): boolean => loaded;
export const proposalsLoading = (): boolean => loading;
export const proposalsError = (): string | null => error;
export const isPending = (id: string): boolean => pending[id] === true;
export const cardError = (id: string): string | null => cardErrors[id] ?? null;
/** The latest outcome, for the page's aria-live region. */
export const statusMessage = (): string => status;

const PAST: Record<ProposalDecision, string> = { approve: 'Approved', reject: 'Rejected', defer: 'Deferred' };

/**
 * Send one decision. Resolves true when the server accepted it. A second call for a proposal whose request
 * is still in flight is ignored, so a double click cannot record two decisions.
 */
export async function decide(id: string, decision: ProposalDecision, reason?: string): Promise<boolean> {
  if (pending[id]) return false;
  const item = proposals.find((p) => p.id === id);
  if (!item) return false;
  if (decision === 'reject' && !reasonIsValid(reason ?? '')) {
    cardErrors = { ...cardErrors, [id]: `A reject needs a reason of ${MIN_REJECT_REASON} to ${MAX_REASON} characters.` };
    return false;
  }
  pending = { ...pending, [id]: true };
  const { [id]: _cleared, ...rest } = cardErrors;
  cardErrors = rest;
  try {
    const res = await fetch(`/api/proposals/${encodeURIComponent(id)}/decision`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(reason !== undefined ? { decision, reason: cleanReason(reason) } : { decision })
    });
    if (!res.ok) throw await failure(res);
    const result = (await res.json()) as DecisionResult;
    if (typeof result?.state !== 'string') throw new Error('unexpected response from the decision endpoint');
    proposals = proposals.map((p) => (p.id === id ? { ...p, state: result.state } : p));
    status = `${PAST[decision]}: ${item.title}`;
    return true;
  } catch (e) {
    const text = `${PAST[decision]} not saved: ${message(e)}`;
    cardErrors = { ...cardErrors, [id]: text };
    status = text;
    return false;
  } finally {
    const { [id]: _done, ...left } = pending;
    pending = left;
  }
}

/** Reject several proposals with one shared reason, one request at a time. Resolves the ids that failed. */
export async function bulkReject(ids: string[], reason: string): Promise<string[]> {
  const failed: string[] = [];
  for (const id of ids) {
    if (!(await decide(id, 'reject', reason))) failed.push(id);
  }
  const done = ids.length - failed.length;
  status = failed.length
    ? `Rejected ${done} of ${ids.length}; ${failed.length} failed, see the marked cards.`
    : `Rejected ${done} proposal${done === 1 ? '' : 's'}.`;
  return failed;
}
