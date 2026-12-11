import fs from "node:fs/promises";
import { z } from "zod";
import { CONFIG } from "../pipeline/config.js";
import { writeJsonAtomic } from "../pipeline/state.js";
import {
  DecisionSchema,
  LedgerEntrySchema,
  ProposalSchema,
  type Decision,
  type LedgerEntry,
  type Proposal,
  type ProposalState,
} from "./types.js";
import { firstIssue } from "./zod-issue.js";

/** Where the stores live. Tests pass a temp directory's paths; production uses CONFIG. */
export interface StorePaths {
  proposals: string;
  ledger: string;
  decisions: string;
}

const DEFAULT_PATHS: StorePaths = {
  proposals: CONFIG.STATE.PROPOSALS,
  ledger: CONFIG.STATE.PROPOSAL_LEDGER,
  decisions: CONFIG.STATE.PROPOSAL_DECISIONS,
};

const DEFER_TTL_MS = 30 * 24 * 60 * 60 * 1000;

/**
 * Read and validate a state file. Missing file -> fallback. A corrupt or
 * mismatched file throws (naming the file) so a writer never overwrites history it could not read.
 */
async function loadValidated<T>(filePath: string, schema: z.ZodType<T>, fallback: T): Promise<T> {
  let raw: string;
  try {
    raw = await fs.readFile(filePath, "utf8");
  } catch (err) {
    if (err instanceof Error && (err as NodeJS.ErrnoException).code === "ENOENT") return fallback;
    throw new Error(`cannot read ${filePath}: ${err instanceof Error ? err.message : String(err)}`);
  }
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch (err) {
    throw new Error(`corrupt JSON in ${filePath}: ${err instanceof Error ? err.message : String(err)}`);
  }
  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    throw new Error(`invalid data in ${filePath} ${firstIssue(parsed.error)}`);
  }
  return parsed.data;
}

export function proposalKey(learningId: string, project: string): string {
  return `${learningId}::${project}`;
}

export async function loadProposals(paths: StorePaths = DEFAULT_PATHS): Promise<Record<string, Proposal>> {
  return loadValidated(paths.proposals, z.record(z.string(), ProposalSchema), {});
}

export async function saveProposals(p: Record<string, Proposal>, paths: StorePaths = DEFAULT_PATHS): Promise<void> {
  await writeJsonAtomic(paths.proposals, p);
}

export async function loadLedger(paths: StorePaths = DEFAULT_PATHS): Promise<Record<string, LedgerEntry>> {
  return loadValidated(paths.ledger, z.record(z.string(), LedgerEntrySchema), {});
}

export async function saveLedger(l: Record<string, LedgerEntry>, paths: StorePaths = DEFAULT_PATHS): Promise<void> {
  await writeJsonAtomic(paths.ledger, l);
}

export async function loadDecisions(paths: StorePaths = DEFAULT_PATHS): Promise<Decision[]> {
  return loadValidated(paths.decisions, z.array(DecisionSchema), []);
}

// Module-global: serialises appendDecision across all paths in this process.
let appendQueue: Promise<void> = Promise.resolve();

/** Append through one in-process queue so concurrent callers never lose a decision. */
export function appendDecision(d: Decision, paths: StorePaths = DEFAULT_PATHS): Promise<void> {
  // A bad decision on file would make every later load throw, so it never gets written.
  const parsed = DecisionSchema.safeParse(d);
  if (!parsed.success) {
    return Promise.reject(new Error(`invalid decision ${firstIssue(parsed.error)}`));
  }
  const run = appendQueue.then(async () => {
    const all = await loadDecisions(paths);
    all.push(parsed.data);
    await writeJsonAtomic(paths.decisions, all);
  });
  appendQueue = run.catch(() => undefined);
  return run;
}

/**
 * The latest decision for the proposal wins (later `at`; a tie goes to the later array entry, the same rule as
 * feedback's latestDecisions). DecisionSchema rejects an unparseable `at`, so invalid dates cannot reach here.
 * A defer older than 30 days reads as drafted again.
 */
export function currentState(p: Proposal, decisions: Decision[], now: Date): ProposalState {
  let latest: Decision | undefined;
  for (const d of decisions) {
    if (d.proposalId !== p.id) continue;
    if (!latest || Date.parse(d.at) >= Date.parse(latest.at)) latest = d;
  }
  if (!latest) return "drafted";
  switch (latest.decision) {
    case "approve":
      return "approved";
    case "reject":
      return "rejected";
    case "defer":
      return now.getTime() - Date.parse(latest.at) > DEFER_TTL_MS ? "drafted" : "deferred";
  }
}
