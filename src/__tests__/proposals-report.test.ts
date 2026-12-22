import { describe, expect, it } from "vitest";
import { parseReportWeek, reportText, weeklyReport } from "../proposals/report.js";
import type { Decision, LedgerEntry, Proposal, Verdict } from "../proposals/types.js";

const WEEK = "2026-W50";
const IN_WEEK = "2026-12-09T10:00:00Z";
const EARLIER = "2026-11-25T10:00:00Z";

const proposal = (id: string, weekKey = WEEK): Proposal => ({
  id,
  project: "demo",
  learningIds: ["l1"],
  title: "Invented",
  summary: "Invented",
  evidenceTier: "B",
  unverifiedClaims: [],
  grounding: {
    verdict: "propose",
    reason: "r",
    citations: [{ file: "a.ts", line: 1, quote: "q" }],
    files: [],
    newFiles: [],
    effort: "S",
    risk: "low",
    firstPr: "p",
  },
  score: 0.8,
  createdAt: IN_WEEK,
  repoHead: "abc",
  weekKey,
});

const byId = (...list: Proposal[]): Record<string, Proposal> => Object.fromEntries(list.map((p) => [p.id, p]));

const decision = (proposalId: string, d: Decision["decision"], at = IN_WEEK): Decision => ({
  proposalId,
  decision: d,
  at,
});

const ledgerOf = (...rows: [Verdict, string][]): Record<string, LedgerEntry> =>
  Object.fromEntries(
    rows.map(([verdict, answeredAt], n) => [
      `l${n}::demo`,
      { key: `l${n}::demo`, verdict, answeredAt, repoHead: "abc" },
    ]),
  );

describe("weeklyReport", () => {
  it("is all zeros, with no division by zero, on empty stores", () => {
    expect(weeklyReport({ proposals: {}, decisions: [], ledger: {}, weekKey: WEEK })).toEqual({
      proposed: 0,
      approved: 0,
      rejected: 0,
      acceptanceRate: 0,
      alreadyHaveRate: 0,
      drain: { answered: 0, total: 0 },
    });
  });

  it("has a zero acceptance rate while nothing is approved or rejected", () => {
    const r = weeklyReport({
      proposals: byId(proposal("a"), proposal("b")),
      decisions: [decision("b", "defer")],
      ledger: {},
      weekKey: WEEK,
    });
    expect([r.proposed, r.approved, r.rejected, r.acceptanceRate]).toEqual([2, 0, 0, 0]);
  });

  it("counts the latest decision of each proposal of the week only", () => {
    const r = weeklyReport({
      proposals: byId(proposal("a"), proposal("b"), proposal("c"), proposal("old", "2026-W48")),
      decisions: [
        decision("a", "reject", "2026-12-09T10:00:00Z"),
        decision("a", "approve", "2026-12-20T10:00:00Z"),
        decision("b", "approve"),
        decision("c", "reject"),
        decision("old", "approve"),
      ],
      ledger: {},
      weekKey: WEEK,
    });
    expect([r.proposed, r.approved, r.rejected]).toEqual([3, 2, 1]);
    expect(r.acceptanceRate).toBeCloseTo(2 / 3);
  });

  it("takes already-have over all answers given in the week", () => {
    const r = weeklyReport({
      proposals: {},
      decisions: [],
      ledger: ledgerOf(
        ["already-have", IN_WEEK],
        ["propose", IN_WEEK],
        ["not-fit", IN_WEEK],
        ["need-info", IN_WEEK],
        ["already-have", EARLIER],
        ["already-have", "not a date"],
      ),
      weekKey: WEEK,
    });
    expect(r.alreadyHaveRate).toBe(0.25);
  });

  it("sums the backlog rows, or falls back to the ledger size", () => {
    const ledger = ledgerOf(["propose", IN_WEEK], ["not-fit", EARLIER]);
    const base = { proposals: {}, decisions: [], ledger, weekKey: WEEK };
    expect(weeklyReport(base).drain).toEqual({ answered: 2, total: 2 });
    const backlog = [
      { answered: 2, total: 10 },
      { answered: 1, total: 5 },
    ];
    expect(weeklyReport({ ...base, backlog }).drain).toEqual({ answered: 3, total: 15 });
  });
});

describe("reportText", () => {
  it("prints the rates as whole percentages", () => {
    const text = reportText(WEEK, {
      proposed: 3,
      approved: 2,
      rejected: 1,
      acceptanceRate: 2 / 3,
      alreadyHaveRate: 0.25,
      drain: { answered: 3, total: 15 },
    });
    expect(text).toContain("Acceptance rate (approved of decided): 67%");
    expect(text).toContain("Already-have rate (of this week's answers): 25%");
    expect(text).toContain("Backlog answered so far: 3 of 15");
  });
});

describe("parseReportWeek", () => {
  const now = new Date(IN_WEEK);

  it("defaults to the current week and accepts --week", () => {
    expect(parseReportWeek([], now)).toBe("2026-W50");
    expect(parseReportWeek(["--week", "2026-W07"], now)).toBe("2026-W07");
  });

  it("refuses anything else", () => {
    for (const argv of [["--week"], ["--week", "2026-7"], ["--week", "2026-W54"], ["--all"]]) {
      expect(() => parseReportWeek(argv, now)).toThrow("usage");
    }
  });
});
