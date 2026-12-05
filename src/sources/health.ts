// src/sources/health.ts
//
// When each source last worked, and whether it is failing now, so a source that has
// been down for more than a day raises an alert instead of failing quietly.
import { execa } from "execa";
import { CONFIG } from "../pipeline/config.js";
import { loadState, writeJsonAtomic } from "../pipeline/state.js";

export interface SourceHealth {
  last_success: string | null;
  last_failure: string | null;
  last_error: string | null;
  /** Start of the current run of failures; null while the source is healthy. */
  failing_since: string | null;
}

export type HealthFile = Record<string, SourceHealth>;

export type SourceOutcome = { ok: true } | { ok: false; error: string };

/**
 * What to record for a collector whose collect() threw. A multi-account collector keeps the
 * per-account outcomes it gathered before throwing; any other failure counts against `main`.
 */
export function failedCollectOutcomes(
  c: { source: string; accountOutcomes?(): Map<string, SourceOutcome> },
  error: string,
): Map<string, SourceOutcome> {
  const perAccount = c.accountOutcomes?.();
  if (perAccount && perAccount.size > 0) return new Map(perAccount);
  return new Map([[`${c.source}:main`, { ok: false, error }]]);
}

const HOUR_MS = 3_600_000;

export function recordSourceRun(h: HealthFile, source: string, outcome: SourceOutcome, now: Date): HealthFile {
  const prev: SourceHealth = h[source] ?? {
    last_success: null,
    last_failure: null,
    last_error: null,
    failing_since: null,
  };
  const stamp = now.toISOString();
  const next: SourceHealth = outcome.ok
    ? { ...prev, last_success: stamp, failing_since: null }
    : { ...prev, last_failure: stamp, last_error: outcome.error, failing_since: prev.failing_since ?? stamp };
  return { ...h, [source]: next };
}

/**
 * Sources whose latest run failed and that have not succeeded for more than `hours`.
 * A source that has never succeeded is measured from the start of its failures.
 */
export function failingSources(h: HealthFile, now: Date, hours = 24): string[] {
  return Object.entries(h)
    .filter(([, s]) => {
      if (s.failing_since === null) return false;
      const since = Date.parse(s.last_success ?? s.failing_since);
      return now.getTime() - since > hours * HOUR_MS;
    })
    .map(([source]) => source)
    .sort();
}

async function notify(message: string): Promise<void> {
  await execa("bash", ["scripts/notify-failure.sh", message], { reject: false });
}

/** One alert per failing source through the existing failure channel; it ends with the last error so the alert says what to fix. Never throws. */
export async function alertFailing(
  sources: string[],
  health: HealthFile,
  send: (message: string) => Promise<void> = notify,
): Promise<void> {
  for (const source of sources) {
    try {
      const lastError = health[source]?.last_error;
      await send(`Source ${source} has been failing for over 24h${lastError ? `: ${lastError}` : ""}`);
    } catch (err) {
      console.error(`[health] could not send the alert for ${source}: ${String(err).split("\n")[0]}`);
    }
  }
}

/** Health keys are `<source>:<account>`; a bare source key from an older file becomes `<source>:main`, and a real `:main` record wins. */
export function migrateHealthKeys(h: HealthFile): HealthFile {
  const out: HealthFile = {};
  for (const [key, rec] of Object.entries(h)) if (key.includes(":")) out[key] = rec;
  for (const [key, rec] of Object.entries(h)) {
    if (!key.includes(":") && !(`${key}:main` in out)) out[`${key}:main`] = rec;
  }
  return out;
}

async function readHealthFile(path: string): Promise<HealthFile> {
  const raw = await loadState<unknown>(path, {});
  return raw !== null && typeof raw === "object" && !Array.isArray(raw) ? migrateHealthKeys(raw as HealthFile) : {};
}

export async function loadHealth(path: string = CONFIG.STATE.SOURCE_HEALTH): Promise<HealthFile> {
  return readHealthFile(path);
}

const latestStamp = (s: SourceHealth): number =>
  Math.max(Date.parse(s.last_success ?? "") || 0, Date.parse(s.last_failure ?? "") || 0);

/** Pipeline and harvester health merged, for alerts and listings only; on a shared key the later success or failure wins, a tie goes to the pipeline file. */
export async function loadAllHealth(
  pipelinePath: string = CONFIG.STATE.SOURCE_HEALTH,
  harvestPath: string = CONFIG.STATE.HARVEST_HEALTH,
): Promise<HealthFile> {
  const pipeline = await readHealthFile(pipelinePath);
  const merged: HealthFile = { ...pipeline };
  for (const [key, rec] of Object.entries(await readHealthFile(harvestPath))) {
    const mine = merged[key];
    if (!mine || latestStamp(rec) > latestStamp(mine)) merged[key] = rec;
  }
  return merged;
}

export async function saveHealth(h: HealthFile, path: string = CONFIG.STATE.SOURCE_HEALTH): Promise<void> {
  await writeJsonAtomic(path, h);
}
