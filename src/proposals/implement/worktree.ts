import crypto from "node:crypto";
import nodeFs from "node:fs";
import path from "node:path";
import { redactSecrets } from "../redact.js";
import { AGENT_BRANCH_PREFIX, assertSafeBranch, HARDENED_GIT_ARGS, isEnvFile } from "./guards.js";

/** Runs `args[0]` with `args.slice(1)` in `cwd` (argv only, never a shell string) and returns stdout. */
export type RunTool = (cwd: string, args: string[]) => Promise<string>;

const MAX_SLUG = 40;
const MAX_ERROR = 300;

/** `proposal-<safe id>-<hash>`: lowercase letters, digits and `-`, at most 40 chars, collision-proof by the hash. */
export function proposalSlug(proposalId: string): string {
  const hash = crypto.createHash("sha256").update(proposalId).digest("hex").slice(0, 8);
  const room = MAX_SLUG - "proposal-".length - 1 - hash.length;
  const base = proposalId
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, room)
    .replace(/-+$/g, "");
  return base ? `proposal-${base}-${hash}` : `proposal-${hash}`;
}

function fail(what: string, err: unknown): Error {
  const msg = redactSecrets(err instanceof Error ? err.message : String(err)).slice(0, MAX_ERROR);
  return new Error(`${what}: ${msg}`);
}

function parseWorktrees(porcelain: string): { path: string; branch: string }[] {
  const out: { path: string; branch: string }[] = [];
  for (const block of porcelain.split(/\n\s*\n/)) {
    let p = "";
    let b = "";
    for (const line of block.split("\n")) {
      if (line.startsWith("worktree ")) p = line.slice(9);
      else if (line.startsWith("branch refs/heads/")) b = line.slice(18);
    }
    // A detached checkout has no branch. It is kept: the first entry is always the main checkout.
    if (p) out.push({ path: p, branch: b });
  }
  return out;
}

/**
 * The only filesystem calls this module makes, all read-only. Nothing here deletes a file.
 *
 * An earlier version deleted the env files workforge copies into a worktree. On 2026-12-11 a mutation-test run
 * of it, fed the owner's home directory by a test, deleted every env file under that directory. The files are
 * now left in place and `confineWrites` (os-sandbox.ts) makes them unreadable to the agent and to the tests.
 */
export interface WorktreeFs {
  exists(p: string): boolean;
  realpathSync(p: string): string;
  isDirectory(p: string): boolean;
}

const realFs: WorktreeFs = {
  exists: (p) => nodeFs.existsSync(p),
  realpathSync: (p) => nodeFs.realpathSync(p),
  isDirectory: (p) => nodeFs.lstatSync(p).isDirectory(),
};

export async function createWorktree(i: {
  repoPath: string;
  proposalId: string;
  /** The branch the pull request will target. Without it workforge picks the repository's primary branch. */
  baseBranch?: string;
  run: RunTool;
  fs?: WorktreeFs;
}): Promise<{ path: string; branch: string }> {
  const fsx = i.fs ?? realFs;
  const slug = proposalSlug(i.proposalId);
  const wanted = `feat/${slug}`;
  const base = i.baseBranch === undefined ? [] : ["-b", i.baseBranch];
  if (i.baseBranch !== undefined && !/^[A-Za-z0-9_][A-Za-z0-9._/-]*$/.test(i.baseBranch)) {
    throw new Error("the base branch name is not valid");
  }
  let expected: string;
  try {
    const repoReal = fsx.realpathSync(i.repoPath);
    // workforge puts worktrees at <parent of repo>/feat/<slug>. A path a tool reports is only compared with this.
    expected = path.join(fsx.realpathSync(path.dirname(repoReal)), "feat", slug);
  } catch (err) {
    throw fail("repository path check failed", err);
  }
  if (fsx.exists(expected)) throw new Error("a worktree for this proposal already exists: refusing to reuse it");
  try {
    await i.run(i.repoPath, ["workforge", "create", "-t", "feat", "-n", slug, "-y", ...base]);
  } catch (err) {
    throw fail("workforge create failed", err);
  }
  let listing: string;
  try {
    listing = await i.run(i.repoPath, ["git", "worktree", "list", "--porcelain"]);
  } catch (err) {
    throw fail("could not list worktrees", err);
  }
  const found = parseWorktrees(listing).find((w) => w.branch === wanted);
  if (!found) throw new Error("workforge did not create the expected worktree");
  assertSafeBranch(found.branch, []);
  try {
    if (!fsx.isDirectory(expected) || fsx.realpathSync(expected) !== expected) {
      throw new Error("the expected sibling worktree is missing or is a link");
    }
    if (fsx.realpathSync(found.path) !== expected) throw new Error("path is not the expected sibling worktree");
  } catch (err) {
    throw fail("worktree path check failed", err);
  }
  return { path: expected, branch: found.branch };
}

/** The folder a kept worktree of this proposal occupies, or null. It must be closed before a new attempt. */
export function leftoverWorktree(repoPath: string, proposalId: string, fs: WorktreeFs = realFs): string | null {
  const at = path.join(path.dirname(fs.realpathSync(repoPath)), "feat", proposalSlug(proposalId));
  return fs.exists(at) ? at : null;
}

export interface CheckoutState {
  head: string;
  /** Tracked files that differ from HEAD, or that the index tells git to ignore. */
  changed: string[];
  /** Files git does not know, without the env files workforge copied in. */
  untracked: string[];
}

/** What a checkout holds beyond its last commit: only the commit is published, but the tests see everything. */
export async function checkoutState(worktree: string, run: RunTool): Promise<CheckoutState> {
  const git = (...args: string[]) => run(worktree, ["git", ...HARDENED_GIT_ARGS, ...args]);
  const head = (await git("rev-parse", "HEAD")).trim();
  const status = (await git("status", "--porcelain", "-z", "--untracked-files=all", "--no-renames")).split("\0");
  const flagged = (await git("ls-files", "-v", "-z")).split("\0").filter((l) => l !== "" && !l.startsWith("H "));
  const names = (keep: (l: string) => boolean) => status.filter((l) => l !== "" && keep(l)).map((l) => l.slice(3));
  return {
    head,
    changed: [...names((l) => !l.startsWith("?? ")), ...flagged.map((l) => l.slice(2))],
    untracked: names((l) => l.startsWith("?? ")).filter((f) => !isEnvFile(f)),
  };
}

export async function closeWorktree(worktreePath: string, run: RunTool, fs?: WorktreeFs): Promise<void> {
  const fsx = fs ?? realFs;
  if (typeof worktreePath !== "string" || !path.isAbsolute(worktreePath))
    throw new Error("worktree path must be absolute");
  let real: string;
  try {
    real = fsx.realpathSync(worktreePath);
  } catch (err) {
    throw fail("worktree path does not exist", err);
  }
  let listing: string;
  try {
    listing = await run(real, ["git", "worktree", "list", "--porcelain"]);
  } catch (err) {
    throw fail("cannot list worktrees", err);
  }
  const all = parseWorktrees(listing);
  const idx = all.findIndex((w) => {
    try {
      return fsx.realpathSync(w.path) === real;
    } catch {
      return false;
    }
  });
  if (idx < 0) throw new Error("not a worktree of this repository: refusing to close");
  if (idx === 0) throw new Error("refusing to close the main worktree");
  const branch = (all[idx] as { branch: string }).branch;
  if (!branch.startsWith(AGENT_BRANCH_PREFIX)) throw new Error("not a proposal worktree: refusing to close");
  assertSafeBranch(branch, []);
  try {
    // -s: never sync the worktree's .env back into the owner's checkout.
    await run(path.dirname(real), ["workforge", "close", real, "-s", "-y"]);
  } catch (err) {
    throw fail("workforge close failed", err);
  }
}
