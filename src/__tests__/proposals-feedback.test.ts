import { describe, expect, it } from "vitest";
import { avoidNotes, repoCalibration, staleProposals } from "../proposals/feedback.js";
import type { Decision, Proposal } from "../proposals/types.js";

const DAY = 86_400_000;
const NOW = new Date("2026-12-11T00:00:00.000Z");

const prop = (id: string, project: string, over: Partial<Proposal> = {}): Proposal => ({
  id,
  project,
  learningIds: [],
  title: "t",
  summary: "s",
  evidenceTier: "A",
  unverifiedClaims: [],
  grounding: {
    verdict: "propose",
    reason: "r",
    citations: [],
    files: [],
    newFiles: [],
    effort: "S",
    risk: "low",
    firstPr: "x",
  },
  score: 1,
  createdAt: new Date(NOW.getTime() - 40 * DAY).toISOString(),
  repoHead: "h1",
  weekKey: "2026-W50",
  ...over,
});
const dec = (
  proposalId: string,
  decision: Decision["decision"],
  reason?: string,
  at = "2026-12-01T00:00:00.000Z",
): Decision => ({
  proposalId,
  decision,
  at,
  ...(reason === undefined ? {} : { reason }),
});
const many = (n: number, project = "Tara") =>
  Object.fromEntries(Array.from({ length: n }, (_, i) => [`${project}${i}`, prop(`${project}${i}`, project)]));

describe("repoCalibration", () => {
  it("gives 1.0 with no history", () => {
    expect(repoCalibration([], { a: prop("a", "Tara") })).toEqual({ Tara: { multiplier: 1 } });
    expect(repoCalibration([], {})).toEqual({});
  });
  it("clamps at both ends and hits the formula", () => {
    const ps = many(20);
    const ids = Object.keys(ps);
    expect(
      repoCalibration(
        ids.map((i) => dec(i, "reject")),
        ps,
      ).Tara?.multiplier,
    ).toBe(0.5);
    expect(
      repoCalibration(
        ids.map((i) => dec(i, "approve")),
        ps,
      ).Tara?.multiplier,
    ).toBe(1.5);
    expect(repoCalibration([dec("Tara0", "approve"), dec("Tara1", "reject")], ps).Tara?.multiplier).toBe(1);
    // 2 approved, 0 rejected: 3/4*2 = 1.5 exactly; 1 approved 0 rejected: 2/3*2 = 1.3333
    expect(repoCalibration([dec("Tara0", "approve")], ps).Tara?.multiplier).toBeCloseTo(4 / 3, 10);
    // 0 approved 1 rejected: 1/3*2 = 0.6667 (inside the clamp)
    expect(repoCalibration([dec("Tara0", "reject")], ps).Tara?.multiplier).toBeCloseTo(2 / 3, 10);
  });
  it("counts only the latest decision per proposal", () => {
    const ps = many(2);
    const early = "2026-12-01T00:00:00.000Z";
    const late = "2026-12-02T00:00:00.000Z";
    const a = repoCalibration([dec("Tara0", "reject", "r", early), dec("Tara0", "approve", undefined, late)], ps);
    expect(a.Tara?.multiplier).toBeCloseTo(4 / 3, 10);
    const b = repoCalibration([dec("Tara0", "approve", undefined, early), dec("Tara0", "reject", "r", late)], ps);
    expect(b.Tara?.multiplier).toBeCloseTo(2 / 3, 10);
    // array order does not matter when the dates differ; equal dates go to the later entry
    const c = repoCalibration([dec("Tara0", "approve", undefined, late), dec("Tara0", "reject", "r", early)], ps);
    expect(c.Tara?.multiplier).toBeCloseTo(4 / 3, 10);
    const d = repoCalibration([dec("Tara0", "approve", undefined, late), dec("Tara0", "reject", "r", late)], ps);
    expect(d.Tara?.multiplier).toBeCloseTo(2 / 3, 10);
  });
  it("lets an invalid date lose to a valid one", () => {
    const ps = many(1);
    const bad = { proposalId: "Tara0", decision: "reject", at: "nonsense" } as Decision;
    const good = dec("Tara0", "approve");
    expect(repoCalibration([good, bad], ps).Tara?.multiplier).toBeCloseTo(4 / 3, 10);
    expect(repoCalibration([bad, good], ps).Tara?.multiplier).toBeCloseTo(4 / 3, 10);
  });
  it("counts per project and ignores defer and missing proposals", () => {
    const ps = { a: prop("a", "Tara"), b: prop("b", "Sara") };
    const out = repoCalibration(
      [
        dec("a", "reject"),
        dec("a", "defer", undefined, "2026-11-01T00:00:00.000Z"),
        dec("zzz", "reject"),
        dec("b", "approve"),
      ],
      ps,
    );
    expect(out.Tara?.multiplier).toBeCloseTo(2 / 3, 10);
    expect(out.Sara?.multiplier).toBeCloseTo(4 / 3, 10);
    expect(() => repoCalibration([dec("toString", "reject")], ps)).not.toThrow();
    expect(repoCalibration([dec("toString", "reject")], ps).Tara?.multiplier).toBe(1);
  });
});

describe("avoidNotes", () => {
  const ps = many(30);
  const rej = (i: number, reason: string) => dec(`Tara${i}`, "reject", reason);
  it("orders by frequency, ties by first seen", () => {
    const out = avoidNotes([rej(0, "b"), rej(1, "a"), rej(2, "a"), rej(3, "c"), rej(4, "b"), rej(5, "d")], ps);
    expect(out.Tara).toEqual(["b", "a", "c", "d"]);
  });
  it("breaks ties by first seen", () => {
    expect(avoidNotes([rej(0, "x"), rej(1, "y"), rej(2, "z")], ps).Tara).toEqual(["x", "y", "z"]);
  });
  it("caps at 10 per project", () => {
    const ds = Array.from({ length: 13 }, (_, i) => rej(i, `reason ${i}`));
    const out = avoidNotes(ds, ps).Tara ?? [];
    expect(out).toHaveLength(10);
    expect(out[0]).toBe("reason 0");
  });
  it("trims, drops empty, dedupes case-insensitively, truncates, ignores non-reject and missing", () => {
    const out = avoidNotes(
      [
        rej(0, "  Too Big  "),
        rej(1, "too big"),
        rej(2, "   "),
        rej(3, "y".repeat(500)),
        dec("Tara4", "approve", "nope"),
        dec("Tara5", "reject"),
        dec("ghost", "reject", "orphan"),
      ],
      ps,
    );
    expect(out.Tara).toEqual(["Too Big", "y".repeat(200)]);
    expect(Object.keys(out)).toEqual(["Tara"]);
  });
  it("gives no reason for a proposal whose latest decision is not a reject", () => {
    const out = avoidNotes(
      [
        dec("Tara0", "reject", "old reason", "2026-12-01T00:00:00.000Z"),
        dec("Tara0", "approve", undefined, "2026-12-02T00:00:00.000Z"),
      ],
      ps,
    );
    expect(out).toEqual({});
  });
  it("cleans invisible characters from the shared predicate", () => {
    const out = avoidNotes([rej(0, "a\uFE0Fb\u{E0100}c\u3164d\u034Fe\u202Df")], ps);
    expect(out.Tara).toEqual(["a b c d e f"]);
  });
  it("cleans hostile text", () => {
    const out = avoidNotes(
      [rej(0, "bad\u202Eevil\u0000idea\u200B"), rej(1, "leak ghp_abcdefghijklmnopqrstuvwxyz0123456789 here")],
      ps,
    ).Tara?.join("|");
    expect(out).toBe("bad evil idea|leak [redacted] here");
  });
  it("keeps projects separate", () => {
    const p2 = { a: prop("a", "Tara"), b: prop("b", "Sara") };
    expect(avoidNotes([dec("a", "reject", "r1"), dec("b", "reject", "r2")], p2)).toEqual({
      Tara: ["r1"],
      Sara: ["r2"],
    });
  });
});

describe("staleProposals", () => {
  const head = (m: Record<string, string>) => async (p: string) => m[p] ?? "";
  it("flags old proposals with a changed head only", async () => {
    const ps = { a: prop("a", "Tara"), b: prop("b", "Sara") };
    expect(await staleProposals(ps, head({ Tara: "h2", Sara: "h1" }), NOW, [])).toEqual(["a"]);
  });
  it("treats exactly 30 days as not stale and 30 days plus 1 ms as stale", async () => {
    const at = (ms: number) => new Date(NOW.getTime() - ms).toISOString();
    const ps = { a: prop("a", "T", { createdAt: at(30 * DAY) }), b: prop("b", "T", { createdAt: at(30 * DAY + 1) }) };
    expect(await staleProposals(ps, async () => "h2", NOW, [])).toEqual(["b"]);
  });
  it("skips invalid dates", async () => {
    const ps = { a: prop("a", "T", { createdAt: "nonsense" }) };
    expect(await staleProposals(ps, async () => "h2", NOW, [])).toEqual([]);
  });
  it("fails safe when headOf throws or returns empty, others continue", async () => {
    const ps = { a: prop("a", "Bad"), b: prop("b", "Empty"), c: prop("c", "Good") };
    const h = async (p: string) => {
      if (p === "Bad") throw new Error("boom");
      return p === "Empty" ? "" : "h2";
    };
    expect(await staleProposals(ps, h, NOW, [])).toEqual(["c"]);
  });
  it("calls headOf once per project and sorts ids", async () => {
    const ps = { z: prop("z", "T"), a: prop("a", "T"), m: prop("m", "T") };
    let calls = 0;
    const out = await staleProposals(
      ps,
      async () => {
        calls++;
        return "h2";
      },
      NOW,
      [],
    );
    expect(calls).toBe(1);
    expect(out).toEqual(["a", "m", "z"]);
  });
  it("never marks approved or rejected proposals stale even with a changed head", async () => {
    const ps = { a: prop("a", "T"), b: prop("b", "T") };
    expect(await staleProposals(ps, async () => "h2", NOW, [dec("a", "approve"), dec("b", "reject")])).toEqual([]);
  });
  it("never marks decided proposals stale", async () => {
    const ps = { a: prop("a", "T"), b: prop("b", "T"), c: prop("c", "T"), d: prop("d", "T") };
    const ds = [
      dec("a", "approve"),
      dec("b", "reject"),
      dec("c", "defer", undefined, new Date(NOW.getTime() - DAY).toISOString()),
    ];
    expect(await staleProposals(ps, async () => "h2", NOW, ds)).toEqual(["c", "d"]);
    const ds2 = [dec("a", "approve"), dec("b", "reject")];
    expect(await staleProposals(ps, async () => "h2", NOW, ds2)).toEqual(["c", "d"]);
  });
});
