import { weekKey } from "./scoring.js";
import { currentState } from "./store.js";
import type { Decision, LedgerEntry, Proposal } from "./types.js";

export interface WeeklyReport {
  proposed: number;
  approved: number;
  rejected: number;
  acceptanceRate: number;
  alreadyHaveRate: number;
  drain: { answered: number; total: number };
}

// Only approve and reject are counted and neither expires, so the clock currentState needs does not matter.
const ANY_TIME = new Date(0);

const rate = (part: number, whole: number): number => (whole === 0 ? 0 : part / whole);

/**
 * One week's numbers. `proposed`, `approved` and `rejected` are about the proposals of that week, whenever they were
 * decided. `alreadyHaveRate` is about the ledger answers given in that week. `drain` is the whole backlog, not one
 * week: pass `backlog` (countBacklog's rows); without it only the ledger is known, so `total` equals `answered`.
 */
export function weeklyReport(i: {
  proposals: Record<string, Proposal>;
  decisions: Decision[];
  ledger: Record<string, LedgerEntry>;
  weekKey: string;
  backlog?: { answered: number; total: number }[];
}): WeeklyReport {
  const week = Object.values(i.proposals).filter((p) => p.weekKey === i.weekKey);
  let approved = 0;
  let rejected = 0;
  for (const p of week) {
    const state = currentState(p, i.decisions, ANY_TIME);
    if (state === "approved") approved++;
    else if (state === "rejected") rejected++;
  }

  const entries = Object.values(i.ledger);
  let answered = 0;
  let alreadyHave = 0;
  for (const e of entries) {
    const at = new Date(e.answeredAt);
    if (Number.isNaN(at.getTime()) || weekKey(at) !== i.weekKey) continue;
    answered++;
    if (e.verdict === "already-have") alreadyHave++;
  }

  const drain = i.backlog
    ? i.backlog.reduce((sum, r) => ({ answered: sum.answered + r.answered, total: sum.total + r.total }), {
        answered: 0,
        total: 0,
      })
    : { answered: entries.length, total: entries.length };

  return {
    proposed: week.length,
    approved,
    rejected,
    acceptanceRate: rate(approved, approved + rejected),
    alreadyHaveRate: rate(alreadyHave, answered),
    drain,
  };
}

const percent = (r: number): string => `${Math.round(r * 100)}%`;

export function reportText(week: string, r: WeeklyReport): string {
  return [
    `Proposal report for ${week}`,
    `Proposed: ${r.proposed}`,
    `Approved: ${r.approved}`,
    `Rejected: ${r.rejected}`,
    `Acceptance rate (approved of decided): ${percent(r.acceptanceRate)}`,
    `Already-have rate (of this week's answers): ${percent(r.alreadyHaveRate)}`,
    `Backlog answered so far: ${r.drain.answered} of ${r.drain.total}`,
  ].join("\n");
}

/** `--week YYYY-Www`, or the week of `now`. */
export function parseReportWeek(argv: string[], now: Date): string {
  if (argv.length === 0) return weekKey(now);
  const [flag, value] = argv;
  if (argv.length === 2 && flag === "--week" && /^\d{4}-W(0[1-9]|[1-4]\d|5[0-3])$/.test(value ?? "")) {
    return value as string;
  }
  throw new Error("usage: proposals:report -- [--week YYYY-Www]");
}
