import { execFile } from "node:child_process";

const MAX_BUFFER = 64 * 1024 * 1024;

/**
 * Git hooks export GIT_DIR, GIT_INDEX_FILE and friends. Every git child process must run without
 * them, or it acts on the repository that is committing instead of the one it was pointed at.
 */
export function cleanGitEnv(env: NodeJS.ProcessEnv = process.env): NodeJS.ProcessEnv {
  return Object.fromEntries(Object.entries(env).filter(([k]) => !k.startsWith("GIT_")));
}

export function defaultRunGit(cwd: string, args: string[]): Promise<string> {
  return new Promise((resolve, reject) => {
    execFile(
      "git",
      args,
      { cwd, env: cleanGitEnv(), encoding: "utf8", maxBuffer: MAX_BUFFER },
      (err, stdout, stderr) => {
        if (err) {
          reject(
            new Error(`git ${args[0] ?? ""} failed in ${cwd}: ${err.message}${stderr ? `\n${stderr.trim()}` : ""}`),
          );
          return;
        }
        resolve(stdout);
      },
    );
  });
}
