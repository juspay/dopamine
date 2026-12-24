import type { Confidence, MappingSet } from "../agents/project-mapper.js";
import type { ProjectBriefs } from "../schemas/brief.js";
import { mediaKey, sameVideoKey } from "../utils/instagram-id.js";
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
function isAnswered(entry: LedgerEntry, now: Date): boolean {
  if (entry.verdict !== "need-info") return true;
  const at = Date.parse(entry.answeredAt);
  if (Number.isNaN(at)) return true;
  return now.getTime() - at <= RETRY_AFTER_MS;
}

/** Proposal keys with an answer that counts. Every saved copy of a video shares one key. */
function answeredKeys(ledger: Record<string, LedgerEntry>, now: Date): Set<string> {
  const keys = new Set<string>();
  for (const [key, entry] of Object.entries(ledger)) {
    const at = key.indexOf("::");
    if (at >= 0 && isAnswered(entry, now)) keys.add(proposalKey(mediaKey(key.slice(0, at)), key.slice(at + 2)));
  }
  return keys;
}

type Pair = { learningId: string; project: string; confidence: Confidence };

const sharedKey = (p: Pair): string => proposalKey(mediaKey(p.learningId), p.project);

const isRoundedCopy = (id: string): boolean => id === sameVideoKey(id);

function isBetter(a: Pair, b: Pair): boolean {
  if (a.confidence !== b.confidence) return RANK[a.confidence] < RANK[b.confidence];
  const rounded = isRoundedCopy(a.learningId);
  if (rounded !== isRoundedCopy(b.learningId)) return !rounded;
  return a.learningId < b.learningId;
}

/** One pair per video: the higher confidence, then an exact id over a rounded one, then the first id by name. */
function oncePerVideo(pairs: Pair[]): Pair[] {
  const best = new Map<string, Pair>();
  for (const p of pairs) {
    const prev = best.get(sharedKey(p));
    if (!prev || isBetter(p, prev)) best.set(sharedKey(p), p);
  }
  return [...best.values()];
}

/** Valid, enrolled (learning, project) pairs, deduped to the highest confidence. */
function enrolledPairs(mappings: MappingSet, policy: Policy): Pair[] {
  const out: Pair[] = [];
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
  return oncePerVideo(out);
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
  const answered = answeredKeys(i.ledger, i.now);
  const out: Candidate[] = [];
  for (const p of enrolledPairs(i.mappings, i.policy)) {
    if (answered.has(sharedKey(p))) continue;
    out.push({ key: proposalKey(p.learningId, p.project), ...p, fromBrief: fromBrief(p.project, p.learningId) });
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
  const answered = answeredKeys(ledger, now);
  for (const p of enrolledPairs(mappings, policy)) {
    out[p.project] ??= { answered: 0, total: 0 };
    const row = out[p.project];
    row.total++;
    if (answered.has(sharedKey(p))) row.answered++;
  }
  return out;
}
