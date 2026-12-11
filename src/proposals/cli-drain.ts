import "dotenv/config";
import { execFile } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { NeuroLink } from "@juspay/neurolink";
import type { MappingSet } from "../agents/project-mapper.js";
import { CONFIG } from "../pipeline/config.js";
import { acquireLock, adoptLock, releaseLock } from "../pipeline/lock.js";
import type { ProjectBriefs } from "../schemas/brief.js";
import { safeShutdown } from "./cli-registry-lib.js";
import { briefAction, DEFAULT_CALL_ESTIMATE, DEFAULT_MAX_CANDIDATES, type DrainDeps, runDrain } from "./drain.js";
import {
  cloneSlug,
  countingNeuroLink,
  DRAIN_USAGE,
  exitCodeFor,
  isMainModule,
  loadLearnings,
  loadUsage,
  lockHeld,
  parseDrainArgs,
  saveUsage,
  startGate,
  type TokenTally,
  wrapGround,
} from "./drain-prod.js";
import { createGithubLinkStatus, gradeEvidence } from "./evidence.js";
import { defaultRunGit } from "./git.js";
import { createVertexGroundGenerate, groundCandidate, TOOL_NAMES } from "./grounding.js";
import { audit, killSwitchOn, loadPolicy, type Policy } from "./policy.js";
import { buildRepoProfile, type RepoProfile } from "./profile.js";
import { redactSecrets } from "./redact.js";
import { createReadOnlyTools, prepareClone, type ReadOnlyTools } from "./sandbox.js";
import { loadLedger, loadProposals, type StorePaths, saveLedger, saveProposals } from "./store.js";

const GH_TIMEOUT_MS = 30_000;
const LOCK_DIR = path.resolve(".locks", "proposals");
const PIPELINE_LOCK_DIR = path.resolve(".locks", "pipeline");

const log = (line: string): void => console.log(`${new Date().toISOString()} ${line}`);

function readJson<T>(file: string, fallback: T): T {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8")) as T;
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return fallback;
    throw new Error(`cannot read ${path.basename(file)}: ${err instanceof Error ? err.message : String(err)}`);
  }
}

function gh(args: string[]): Promise<string> {
  return new Promise((resolve, reject) => {
    execFile("gh", args, { encoding: "utf8", timeout: GH_TIMEOUT_MS, maxBuffer: 8 * 1024 * 1024 }, (err, stdout) =>
      err ? reject(new Error("gh failed")) : resolve(stdout),
    );
  });
}

interface ProjectContext {
  head: string;
  profile: RepoProfile;
  tools: ReadOnlyTools;
}

/** Clone, profile and confined tools per project, built on first use and kept for the run (a failure is kept too). */
function projectContexts(policy: Policy) {
  const cache = new Map<string, Promise<ProjectContext>>();
  const heads = new Map<string, string>();
  const build = async (project: string): Promise<ProjectContext> => {
    if (!Object.hasOwn(policy.repos, project)) throw new Error("project is not enrolled");
    const repo = policy.repos[project];
    const dir = path.join(CONFIG.PROPOSALS.CLONE_DIR, cloneSlug(project));
    const { root, head } = await prepareClone(
      { ...repo.source, branch: repo.defaultBranch },
      dir,
      defaultRunGit,
      CONFIG.PROPOSALS.CLONE_DIR,
    );
    heads.set(project, head);
    const tools = createReadOnlyTools(root);
    const profile = await buildRepoProfile(
      {
        name: project,
        remote: repo.source.cloneUrl ?? "",
        host: repo.remote,
        localPath: root,
        ownCommits60d: 0,
        countUnit: "commits",
        windowDays: 60,
        lastActivity: "",
        sources: [],
      },
      {
        readFile: async (name) => {
          try {
            return await tools.readFile(name);
          } catch {
            return null;
          }
        },
        // Pinned to the clone: git never discovers another repository from here.
        runGit: (_cwd, args) =>
          defaultRunGit(root, ["--git-dir", path.join(root, ".git"), "--work-tree", root, ...args]),
      },
    );
    return { head, profile, tools };
  };
  return {
    get(project: string): Promise<ProjectContext> {
      let p = cache.get(project);
      if (!p) {
        p = build(project);
        cache.set(project, p);
      }
      return p;
    },
    head: (project: string): string => heads.get(project) ?? "unknown",
  };
}

async function main(): Promise<number> {
  const args = parseDrainArgs(process.argv.slice(2));
  if (args.help) {
    console.log(DRAIN_USAGE);
    return 0;
  }
  const policy = loadPolicy(() => fs.readFileSync(CONFIG.PROPOSALS.POLICY_FILE, "utf8"));
  const enrolled = Object.entries(policy.repos)
    .filter(([, r]) => r.level !== "off")
    .map(([name]) => name);
  if (enrolled.length === 0) {
    throw new Error(
      `${path.basename(CONFIG.PROPOSALS.POLICY_FILE)} has no enrolled repo above level off: nothing to drain`,
    );
  }
  let active = enrolled;
  if (args.repos) {
    const unknown = args.repos.filter((r) => !enrolled.includes(r));
    if (unknown.length > 0) {
      throw new Error(
        `--repos names ${unknown.length} repo(s) that are not enrolled; enrolled: ${enrolled.join(", ")}`,
      );
    }
    active = args.repos;
  }
  const scoped: Policy = { ...policy, repos: Object.fromEntries(active.map((n) => [n, policy.repos[n]])) };

  // The pipeline slots are 00:30, 06:30, 12:30 and 18:30; never wait for one.
  // The shell runner holds .locks/proposals (pid = the runner shell) and names it in PROPOSALS_LOCK_DIR; it is
  // trusted only when that pid is this process's parent. Anything else: this process takes the lock itself.
  const gate = startGate({
    dryRun: args.dryRun,
    pipelineHeld: () => lockHeld(PIPELINE_LOCK_DIR),
    env: process.env,
    ppid: process.ppid,
    repoLockDir: LOCK_DIR,
    readPid: (dir) => fs.readFileSync(path.join(dir, "pid"), "utf8"),
    realpath: (p) => fs.realpathSync(p),
  });
  if (gate.action === "skip") {
    log(gate.message);
    return 0;
  }
  const ownLock = gate.lock === "own";
  // Under the runner: the lock's pid becomes this process, so a runner killed with SIGKILL still leaves a live owner.
  if (gate.lock === "runner") adoptLock(LOCK_DIR);
  if (ownLock && !acquireLock(LOCK_DIR)) {
    log("busy: another proposals drain is running");
    return 0;
  }

  // Built-ins off and external MCP off: the instance may only use our three read-only tools.
  // NEUROLINK_SKIP_MCP is NeuroLink's documented kill switch for MCP initialisation (initializeMCP in neurolink.js).
  process.env.NEUROLINK_SKIP_MCP = "true";
  const neurolink = args.dryRun
    ? undefined
    : new NeuroLink({ tools: { include: [...TOOL_NAMES], disableBuiltinTools: true } });

  // One cleanup path for a normal end and for a second signal: shut the model client down, release our lock.
  let cleaned = false;
  const cleanup = async (): Promise<void> => {
    if (cleaned) return;
    cleaned = true;
    if (neurolink) await safeShutdown(() => neurolink.shutdown());
    if (ownLock) releaseLock(LOCK_DIR);
  };
  let stopRequested = false;
  const onSignal = (sig: string): void => {
    if (stopRequested) {
      log(`${sig} again: cleaning up and exiting now`);
      const hardStop = setTimeout(() => process.exit(130), 10_000);
      hardStop.unref();
      void cleanup().finally(() => process.exit(130));
      return;
    }
    stopRequested = true;
    log(`${sig} received: finishing the current candidate, then stopping`);
  };
  process.on("SIGINT", () => onSignal("SIGINT"));
  process.on("SIGTERM", () => onSignal("SIGTERM"));
  try {
    const mappings = readJson<{ mappings?: MappingSet }>(CONFIG.STATE.PROJECT_MAPPINGS, {}).mappings ?? {};
    const briefs = readJson<ProjectBriefs>(CONFIG.STATE.PROJECT_BRIEFS, {});
    const learnings = await loadLearnings();
    const paths: StorePaths = {
      proposals: CONFIG.STATE.PROPOSALS,
      ledger: CONFIG.STATE.PROPOSAL_LEDGER,
      decisions: CONFIG.STATE.PROPOSAL_DECISIONS,
    };
    const archivePaths: StorePaths = { ...paths, proposals: CONFIG.STATE.PROPOSAL_ARCHIVE };
    const tally: TokenTally = { tokens: 0 };
    const contexts = projectContexts(scoped);
    const generate = neurolink ? createVertexGroundGenerate(countingNeuroLink(neurolink, tally)) : undefined;

    const ground = wrapGround(async (c, signal) => {
      if (!generate) throw new Error("no model in a dry run");
      const learning = Object.hasOwn(learnings, c.learningId) ? learnings[c.learningId] : undefined;
      if (!learning) throw new Error("learning is not in the search index");
      const ctx = await contexts.get(c.project);
      return groundCandidate({
        candidate: c,
        learning,
        brief: briefAction(briefs, c.project, c.learningId),
        profile: ctx.profile,
        tools: ctx.tools,
        generate,
        signal,
      });
    }, tally);

    const deps: DrainDeps = {
      now: () => new Date(),
      policy: scoped,
      loadInputs: async () => ({ mappings, briefs, learnings }),
      ground,
      prepare: async (project) => {
        await contexts.get(project);
      },
      grade: (l) =>
        gradeEvidence(
          { id: l.id, takeaways: l.takeaways, links: l.links, verificationScore: l.verification },
          { linkStatus: createGithubLinkStatus(gh), now: new Date() },
        ),
      repoHead: (p) => contexts.head(p),
      ledger: { load: () => loadLedger(paths), save: (v) => saveLedger(v, paths) },
      proposals: { load: () => loadProposals(paths), save: (v) => saveProposals(v, paths) },
      archive: { load: () => loadProposals(archivePaths), save: (v) => saveProposals(v, archivePaths) },
      usage: { load: () => loadUsage(), save: (u) => saveUsage(u) },
      killSwitch: () => stopRequested || killSwitchOn(),
      audit: (e) => audit(e),
      log,
      deadline: new Date(Date.now() + args.hours * 3_600_000),
      maxCandidates: args.max ?? DEFAULT_MAX_CANDIDATES,
      budget: { estimatePerCall: DEFAULT_CALL_ESTIMATE },
      dryRun: args.dryRun,
    };
    const summary = await runDrain(deps);
    log(`result: ${JSON.stringify(summary)}`);
    return exitCodeFor(summary.stoppedBy);
  } finally {
    await cleanup();
  }
}

if (isMainModule(import.meta.url, process.argv[1])) {
  // process.exit after the cleanup: a hung model request must not keep the process (and its lock) alive.
  main().then(
    (code) => process.exit(code),
    (e) => {
      console.error(redactSecrets(e instanceof Error ? e.message : String(e)));
      process.exit(1);
    },
  );
}
