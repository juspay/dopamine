import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { drainProgress, type ProgressPaths } from "../proposals/progress.js";
import { saveLedger, saveProposals } from "../proposals/store.js";
import type { Proposal } from "../proposals/types.js";

let dir: string;
let paths: ProgressPaths;
const NOW = new Date("2026-12-10T12:00:00Z"); // ISO week 2026-W50

beforeEach(async () => {
  dir = await fs.mkdtemp(path.join(os.tmpdir(), "proposals-progress-"));
  paths = {
    proposals: path.join(dir, "proposals.json"),
    ledger: path.join(dir, "ledger.json"),
    decisions: path.join(dir, "decisions.json"),
    archive: path.join(dir, "archive.json"),
    usage: path.join(dir, "usage.json"),
    mappings: path.join(dir, "mappings.json"),
    policy: path.join(dir, "policy.json"),
  };
});
afterEach(async () => {
  await fs.rm(dir, { recursive: true, force: true });
});

const prop = (id: string, over: Partial<Proposal> = {}): Proposal => ({
  id,
  project: "Tara",
  learningIds: ["a"],
  title: "t",
  summary: "s",
  evidenceTier: "A",
  unverifiedClaims: [],
  grounding: {
    verdict: "propose",
    reason: "r",
    citations: [{ file: "src/a.ts", line: 1, quote: "x" }],
    files: [],
    newFiles: [],
    effort: "S",
    risk: "low",
    firstPr: "x",
  },
  score: 0.9,
  createdAt: "2026-12-08T00:00:00Z",
  repoHead: "abc",
  weekKey: "2026-W50",
  ...over,
});

describe("drainProgress", () => {
  it("is all zeros with no state files", async () => {
    expect(await drainProgress(paths, NOW)).toEqual({
      updatedAt: null,
      tokensUsedToday: 0,
      dailyBudget: 2_000_000,
      repos: [],
    });
  });

  it("counts answered, backlog total, proposed, weekly shortfall and today's tokens", async () => {
    await fs.writeFile(
      paths.policy,
      JSON.stringify({
        dailyTokenBudget: 900_000,
        repos: { Tara: { remote: "github", source: { path: "/x" }, defaultBranch: "main" } },
      }),
    );
    await fs.writeFile(
      paths.mappings,
      JSON.stringify({
        mappings: {
          v1: [{ project: "Tara", confidence: "high", reason: "" }],
          v2: [{ project: "Tara", confidence: "low", reason: "" }],
          v3: [{ project: "Tara", confidence: "low", reason: "" }],
        },
      }),
    );
    await saveLedger(
      {
        "v1::Tara": { key: "v1::Tara", verdict: "propose", answeredAt: "2026-12-09T10:00:00Z", repoHead: "a" },
        "v2::Tara": { key: "v2::Tara", verdict: "not-fit", answeredAt: "2026-12-10T09:00:00Z", repoHead: "a" },
        "v9::Old": { key: "v9::Old", verdict: "not-fit", answeredAt: "2026-12-01T09:00:00Z", repoHead: "a" },
      },
      paths,
    );
    await saveProposals({ "v1::Tara": prop("p1"), "v0::Tara": prop("p0", { weekKey: "2026-W49" }) }, paths);
    await fs.writeFile(paths.archive, JSON.stringify({ "v5::Tara": prop("p5", { score: 0.1 }) }));
    await fs.writeFile(paths.usage, JSON.stringify({ "2026-12-09": 5, "2026-12-10": 1234 }));

    const out = await drainProgress(paths, NOW);
    expect(out.updatedAt).toBe("2026-12-10T09:00:00Z");
    expect(out.tokensUsedToday).toBe(1234);
    expect(out.dailyBudget).toBe(900_000);
    expect(out.repos).toEqual([
      { project: "Old", answered: 1, total: 1, proposed: 0, shortfall: 7 },
      { project: "Tara", answered: 2, total: 3, proposed: 3, shortfall: 6 },
    ]);
  });

  it("falls back to the default policy when the policy file does not exist", async () => {
    paths.policy = path.join(dir, "no", "such", "policy.json");
    const out = await drainProgress(paths, NOW);
    expect(out.dailyBudget).toBe(2_000_000);
    expect(out.repos).toEqual([]);
  });

  it("throws on a corrupt state file instead of masking it", async () => {
    await fs.writeFile(paths.ledger, "{oops");
    await expect(drainProgress(paths, NOW)).rejects.toThrow(/corrupt JSON/);
  });
});
