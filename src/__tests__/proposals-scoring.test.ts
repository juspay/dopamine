import { describe, expect, it } from "vitest";
import { CONFIG } from "../pipeline/config.js";
import {
  fitFromConfidence,
  type Scored,
  scoreProposal,
  selectForWeek,
  valueFromGrounding,
  weekKey,
} from "../proposals/scoring.js";
import type { GroundingResult } from "../proposals/types.js";

const calib = { multiplier: 1 };
const base = { fit: 1, tier: "A", value: 5, effort: "S" } as const;

describe("scoreProposal", () => {
  it("shows an ordinary medium change with full evidence, but not a weakly sourced or a large one", () => {
    const min = CONFIG.PROPOSALS.MIN_SCORE;
    expect(scoreProposal({ ...base, value: 3, effort: "M" }, calib)).toBeGreaterThanOrEqual(min);
    expect(scoreProposal({ ...base, value: 3, effort: "M", tier: "B" }, calib)).toBeLessThan(min);
    expect(scoreProposal({ ...base, value: 5, effort: "L" }, calib)).toBeLessThan(min);
  });
  it("never returns a negative score from a negative fit or multiplier", () => {
    expect(scoreProposal({ ...base, fit: -1 }, calib)).toBe(0);
    expect(scoreProposal({ ...base, fit: -1 }, { multiplier: -3 })).toBe(0);
    expect(scoreProposal(base, { multiplier: -3 })).toBe(0.5);
  });
  it("scores the perfect small proposal at exactly 1.0", () => {
    expect(scoreProposal(base, calib)).toBe(1);
  });
  it("passes exactly at the minimum for effort M and fails for effort L", () => {
    const m = scoreProposal({ ...base, effort: "M" }, calib);
    const l = scoreProposal({ ...base, effort: "L" }, calib);
    expect(m).toBe(0.5);
    expect(m).toBeGreaterThanOrEqual(0.5);
    expect(l).toBe(0.25);
    expect(l).toBeLessThan(0.5);
  });
  it("scores tier C below tier B below tier A for equal inputs", () => {
    const a = scoreProposal(base, calib);
    const b = scoreProposal({ ...base, tier: "B" }, calib);
    const c = scoreProposal({ ...base, tier: "C" }, calib);
    expect(c).toBeLessThan(b);
    expect(b).toBeLessThan(a);
    expect(b).toBe(0.7);
    expect(c).toBe(0.4);
  });
  it("scales with value", () => {
    expect(scoreProposal({ ...base, value: 3 }, calib)).toBe(0.6);
  });
  it("rounds to 4 decimals", () => {
    expect(scoreProposal({ ...base, fit: 1 / 3, value: 1 }, calib)).toBe(0.0667);
  });
  it("clamps fit to [0,1] and treats NaN or infinite fit as 0", () => {
    expect(scoreProposal({ ...base, fit: 5 }, calib)).toBe(1);
    expect(scoreProposal({ ...base, fit: -2 }, calib)).toBe(0);
    expect(scoreProposal({ ...base, fit: Number.NaN }, calib)).toBe(0);
    expect(scoreProposal({ ...base, fit: Number.POSITIVE_INFINITY }, calib)).toBe(0);
  });
  it("clamps the multiplier to [0.5, 1.5] and treats a bad one as 1", () => {
    expect(scoreProposal({ ...base, effort: "M" }, { multiplier: 10 })).toBe(0.75);
    expect(scoreProposal({ ...base, effort: "M" }, { multiplier: 0 })).toBe(0.25);
    expect(scoreProposal({ ...base, effort: "M" }, { multiplier: Number.NaN })).toBe(0.5);
    expect(scoreProposal({ ...base, effort: "M" }, {} as { multiplier: number })).toBe(0.5);
  });
});

const item = (id: string, project: string, score: number): Scored => ({ id, project, score });
const opts = { minPerWeek: 7, maxPerWeek: 15, minScore: 0.5, alreadyShown: {} as Record<string, number> };
const ids = (xs: Scored[]) => xs.map((x) => x.id);

describe("selectForWeek", () => {
  it("never shows items under minScore and reports the shortfall", () => {
    const items = [
      ...Array.from({ length: 3 }, (_, i) => item(`g${i}`, "p", 0.9)),
      ...Array.from({ length: 4 }, (_, i) => item(`b${i}`, "p", 0.2)),
    ];
    const r = selectForWeek(items, opts);
    expect(r.show).toHaveLength(3);
    expect(ids(r.archived).sort()).toEqual(["b0", "b1", "b2", "b3"]);
    expect(r.shortfall).toEqual({ p: 4 });
  });
  it("shows all good items beyond the minimum up to the maximum", () => {
    const items = Array.from({ length: 20 }, (_, i) => item(`g${String(i).padStart(2, "0")}`, "p", 0.6 + i / 100));
    const r = selectForWeek(items, opts);
    expect(r.show).toHaveLength(15);
    expect(r.archived).toHaveLength(5);
    expect(r.shortfall.p).toBe(0);
    expect(r.show[0].score).toBeGreaterThanOrEqual(r.show[14].score);
    expect(Math.min(...r.archived.map((a) => a.score))).toBeLessThanOrEqual(r.show[14].score);
  });
  it("shows 10 good items when between min and max", () => {
    const items = Array.from({ length: 10 }, (_, i) => item(`g${i}`, "p", 0.8));
    const r = selectForWeek(items, opts);
    expect(r.show).toHaveLength(10);
    expect(r.shortfall.p).toBe(0);
  });
  it("counts alreadyShown toward both limits", () => {
    const items = Array.from({ length: 10 }, (_, i) => item(`g${i}`, "p", 0.8));
    const r = selectForWeek(items, { ...opts, alreadyShown: { p: 10 } });
    expect(r.show).toHaveLength(5);
    expect(r.archived).toHaveLength(5);
    expect(r.shortfall.p).toBe(0);
    const s = selectForWeek(items.slice(0, 2), { ...opts, alreadyShown: { p: 3 } });
    expect(s.show).toHaveLength(2);
    expect(s.shortfall.p).toBe(2);
  });
  it("shows nothing when alreadyShown is at or above max", () => {
    const items = [item("a", "p", 0.9)];
    for (const n of [15, 20]) {
      const r = selectForWeek(items, { ...opts, alreadyShown: { p: n } });
      expect(r.show).toEqual([]);
      expect(ids(r.archived)).toEqual(["a"]);
      expect(r.shortfall.p).toBe(0);
    }
  });
  it("keeps projects independent", () => {
    const items = [...Array.from({ length: 12 }, (_, i) => item(`a${i}`, "A", 0.9)), item("b0", "B", 0.9)];
    const r = selectForWeek(items, opts);
    expect(r.show.filter((x) => x.project === "B")).toHaveLength(1);
    expect(r.shortfall).toEqual({ A: 0, B: 6 });
  });
  it("breaks ties by id so shuffling the input gives the same output", () => {
    const items = Array.from({ length: 20 }, (_, i) => item(`t${String(i).padStart(2, "0")}`, "p", 0.7));
    const expected = selectForWeek(items, opts);
    expect(ids(expected.show)).toEqual(items.slice(0, 15).map((x) => x.id));
    for (let k = 0; k < 5; k++) {
      const shuffled = [...items].sort(
        (a, b) => ((a.id.charCodeAt(2) * (k + 7)) % 11) - ((b.id.charCodeAt(2) * (k + 7)) % 11),
      );
      shuffled.reverse();
      expect(selectForWeek(shuffled, opts)).toEqual(expected);
    }
  });
  it("keeps a duplicate id once, with its highest score", () => {
    const r = selectForWeek([item("a", "p", 0.3), item("a", "p", 0.9), item("a", "p", 0.6)], opts);
    expect(r.show).toEqual([item("a", "p", 0.9)]);
    expect(r.archived).toEqual([]);
  });
  it("archives negative and NaN scores, sorted last", () => {
    const r = selectForWeek([item("n", "p", Number.NaN), item("m", "p", -1), item("g", "p", 0.9)], opts);
    expect(ids(r.show)).toEqual(["g"]);
    expect(ids(r.archived)).toEqual(["m", "n"]);
  });
  it("reports the full shortfall for a project with alreadyShown below min and no candidates", () => {
    const r = selectForWeek([], { ...opts, alreadyShown: { p: 0 } });
    expect(r.shortfall).toEqual({ p: 7 });
    const r2 = selectForWeek([], { ...opts, alreadyShown: { p: 2 } });
    expect(r2.shortfall).toEqual({ p: 5 });
    expect(selectForWeek([], opts).shortfall).toEqual({});
  });
  it("lets max win when min exceeds max", () => {
    const items = Array.from({ length: 10 }, (_, i) => item(`g${i}`, "p", 0.8));
    const r = selectForWeek(items, { ...opts, minPerWeek: 20, maxPerWeek: 4 });
    expect(r.show).toHaveLength(4);
    expect(r.shortfall.p).toBe(0);
  });
  it("accepts a score exactly at minScore", () => {
    expect(selectForWeek([item("a", "p", 0.5)], opts).show).toHaveLength(1);
  });
});

describe("selectForWeek edge cases", () => {
  const multi = [
    item("z1", "zeta", 0.9),
    item("z2", "zeta", 0.6),
    item("a1", "alpha", 0.7),
    item("a2", "alpha", 0.7),
    item("a3", "alpha", 0.3),
    item("m1", "mid", 0.8),
    item("m2", "mid", 0.1),
    item("z3", "zeta", 0.6),
  ];
  const rotate = <T>(xs: T[], k: number): T[] => [...xs.slice(k), ...xs.slice(0, k)];
  const permutations = [
    multi,
    [...multi].reverse(),
    rotate(multi, 3),
    rotate([...multi].reverse(), 2),
    [...multi].sort((a, b) => a.id.localeCompare(b.id)),
    [...multi].sort((a, b) => b.score - a.score),
  ];
  it("orders output by project name, then score desc, then id, for every input order", () => {
    for (const input of permutations) {
      const r = selectForWeek(input, opts);
      expect(ids(r.show)).toEqual(["a1", "a2", "m1", "z1", "z2", "z3"]);
      expect(ids(r.archived)).toEqual(["a3", "m2"]);
    }
  });

  it("is prototype-safe for hostile project names", () => {
    const names = ["__proto__", "constructor", "toString", "hasOwnProperty"];
    const items = names.map((n) => item(`id-${n}`, n, 0.9));
    const r = selectForWeek(items, opts);
    expect(r.show).toHaveLength(4);
    for (const n of names) {
      expect(Object.hasOwn(r.shortfall, n)).toBe(true);
      expect(Object.getOwnPropertyDescriptor(r.shortfall, n)?.value).toBe(6);
    }
    expect(Object.keys(r.shortfall).sort()).toEqual([...names].sort());
  });
  it("never reads inherited alreadyShown values", () => {
    const r = selectForWeek([item("a", "constructor", 0.9), item("b", "toString", 0.9)], opts);
    expect(r.show).toHaveLength(2);
    expect(Object.getOwnPropertyDescriptor(r.shortfall, "constructor")?.value).toBe(6);
    const own = JSON.parse('{"__proto__": 20}') as Record<string, number>;
    const r2 = selectForWeek([item("c", "__proto__", 0.9)], { ...opts, alreadyShown: own });
    expect(r2.show).toEqual([]);
    expect(Object.getOwnPropertyDescriptor(r2.shortfall, "__proto__")?.value).toBe(0);
  });

  it("ignores numeric alreadyShown values inherited from a prototype", () => {
    const inherited: Record<string, number> = Object.create({ p: 20 });
    const r = selectForWeek([item("a", "p", 0.9)], { ...opts, alreadyShown: inherited });
    expect(ids(r.show)).toEqual(["a"]);
    expect(r.shortfall.p).toBe(6);
  });
  it("has no shortfall key for a project without candidates whose alreadyShown meets the minimum", () => {
    const r = selectForWeek([], { ...opts, alreadyShown: { p: 7, q: 9 } });
    expect(Object.keys(r.shortfall)).toEqual([]);
  });
  it("reports shortfall and archives everything when all candidates are below minScore", () => {
    const items = [item("a", "p", 0.1), item("b", "p", 0.49), item("c", "p", 0)];
    const r = selectForWeek(items, opts);
    expect(r.show).toEqual([]);
    expect(ids(r.archived)).toEqual(["b", "a", "c"]);
    expect(r.shortfall).toEqual({ p: 7 });
  });
  it("shows nothing and archives all qualifying when maxPerWeek is 0", () => {
    const r = selectForWeek([item("a", "p", 0.9), item("b", "p", 0.8)], { ...opts, maxPerWeek: 0 });
    expect(r.show).toEqual([]);
    expect(ids(r.archived)).toEqual(["a", "b"]);
    expect(r.shortfall.p).toBe(0);
  });
  it("reports no shortfall when minPerWeek is 0", () => {
    const r = selectForWeek([item("a", "p", 0.1)], { ...opts, minPerWeek: 0 });
    expect(r.shortfall).toEqual({ p: 0 });
    expect(selectForWeek([], { ...opts, minPerWeek: 0, alreadyShown: { q: 0 } }).shortfall).toEqual({});
  });
  it("dedupes ids per project, not globally", () => {
    const r = selectForWeek([item("x", "p", 0.9), item("x", "q", 0.8)], opts);
    expect(r.show).toEqual([item("x", "p", 0.9), item("x", "q", 0.8)]);
  });
  it("keeps one entry for equal-score duplicate ids", () => {
    const r = selectForWeek([item("x", "p", 0.7), item("x", "p", 0.7)], opts);
    expect(r.show).toEqual([item("x", "p", 0.7)]);
    expect(r.archived).toEqual([]);
  });
  it("floors fractional alreadyShown and ignores negative or non-finite ones", () => {
    const items = Array.from({ length: 20 }, (_, i) => item(`g${String(i).padStart(2, "0")}`, "p", 0.8));
    expect(selectForWeek(items, { ...opts, alreadyShown: { p: 10.9 } }).show).toHaveLength(5);
    expect(selectForWeek(items, { ...opts, alreadyShown: { p: -4 } }).show).toHaveLength(15);
    expect(selectForWeek(items, { ...opts, alreadyShown: { p: Number.NaN } }).show).toHaveLength(15);
    expect(selectForWeek(items, { ...opts, alreadyShown: { p: Number.POSITIVE_INFINITY } }).show).toHaveLength(15);
  });
  it("treats bad minPerWeek as 0 and bad maxPerWeek as the default maximum (15)", () => {
    const items = Array.from({ length: 20 }, (_, i) => item(`g${String(i).padStart(2, "0")}`, "p", 0.8));
    for (const bad of [Number.NaN, -3, Number.POSITIVE_INFINITY]) {
      expect(selectForWeek(items.slice(0, 2), { ...opts, minPerWeek: bad }).shortfall.p).toBe(0);
      expect(selectForWeek(items, { ...opts, maxPerWeek: bad }).show).toHaveLength(15);
    }
    expect(selectForWeek(items, { ...opts, maxPerWeek: 4.9 }).show).toHaveLength(4);
    expect(selectForWeek(items.slice(0, 2), { ...opts, minPerWeek: 3.9 }).shortfall.p).toBe(1);
  });
});

describe("weekKey", () => {
  it.each([
    ["2026-01-01T00:00:00Z", "2026-W01"],
    ["2026-12-31T12:00:00Z", "2026-W53"],
    ["2027-01-01T00:00:00Z", "2026-W53"],
    ["2027-01-03T23:59:59Z", "2026-W53"],
    ["2027-01-04T00:00:00Z", "2027-W01"],
    ["2024-02-29T10:00:00Z", "2024-W09"],
    ["2026-12-10T10:00:00Z", "2026-W50"],
    ["2024-12-30T00:00:00Z", "2025-W01"],
    ["2020-12-31T00:00:00Z", "2020-W53"],
  ])("%s -> %s", (d, k) => {
    expect(weekKey(new Date(d))).toBe(k);
  });
});

describe("weekKey invalid input", () => {
  it("throws a clear error for an invalid Date", () => {
    expect(() => weekKey(new Date("nope"))).toThrow("weekKey: invalid date");
  });
});

describe("fitFromConfidence", () => {
  it("maps confidence to fit", () => {
    expect(fitFromConfidence("high")).toBe(1);
    expect(fitFromConfidence("medium")).toBe(0.7);
    expect(fitFromConfidence("low")).toBe(0.4);
  });
});

describe("valueFromGrounding", () => {
  const g = (risk: GroundingResult["risk"], n: number): GroundingResult => ({
    verdict: "propose",
    reason: "r",
    citations: Array.from({ length: n }, () => ({ file: "f", line: 1, quote: "q" })),
    files: [],
    newFiles: [],
    effort: "S",
    risk,
    firstPr: "x",
  });
  it("starts at 3 and adjusts for risk and citations", () => {
    expect(valueFromGrounding(g("medium", 1))).toBe(3);
    expect(valueFromGrounding(g("low", 1))).toBe(4);
    expect(valueFromGrounding(g("high", 1))).toBe(2);
    expect(valueFromGrounding(g("low", 4))).toBe(5);
    expect(valueFromGrounding(g("medium", 3))).toBe(3);
    expect(valueFromGrounding(g("medium", 4))).toBe(4);
    expect(valueFromGrounding(g("high", 9))).toBe(3);
  });
});

describe("weekKey in a non-UTC local time zone (F-X2)", () => {
  const ORIGINAL_TZ = process.env.TZ;
  const withTZ = (tz: string, fn: () => void) => {
    const saved = process.env.TZ;
    process.env.TZ = tz;
    try {
      fn();
    } finally {
      if (saved === undefined) delete process.env.TZ;
      else process.env.TZ = saved;
    }
  };

  // Each pair sits in ISO week 2026-W53 in UTC, while one of them falls on another local day (and local week).
  it.each([
    ["Asia/Kolkata", "2026-12-31T23:30:00Z", "2027-01-03T23:30:00Z"],
    ["America/Los_Angeles", "2026-12-28T03:00:00Z", "2027-01-03T20:00:00Z"],
  ])("under TZ=%s, %s and %s both map to 2026-W53", (tz, x, y) => {
    withTZ(tz, () => {
      const a = new Date(x);
      const b = new Date(y);
      // Control: the zone is live, so a local-time implementation would give a different answer.
      expect(a.getDate() !== a.getUTCDate() || b.getDate() !== b.getUTCDate()).toBe(true);
      expect(weekKey(a)).toBe("2026-W53");
      expect(weekKey(b)).toBe("2026-W53");
    });
  });

  it("leaves TZ as it found it", () => {
    expect(process.env.TZ).toBe(ORIGINAL_TZ);
  });
});
