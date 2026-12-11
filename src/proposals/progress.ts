import fs from "node:fs";
import type { MappingSet } from "../agents/project-mapper.js";
import { CONFIG } from "../pipeline/config.js";
import { countBacklog } from "./candidates.js";
import { loadUsage } from "./drain-prod.js";
import { loadPolicy } from "./policy.js";
import { weekKey } from "./scoring.js";
import { loadLedger, loadProposals, type StorePaths } from "./store.js";

/** Every state file the progress view reads. Tests pass a temp directory's paths; production uses CONFIG. */
export interface ProgressPaths extends StorePaths {
  archive: string;
  usage: string;
  mappings: string;
  policy: string;
}

const DEFAULT_PROGRESS_PATHS: ProgressPaths = {
  proposals: CONFIG.STATE.PROPOSALS,
  ledger: CONFIG.STATE.PROPOSAL_LEDGER,
  decisions: CONFIG.STATE.PROPOSAL_DECISIONS,
  archive: CONFIG.STATE.PROPOSAL_ARCHIVE,
  usage: CONFIG.STATE.PROPOSAL_USAGE,
  mappings: CONFIG.STATE.PROJECT_MAPPINGS,
  policy: CONFIG.PROPOSALS.POLICY_FILE,
};

export interface RepoProgress {
  project: string;
  answered: number;
  total: number;
  proposed: number;
  shortfall: number;
}

export interface DrainProgress {
  updatedAt: string | null;
  tokensUsedToday: number;
  dailyBudget: number;
  repos: RepoProgress[];
}

function readMappings(file: string): MappingSet {
  let raw: string;
  try {
    raw = fs.readFileSync(file, "utf8");
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return {};
    throw new Error(`cannot read ${file}: ${err instanceof Error ? err.message : String(err)}`);
  }
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch (err) {
    throw new Error(`corrupt JSON in ${file}: ${err instanceof Error ? err.message : String(err)}`);
  }
  const m = (json as { mappings?: unknown } | null)?.mappings;
  return typeof m === "object" && m !== null && !Array.isArray(m) ? (m as MappingSet) : {};
}

/** Project part of a ledger key (`learningId::project`). */
function projectOfKey(key: string): string | undefined {
  const i = key.indexOf("::");
  return i < 0 ? undefined : key.slice(i + 2);
}

/**
 * How far the backlog drain has got, built only from the drain's own state files. A missing file counts as
 * empty; a corrupt one throws. `total` is the ledger's answered count plus the pairs still waiting
 * (countBacklog, the drain's own count) and falls back to `answered` for a project the policy no longer enrolls.
 */
export async function drainProgress(
  paths: ProgressPaths = DEFAULT_PROGRESS_PATHS,
  now: Date = new Date(),
): Promise<DrainProgress> {
  const [ledger, proposals, archive, usage] = await Promise.all([
    loadLedger(paths),
    loadProposals(paths),
    loadProposals({ ...paths, proposals: paths.archive }),
    loadUsage(paths.usage),
  ]);
  const policy = loadPolicy(() => fs.readFileSync(paths.policy, "utf8"));
  const backlog = countBacklog(readMappings(paths.mappings), ledger, policy, now);

  const ledgerCount: Record<string, number> = Object.create(null);
  let updatedAt: string | null = null;
  for (const [key, e] of Object.entries(ledger)) {
    const project = projectOfKey(key);
    if (project !== undefined) ledgerCount[project] = (ledgerCount[project] ?? 0) + 1;
    if (Number.isNaN(Date.parse(e.answeredAt))) continue;
    if (updatedAt === null || Date.parse(e.answeredAt) > Date.parse(updatedAt)) updatedAt = e.answeredAt;
  }

  const proposed: Record<string, number> = Object.create(null);
  for (const p of [...Object.values(proposals), ...Object.values(archive)]) {
    proposed[p.project] = (proposed[p.project] ?? 0) + 1;
  }
  const wk = weekKey(now);
  const thisWeek: Record<string, number> = Object.create(null);
  for (const p of Object.values(proposals)) {
    if (p.weekKey === wk && p.score >= CONFIG.PROPOSALS.MIN_SCORE) thisWeek[p.project] = (thisWeek[p.project] ?? 0) + 1;
  }

  const projects = new Set([...Object.keys(backlog), ...Object.keys(ledgerCount), ...Object.keys(proposed)]);
  const repos = [...projects].sort().map((project): RepoProgress => {
    const row = Object.hasOwn(backlog, project) ? backlog[project] : undefined;
    const answered = row ? row.answered : (ledgerCount[project] ?? 0);
    return {
      project,
      answered,
      total: row ? row.total : answered,
      proposed: proposed[project] ?? 0,
      shortfall: Math.max(0, CONFIG.PROPOSALS.WEEKLY_MIN - (thisWeek[project] ?? 0)),
    };
  });

  const day = now.toISOString().slice(0, 10);
  return {
    updatedAt,
    tokensUsedToday: Object.hasOwn(usage, day) ? usage[day] : 0,
    dailyBudget: policy.dailyTokenBudget,
    repos,
  };
}
