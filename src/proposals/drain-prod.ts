// The drain's production helpers: argument parsing, state files, the search-index loader and the
// grounding wrapper. No top-level side effects, so importing this never loads .env or starts a run.
import { createHash } from "node:crypto";
import fs from "node:fs";
import fsp from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { z } from "zod";
import { CONFIG } from "../pipeline/config.js";
import { isLockHeld } from "../pipeline/lock.js";
import { writeJsonAtomic } from "../pipeline/state.js";
import { hasSearchSchema, openSearchDb } from "../search/db.js";
import { safeJsonParse } from "../utils/json-repair.js";
import type { Candidate } from "./candidates.js";
import { DrainCallError, type DrainLearning, type DrainOutcome, type StoppedBy } from "./drain.js";
import { GroundBusyError, type GroundingOutcome, type GroundNeuroLink } from "./grounding.js";
import { redactSecrets } from "./redact.js";
import { isPolicyRefusal } from "./registry.js";
import { firstIssue } from "./zod-issue.js";

export const DRAIN_USAGE = `proposals:drain - answer the backlog of learning/project pairs, one grounded proposal at a time

Usage: npm run proposals:drain -- [options]

  --hours N     stop starting new candidates after N hours (default 4, at most 24)
  --repos A,B   only these enrolled repos
  --max N       at most N candidates this run (default 40)
  --dry-run     print the candidates only: no model calls, no writes
  --help        this text

Exit codes: 0 done, deadline, kill switch, budget or busy; 3 blocked by organisation policy; 4 too many errors.`;

export interface DrainArgs {
  hours: number;
  repos: string[] | undefined;
  max: number | undefined;
  dryRun: boolean;
  help: boolean;
}

const MAX_HOURS = 24;

/** Pure parser for the CLI arguments; throws a short message on anything it does not understand. */
export function parseDrainArgs(argv: string[]): DrainArgs {
  const out: DrainArgs = { hours: 4, repos: undefined, max: undefined, dryRun: false, help: false };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i] ?? "";
    const eq = arg.startsWith("--") ? arg.indexOf("=") : -1;
    const name = eq >= 0 ? arg.slice(0, eq) : arg;
    const inline = eq >= 0 ? arg.slice(eq + 1) : undefined;
    const value = (): string => {
      if (inline !== undefined) return inline;
      const next = argv[i + 1];
      if (next === undefined || (next.startsWith("--") && !/^-\d/.test(next))) return "";
      i++;
      return next;
    };
    const noValue = (): void => {
      if (inline !== undefined) throw new Error(`${name} takes no value`);
    };
    switch (name) {
      case "--help":
      case "-h":
        noValue();
        out.help = true;
        break;
      case "--dry-run":
        noValue();
        out.dryRun = true;
        break;
      case "--hours": {
        const raw = value();
        const n = Number(raw);
        if (!/^\d+(\.\d+)?$/.test(raw) || !(n > 0) || n > MAX_HOURS) {
          throw new Error(`--hours needs a plain number above 0 and at most ${MAX_HOURS}`);
        }
        out.hours = n;
        break;
      }
      case "--max": {
        const raw = value();
        const n = Number(raw);
        if (!/^\d+$/.test(raw) || n < 1 || !Number.isSafeInteger(n))
          throw new Error("--max needs a whole number of 1 or more");
        out.max = n;
        break;
      }
      case "--repos": {
        const names = value()
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
        if (names.length === 0) throw new Error("--repos needs a comma-separated list of repo names");
        out.repos = names;
        break;
      }
      default:
        throw new Error(`unknown argument: ${redactSecrets(arg).slice(0, 60)}`);
    }
  }
  return out;
}

/** 3 for a policy block and 4 for too many errors, so launchd and the shell runner can tell them apart. */
export function exitCodeFor(stoppedBy: StoppedBy): number {
  if (stoppedBy === "blocked") return 3;
  if (stoppedBy === "errors" || stoppedBy === "timeout") return 4;
  return 0;
}

/** Directory name for a project's clone: safe characters from the name plus a hash of the exact name. Never a path. */
export function cloneSlug(name: string): string {
  const words =
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40)
      .replace(/-+$/, "") || "repo";
  const hash = createHash("sha256").update(name).digest("hex").slice(0, 8);
  return `${words}-${hash}`;
}

/** Tokens spent by the grounding call in flight; the NeuroLink wrapper adds to it, the ground wrapper reads and resets it. */
export interface TokenTally {
  tokens: number;
}

function promptLength(options: unknown): number {
  if (typeof options === "string") return options.length;
  if (typeof options !== "object" || options === null) return 0;
  const input = (options as { input?: unknown }).input;
  const text = typeof input === "object" && input !== null ? (input as { text?: unknown }).text : undefined;
  return typeof text === "string" ? text.length : 0;
}

/** An error thrown by the model call itself (NeuroLink generate). Only these can be a provider refusal. */
export class GenerateError extends Error {
  constructor(message: string, cause?: unknown) {
    super(message, cause === undefined ? undefined : { cause });
    this.name = "GenerateError";
  }
}

/**
 * Counts every generate call. NeuroLink 13.20.9 returns `usage: {input, output, total}` on a generate result;
 * when a provider omits it the count is an estimate, Math.ceil(chars / 4) of the prompt plus the response.
 */
export function countingNeuroLink(nl: GroundNeuroLink, tally: TokenTally): GroundNeuroLink {
  return {
    registerTool: (...a) => nl.registerTool(...a),
    unregisterTool: (...a) => nl.unregisterTool(...a),
    generate: async (options) => {
      let response: Awaited<ReturnType<GroundNeuroLink["generate"]>>;
      try {
        response = await nl.generate(options);
      } catch (e) {
        // A failed call still sent the prompt: count at least that.
        tally.tokens += Math.ceil(promptLength(options) / 4);
        throw new GenerateError(e instanceof Error ? e.message : String(e), e);
      }
      const total = response.usage?.total;
      if (typeof total === "number" && Number.isFinite(total) && total > 0) {
        tally.tokens += total;
      } else {
        const prompt = promptLength(options);
        const content = typeof response.content === "string" ? response.content.length : 0;
        tally.tokens += Math.ceil((prompt + content) / 4);
      }
      return response;
    },
  };
}

export const CANDIDATE_TIMEOUT_MS = 20 * 60_000;

/**
 * The production ground function. A provider refusal (organisation policy, HTTP 403) from the MODEL call
 * (a GenerateError) becomes `blocked`: the run stops and never retries. Any other error is an ordinary
 * candidate error, rethrown with the tokens used so far. After `timeoutMs` the call is aborted through its
 * signal and a `timeout` outcome is returned (even when the call ignores the signal); the timer is always cleared.
 */
export function wrapGround(
  inner: (c: Candidate, signal: AbortSignal) => Promise<GroundingOutcome>,
  tally: TokenTally,
  timeoutMs: number = CANDIDATE_TIMEOUT_MS,
): (c: Candidate) => Promise<DrainOutcome> {
  return async (c) => {
    tally.tokens = 0;
    const ctl = new AbortController();
    let timedOut = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const clock = new Promise<"timeout">((resolve) => {
      timer = setTimeout(() => {
        timedOut = true;
        ctl.abort();
        resolve("timeout");
      }, timeoutMs);
    });
    const run = inner(c, ctl.signal);
    // The losing side of the race must never become an unhandled rejection.
    run.catch(() => undefined);
    const timeoutOutcome = (): DrainOutcome => ({
      status: "timeout",
      reason: `grounding timed out after ${Math.round(timeoutMs / 1000)} s`,
      tokens: tally.tokens,
    });
    try {
      const r = await Promise.race([run, clock]);
      if (r === "timeout") return timeoutOutcome();
      return { ...r, tokens: tally.tokens };
    } catch (e) {
      if (timedOut) return timeoutOutcome();
      if (e instanceof GroundBusyError) throw e;
      const msg = e instanceof Error ? e.message : String(e);
      if (e instanceof GenerateError && isPolicyRefusal(msg)) {
        return {
          status: "blocked",
          reason: redactSecrets(msg.split("\n")[0] ?? "").slice(0, 200),
          tokens: tally.tokens,
        };
      }
      throw new DrainCallError(msg, tally.tokens);
    } finally {
      clearTimeout(timer);
    }
  };
}

const UsageSchema = z.record(z.string().regex(/^\d{4}-\d{2}-\d{2}$/), z.number().finite().nonnegative());

/** UTC day -> tokens. Missing file is empty; a corrupt one throws so the drain never overwrites history it could not read. */
export async function loadUsage(file: string = CONFIG.STATE.PROPOSAL_USAGE): Promise<Record<string, number>> {
  let raw: string;
  try {
    raw = await fsp.readFile(file, "utf8");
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
  const parsed = UsageSchema.safeParse(json);
  if (!parsed.success) throw new Error(`invalid data in ${file} ${firstIssue(parsed.error)}`);
  return parsed.data;
}

export async function saveUsage(u: Record<string, number>, file: string = CONFIG.STATE.PROPOSAL_USAGE): Promise<void> {
  await writeJsonAtomic(file, u);
}

/** Learning text, tool links and the verification state for every indexed video, read-only from the search index. */
export async function loadLearnings(dbPath: string = CONFIG.STATE.SEARCH_DB): Promise<Record<string, DrainLearning>> {
  try {
    await fsp.access(dbPath);
  } catch {
    throw new Error("the search index is missing: run the pipeline first");
  }
  const db = openSearchDb(dbPath, { readonly: true });
  try {
    if (!hasSearchSchema(db)) throw new Error("the search index has no schema yet: run the pipeline first");
    const rows = db.prepare("SELECT id, title, takeaways_json, verification FROM videos").all() as unknown as {
      id: string;
      title: string;
      takeaways_json: string;
      verification: string;
    }[];
    const tools = db.prepare("SELECT name, url FROM tools WHERE video_id = ?");
    const out: Record<string, DrainLearning> = Object.create(null);
    for (const r of rows) {
      let takeaways: string[] = [];
      try {
        const parsed = safeJsonParse(r.takeaways_json);
        if (Array.isArray(parsed)) takeaways = parsed.filter((t): t is string => typeof t === "string");
      } catch {
        takeaways = [];
      }
      const t = tools.all(r.id) as unknown as { name: string; url: string }[];
      out[r.id] = {
        id: r.id,
        title: r.title,
        takeaways,
        toolNames: t.slice(0, 5).map((x) => x.name),
        links: t.map((x) => x.url).filter((u) => u.trim() !== ""),
        verification: r.verification && r.verification !== "unknown" ? r.verification : undefined,
      };
    }
    return out;
  } finally {
    db.close();
  }
}

/** True when `metaUrl` (import.meta.url) is the file `argv1` runs, also for paths with spaces and symlinks. */
export function isMainModule(metaUrl: string, argv1: string | undefined): boolean {
  if (argv1 === undefined) return false;
  try {
    return fs.realpathSync(fileURLToPath(metaUrl)) === fs.realpathSync(argv1);
  } catch {
    return false;
  }
}

/** The pipeline-lock probe: the same rule as `acquireLock` and scripts/lock.sh (live pid; no pid = held for 60 s). */
export const lockHeld = isLockHeld;

/**
 * True when the parent shell (scripts/run-proposals.sh) really holds the repo's proposals lock: the env var
 * names exactly the repo's lock directory and that directory's pid file is this process's parent. A stranger
 * setting the variable cannot make the CLI skip taking the lock.
 */
export function runnerLockTrusted(i: {
  env: NodeJS.ProcessEnv;
  ppid: number;
  repoLockDir: string;
  readPid: (dir: string) => string;
  realpath?: (p: string) => string;
}): boolean {
  const dir = i.env.PROPOSALS_LOCK_DIR;
  if (!dir) return false;
  try {
    const same = dir === i.repoLockDir || (i.realpath !== undefined && i.realpath(dir) === i.realpath(i.repoLockDir));
    if (!same) return false;
    return i.readPid(dir).trim() === String(i.ppid);
  } catch {
    return false;
  }
}

export type StartGate = { action: "skip"; message: string } | { action: "run"; lock: "none" | "own" | "runner" };

/** What the CLI does at start: skip tonight when the pipeline runs, and which lock it needs. Pure, so it is testable. */
export function startGate(i: {
  dryRun: boolean;
  pipelineHeld: () => boolean;
  env: NodeJS.ProcessEnv;
  ppid: number;
  repoLockDir: string;
  readPid: (dir: string) => string;
  realpath?: (p: string) => string;
}): StartGate {
  if (i.dryRun) return { action: "run", lock: "none" };
  if (i.pipelineHeld()) return { action: "skip", message: "pipeline running, skipping tonight" };
  return { action: "run", lock: runnerLockTrusted(i) ? "runner" : "own" };
}
