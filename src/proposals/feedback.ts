import { isHiddenChar } from "./grounding.js";
import { redactSecrets } from "./redact.js";
import type { RepoCalibration } from "./scoring.js";
import { currentState } from "./store.js";
import type { Decision, Proposal } from "./types.js";

const MULTIPLIER_MIN = 0.5;
const MULTIPLIER_MAX = 1.5;
const AVOID_MAX_PER_PROJECT = 10;
const AVOID_NOTE_MAX = 200;
const STALE_AFTER_MS = 30 * 86_400_000;

function proposalFor(proposals: Record<string, Proposal>, id: string): Proposal | undefined {
  return Object.hasOwn(proposals, id) ? proposals[id] : undefined;
}

/**
 * The latest decision per proposal wins, the same rule as store.currentState: later `at`, ties to the later array
 * entry. DecisionSchema rejects an unparseable `at`, so the invalid-date branch is only a guard.
 */
function latestDecisions(decisions: Decision[]): Decision[] {
  const latest = new Map<string, { d: Decision; t: number }>();
  for (const d of decisions) {
    const t = Date.parse(d.at);
    const cur = latest.get(d.proposalId);
    if (!cur || (!Number.isNaN(t) && (Number.isNaN(cur.t) || t >= cur.t))) latest.set(d.proposalId, { d, t });
  }
  return [...latest.values()].map((e) => e.d);
}

/**
 * Per-project multiplier from the owner's terminal decisions: (approved + 1) / (approved + rejected + 2) * 2,
 * clamped to 0.5..1.5. Only approve and reject count; defer is not a verdict. A decision whose proposal is
 * missing is ignored. Only the latest decision per proposal counts. Every project that has a proposal gets an entry, 1.0 when it has no history.
 */
export function repoCalibration(
  decisions: Decision[],
  proposals: Record<string, Proposal>,
): Record<string, RepoCalibration> {
  const counts = new Map<string, { approved: number; rejected: number }>();
  for (const p of Object.values(proposals)) counts.set(p.project, { approved: 0, rejected: 0 });
  for (const d of latestDecisions(decisions)) {
    if (d.decision !== "approve" && d.decision !== "reject") continue;
    const p = proposalFor(proposals, d.proposalId);
    if (!p) continue;
    const c = counts.get(p.project);
    if (!c) continue;
    if (d.decision === "approve") c.approved++;
    else c.rejected++;
  }
  const out: Record<string, RepoCalibration> = {};
  for (const [project, { approved, rejected }] of counts) {
    const raw = ((approved + 1) / (approved + rejected + 2)) * 2;
    out[project] = { multiplier: Math.min(MULTIPLIER_MAX, Math.max(MULTIPLIER_MIN, raw)) };
  }
  return out;
}

function cleanReason(text: string): string {
  const flat = redactSecrets(Array.from(text, (ch) => (isHiddenChar(ch) ? " " : ch)).join(""))
    .replace(/\s+/g, " ")
    .trim();
  return Array.from(flat).slice(0, AVOID_NOTE_MAX).join("");
}

/**
 * Rejection reasons per project, most frequent first (ties by first seen), at most 10 each. They are
 * owner text but stored data, so hidden characters and secrets are removed. Data only: nothing applies them.
 */
export function avoidNotes(decisions: Decision[], proposals: Record<string, Proposal>): Record<string, string[]> {
  const byProject = new Map<string, Map<string, { text: string; n: number }>>();
  for (const d of latestDecisions(decisions)) {
    if (d.decision !== "reject") continue;
    const p = proposalFor(proposals, d.proposalId);
    if (!p || typeof d.reason !== "string") continue;
    const text = cleanReason(d.reason);
    if (!text) continue;
    let seen = byProject.get(p.project);
    if (!seen) {
      seen = new Map();
      byProject.set(p.project, seen);
    }
    const key = text.toLowerCase();
    const e = seen.get(key);
    if (e) e.n++;
    else seen.set(key, { text, n: 1 });
  }
  const out: Record<string, string[]> = {};
  for (const [project, seen] of byProject) {
    // Array.sort is stable, so equal counts keep first-seen order.
    out[project] = [...seen.values()]
      .sort((a, b) => b.n - a.n)
      .slice(0, AVOID_MAX_PER_PROJECT)
      .map((e) => e.text);
  }
  return out;
}

/**
 * Ids of undecided proposals (drafted or deferred) strictly older than 30 days whose repo head moved.
 * Decided proposals (approved or rejected) are skipped, so the decisions are required.
 * A headOf that throws or returns "" leaves that project's proposals alone. headOf runs once per project.
 */
export async function staleProposals(
  proposals: Record<string, Proposal>,
  headOf: (project: string) => Promise<string>,
  now: Date,
  decisions: Decision[],
): Promise<string[]> {
  const old = Object.values(proposals).filter((p) => {
    const created = Date.parse(p.createdAt);
    if (Number.isNaN(created) || now.getTime() - created <= STALE_AFTER_MS) return false;
    const state = currentState(p, decisions, now);
    return state === "drafted" || state === "deferred";
  });
  const heads = new Map<string, string | null>();
  for (const project of new Set(old.map((p) => p.project))) {
    try {
      const h = await headOf(project);
      heads.set(project, typeof h === "string" && h !== "" ? h : null);
    } catch {
      heads.set(project, null);
    }
  }
  return old
    .filter((p) => {
      const head = heads.get(p.project);
      return head != null && head !== p.repoHead;
    })
    .map((p) => p.id)
    .sort();
}
