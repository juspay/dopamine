import { execFile } from "node:child_process";

const MAX_BUFFER = 64 * 1024 * 1024;

/**
 * Git hooks export GIT_DIR, GIT_INDEX_FILE and friends. Every git child process must run without
 * them, or it acts on the repository that is committing instead of the one it was pointed at.
 */
export function cleanGitEnv(env: NodeJS.ProcessEnv = process.env): NodeJS.ProcessEnv {
  return Object.fromEntries(Object.entries(env).filter(([k]) => !k.startsWith("GIT_")));
}

export interface RunGitOptions {
  timeoutMs?: number;
  maxBuffer?: number;
}

export type RunGit = (cwd: string, args: string[], opts?: RunGitOptions) => Promise<string>;

/** Failure from a git child: `code` is the numeric exit status (or "ETIMEDOUT" / a Node error code). */
export class GitError extends Error {
  code?: number | string;
  stdout?: string;
}

const DEFAULT_TIMEOUT_MS = 120_000;
/** Scanner git calls (`git log --all --since` over big repos) get a longer budget than the 2 minute default. */
export const SCANNER_GIT_TIMEOUT_MS = 10 * 60_000;

/** `defaultRunGit` with the scanner timeout. */
export function scannerRunGit(cwd: string, args: string[]): Promise<string> {
  return defaultRunGit(cwd, args, { timeoutMs: SCANNER_GIT_TIMEOUT_MS });
}

/** Never let a token in `https://user:token@host/...` reach an error message or a log. */
function redactUserinfo(text: string): string {
  return text.replace(/(\b[a-z][a-z0-9+.-]*:\/\/)[^\s/@]+@/gi, "$1***@");
}

/**
 * Cleaned env plus the few harmless variables that keep git non-interactive.
 * Note: GIT_SSH_COMMAND overrides any per-host `core.sshCommand` the owner configured.
 * Note: the timeout sends SIGKILL to git only; helper processes git spawned (ssh, credential helpers)
 * can outlive it, because killing a whole process group needs `detached: true`, which execFile does not offer cheaply.
 */
function runEnv(): NodeJS.ProcessEnv {
  return {
    ...cleanGitEnv(),
    GIT_LFS_SKIP_SMUDGE: "1",
    GIT_TERMINAL_PROMPT: "0",
    GIT_ASKPASS: "/bin/false",
    GIT_SSH_COMMAND: "ssh -o BatchMode=yes -o ConnectTimeout=20",
  };
}

const FLAGS_WITH_VALUE = new Set(["-c", "-C", "--git-dir", "--work-tree"]);

/** The subcommand name for error messages, skipping global flags such as `-c k=v` and `--git-dir <p>`. */
function subcommand(args: string[]): string {
  for (let i = 0; i < args.length; i++) {
    const a = args[i] ?? "";
    if (FLAGS_WITH_VALUE.has(a)) i++;
    else if (!a.startsWith("-")) return a;
  }
  return "";
}

export function defaultRunGit(cwd: string, args: string[], opts: RunGitOptions = {}): Promise<string> {
  const timeoutMs = opts.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  return new Promise((resolve, reject) => {
    execFile(
      "git",
      args,
      {
        cwd,
        env: runEnv(),
        encoding: "utf8",
        maxBuffer: opts.maxBuffer ?? MAX_BUFFER,
        timeout: timeoutMs,
        killSignal: "SIGKILL",
      },
      (err, stdout, stderr) => {
        if (!err) {
          resolve(stdout);
          return;
        }
        const raw = err as NodeJS.ErrnoException & { killed?: boolean; signal?: string | null };
        const sub = subcommand(args);
        const timedOut =
          raw.killed === true && raw.signal === "SIGKILL" && raw.code !== "ERR_CHILD_PROCESS_STDIO_MAXBUFFER";
        const reason = timedOut ? `timed out after ${timeoutMs / 1000} s` : raw.message;
        const out = new GitError(
          redactUserinfo(`git ${sub} failed in ${cwd}: ${reason}${stderr ? `\n${stderr.trim()}` : ""}`),
        );
        out.code = timedOut ? "ETIMEDOUT" : raw.code;
        if (typeof stdout === "string") out.stdout = stdout;
        reject(out);
      },
    );
  });
}
