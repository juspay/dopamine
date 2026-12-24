import { createHash } from "node:crypto";
import type { MappingSet } from "../agents/project-mapper.js";
import { CONFIG } from "../pipeline/config.js";
import type { BriefAction, ProjectBriefs } from "../schemas/brief.js";
import { type Candidate, countBacklog, selectCandidates } from "./candidates.js";
import type { EvidenceGrade } from "./evidence.js";
import { GroundBusyError, type GroundingOutcome, isHiddenChar, type LearningText } from "./grounding.js";
import { type AuditEvent, levelFor, type Policy } from "./policy.js";
import { redactSecrets } from "./redact.js";
import { fitFromConfidence, scoreProposal, selectForWeek, valueFromGrounding, weekKey } from "./scoring.js";
import { proposalKey } from "./store.js";
import type { GroundingResult, LedgerEntry, Proposal, Verdict } from "./types.js";

/** What the drain needs to know about one learning (a video) beyond its grounding text. */
export interface DrainLearning extends LearningText {
  /** Tool and resource URLs found for the learning; only graded, never shown to a model here. */
  links: string[];
  /** The verifier's overall score, when there is one. */
  verification?: string;
}

export interface DrainInputs {
  mappings: MappingSet;
  briefs: ProjectBriefs;
  learnings: Record<string, DrainLearning>;
}

export interface Store<T> {
  load(): Promise<T>;
  save(v: T): Promise<void>;
}

export type DrainOutcome = (
  | GroundingOutcome
  | { status: "blocked"; reason: string }
  | { status: "timeout"; reason: string }
) & {
  /** Tokens this grounding call used, when known. */
  tokens?: number;
};

/** An ordinary candidate error that still tells the drain how many tokens the failed call used. */
export class DrainCallError extends Error {
  readonly tokens: number;
  constructor(message: string, tokens: number) {
    super(message);
    this.name = "DrainCallError";
    this.tokens = tokens;
  }
}
export type DrainGround = (c: Candidate) => Promise<DrainOutcome>;

export type StoppedBy = "done" | "deadline" | "kill-switch" | "blocked" | "errors" | "budget" | "quota" | "timeout";

export interface DrainSummary {
  answered: number;
  proposed: number;
  byVerdict: Record<Verdict, number>;
  tokensUsed: number;
  stoppedBy: StoppedBy;
}

export interface DrainDeps {
  now: () => Date;
  policy: Policy;
  loadInputs: () => Promise<DrainInputs>;
  ground: DrainGround;
  /**
   * Runs once per project before its first ground call (clone, profile). A failure skips the project for the
   * rest of the run: nothing is written to the ledger and the error counter is not touched.
   */
  prepare: (project: string) => Promise<void>;
  grade: (learning: DrainLearning) => Promise<EvidenceGrade>;
  /** The commit the project's clone is at, "unknown" when there is none. */
  repoHead: (project: string) => string;
  ledger: Store<Record<string, LedgerEntry>>;
  proposals: Store<Record<string, Proposal>>;
  /** Proposals kept out of the weekly list. Same shape as proposals.json. */
  archive: Store<Record<string, Proposal>>;
  /** UTC day (YYYY-MM-DD) -> tokens used that day. */
  usage: Store<Record<string, number>>;
  killSwitch: () => boolean;
  audit: (e: AuditEvent) => Promise<void>;
  log: (line: string) => void;
  deadline: Date;
  maxCandidates: number;
  budget: {
    /** Estimated size of the next call until one has been observed. */
    estimatePerCall: number;
  };
  /** Weekly quota; defaults to CONFIG.PROPOSALS. */
  quota?: { min: number; max: number; minScore: number };
  /** Select and print the candidates only: no model calls, no writes. */
  dryRun?: boolean;
}

export const MAX_CONSECUTIVE_ERRORS = 5;
/** Two timeouts in a row point at the model or the network, not at one candidate: stop the run. */
export const MAX_CONSECUTIVE_TIMEOUTS = 2;
export const DEFAULT_MAX_CANDIDATES = 40;
export const DEFAULT_CALL_ESTIMATE = 50_000;
const RETRY_NOW_MS = 15 * 86_400_000;
const DAY_KEY = /^\d{4}-\d{2}-\d{2}$/;

const TITLE_MAX = 120;
const NOTE_MAX = 200;
const KEEP_USAGE_DAYS = 60;

/** Model- and video-derived text: drop control and invisible characters, collapse whitespace, scrub secrets, cap. */
function tidy(text: string, max: number): string {
  const flat = redactSecrets(Array.from(text, (ch) => (isHiddenChar(ch) ? " " : ch)).join(""))
    .replace(/\s+/g, " ")
    .trim();
  return Array.from(flat).slice(0, max).join("");
}

/** Model text kept with its line structure: hidden characters removed (tab and newline kept), secrets scrubbed. */
function scrub(text: string, allowed = "\t\n"): string {
  return redactSecrets(Array.from(text, (ch) => (isHiddenChar(ch, allowed) ? "" : ch)).join(""));
}

/** Every free-text field of a grounding result, cleaned before it is stored (proposals.json and the archive). */
function storedGrounding(g: GroundingResult): GroundingResult {
  return {
    ...g,
    reason: scrub(g.reason),
    firstPr: scrub(g.firstPr),
    citations: g.citations.map((c) => ({ ...c, file: scrub(c.file, ""), quote: scrub(c.quote, "\t") })),
    files: g.files.map((f) => scrub(f, "")),
    newFiles: (g.newFiles ?? []).map((f) => scrub(f, "")),
  };
}

function firstLineOf(text: string): string {
  return tidy(text.split("\n")[0] ?? "", NOTE_MAX);
}

const short = (id: string): string => Array.from(id).slice(0, 12).join("");

/** A short stable id: the same learning+project key always gives the same proposal id. */
export function proposalId(key: string): string {
  return createHash("sha256").update(key).digest("hex").slice(0, 12);
}

/**
 * Round-robin across projects inside each confidence tier (projects by name), so one big repo
 * cannot take the whole night. The input must already be ordered (selectCandidates does that).
 */
export function interleaveByProject(list: Candidate[]): Candidate[] {
  const tiers: Candidate["confidence"][] = [];
  const byTier = new Map<Candidate["confidence"], Candidate[]>();
  for (const c of list) {
    let arr = byTier.get(c.confidence);
    if (!arr) {
      arr = [];
      byTier.set(c.confidence, arr);
      tiers.push(c.confidence);
    }
    arr.push(c);
  }
  const out: Candidate[] = [];
  for (const tier of tiers) {
    const queues = new Map<string, Candidate[]>();
    for (const c of byTier.get(tier) ?? []) {
      const q = queues.get(c.project);
      if (q) q.push(c);
      else queues.set(c.project, [c]);
    }
    const names = [...queues.keys()].sort();
    for (let round = 0; ; round++) {
      let any = false;
      for (const n of names) {
        const c = queues.get(n)?.[round];
        if (c) {
          out.push(c);
          any = true;
        }
      }
      if (!any) break;
    }
  }
  return out;
}

export function briefAction(briefs: ProjectBriefs, project: string, learningId: string): BriefAction | undefined {
  if (!Object.hasOwn(briefs, project)) return undefined;
  const actions: unknown = briefs[project]?.actions;
  if (!Array.isArray(actions)) return undefined;
  return (actions as BriefAction[]).find((a) => Array.isArray(a?.basedOn) && a.basedOn.includes(learningId));
}

function utcDay(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function emptyVerdicts(): Record<Verdict, number> {
  return { propose: 0, "already-have": 0, "not-fit": 0, "need-info": 0 };
}

function errorLine(e: unknown): string {
  return firstLineOf(e instanceof Error ? e.message : String(e));
}

/** Reconcile the three stores at the start of a run; returns what it changed. */
function reconcile(
  d: DrainDeps,
  ledger: Record<string, LedgerEntry>,
  proposals: Record<string, Proposal>,
  archive: Record<string, Proposal>,
): { added: number; lost: number; duplicate: number } {
  const out = { added: 0, lost: 0, duplicate: 0 };
  for (const id of Object.keys(proposals)) {
    if (Object.hasOwn(archive, id)) {
      delete proposals[id];
      out.duplicate++;
    }
  }
  const known = new Set<string>();
  for (const p of [...Object.values(proposals), ...Object.values(archive)]) {
    known.add(p.id);
    const key = proposalKey(p.learningIds[0] ?? "", p.project);
    if (!Object.hasOwn(ledger, key)) {
      ledger[key] = { key, verdict: "propose", proposalId: p.id, answeredAt: p.createdAt, repoHead: p.repoHead };
      out.added++;
    }
  }
  for (const [key, e] of Object.entries(ledger)) {
    if (e.verdict !== "propose" || !e.proposalId || known.has(e.proposalId)) continue;
    // answeredAt is moved back past the 14 day window so the candidate is picked again in this run.
    ledger[key] = {
      key,
      verdict: "need-info",
      answeredAt: new Date(d.now().getTime() - RETRY_NOW_MS - 86_400_000).toISOString(),
      repoHead: e.repoHead,
      note: "proposal lost, retry",
    };
    out.lost++;
  }
  return out;
}

/** Keeps the newest 60 real days up to today; future-dated and odd keys are left alone and never counted. */
function pruneUsage(usage: Record<string, number>, today: string): void {
  const days = Object.keys(usage)
    .filter((k) => DAY_KEY.test(k) && k <= today)
    .sort();
  for (const old of days.slice(0, Math.max(0, days.length - KEEP_USAGE_DAYS))) delete usage[old];
}

/**
 * The resumable backlog drain. It is the SINGLE WRITER of proposals.json, proposal_ledger.json,
 * proposal_archive.json and proposal_usage.json. The ledger is saved after every answered candidate
 * (atomically, by the store), so a killed run resumes with no duplicate and no loss. Grounding calls run
 * one at a time: the production grounding wrapper shares one NeuroLink instance.
 *
 * Write order per proposal: ledger entry (with proposalId) first, then the proposal (or the archive for a
 * score under the minimum). A kill between the two leaves a ledger entry whose proposal is missing; the next
 * run's reconcile marks it need-info and grounds it again (same stable id, so no duplicate).
 */
export async function runDrain(d: DrainDeps): Promise<DrainSummary> {
  const quota = d.quota ?? {
    min: CONFIG.PROPOSALS.WEEKLY_MIN,
    max: CONFIG.PROPOSALS.WEEKLY_MAX,
    minScore: CONFIG.PROPOSALS.MIN_SCORE,
  };
  const summary: DrainSummary = {
    answered: 0,
    proposed: 0,
    byVerdict: emptyVerdicts(),
    tokensUsed: 0,
    stoppedBy: "done",
  };
  const inputs = await d.loadInputs();
  const ledger = await d.ledger.load();
  const proposals = await d.proposals.load();
  const archive = await d.archive.load();
  const usage = await d.usage.load();
  const fresh = new Set<string>();

  if (!d.dryRun) {
    const r = reconcile(d, ledger, proposals, archive);
    if (r.added + r.lost + r.duplicate > 0) {
      d.log(
        `reconcile: ${r.added} ledger entries added, ${r.lost} lost proposals to retry, ${r.duplicate} duplicates removed`,
      );
      await d.ledger.save(ledger);
      if (r.duplicate > 0) await d.proposals.save(proposals);
    }
  }

  const logBacklog = (label: string): void => {
    const rows = countBacklog(inputs.mappings, ledger, d.policy, d.now());
    for (const project of Object.keys(rows).sort()) {
      d.log(`backlog ${label} ${project}: ${rows[project].answered}/${rows[project].total} answered`);
    }
  };

  const queue = interleaveByProject(
    selectCandidates({
      mappings: inputs.mappings,
      briefs: inputs.briefs,
      ledger,
      policy: d.policy,
      now: d.now(),
      limit: Number.POSITIVE_INFINITY,
    }),
  );
  const planned = Math.min(queue.length, d.maxCandidates);
  logBacklog("start");

  if (d.dryRun) {
    d.log(`dry run: ${planned} candidate(s) would be grounded, no model calls and no writes`);
    queue.slice(0, planned).forEach((c, i) => {
      d.log(`[${i + 1}/${planned}] ${c.project} ${short(c.learningId)}: would ground (${c.confidence})`);
    });
    return summary;
  }

  const shownCount = (project: string, wk: string): number =>
    Object.values(proposals).filter((p) => p.project === project && p.weekKey === wk && p.score >= quota.minScore)
      .length;

  let attempted = 0;
  let errorStreak = 0;
  let timeoutStreak = 0;
  let calls = 0;
  let callTokens = 0;
  let lastCallTokens = 0;
  let skippedForQuota = 0;
  const prepared = new Set<string>();
  const skippedProjects = new Set<string>();
  const missingReported = new Set<string>();

  for (const c of queue) {
    if (attempted >= d.maxCandidates) break;
    if (d.killSwitch()) {
      summary.stoppedBy = "kill-switch";
      break;
    }
    if (d.now().getTime() >= d.deadline.getTime()) {
      summary.stoppedBy = "deadline";
      break;
    }
    const learning = Object.hasOwn(inputs.learnings, c.learningId) ? inputs.learnings[c.learningId] : undefined;
    if (!learning) {
      if (!missingReported.has(c.learningId)) {
        missingReported.add(c.learningId);
        d.log(`${c.project} ${short(c.learningId)}: learning is not in the search index, skipped`);
      }
      continue;
    }
    if (skippedProjects.has(c.project)) continue;
    // A capped repo is skipped before any model call is made for it.
    if (shownCount(c.project, weekKey(d.now())) >= quota.max) {
      skippedForQuota++;
      continue;
    }
    const today = utcDay(d.now());
    // Reserve the cost of one more call: the larger of the average and the last call, 50,000 before any call.
    const usedToday = Object.hasOwn(usage, today) ? usage[today] : 0;
    const remaining = Math.max(0, d.policy.dailyTokenBudget - usedToday);
    // The very first reservation is capped at what is left, so a small budget still allows a call.
    const estimate =
      calls > 0
        ? Math.max(Math.ceil(callTokens / calls), lastCallTokens)
        : Math.min(d.budget.estimatePerCall, remaining);
    if (remaining === 0 || usedToday + estimate > d.policy.dailyTokenBudget) {
      summary.stoppedBy = "budget";
      break;
    }
    if (!prepared.has(c.project)) {
      try {
        await d.prepare(c.project);
        prepared.add(c.project);
      } catch (e) {
        skippedProjects.add(c.project);
        d.log(`${c.project}: prepare failed, project skipped for this run`);
        await d
          .audit({ at: d.now().toISOString(), kind: "drain-prepare-failed", project: c.project, detail: errorLine(e) })
          .catch(() => undefined);
        continue;
      }
    }

    attempted++;
    const started = d.now().getTime();
    let outcome: DrainOutcome | undefined;
    let thrown: unknown;
    try {
      outcome = await d.ground(c);
    } catch (e) {
      thrown = e;
    }

    // The candidate was never asked, so nothing is recorded, and every later one would be refused the same way.
    if (thrown instanceof GroundBusyError) {
      d.log(
        `[${attempted}/${planned}] ${c.project} ${short(c.learningId)}: an earlier call is still stuck, stopping the run`,
      );
      summary.stoppedBy = "timeout";
      break;
    }

    const rawTokens = outcome?.tokens ?? (thrown instanceof DrainCallError ? thrown.tokens : 0);
    const tokens = Number.isFinite(rawTokens) ? Math.max(0, rawTokens) : 0;
    if (tokens > 0) {
      calls++;
      callTokens += tokens;
      lastCallTokens = tokens;
    }
    summary.tokensUsed += tokens;
    usage[today] = usedToday + tokens;
    pruneUsage(usage, today);
    await d.usage.save(usage);

    // A policy refusal stops the run and is never recorded: retrying around it would hide a VPN or policy problem.
    if (outcome?.status === "blocked") {
      d.log(`[${attempted}/${planned}] ${c.project} ${short(c.learningId)}: blocked by policy, stopping the run`);
      await d
        .audit({
          at: d.now().toISOString(),
          kind: "drain-blocked",
          project: c.project,
          detail: tidy(outcome.reason, NOTE_MAX),
        })
        .catch(() => undefined);
      summary.stoppedBy = "blocked";
      break;
    }

    const answeredAt = d.now().toISOString();
    let entry: LedgerEntry;
    let proposal: Proposal | undefined;
    if (outcome?.status === "timeout") {
      // Recorded like any need-info (retried after 14 days), so one slow candidate cannot head the queue every night.
      errorStreak++;
      timeoutStreak++;
      await d
        .audit({ at: answeredAt, kind: "drain-timeout", project: c.project, detail: tidy(outcome.reason, NOTE_MAX) })
        .catch(() => undefined);
      entry = {
        key: c.key,
        verdict: "need-info",
        answeredAt,
        repoHead: d.repoHead(c.project),
        note: `timed out: ${firstLineOf(outcome.reason)}`,
      };
    } else if (outcome === undefined) {
      timeoutStreak = 0;
      // Thrown, non-refusal error: remember it as need-info (retried after 14 days) and move on.
      errorStreak++;
      entry = {
        key: c.key,
        verdict: "need-info",
        answeredAt,
        repoHead: d.repoHead(c.project),
        note: errorLine(thrown),
      };
    } else if (outcome.status === "rejected") {
      errorStreak = 0;
      timeoutStreak = 0;
      entry = {
        key: c.key,
        verdict: "need-info",
        answeredAt,
        repoHead: d.repoHead(c.project),
        note: `grounding rejected: ${firstLineOf(outcome.reason)}`,
      };
    } else {
      errorStreak = 0;
      timeoutStreak = 0;
      const g = outcome.result;
      entry = { key: c.key, verdict: g.verdict, answeredAt, repoHead: d.repoHead(c.project) };
      if (g.verdict === "propose") {
        let grade: EvidenceGrade;
        try {
          grade = await d.grade(learning);
        } catch {
          grade = { tier: "C", unverifiedClaims: [], note: "grade failed" };
        }
        const action = briefAction(inputs.briefs, c.project, c.learningId);
        const id = proposalId(c.key);
        const score = scoreProposal(
          { fit: fitFromConfidence(c.confidence), tier: grade.tier, value: valueFromGrounding(g), effort: g.effort },
          { multiplier: 1 },
        );
        proposal = {
          id,
          project: c.project,
          learningIds: [c.learningId],
          title: tidy(action?.title || learning.title || c.learningId, TITLE_MAX),
          summary: tidy(g.reason, 1200),
          evidenceTier: grade.tier,
          unverifiedClaims: grade.unverifiedClaims.map((u) => scrub(u)),
          grounding: storedGrounding(g),
          score: Number.isFinite(score) ? score : 0,
          createdAt: answeredAt,
          repoHead: d.repoHead(c.project),
          weekKey: weekKey(d.now()),
        };
        entry.proposalId = id;
      } else {
        entry.note = tidy(g.reason, NOTE_MAX);
      }
    }
    // Ledger first, then the proposal (or the archive for a score under the minimum).
    ledger[c.key] = entry;
    await d.ledger.save(ledger);
    if (proposal) {
      if (proposal.score < quota.minScore) {
        archive[proposal.id] = proposal;
        await d.archive.save(archive);
      } else {
        proposals[proposal.id] = proposal;
        fresh.add(proposal.id);
        await d.proposals.save(proposals);
      }
      summary.proposed++;
    }
    summary.answered++;
    summary.byVerdict[entry.verdict]++;

    const seconds = Math.round((d.now().getTime() - started) / 1000);
    d.log(`[${attempted}/${planned}] ${c.project} ${short(c.learningId)}: ${entry.verdict} (${seconds}s)`);

    if (timeoutStreak >= MAX_CONSECUTIVE_TIMEOUTS) {
      d.log(`${MAX_CONSECUTIVE_TIMEOUTS} candidates in a row timed out, stopping the run`);
      summary.stoppedBy = "timeout";
      break;
    }
    if (errorStreak >= MAX_CONSECUTIVE_ERRORS) {
      d.log(`${MAX_CONSECUTIVE_ERRORS} candidates in a row failed, stopping the run`);
      summary.stoppedBy = "errors";
      break;
    }
  }

  if (skippedForQuota > 0) d.log(`skipped ${skippedForQuota} candidate(s) of repos at the weekly maximum`);
  await finalizeWeek(d, proposals, archive, fresh, quota);
  if (summary.stoppedBy === "done") {
    const wk = weekKey(d.now());
    const enrolled = Object.keys(d.policy.repos).filter((p) => levelFor(d.policy, p) !== "off");
    if (enrolled.length > 0 && enrolled.every((p) => shownCount(p, wk) >= quota.max)) summary.stoppedBy = "quota";
  }
  logBacklog("end");
  d.log(
    `drain finished: ${summary.stoppedBy}, answered ${summary.answered}, proposed ${summary.proposed}, tokens ${summary.tokensUsed}`,
  );
  return summary;
}

/**
 * Applies the weekly rule per proposal week to this run's proposals and to any below-minimum proposal left in
 * proposals.json (from any week, e.g. by an older or killed run): the ones not shown move to the archive record.
 * Proposals saved by earlier runs of a week count as already shown there and are never displaced.
 */
async function finalizeWeek(
  d: DrainDeps,
  proposals: Record<string, Proposal>,
  archive: Record<string, Proposal>,
  fresh: Set<string>,
  quota: { min: number; max: number; minScore: number },
): Promise<void> {
  const pending = Object.values(proposals).filter((p) => fresh.has(p.id) || !(p.score >= quota.minScore));
  if (pending.length === 0) return;
  const weeks = [...new Set(pending.map((p) => p.weekKey))].sort();
  const archived: string[] = [];
  for (const wk of weeks) {
    const alreadyShown: Record<string, number> = Object.create(null);
    for (const p of Object.values(proposals)) {
      if (p.weekKey !== wk || fresh.has(p.id) || !(p.score >= quota.minScore)) continue;
      alreadyShown[p.project] = (alreadyShown[p.project] ?? 0) + 1;
    }
    const plan = selectForWeek(
      pending.filter((p) => p.weekKey === wk).map((p) => ({ id: p.id, project: p.project, score: p.score })),
      { minPerWeek: quota.min, maxPerWeek: quota.max, minScore: quota.minScore, alreadyShown },
    );
    for (const [project, missing] of Object.entries(plan.shortfall)) {
      if (missing > 0) d.log(`week ${wk} ${project}: ${missing} short of the weekly minimum of ${quota.min}`);
    }
    archived.push(...plan.archived.map((a) => a.id));
  }
  if (archived.length === 0) return;
  for (const id of archived) {
    archive[id] = proposals[id];
    delete proposals[id];
  }
  // Archive first: a kill between the saves leaves a copy in both, which the next run's reconcile settles.
  await d.archive.save(archive);
  await d.proposals.save(proposals);
}
