import { describe, expect, it, vi } from "vitest";

vi.mock("../proposals/scoring.js", async (orig) => {
  const real = await orig<typeof import("../proposals/scoring.js")>();
  return { ...real, scoreProposal: () => Number.NaN };
});

import { runDrain } from "../proposals/drain.js";
import type { Proposal } from "../proposals/types.js";

const T0 = new Date("2026-12-10T02:00:00Z");

describe("a non-finite score", () => {
  it("is never written as NaN: it becomes 0 and the proposal is archived", async () => {
    let proposals: Record<string, Proposal> = {};
    let archive: Record<string, Proposal> = {};
    await runDrain({
      now: () => T0,
      policy: {
        repos: { a: { level: "propose", remote: "github", source: { path: "/x" }, defaultBranch: "main" } },
        dailyTokenBudget: 1_000_000,
      } as never,
      loadInputs: async () => ({
        mappings: { v1: [{ project: "a", confidence: "high", reason: "r" }] },
        briefs: {},
        learnings: { v1: { id: "v1", title: "T", takeaways: [], toolNames: [], links: [] } },
      }),
      ground: async () => ({
        status: "accepted",
        result: {
          verdict: "propose",
          reason: "r",
          citations: [{ file: "a.ts", line: 1, quote: "const a = 1" }],
          files: ["a.ts"],
          newFiles: [],
          effort: "S",
          risk: "low",
          firstPr: "x",
        },
      }),
      prepare: async () => undefined,
      grade: async () => ({ tier: "A", unverifiedClaims: [] }),
      repoHead: () => "h",
      ledger: { load: async () => ({}), save: async () => undefined },
      proposals: {
        load: async () => proposals,
        save: async (v) => {
          proposals = structuredClone(v);
        },
      },
      archive: {
        load: async () => archive,
        save: async (v) => {
          archive = structuredClone(v);
        },
      },
      usage: { load: async () => ({}), save: async () => undefined },
      killSwitch: () => false,
      audit: async () => undefined,
      log: () => undefined,
      deadline: new Date(T0.getTime() + 3_600_000),
      maxCandidates: 5,
      budget: { estimatePerCall: 1000 },
    });
    expect(Object.keys(proposals)).toHaveLength(0);
    const saved = Object.values(archive);
    expect(saved).toHaveLength(1);
    expect(saved[0].score).toBe(0);
  });
});
