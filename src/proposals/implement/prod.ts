// The implementer's production helpers. No top-level side effects, so importing this never starts a run.
import fsp from "node:fs/promises";
import path from "node:path";
import { z } from "zod";
import { CONFIG } from "../../pipeline/config.js";
import { writeJsonAtomic } from "../../pipeline/state.js";
import type { RepoProfile } from "../profile.js";
import { redactSecrets } from "../redact.js";
import { firstIssue } from "../zod-issue.js";
import { denyCommand } from "./guards.js";
import { confineWrites } from "./os-sandbox.js";
import type { ImplementationRecord, TestEvidence } from "./run.js";
import { type AgentRun, childEnv, runAgent } from "./spawn-agent.js";
import { proposalSlug } from "./worktree.js";

export const DEFAULT_MAX_JOBS = 3;
export const JOB_TIMEOUT_MS = 45 * 60_000;
export const JOB_TOKEN_BUDGET = 1_000_000;
const TEST_TIMEOUT_MS = 20 * 60_000;

export const IMPLEMENT_USAGE = `proposals:implement - build approved proposals, each as one draft pull request

Usage: npm run proposals:implement -- [options]

  --max N       at most N proposals this run (default ${DEFAULT_MAX_JOBS})
  --dry-run     print what would be built and what would be skipped: no agent, no worktree, no writes
  --help        this text

Exit codes: 0 done, kill switch or busy; 1 could not start; 2 at least one proposal failed.`;

export interface ImplementArgs {
  max: number;
  dryRun: boolean;
  help: boolean;
}

export function parseImplementArgs(argv: string[]): ImplementArgs {
  const out: ImplementArgs = { max: DEFAULT_MAX_JOBS, dryRun: false, help: false };
  for (let k = 0; k < argv.length; k++) {
    const arg = argv[k] ?? "";
    if (arg === "--help" || arg === "-h") out.help = true;
    else if (arg === "--dry-run") out.dryRun = true;
    else if (arg === "--max" || arg.startsWith("--max=")) {
      const raw = arg === "--max" ? (argv[++k] ?? "") : arg.slice(6);
      if (!/^[1-9]\d{0,3}$/.test(raw)) throw new Error("--max needs a whole number of 1 or more");
      out.max = Number(raw);
    } else throw new Error(`unknown argument: ${redactSecrets(arg).slice(0, 60)}`);
  }
  return out;
}

/** `owner/name` of a github.com remote URL. Throws on any other host or shape. */
export function githubSlug(remoteUrl: string): string {
  const m =
    /^(?:git@github\.com:|ssh:\/\/git@github\.com\/|https:\/\/github\.com\/)([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+?)(?:\.git)?\/?$/.exec(
      remoteUrl.trim(),
    );
  if (!m) throw new Error("the repo's origin is not a github.com repository");
  return `${m[1]}/${m[2]}`;
}

/** The repo's test command as argv. Never a shell string, and only a command the agent itself could run. */
export function testArgv(profile: RepoProfile, worktree: string): string[] {
  const command = profile.commands.test;
  if (!command) throw new Error("the repo has no test command: its change could not be checked");
  if (!/^[A-Za-z0-9 ._:/-]+$/.test(command)) throw new Error("the repo's test command is not a plain command");
  const denied = denyCommand(command, { worktree });
  if (denied) throw new Error(`the repo's test command is not allowed: ${denied}`);
  return command.split(" ").filter(Boolean);
}

/** Runs the repo's tests with writes confined to the worktree and the run's own temp folder. */
export async function runRepoTests(
  i: { worktree: string; tempDir: string; profile: RepoProfile; env: NodeJS.ProcessEnv },
  deps: {
    confine?: typeof confineWrites;
    exec?: (o: Parameters<typeof runAgent>[0]) => Promise<AgentRun>;
  } = {},
): Promise<TestEvidence> {
  const plain = testArgv(i.profile, i.worktree);
  const [bin, ...args] = (deps.confine ?? confineWrites)(plain, {
    writable: [i.worktree, i.tempDir],
    // Git follows this file: a test could point it at a repository of its own, which would then be pushed.
    readOnly: [path.join(i.worktree, ".git")],
  });
  const run = await (deps.exec ?? runAgent)({
    bin: bin as string,
    args,
    cwd: i.worktree,
    env: {
      ...childEnv(i.env, []),
      CI: "1",
      TMPDIR: i.tempDir,
      npm_config_cache: path.join(i.tempDir, "npm-cache"),
      npm_config_yes: "false",
      npm_config_userconfig: path.join(i.tempDir, "npmrc"),
    },
    timeoutMs: TEST_TIMEOUT_MS,
    onLine: () => {},
  });
  const why = run.spawnError ?? run.stopped;
  return {
    command: plain.join(" "),
    passed: why === null && run.code === 0,
    log: redactSecrets(why === null ? run.log : `${run.log}\n${why}`),
  };
}

const RecordsSchema = z.record(
  z.string(),
  z.object({
    state: z.enum(["implementing", "pr-open", "failed"]),
    at: z.string(),
    approvedAt: z.string(),
    url: z.string().optional(),
    reason: z.string().optional(),
  }),
);

/** Throws on a damaged file: reading it as empty would build everything a second time. */
export async function loadRecords(
  file: string = CONFIG.STATE.PROPOSAL_IMPLEMENTATIONS,
): Promise<Record<string, ImplementationRecord>> {
  let raw: string;
  try {
    raw = await fsp.readFile(file, "utf8");
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return {};
    throw err;
  }
  const parsed = RecordsSchema.safeParse(JSON.parse(raw));
  if (!parsed.success) throw new Error(`${path.basename(file)} is invalid ${firstIssue(parsed.error)}`);
  return parsed.data;
}

export async function saveRecords(
  records: Record<string, ImplementationRecord>,
  file: string = CONFIG.STATE.PROPOSAL_IMPLEMENTATIONS,
): Promise<void> {
  await writeJsonAtomic(file, records);
}

/** The id is used as a file name only when it is a plain one. */
export function reportFile(proposalId: string, dir: string = CONFIG.PROPOSALS.REPORT_DIR): string {
  const plain = /^[A-Za-z0-9][A-Za-z0-9._-]{0,99}$/.test(proposalId);
  return path.join(dir, `${plain ? proposalId : proposalSlug(proposalId)}.md`);
}
