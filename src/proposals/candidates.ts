import type { Confidence, MappingSet } from "../agents/project-mapper.js";
import type { ProjectBriefs } from "../schemas/brief.js";
import { levelFor, type Policy } from "./policy.js";
import { proposalKey } from "./store.js";
import type { LedgerEntry } from "./types.js";

export interface Candidate {
  key: string;
  learningId: string;
  project: string;
  confidence: Confidence;
  fromBrief: boolean;
}

const RANK: Record<Confidence, number> = { high: 0, medium: 1, low: 2 };
const RETRY_AFTER_MS = 14 * 86_400_000;

function isConfidence(v: unknown): v is Confidence {
  return v === "high" || v === "medium" || v === "low";
}

/** True when the ledger entry means "do not ask again"; a stale need-info is retried. */
function isAnswered(entry: LedgerEntry | undefined, now: Date): boolean {
  if (!entry) return false;
  if (entry.verdict !== "need-info") return true;
  const at = Date.parse(entry.answeredAt);
  if (Number.isNaN(at)) return true;
  return now.getTime() - at <= RETRY_AFTER_MS;
}

/** Valid, enrolled (learning, project) pairs, deduped to the highest confidence. */
function enrolledPairs(
  mappings: MappingSet,
  policy: Policy,
): Array<{ learningId: string; project: string; confidence: Confidence }> {
  const out: Array<{ learningId: string; project: string; confidence: Confidence }> = [];
  for (const [learningId, list] of Object.entries(mappings)) {
    if (!Array.isArray(list)) continue;
    const best = new Map<string, Confidence>();
    for (const m of list as unknown[]) {
      if (typeof m !== "object" || m === null) continue;
      const { project, confidence } = m as { project?: unknown; confidence?: unknown };
      if (typeof project !== "string" || !isConfidence(confidence)) continue;
      const prev = best.get(project);
      if (prev === undefined || RANK[confidence] < RANK[prev]) best.set(project, confidence);
    }
    for (const [project, confidence] of best) {
      if (levelFor(policy, project) === "off") continue;
      out.push({ learningId, project, confidence });
    }
  }
  return out;
}

function briefLearnings(briefs: ProjectBriefs, project: string): Set<string> {
  const ids = new Set<string>();
  if (!Object.hasOwn(briefs, project)) return ids;
  const actions: unknown = briefs[project]?.actions;
  if (!Array.isArray(actions)) return ids;
  for (const a of actions as unknown[]) {
    const basedOn = typeof a === "object" && a !== null ? (a as { basedOn?: unknown }).basedOn : undefined;
    if (!Array.isArray(basedOn)) continue;
    for (const id of basedOn) if (typeof id === "string") ids.add(id);
  }
  return ids;
}

/**
 * Backlog candidates in a stable order: confidence high to low, brief-sourced
 * first within a tier, then by key. Already-answered keys are skipped.
 */
export function selectCandidates(i: {
  mappings: MappingSet;
  briefs: ProjectBriefs;
  ledger: Record<string, LedgerEntry>;
  policy: Policy;
  now: Date;
  limit: number;
}): Candidate[] {
  const briefCache = new Map<string, Set<string>>();
  const fromBrief = (project: string, learningId: string): boolean => {
    let set = briefCache.get(project);
    if (!set) {
      set = briefLearnings(i.briefs, project);
      briefCache.set(project, set);
    }
    return set.has(learningId);
  };
  const out: Candidate[] = [];
  for (const p of enrolledPairs(i.mappings, i.policy)) {
    const key = proposalKey(p.learningId, p.project);
    if (isAnswered(Object.hasOwn(i.ledger, key) ? i.ledger[key] : undefined, i.now)) continue;
    out.push({ key, ...p, fromBrief: fromBrief(p.project, p.learningId) });
  }
  out.sort((a, b) => {
    if (a.confidence !== b.confidence) return RANK[a.confidence] - RANK[b.confidence];
    if (a.fromBrief !== b.fromBrief) return a.fromBrief ? -1 : 1;
    return a.key < b.key ? -1 : a.key > b.key ? 1 : 0;
  });
  return out.slice(0, Math.max(0, i.limit));
}

/** Per enrolled project: mapped pairs in total and how many are answered (not retryable). */
export function countBacklog(
  mappings: MappingSet,
  ledger: Record<string, LedgerEntry>,
  policy: Policy,
  now: Date,
): Record<string, { answered: number; total: number }> {
  // No prototype: a project named constructor, __proto__ or toString is an ordinary key.
  const out: Record<string, { answered: number; total: number }> = Object.create(null);
  for (const p of enrolledPairs(mappings, policy)) {
    const row = (out[p.project] ??= { answered: 0, total: 0 });
    row.total++;
    const key = proposalKey(p.learningId, p.project);
    if (isAnswered(Object.hasOwn(ledger, key) ? ledger[key] : undefined, now)) row.answered++;
  }
  return out;
}
