import { CONFIG } from "../pipeline/config.js";
import type { EvidenceTier, GroundingResult } from "./types.js";

export interface Scored {
  id: string;
  project: string;
  score: number;
}

export interface RepoCalibration {
  multiplier: number;
}

const TIER_WEIGHT: Record<EvidenceTier, number> = { A: 1.0, B: 0.7, C: 0.4 };
const EFFORT_COST: Record<"S" | "M" | "L", number> = { S: 1, M: 2, L: 4 };

function clamp(n: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, n));
}

/**
 * fit x tier weight x (value / 5) / effort cost x repo multiplier, rounded to 4 decimals.
 * Dividing value by 5 keeps a perfect small proposal at exactly 1.0, so MIN_SCORE is meaningful.
 */
export function scoreProposal(
  i: { fit: number; tier: EvidenceTier; value: 1 | 2 | 3 | 4 | 5; effort: "S" | "M" | "L" },
  calib: RepoCalibration,
): number {
  const fit = Number.isFinite(i.fit) ? clamp(i.fit, 0, 1) : 0;
  const m = calib?.multiplier;
  const multiplier = typeof m === "number" && Number.isFinite(m) ? clamp(m, 0.5, 1.5) : 1;
  const raw = (fit * TIER_WEIGHT[i.tier] * (i.value / 5) * multiplier) / EFFORT_COST[i.effort];
  if (!Number.isFinite(raw) || raw < 0) return 0;
  return Math.round(raw * 10000) / 10000;
}

const valid = (s: number): boolean => Number.isFinite(s) && s >= 0;

function compareScored(a: Scored, b: Scored): number {
  const sa = valid(a.score) ? a.score : Number.NEGATIVE_INFINITY;
  const sb = valid(b.score) ? b.score : Number.NEGATIVE_INFINITY;
  if (sa !== sb) return sb - sa;
  return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
}

function count(n: unknown, fallback: number): number {
  return typeof n === "number" && Number.isFinite(n) && n >= 0 ? Math.floor(n) : fallback;
}

/** Group by project, then dedupe by id within a project, keeping the highest valid score (first seen on equal scores). */
function groupByProject(items: Scored[]): Map<string, Map<string, Scored>> {
  const byProject = new Map<string, Map<string, Scored>>();
  for (const it of items) {
    let ids = byProject.get(it.project);
    if (!ids) {
      ids = new Map();
      byProject.set(it.project, ids);
    }
    const prev = ids.get(it.id);
    if (!prev || (valid(it.score) && (!valid(prev.score) || it.score > prev.score))) ids.set(it.id, it);
  }
  return byProject;
}

/**
 * The quota is per repo. Items are grouped by `project` inside this call; `show` and `archived`
 * are flat lists (projects in name order), `shortfall` is keyed by project. Items under
 * `minScore` are never shown, even when that leaves a project short of `minPerWeek`.
 */
export function selectForWeek(
  items: Scored[],
  o: { minPerWeek: number; maxPerWeek: number; minScore: number; alreadyShown: Record<string, number> },
): { show: Scored[]; archived: Scored[]; shortfall: Record<string, number> } {
  // Bad numeric limits: min falls back to 0, max falls back to the configured weekly maximum.
  const max = count(o.maxPerWeek, CONFIG.PROPOSALS.WEEKLY_MAX);
  const min = Math.min(count(o.minPerWeek, 0), max);
  const shown = (p: string): number => (Object.hasOwn(o.alreadyShown, p) ? count(o.alreadyShown[p], 0) : 0);

  const byProject = groupByProject(items);
  const projects = new Set<string>(byProject.keys());
  for (const p of Object.keys(o.alreadyShown)) if (shown(p) < min) projects.add(p);

  const show: Scored[] = [];
  const archived: Scored[] = [];
  // Null prototype so project names such as `__proto__` or `constructor` are ordinary keys.
  const shortfall: Record<string, number> = Object.create(null);
  for (const p of [...projects].sort()) {
    const sorted = [...(byProject.get(p)?.values() ?? [])].sort(compareScored);
    const qualifying: Scored[] = [];
    const below: Scored[] = [];
    for (const s of sorted) (valid(s.score) && s.score >= o.minScore ? qualifying : below).push(s);
    const room = Math.max(0, max - shown(p));
    const take = qualifying.slice(0, room);
    show.push(...take);
    archived.push(...qualifying.slice(room), ...below);
    shortfall[p] = Math.max(0, min - (shown(p) + take.length));
  }
  return { show, archived, shortfall };
}

/** ISO 8601 week (Monday start) as YYYY-Www, computed in UTC. */
export function weekKey(d: Date): string {
  if (Number.isNaN(d.getTime())) throw new Error("weekKey: invalid date");
  const t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  const day = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - day);
  const year = t.getUTCFullYear();
  const week = Math.ceil(((t.getTime() - Date.UTC(year, 0, 1)) / 86400000 + 1) / 7);
  return `${year}-W${String(week).padStart(2, "0")}`;
}

export function fitFromConfidence(c: "high" | "medium" | "low"): number {
  return c === "high" ? 1.0 : c === "medium" ? 0.7 : 0.4;
}

/** Placeholder heuristic; Task 16's feedback loop will refine it. Start 3, +1 low risk, -1 high risk, +1 for 4+ citations, clamped 1..5. */
export function valueFromGrounding(g: GroundingResult): 1 | 2 | 3 | 4 | 5 {
  let v = 3;
  if (g.risk === "low") v += 1;
  if (g.risk === "high") v -= 1;
  if (g.citations.length >= 4) v += 1;
  const table = [1, 1, 2, 3, 4, 5] as const;
  return table[clamp(v, 0, 5)];
}
