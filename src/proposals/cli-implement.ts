import "dotenv/config";
import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import { CONFIG } from "../pipeline/config.js";
import { acquireLock, releaseLock } from "../pipeline/lock.js";
import { isMainModule } from "./drain-prod.js";
import { defaultRunGit } from "./git.js";
import { createPrRunner, openGithubPr } from "./implement/pr.js";
import {
  githubSlug,
  IMPLEMENT_USAGE,
  JOB_TIMEOUT_MS,
  JOB_TOKEN_BUDGET,
  loadRecords,
  parseImplementArgs,
  reportFile,
  runRepoTests,
  saveRecords,
  testArgv,
} from "./implement/prod.js";
import { getImplementer } from "./implement/registry.js";
import { approvedProposals, type RepoTarget, runImplementations, skipReason } from "./implement/run.js";
import { withTempDir } from "./implement/spawn-agent.js";
import { checkoutState, closeWorktree, createWorktree, leftoverWorktree } from "./implement/worktree.js";
import { audit, killSwitchOn, loadPolicy, type Policy } from "./policy.js";
import { buildRepoProfile } from "./profile.js";
import { redactSecrets } from "./redact.js";
import { createReadOnlyTools } from "./sandbox.js";
import { loadDecisions, loadProposals } from "./store.js";

const LOCK_DIR = path.resolve(".locks", "proposals");
/** `workforge create` installs the repo's packages. */
const WORKFORGE_TIMEOUT_MS = 20 * 60_000;

const log = (line: string): void => console.log(`${new Date().toISOString()} ${line}`);

/** The repo's own checkout on this machine. Throws a reason the owner can act on. */
async function repoTarget(policy: Policy, project: string): Promise<RepoTarget & { slug: string }> {
  const repo = policy.repos[project];
  if (!Object.hasOwn(policy.repos, project) || !repo) throw new Error("project is not enrolled");
  if (repo.remote !== "github") throw new Error("only GitHub repos can be built: Bitbucket is switched off");
  if (!repo.source.path) throw new Error("the policy gives no local path for this repo (source.path)");
  const repoPath = await fsp.realpath(repo.source.path);
  const slug = githubSlug(await defaultRunGit(repoPath, ["remote", "get-url", "origin"]));
  const tools = createReadOnlyTools(repoPath);
  const profile = await buildRepoProfile(
    {
      name: project,
      remote: slug,
      host: repo.remote,
      localPath: repoPath,
      ownCommits60d: 0,
      countUnit: "commits",
      windowDays: 60,
      lastActivity: "",
      sources: [],
    },
    { readFile: (name) => tools.readFile(name).catch(() => null), runGit: defaultRunGit },
  );
  const target = { repoPath, slug, profile: { ...profile, defaultBranch: repo.defaultBranch } };
  testArgv(target.profile, repoPath);
  return target;
}

async function main(): Promise<number> {
  const args = parseImplementArgs(process.argv.slice(2));
  if (args.help) {
    console.log(IMPLEMENT_USAGE);
    return 0;
  }
  const policy = loadPolicy(() => fs.readFileSync(CONFIG.PROPOSALS.POLICY_FILE, "utf8"));
  if (!Object.values(policy.repos).some((r) => r.level === "propose+implement")) {
    throw new Error(
      `no repo in ${path.basename(CONFIG.PROPOSALS.POLICY_FILE)} has the level propose+implement: nothing may be built`,
    );
  }
  const proposals = await loadProposals();

  if (args.dryRun) {
    const decisions = await loadDecisions();
    const records = await loadRecords();
    const now = new Date();
    for (const p of approvedProposals(proposals, decisions, now)) {
      const record = Object.hasOwn(records, p.id) ? records[p.id] : undefined;
      const reason =
        skipReason(p, { policy, decisions, record, now }) ??
        (await repoTarget(policy, p.project).then(
          () => null,
          (err: Error) => redactSecrets(err.message),
        ));
      log(`${reason ? `skip  ${p.id} (${p.project}): ${reason}` : `build ${p.id} (${p.project}): ${p.title}`}`);
    }
    return 0;
  }

  const implementer = getImplementer(policy.implementer);
  if (!acquireLock(LOCK_DIR)) {
    log("busy: another proposals job is running");
    return 0;
  }
  let stopRequested = false;
  const onSignal = (sig: string): void => {
    if (stopRequested) {
      releaseLock(LOCK_DIR);
      process.exit(130);
    }
    stopRequested = true;
    log(`${sig} received: stopping, nothing more will be pushed`);
  };
  process.on("SIGINT", () => onSignal("SIGINT"));
  process.on("SIGTERM", () => onSignal("SIGTERM"));

  const run = createPrRunner();
  const workforge = createPrRunner(undefined, WORKFORGE_TIMEOUT_MS);
  try {
    const summary = await runImplementations({
      now: () => new Date(),
      policy,
      proposals,
      loadDecisions: () => loadDecisions(),
      records: { load: () => loadRecords(), save: (r) => saveRecords(r) },
      implementer,
      target: (project) => repoTarget(policy, project),
      worktree: {
        create: ({ repoPath, proposalId, baseBranch }) =>
          createWorktree({ repoPath, proposalId, baseBranch, run: workforge }),
        close: (dir) => closeWorktree(dir, workforge),
        leftover: ({ repoPath, proposalId }) => leftoverWorktree(repoPath, proposalId),
        state: (dir) => checkoutState(dir, run),
      },
      runTests: (worktree, profile) =>
        withTempDir({}, worktree, async (dir) =>
          runRepoTests({ worktree, profile, tempDir: await fsp.realpath(dir), env: process.env }),
        ),
      openPr: async ({ proposal, branch, worktree, tests, testedHead }) => {
        const { slug, profile } = await repoTarget(policy, proposal.project);
        return openGithubPr({
          worktree,
          branch,
          baseBranch: profile.defaultBranch,
          repo: slug,
          proposal,
          run,
          tests,
          testedHead,
          stopped: () => stopRequested || killSwitchOn(),
        });
      },
      writeReport: async (id, markdown) => {
        const file = reportFile(id);
        await fsp.mkdir(path.dirname(file), { recursive: true });
        await fsp.writeFile(file, markdown, "utf8");
      },
      killSwitch: () => stopRequested || killSwitchOn(),
      audit: (e) => audit(e),
      log,
      maxJobs: args.max,
      budgetTokens: Math.min(JOB_TOKEN_BUDGET, policy.dailyTokenBudget),
      timeoutMs: JOB_TIMEOUT_MS,
    });
    log(`result: ${JSON.stringify(summary)}`);
    return summary.failed.length > 0 ? 2 : 0;
  } finally {
    releaseLock(LOCK_DIR);
  }
}

if (isMainModule(import.meta.url, process.argv[1])) {
  main().then(
    (code) => process.exit(code),
    (e) => {
      console.error(redactSecrets(e instanceof Error ? e.message : String(e)));
      process.exit(1);
    },
  );
}
