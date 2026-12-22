/** What the OS sandbox (os-sandbox.ts) lets one Claude Code run write. */
import { readFileSync, realpathSync } from "node:fs";
import path from "node:path";
import type { WriteLimits } from "./os-sandbox.js";

/** Canonical even when the last parts do not exist yet: the sandbox sees real paths. */
function real(p: string): string {
  try {
    return realpathSync(p);
  } catch {
    const parent = path.dirname(p);
    return parent === p ? p : path.join(real(parent), path.basename(p));
  }
}

/** The repository's shared git folder, and this checkout's own one inside it. */
function gitFolders(worktree: string): { common: string; own: string } {
  const dotGit = path.join(worktree, ".git");
  let marker: string;
  try {
    marker = readFileSync(dotGit, "utf8");
  } catch (err) {
    // A folder, not a file: this is a main checkout.
    if ((err as NodeJS.ErrnoException).code === "EISDIR") return { common: dotGit, own: dotGit };
    throw err;
  }
  const pointer = /^gitdir: (.+)$/m.exec(marker)?.[1];
  if (!pointer) throw new Error("the worktree's .git file names no git folder");
  const own = real(path.resolve(worktree, pointer.trim()));
  const common = real(path.resolve(own, readFileSync(path.join(own, "commondir"), "utf8").trim()));
  // This folder becomes writable, so it must have exactly the shape of a linked worktree's repository.
  if (path.basename(common) !== ".git" || path.dirname(own) !== path.join(common, "worktrees")) {
    throw new Error("the worktree's git folder is not inside a repository's .git/worktrees");
  }
  return { common, own };
}

/**
 * The worktree, the run's temp folder and, in the shared git folder, only what a commit on this branch writes:
 * new objects, this worktree's own index and HEAD, and this branch's ref and log. Other branches, the hooks and
 * the repository's config stay read-only. The CLI needs no write access to its own state folder.
 */
export function claudeWriteLimits(i: {
  worktree: string;
  branch: string;
  runDir: string;
  settingsFile: string;
}): WriteLimits {
  const worktree = real(i.worktree);
  const { common, own } = gitFolders(worktree);
  const ref = `refs/heads/${i.branch}`;
  const refFiles = [path.join(common, ref), path.join(common, "logs", ref)].flatMap((f) => [f, `${f}.lock`]);
  return {
    // A commit takes the packed-refs lock; without packed-refs itself the lock cannot replace the file.
    writable: [worktree, i.runDir, own, ...refFiles, path.join(common, "packed-refs.lock")],
    // Losing one of these files would lose the owner's unpushed commits.
    addOnly: [path.join(common, "objects")],
    readOnly: [
      // Git follows these files, including the git calls made after the run.
      ...["config", "config.worktree", "commondir", "gitdir"].map((n) => path.join(own, n)),
      own === common ? path.join(own, "hooks") : path.join(worktree, ".git"),
      // Rewriting the settings file would remove the guard hook.
      i.settingsFile,
    ],
  };
}
