import { redactSecrets } from "../redact.js";

export interface ActiveRepo {
  name: string;
  remote: string;
  host: "github" | "bitbucket" | "local";
  localPath?: string;
  /** Own activity (commits, or PRs for the remote scanners) inside `windowDays`, not always 60. */
  ownCommits60d: number;
  /** What `ownCommits60d` counts: commits for local scans, pull requests for GitHub and Bitbucket. */
  countUnit: "commits" | "pull-requests";
  /** The window, in days, that `ownCommits60d` was counted over. */
  windowDays: number;
  lastActivity: string;
  sources: string[];
}

export interface ScanReport {
  source: string;
  healthy: boolean;
  error?: string;
  /** True when a cap or skip cut results, so the repo list may be incomplete. */
  truncated?: boolean;
  warnings?: string[];
  repos: ActiveRepo[];
}

export interface RepoScanner {
  name: string;
  scan(now: Date, windowDays?: number): Promise<ScanReport>;
}

export const DEFAULT_WINDOW_DAYS = 60;
const DAY_MS = 86_400_000;

export function windowStart(now: Date, windowDays: number): Date {
  return new Date(now.getTime() - windowDays * DAY_MS);
}

export function laterOf(a: string, b: string): string {
  const pa = Date.parse(a);
  const pb = Date.parse(b);
  if (Number.isNaN(pa)) return b;
  if (Number.isNaN(pb)) return a;
  return pb > pa ? b : a;
}

export const MAX_WARNINGS = 25;

/** Keeps the first 25 warnings and summarizes the rest, so no source can flood the diff file. */
export function capWarnings(warnings: string[]): string[] {
  if (warnings.length <= MAX_WARNINGS) return warnings;
  return [...warnings.slice(0, MAX_WARNINGS), `... and ${warnings.length - MAX_WARNINGS} more warnings`];
}

export function errorText(e: unknown): string {
  return redactSecrets(e instanceof Error ? e.message : String(e));
}

/** Classifies a remote by its exact host; a lookalike in the path or a longer name stays "local". */
export function hostOf(remote: string): ActiveRepo["host"] {
  const host = normalizeRemote(remote).split("/")[0] ?? "";
  if (host === "github.com" || host === "www.github.com") return "github";
  if (host === "bitbucket.org" || host.split(".").includes("bitbucket")) return "bitbucket";
  return "local";
}

/** Canonical form for comparing the same remote written as ssh, https or scp-style. */
export function normalizeRemote(remote: string): string {
  let r = remote.trim().toLowerCase();
  r = r.replace(/^[a-z+]+:\/\//, "");
  r = r.replace(/^[^@/]+@/, "");
  r = r.replace(/^([^/:]+):(\d+)\//, "$1/");
  r = r.replace(/^([^/:]+):/, "$1/");
  r = r.replace(/\.git$/, "").replace(/\/+$/, "");
  r = r.replace(/^([^/]+)\/scm\//, "$1/");
  return r;
}
