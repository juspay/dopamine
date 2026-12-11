import fs from "node:fs";
import path from "node:path";
import {
  type ActiveRepo,
  capWarnings,
  DEFAULT_WINDOW_DAYS,
  errorText,
  hostOf,
  laterOf,
  type RepoScanner,
  type ScanReport,
  windowStart,
} from "./types.js";

const MAX_DEPTH = 4;
const SKIP_DIRS = new Set(["node_modules"]);

export interface LocalGitOptions {
  roots: string[];
  /** Literal substrings matched against the commit author ("Name <email>"), never regexes. */
  authorPatterns: string[];
  runGit: (cwd: string, args: string[]) => Promise<string>;
  /** Overall budget for one scan; each git call has its own timeout, and the scan is sequential. Default 30 minutes. */
  deadlineMs?: number;
  /** Injected for tests. */
  clock?: () => number;
  /** Checked between repos; true stops the scan with a truncated report. */
  killSwitch?: () => boolean;
}

const DEFAULT_DEADLINE_MS = 30 * 60_000;

interface Discovery {
  dirs: string[];
  warnings: string[];
  capped: string[];
}

function discover(dir: string, depth: number, out: Discovery): void {
  let entries: fs.Dirent[];
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch (e) {
    out.warnings.push(`${dir}: ${errorText(e)}`);
    return;
  }
  if (entries.some((e) => e.name === ".git")) {
    out.dirs.push(dir);
    return;
  }
  const subs = entries.filter((e) => e.isDirectory() && !SKIP_DIRS.has(e.name) && !e.name.startsWith("."));
  if (depth >= MAX_DEPTH) {
    if (subs.length > 0) out.capped.push(dir);
    return;
  }
  for (const e of subs) discover(path.join(dir, e.name), depth + 1, out);
}

function hasGitDir(dir: string): boolean {
  try {
    return fs.statSync(path.join(dir, ".git")).isDirectory();
  } catch {
    return false;
  }
}

export function createLocalGitScanner(o: LocalGitOptions): RepoScanner {
  return {
    name: "local-git",
    async scan(now, windowDays = DEFAULT_WINDOW_DAYS): Promise<ScanReport> {
      const patterns = o.authorPatterns.filter((p) => p.trim() !== "");
      // With no pattern nothing can match, and an empty healthy scan would propose retiring every project.
      if (patterns.length === 0) {
        return {
          source: "local-git",
          healthy: false,
          error: "no usable author pattern: set authorPatterns in proposals.policy.json",
          repos: [],
        };
      }
      const warnings: string[] = [];
      const clock = o.clock ?? Date.now;
      const startedAt = clock();
      const deadline = o.deadlineMs ?? DEFAULT_DEADLINE_MS;
      let halted = false;
      let processed = 0;
      // The halt warning goes first so capWarnings can never hide it.
      const halt = (reason: string) => {
        if (halted) return;
        halted = true;
        warnings.unshift(reason);
      };
      const haltReason = (): string | null => {
        if (o.killSwitch?.()) return `scan stopped by the kill switch after ${processed} repos`;
        if (clock() - startedAt > deadline) return `scan deadline reached after ${processed} repos`;
        return null;
      };
      const since = windowStart(now, windowDays).toISOString();
      const repos: ActiveRepo[] = [];
      let attempted = 0;
      let scanned = 0;
      for (const root of o.roots) {
        if (!fs.existsSync(root)) continue;
        attempted++;
        const found: Discovery = { dirs: [], warnings: [], capped: [] };
        try {
          const realRoot = fs.realpathSync(root);
          discover(realRoot, 0, found);
          if (found.capped.length > 0) {
            const sample = found.capped
              .sort()
              .slice(0, 3)
              .map((d) => path.relative(realRoot, d));
            found.warnings.push(
              `${root}: depth cap ${MAX_DEPTH} reached in ${found.capped.length} directories (first 3: ${sample.join(", ")})`,
            );
          }
        } catch (e) {
          warnings.push(`${root}: ${errorText(e)}`);
          continue;
        }
        warnings.push(...found.warnings);
        const groups = new Map<string, string[]>();
        let failures = 0;
        for (const dir of found.dirs) {
          const reason = haltReason();
          if (reason) {
            halt(reason);
            break;
          }
          try {
            const common = (await o.runGit(dir, ["rev-parse", "--git-common-dir"])).trim();
            const key = fs.realpathSync(path.resolve(dir, common));
            groups.set(key, [...(groups.get(key) ?? []), dir]);
          } catch (e) {
            failures++;
            warnings.push(`${dir}: ${errorText(e)}`);
          }
        }
        for (const members of groups.values()) {
          if (halted) break;
          const reason = haltReason();
          if (reason) {
            halt(reason);
            break;
          }
          processed++;
          const canonical = members.find(hasGitDir) ?? members[0]!;
          try {
            const args = ["log", "--all", `--since=${since}`, "--format=%H%x09%cI", "--fixed-strings"];
            for (const p of patterns) args.push(`--author=${p}`);
            const lines = (await o.runGit(canonical, args)).split("\n").filter((l) => l.trim() !== "");
            if (lines.length === 0) continue;
            const last = lines.map((l) => l.split("\t")[1] ?? "").reduce((a, b) => laterOf(a, b), "");
            let remote = "";
            try {
              remote = (await o.runGit(canonical, ["remote", "get-url", "origin"])).trim();
            } catch {
              remote = "";
            }
            repos.push({
              name: remote
                ? remote
                    .replace(/\.git$/, "")
                    .split(/[/:]/)
                    .slice(-2)
                    .join("/")
                : path.basename(canonical),
              remote,
              host: hostOf(remote),
              localPath: canonical,
              ownCommits60d: new Set(lines.map((l) => l.split("\t")[0])).size,
              countUnit: "commits",
              windowDays,
              lastActivity: last,
              sources: ["local-git"],
            });
          } catch (e) {
            failures++;
            warnings.push(`${canonical}: ${errorText(e)}`);
          }
        }
        if (found.dirs.length === 0 || failures < found.dirs.length) scanned++;
        if (halted) break;
      }
      if (attempted > 0 && scanned === 0) {
        return {
          source: "local-git",
          healthy: false,
          error: warnings[0] ?? "no root could be scanned",
          warnings: capWarnings(warnings),
          repos: [],
        };
      }
      return {
        source: "local-git",
        healthy: true,
        ...(warnings.length > 0 ? { truncated: true, warnings: capWarnings(warnings) } : {}),
        repos,
      };
    },
  };
}
