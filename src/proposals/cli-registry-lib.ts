// The registry CLI's testable parts. No top-level side effects: importing this never loads .env.
import { execFile } from "node:child_process";
import fsp from "node:fs/promises";
import path from "node:path";
import { CONFIG } from "../pipeline/config.js";
import { writeJsonAtomic } from "../pipeline/state.js";
import { type Project, ProjectsSchema } from "../schemas/projects.js";
import { openMcp } from "./mcp-client.js";
import type { AuditEvent } from "./policy.js";
import { redactSecrets } from "./redact.js";
import { applyRegistryDiff, type RegistryDiff, RegistryDiffSchema } from "./registry.js";
import { createReadOnlyTools } from "./sandbox.js";
import { createBitbucketScanner } from "./scanners/bitbucket.js";
import { createGithubScanner } from "./scanners/github.js";
import type { RepoScanner, ScanReport } from "./scanners/types.js";
import { firstIssue } from "./zod-issue.js";

const MAX_DIFF_AGE_MS = 7 * 86_400_000;
const BITBUCKET_TIMEOUT_MS = 30_000;
const POLICY_NAME = path.basename(CONFIG.PROPOSALS.POLICY_FILE);

/** POSIX shell word for a value: bare when it is only safe characters, else single-quoted with `'` written as `'\''`. */
export function shellQuote(value: string): string {
  if (/^[A-Za-z0-9:,._-]+$/.test(value)) return value;
  return `'${value.replace(/'/g, `'\\''`)}'`;
}

/** The accept list for the hint. Entries with a comma would split into two, so they are left out and counted. */
function acceptHint(d: RegistryDiff): { arg: string; skipped: number } {
  const all = [
    ...d.add.map((p) => `add:${p.name}`),
    ...d.retire.map((r) => `retire:${r.name}`),
    ...d.reword.map((r) => `reword:${r.name}`),
  ];
  const entries = all.filter((e) => !e.includes(","));
  const arg = entries.length === 0 ? "add:Name,retire:Name,reword:Name" : shellQuote(entries.join(","));
  return { arg, skipped: all.length - entries.length };
}

export function reviewText(d: RegistryDiff): string {
  const lines = [`Registry diff ${d.id}, created ${d.createdAt}`, ""];
  if (d.add.length + d.retire.length + d.reword.length === 0) lines.push("No changes proposed.");
  for (const p of d.add) lines.push(`add: ${p.name} - ${p.description}`);
  for (const r of d.retire) lines.push(`retire: ${r.name} - ${r.reason}`);
  for (const r of d.reword) lines.push(`reword: ${r.name}\n    before: ${r.before}\n    after:  ${r.after}`);
  lines.push(
    "",
    `Note: retire proposals reflect the scan taken at ${d.createdAt}. They are not re-checked when you apply.`,
    "",
    "Sources:",
  );
  for (const h of d.health) {
    const n = h.warnings?.length ?? 0;
    const state = h.healthy ? "healthy" : `UNHEALTHY (${h.error ?? "unknown error"})`;
    lines.push(`  ${h.source}: ${state}${n > 0 ? `, ${n} warning${n === 1 ? "" : "s"}` : ""}`);
    for (const w of h.warnings ?? []) lines.push(`    - ${w}`);
  }
  const hint = acceptHint(d);
  lines.push("", `To apply: npm run registry:apply -- ${d.id} --accept ${hint.arg}`);
  if (hint.skipped > 0) {
    lines.push(`${hint.skipped} entries with a comma in the name are not shown; apply them with a separate command`);
  }
  return lines.join("\n");
}

/** Runs a shutdown and drops its failure, so it can never mask the original error or result. */
export async function safeShutdown(fn: () => Promise<unknown> | unknown, limitMs = 30_000): Promise<void> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    // A shutdown that hangs must not hold the lock until the watchdog: give up after the limit.
    await Promise.race([
      Promise.resolve().then(fn),
      new Promise<void>((resolve) => {
        timer = setTimeout(resolve, limitMs);
      }),
    ]);
  } catch {
    // Best effort by design.
  } finally {
    clearTimeout(timer);
  }
}

export interface ApplyOptions {
  id: string;
  accept: string[] | undefined;
  projectsFile: string;
  diffFile: string;
  now: () => Date;
  /** Writes the one audit event of a successful apply. */
  audit: (e: AuditEvent) => Promise<void>;
}

function utcStamp(d: Date): string {
  return d
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d+Z$/, "Z");
}

export async function readDiff(diffFile: string): Promise<RegistryDiff> {
  let raw: string;
  try {
    raw = await fsp.readFile(diffFile, "utf8");
  } catch {
    throw new Error(`no diff file at ${diffFile}; run registry:refresh first`);
  }
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch (e) {
    throw new Error(`${diffFile} is not valid JSON: ${e instanceof Error ? e.message : String(e)}`);
  }
  const parsed = RegistryDiffSchema.safeParse(data);
  if (!parsed.success) {
    throw new Error(`${diffFile} is invalid ${firstIssue(parsed.error)}`);
  }
  return parsed.data;
}

export async function applyCommand(
  o: ApplyOptions,
): Promise<{ backup: string; projects: Project[]; auditWarning?: string }> {
  if (!o.accept || o.accept.length === 0) throw new Error("--accept is required, e.g. --accept add:Name,retire:Name");
  const diff = await readDiff(o.diffFile);
  if (diff.id !== o.id) throw new Error(`unknown diff id "${o.id}": the diff on file is ${diff.id}`);
  const age = o.now().getTime() - Date.parse(diff.createdAt);
  if (!(age <= MAX_DIFF_AGE_MS)) throw new Error(`diff ${diff.id} is older than 7 days; run registry:refresh again`);
  // Strict parse: an unreadable projects.json must stop the apply, never be treated as empty.
  const current = ProjectsSchema.parse(JSON.parse(await fsp.readFile(o.projectsFile, "utf8")));
  const applied = applyRegistryDiff(current, diff, o.accept);
  const checked = ProjectsSchema.safeParse(applied);
  if (!checked.success) {
    throw new Error(`refusing to write projects.json: invalid ${firstIssue(checked.error)}`);
  }
  const next = checked.data;
  const backup = `${o.projectsFile}.bak-${utcStamp(o.now())}`;
  await fsp.writeFile(backup, await fsp.readFile(o.projectsFile), {
    flag: "wx",
    mode: 0o600,
  });
  await writeJsonAtomic(o.projectsFile, next);
  // The file has changed by now, so a failed audit is a warning, never a failed apply.
  try {
    await o.audit({
      at: o.now().toISOString(),
      kind: "registry-apply",
      detail: `diff ${diff.id}; accepted ${o.accept.join(",")}; backup ${backup}`,
    });
  } catch (e) {
    const first = redactSecrets((e instanceof Error ? e.message : String(e)).split("\n")[0] ?? "").slice(0, 200);
    return { backup, projects: next, auditWarning: `warning: the audit entry could not be written (${first})` };
  }
  return { backup, projects: next };
}

/** Refresh and apply change state, so they refuse to start while the kill switch is on; review only reads. */
export function assertKillSwitchOff(cmd: string, killSwitchOn: () => boolean): void {
  if (cmd === "review") return;
  if (killSwitchOn()) {
    throw new Error(
      `the proposals kill switch is on (${CONFIG.PROPOSALS.KILL_SWITCH} exists): registry ${cmd} refused. Remove the file to run it.`,
    );
  }
}

/** The usable author patterns: trimmed, blanks dropped. Throws when none is left. */
export function requireAuthorPatterns(patterns: string[]): string[] {
  const usable = patterns.map((p) => p.trim()).filter(Boolean);
  if (usable.length === 0) {
    throw new Error(`${POLICY_NAME} authorPatterns is empty: the scan needs the owner's author patterns`);
  }
  return usable;
}

export function runCommand(cmd: string, args: string[]): Promise<string> {
  return new Promise((resolve, reject) => {
    execFile(cmd, args, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }, (err, stdout) =>
      err ? reject(new Error(`${cmd} ${args[0] ?? ""} failed`)) : resolve(stdout),
    );
  });
}

function unhealthy(name: string, error: string): RepoScanner {
  return {
    name,
    async scan(): Promise<ScanReport> {
      return { source: name, healthy: false, error, repos: [] };
    },
  };
}

/** Resolves a REST path against the base and refuses anything that leaves the base origin. */
export function resolveBitbucketUrl(base: string, p: string): string {
  // Resolve a single-slash path relative to the base with a trailing slash, so a path prefix in the base
  // (https://host/bitbucket) is kept. A scheme or `//host` form is resolved as given and caught below.
  const dir = base.endsWith("/") ? base : `${base}/`;
  const url = new URL(/^\/(?!\/)/.test(p) ? p.slice(1) : p, dir);
  if (url.origin !== new URL(base).origin) throw new Error("refusing Bitbucket request outside the configured host");
  return url.toString();
}

/** Scan roots: ~/Developer plus every policy repo path, without duplicates. */
export function scanRoots(home: string, policyPaths: string[]): string[] {
  return [...new Set([path.join(home, "Developer"), ...policyPaths])];
}

/** Read-only GET against the Bitbucket host: bounded in time, and a redirect is an error, never followed. */
export function createBitbucketRest(
  base: string,
  token: string,
  fetchImpl: typeof fetch = fetch,
): (p: string) => Promise<unknown> {
  return async (p) => {
    const res = await fetchImpl(resolveBitbucketUrl(base, p), {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
      redirect: "error",
      signal: AbortSignal.timeout(BITBUCKET_TIMEOUT_MS),
    });
    if (!res.ok) throw new Error(`Bitbucket GET failed with HTTP ${res.status}`);
    return res.json();
  };
}

export function bitbucketScannerFromEnv(env: NodeJS.ProcessEnv): RepoScanner {
  const base = env.BITBUCKET_BASE_URL;
  const user = env.BITBUCKET_USERNAME;
  const token = env.BITBUCKET_TOKEN;
  const missing = ["BITBUCKET_BASE_URL", "BITBUCKET_USERNAME", "BITBUCKET_TOKEN"].filter((k) => !env[k]);
  if (!base || !user || !token) return unhealthy("bitbucket", `${missing.join(", ")} not set`);
  let host: string;
  try {
    host = new URL(base).host;
  } catch {
    return unhealthy("bitbucket", "BITBUCKET_BASE_URL is not a valid URL");
  }
  return createBitbucketScanner({
    mcp: () =>
      openMcp({
        command: "npx",
        args: ["-y", "@nexus2520/bitbucket-mcp-server@2.2.0"],
        env: {
          BITBUCKET_BASE_URL: base,
          BITBUCKET_USERNAME: user,
          BITBUCKET_TOKEN: token,
        },
      }),
    rest: createBitbucketRest(base, token),
    knownRepos: [],
    host,
  });
}

/**
 * GitHub scanner for the configured logins. With none configured it asks `gh` who is logged in;
 * with no login at all the source is unhealthy, never healthy with nothing found.
 */
export function githubScannerFor(configured: string[], gh: (args: string[]) => Promise<string>): RepoScanner {
  const fixed = configured.map((l) => l.trim()).filter(Boolean);
  let loginPromise: Promise<string[]> | undefined;
  const noLogin = `no GitHub login: set githubLogins in ${POLICY_NAME} or log in with gh`;
  return {
    name: "github",
    async scan(now, windowDays) {
      loginPromise ??=
        fixed.length > 0
          ? Promise.resolve(fixed)
          : gh(["api", "user", "-q", ".login"]).then((s) => [s.trim()].filter(Boolean));
      let logins: string[];
      try {
        logins = await loginPromise;
      } catch {
        return { source: "github", healthy: false, error: `${noLogin} (gh api user failed)`, repos: [] };
      }
      if (logins.length === 0) return { source: "github", healthy: false, error: noLogin, repos: [] };
      return createGithubScanner({ gh, logins }).scan(now, windowDays);
    },
  };
}

/**
 * The registry profile's file reader for a repo's working tree: confined to the tree (a symlink out of it is
 * refused), regular files only (a FIFO or device is never opened for a blocking read), and size-capped.
 * Any failure reads as "no such file".
 */
export function repoFileReader(localPath: string | undefined): (name: string) => Promise<string | null> {
  if (!localPath) return async () => null;
  const tools = createReadOnlyTools(localPath);
  return async (name) => {
    try {
      return await tools.readFile(name);
    } catch {
      return null;
    }
  };
}
