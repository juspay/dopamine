import crypto from "node:crypto";
import path from "node:path";
import { z } from "zod";
import { type Project, ProjectSchema } from "../schemas/projects.js";
import { isAiRefusal } from "../utils/rate-limit.js";
import { generateProjectEntry, type RepoProfile } from "./profile.js";
import { redactSecrets } from "./redact.js";
import { mergeReports } from "./scanners/merge.js";
import { type ActiveRepo, capWarnings, type RepoScanner, type ScanReport } from "./scanners/types.js";

export const RegistryDiffSchema = z.object({
  id: z.string().min(1),
  createdAt: z.string().min(1),
  add: z.array(ProjectSchema),
  retire: z.array(z.object({ name: z.string().min(1), reason: z.string() })),
  reword: z.array(
    z.object({
      name: z.string().min(1),
      before: z.string(),
      after: z.string(),
    }),
  ),
  health: z.array(
    z.object({
      source: z.string(),
      healthy: z.boolean(),
      error: z.string().optional(),
      warnings: z.array(z.string()).optional(),
    }),
  ),
});
export type RegistryDiff = z.infer<typeof RegistryDiffSchema>;

/** Generic words that must not be the only thing a project name and a repo basename share. */
const STOP_TOKENS: ReadonlySet<string> = new Set([
  "ui",
  "api",
  "app",
  "web",
  "docs",
  "core",
  "lib",
  "common",
  "tools",
  "utils",
]);
const SIMILARITY_FLOOR = 0.4;

const RETIRE_DAYS = 120;

function tokens(s: string): Set<string> {
  return new Set(
    s
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter(Boolean),
  );
}

function lastSegment(s: string): string {
  const segs = s
    .replace(/\.git$/, "")
    .split(/[/:]/)
    .filter(Boolean);
  return segs[segs.length - 1] ?? "";
}

function sameSet(a: Set<string>, b: Set<string>): boolean {
  return a.size === b.size && isSubset(a, b);
}

function isSubset(a: Set<string>, b: Set<string>): boolean {
  if (a.size === 0) return false;
  for (const t of a) if (!b.has(t)) return false;
  return true;
}

function sharesMeaningfulToken(a: Set<string>, b: Set<string>): boolean {
  for (const t of a) if (b.has(t) && !STOP_TOKENS.has(t)) return true;
  return false;
}

function pathMatches(p: Project, r: ActiveRepo): boolean {
  if (!p.path || !r.localPath) return false;
  const root = r.localPath.replace(/\/+$/, "");
  return p.path === r.localPath || p.path === root || p.path.startsWith(root + path.sep);
}

function basenames(r: ActiveRepo): Set<string>[] {
  return [lastSegment(r.name), lastSegment(r.remote)].map(tokens);
}

/**
 * Exact match, the only kind a reword may use: the project's `path` equals or lies inside the
 * repo's local path, or the project-name token set equals a repo-basename token set.
 */
export function exactMatch(p: Project, r: ActiveRepo): boolean {
  if (pathMatches(p, r)) return true;
  const name = tokens(p.name);
  return basenames(r).some((b) => sameSet(name, b) && sharesMeaningfulToken(name, b));
}

/**
 * A project matches a repo when it is an exact match, or when the project's name tokens and the
 * repo basename tokens (lowercase, split on non-alphanumerics) are nested: one set is a subset
 * of the other. "Breeze Lighthouse" therefore matches `bz/lighthouse`, while "Dopamine" does not
 * match `juspay/director`. The shared tokens must include a word that is not generic (`ui`,
 * `api`, ...), so a project named "UI" matches no repo called `ui`. The basename comes from the
 * repo name and, separately, from its remote without `.git`; either may match.
 */
export function matchesProject(p: Project, r: ActiveRepo): boolean {
  if (pathMatches(p, r)) return true;
  const name = tokens(p.name);
  return basenames(r).some((b) => (isSubset(name, b) || isSubset(b, name)) && sharesMeaningfulToken(name, b));
}

function words(s: string): Set<string> {
  return new Set([...tokens(s)].filter((t) => t.length >= 3));
}

/** True when two descriptions share fewer than 40% of their words (Jaccard, words of 3+ letters). */
export function materiallyDifferent(a: string, b: string): boolean {
  const wa = words(a);
  const wb = words(b);
  const union = new Set([...wa, ...wb]);
  if (union.size === 0) return false;
  let both = 0;
  for (const t of wa) if (wb.has(t)) both += 1;
  return both / union.size < SIMILARITY_FLOOR;
}

/** The single repo a reword may be computed from: exactly one exact match, else none. */
export function rewordRepo(p: Project, repos: ActiveRepo[]): ActiveRepo | undefined {
  const exact = repos.filter((r) => exactMatch(p, r));
  return exact.length === 1 ? exact[0] : undefined;
}

/**
 * Key of a repo in the `generated` map: its name, or, when another repo in the same scan has that
 * name, its remote (else its local path), so two repos never share an entry.
 */
export function generatedKey(r: ActiveRepo, repos: ActiveRepo[]): string {
  if (!repos.some((o) => o !== r && o.name === r.name)) return r.name;
  return r.remote || `path:${r.localPath ?? r.name}`;
}

function titleCase(s: string): string {
  return s
    .split(/[^A-Za-z0-9]+/)
    .filter(Boolean)
    .map((t) => t.charAt(0).toUpperCase() + t.slice(1))
    .join(" ");
}

/** Name for a repo whose basename has no ASCII letter or digit: its basename, else a short hash of the full name. */
function fallbackName(r: ActiveRepo): string {
  const words = lastSegment(r.name)
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
  if (words) return words;
  return `Repo ${crypto.createHash("sha1").update(r.name).digest("hex").slice(0, 6)}`;
}

/** The owner segment of a repo: from `org/name`, else the remote, else the clone's parent folder. */
function orgOf(r: ActiveRepo): string {
  for (const s of [r.name, r.remote]) {
    const segs = s
      .replace(/\.git$/, "")
      .split(/[/:]/)
      .filter(Boolean);
    if (segs.length >= 2) return segs[segs.length - 2] ?? "";
  }
  return r.localPath ? path.basename(path.dirname(r.localPath)) : "";
}

/**
 * Display names for new projects: the title-cased basename tokens (`svelte-ui-components` ->
 * `Svelte Ui Components`), prefixed with the org only when the name collides, ignoring case, with a
 * current project or another add. A name still taken after that gets a number.
 */
export function displayNames(adds: ActiveRepo[], current: Project[]): string[] {
  const base = adds.map((r) => titleCase(lastSegment(r.name)) || fallbackName(r));
  const count = new Map<string, number>();
  for (const b of base) count.set(b.toLowerCase(), (count.get(b.toLowerCase()) ?? 0) + 1);
  const taken = new Set(current.map((p) => p.name.toLowerCase()));
  const out: string[] = [];
  adds.forEach((r, i) => {
    const b = base[i] ?? r.name;
    const clash = taken.has(b.toLowerCase()) || (count.get(b.toLowerCase()) ?? 0) > 1;
    const stem = clash ? titleCase(`${orgOf(r)} ${b}`) || b : b;
    let name = stem;
    for (let n = 2; taken.has(name.toLowerCase()); n++) name = `${stem} ${n}`;
    taken.add(name.toLowerCase());
    out.push(name);
  });
  return out;
}

export function diffRegistry(
  current: Project[],
  repos: ActiveRepo[],
  generated: Map<string, Project>,
  now: Date,
  repos120: ActiveRepo[],
): RegistryDiff {
  const pending: { r: ActiveRepo; g: Project }[] = [];
  for (const r of repos) {
    if (current.some((p) => matchesProject(p, r))) continue;
    const g = generated.get(generatedKey(r, repos));
    if (g) pending.push({ r, g });
  }
  const names = displayNames(
    pending.map((x) => x.r),
    current,
  );
  const add: Project[] = pending.map(({ r, g }, i) => {
    const { path: _drop, ...rest } = g;
    const named = { ...rest, name: names[i] ?? g.name };
    return r.host === "github" || r.host === "local"
      ? { ...named, ...(r.localPath ? { path: r.localPath } : {}) }
      : named;
  });

  const retire: RegistryDiff["retire"] = [];
  for (const p of current) {
    if (!p.path) continue;
    if (repos120.some((r) => matchesProject(p, r))) continue;
    retire.push({
      name: p.name,
      reason: `${p.path} has no own activity in the last ${RETIRE_DAYS} days`,
    });
  }

  const reword: RegistryDiff["reword"] = [];
  for (const p of current) {
    const r = rewordRepo(p, repos);
    const g = r ? generated.get(generatedKey(r, repos)) : undefined;
    if (g && materiallyDifferent(p.description, g.description)) {
      reword.push({
        name: p.name,
        before: p.description,
        after: g.description,
      });
    }
  }

  return {
    id: crypto.randomBytes(4).toString("hex"),
    createdAt: now.toISOString(),
    add,
    retire,
    reword,
    health: [],
  };
}

export function applyRegistryDiff(current: Project[], diff: RegistryDiff, accept: string[]): Project[] {
  const seen = new Set<string>();
  for (const p of current) {
    if (seen.has(p.name))
      throw new Error(`projects.json has a duplicate project name "${p.name}"; fix it before applying`);
    seen.add(p.name);
  }
  const adds = new Map(diff.add.map((p) => [p.name, p]));
  const retires = new Set(diff.retire.map((r) => r.name));
  const rewords = new Map(diff.reword.map((r) => [r.name, r.after]));
  let out = [...current];
  for (const entry of accept) {
    const i = entry.indexOf(":");
    const kind = i < 0 ? "" : entry.slice(0, i);
    const name = i < 0 ? "" : entry.slice(i + 1);
    if (kind === "add" && adds.has(name)) {
      if (!out.some((p) => p.name === name)) out.push(adds.get(name) as Project);
    } else if (kind === "retire" && retires.has(name)) {
      out = out.filter((p) => p.name !== name);
    } else if (kind === "reword" && rewords.has(name)) {
      const after = rewords.get(name) as string;
      out = out.map((p) => (p.name === name ? { ...p, description: after } : p));
    } else {
      throw new Error(`unknown accept entry "${entry}": not in diff ${diff.id}`);
    }
  }
  return out;
}

const NOISE_SEGMENTS = new Set([
  "reports",
  "report",
  "proof",
  "proofs",
  "evidence",
  "fixtures",
  "fixture",
  "worktrees",
  ".superpowers",
  "node_modules",
  "tmp",
  "scratch",
]);
const NOISE_BASENAME = /(^|[-_.])(proof|proofs|evidence|e2e|fixture|fixtures|scratch|sandbox)([-_.]|$)/i;

/** True for evidence folders, worktrees and scratch checkouts that are not real projects. */
export function isNoiseRepo(r: ActiveRepo): boolean {
  const segments = [...(r.localPath ?? "").split("/"), ...r.name.split("/")].filter(Boolean);
  if (segments.some((s) => NOISE_SEGMENTS.has(s.toLowerCase()))) return true;
  const bases = [r.localPath ? lastSegment(r.localPath) : "", lastSegment(r.name)].filter(Boolean);
  return bases.some((b) => NOISE_BASENAME.test(b) || /-worktrees?/i.test(b));
}

function isIgnored(r: ActiveRepo, ignore: Set<string>): boolean {
  if (ignore.size === 0) return false;
  const candidates = [lastSegment(r.localPath ?? ""), lastSegment(r.name), r.name];
  const m = /[/:]([^/:]+\/[^/:]+?)(?:\.git)?\/?$/.exec(r.remote);
  if (m) candidates.push(m[1]);
  return candidates.some((c) => c && ignore.has(c.toLowerCase()));
}

export interface RefreshDeps {
  scanners: RepoScanner[];
  now: () => Date;
  /** True when the owner's stop file exists; checked before scanning, between repos and before writing. */
  killSwitch: () => boolean;
  loadProjects: () => Project[];
  buildProfile: (r: ActiveRepo) => Promise<RepoProfile>;
  generate: (prompt: string) => Promise<unknown>;
  writeDiff: (d: RegistryDiff) => Promise<void>;
  /** Repos to drop, by basename, `owner/name` or full name; case-insensitive and literal. */
  ignoreRepos?: string[];
  /** Progress sink; defaults to no output. */
  log?: (line: string) => void;
  /** Per model call limit in milliseconds; default 180000. */
  generateTimeoutMs?: number;
}

const DEFAULT_GENERATE_TIMEOUT_MS = 180_000;

class GenerateTimeoutError extends Error {
  constructor(ms: number) {
    super(`model call timed out after ${ms / 1000} s`);
  }
}

function withTimeout<T>(work: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new GenerateTimeoutError(ms)), ms);
  });
  return Promise.race([work, timeout]).finally(() => clearTimeout(timer));
}

function firstLine(s: string): string {
  return redactSecrets(s.split("\n")[0] ?? "").slice(0, 200);
}

/** A provider refusing on organisation policy (or answering HTTP 403) is never worked around. */
export function isPolicyRefusal(msg: string): boolean {
  return isAiRefusal(msg) || /\b403\b/.test(msg);
}

function stopIfKilled(deps: RefreshDeps): void {
  if (deps.killSwitch()) throw new Error("the proposals kill switch is on: registry refresh stopped, nothing written");
}

/** Runs the scanners at 60 and 120 days and writes one diff. Never edits projects.json. */
export async function refreshRegistry(deps: RefreshDeps): Promise<RegistryDiff> {
  stopIfKilled(deps);
  // Inputs first, so a missing projects.json fails before minutes of scanning.
  const current = deps.loadProjects();
  const now = deps.now();
  const log = deps.log ?? (() => undefined);
  const scanAll = async (windowDays: number | undefined, label: string): Promise<ScanReport[]> => {
    log(`scan ${label}: starting`);
    const t0 = Date.now();
    const reports = await Promise.all(deps.scanners.map((s) => s.scan(now, windowDays)));
    const n = reports.reduce((sum, x) => sum + x.repos.length, 0);
    log(`scan ${label}: done, ${n} repos in ${Math.round((Date.now() - t0) / 1000)}s`);
    return reports;
  };
  const reports60 = await scanAll(undefined, "60-day");
  const reports120 = await scanAll(RETIRE_DAYS, `${RETIRE_DAYS}-day`);
  const merged60 = mergeReports(reports60);
  const merged120 = mergeReports(reports120);

  // Noise and ignored repos leave the 60-day list only; the 120-day list still decides retirement.
  const ignore = new Set((deps.ignoreRepos ?? []).map((x) => x.toLowerCase()));
  const skipped: string[] = [];
  merged60.repos = merged60.repos.filter((r) => {
    if (isNoiseRepo(r) || isIgnored(r, ignore)) {
      skipped.push(r.name);
      return false;
    }
    return true;
  });

  let refusal: string | undefined;
  let timedOutMsg: string | undefined;
  const timeoutMs = deps.generateTimeoutMs ?? DEFAULT_GENERATE_TIMEOUT_MS;
  const generate = async (prompt: string): Promise<unknown> => {
    try {
      return await withTimeout(deps.generate(prompt), timeoutMs);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      if (e instanceof GenerateTimeoutError) timedOutMsg = msg;
      else if (isPolicyRefusal(msg)) refusal = msg;
      throw e;
    }
  };

  const generated = new Map<string, Project>();
  const genHealth: RegistryDiff["health"] = [];
  if (skipped.length > 0) {
    const shown = skipped.slice(0, 10).join(", ");
    const more = skipped.length > 10 ? ` and ${skipped.length - 10} more` : "";
    genHealth.push({
      source: "ignore",
      healthy: true,
      warnings: [`skipped ${skipped.length} ignored or noise repos: ${shown}${more}`],
    });
  }
  // Only an add (matches nothing) or an exact-match reword candidate needs an entry.
  const candidates = merged60.repos
    .map((r) => {
      const isAdd = !current.some((p) => matchesProject(p, r));
      const isReword = current.some((p) => rewordRepo(p, merged60.repos) === r);
      return { r, kind: isAdd ? "add" : isReword ? "reword" : undefined };
    })
    .filter((c): c is { r: ActiveRepo; kind: "add" | "reword" } => c.kind !== undefined);
  let idx = 0;
  for (const { r, kind } of candidates) {
    idx++;
    const tag = `[${idx}/${candidates.length}] ${r.name}`;
    const t0 = Date.now();
    const secs = () => Math.round((Date.now() - t0) / 1000);
    stopIfKilled(deps);
    timedOutMsg = undefined;
    log(`${tag}: generating (${kind} candidate)`);
    try {
      const profile = await deps.buildProfile(r);
      if (!profile.purpose && profile.recentThemes.length === 0 && profile.stack.length === 0) {
        genHealth.push({
          source: `generate:${r.name}`,
          healthy: false,
          error: "no local clone to read",
        });
        log(`${tag}: skipped: no local clone to read`);
        continue;
      }
      const res = await generateProjectEntry(profile, generate);
      if (res.ok) {
        generated.set(generatedKey(r, merged60.repos), res.project);
        log(`${tag}: done in ${secs()}s (${kind})`);
      } else {
        const error = timedOutMsg ?? res.error;
        genHealth.push({ source: `generate:${r.name}`, healthy: false, error });
        log(`${tag}: skipped: ${firstLine(error)}`);
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      const timedOut = e instanceof GenerateTimeoutError;
      genHealth.push({
        source: `generate:${r.name}`,
        healthy: false,
        error: timedOut ? msg : `profile failed: ${msg}`,
      });
      log(`${tag}: skipped: ${firstLine(msg)}`);
    }
    if (refusal !== undefined) {
      throw new Error(
        `registry refresh stopped: the model call was refused by organisation policy (${redactSecrets(refusal).slice(0, 200)}); no diff was written`,
      );
    }
  }

  const diff = diffRegistry(current, merged60.repos, generated, now, merged120.repos);
  // A failed or cut-short 120-day scan would make every project look inactive, so retire nothing.
  const incomplete = merged120.health.some((h) => !h.healthy || (h.warnings?.length ?? 0) > 0);
  if (incomplete) {
    diff.retire = [];
    genHealth.push({
      source: "retire",
      healthy: false,
      error: "a 120-day scan was unhealthy or incomplete; no project was proposed for retirement",
    });
  }
  // The 120-day scan decides retirement, so its warnings and truncation must be visible too.
  const warnings120 = merged120.health.flatMap((h) => (h.warnings ?? []).map((w) => `${h.source}: ${w}`));
  const errors120 = merged120.health.filter((h) => !h.healthy).map((h) => `${h.source}: ${h.error ?? "unhealthy"}`);
  if (warnings120.length > 0 || errors120.length > 0) {
    genHealth.push({
      source: "scan-120d",
      healthy: errors120.length === 0,
      ...(errors120.length > 0 ? { error: errors120.join("; ") } : {}),
      warnings: warnings120,
    });
  }
  // Warnings are capped at 25 per source with a visible remainder line, and every message is scrubbed before it is written.
  diff.health = [...merged60.health, ...genHealth].map(({ source, healthy, error, warnings }) => ({
    source,
    healthy,
    ...(error ? { error: redactSecrets(error) } : {}),
    ...(warnings && warnings.length > 0 ? { warnings: capWarnings(warnings).map((w) => redactSecrets(w)) } : {}),
  }));
  stopIfKilled(deps);
  await deps.writeDiff(diff);
  return diff;
}
