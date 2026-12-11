import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  appendDecision,
  currentState,
  loadDecisions,
  loadLedger,
  loadProposals,
  proposalKey,
  type StorePaths,
  saveLedger,
  saveProposals,
} from "../proposals/store.js";
import { type Decision, type LedgerEntry, type Proposal, ProposalSchema } from "../proposals/types.js";

let dir: string;
let paths: StorePaths;

beforeEach(async () => {
  dir = await fs.mkdtemp(path.join(os.tmpdir(), "proposals-store-"));
  paths = {
    proposals: path.join(dir, "proposals.json"),
    ledger: path.join(dir, "ledger.json"),
    decisions: path.join(dir, "decisions.json"),
  };
});
afterEach(async () => {
  await fs.rm(dir, { recursive: true, force: true });
});

const proposal = (over: Partial<Proposal> = {}): Proposal => ({
  id: "p1",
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
    files: ["src/a.ts"],
    newFiles: [],
    effort: "S",
    risk: "low",
    firstPr: "do it",
  },
  score: 0.9,
  createdAt: "2026-12-01T00:00:00Z",
  repoHead: "abc",
  weekKey: "2026-W49",
  ...over,
});
const entry = (key: string): LedgerEntry => ({
  key,
  verdict: "propose",
  answeredAt: "2026-12-01T00:00:00Z",
  repoHead: "abc",
});
const dec = (decision: Decision["decision"], at: string): Decision => ({ proposalId: "p1", decision, at });

describe("proposalKey", () => {
  it("joins learning id and project", () => {
    expect(proposalKey("a", "Tara")).toBe("a::Tara");
  });
});

describe("stores", () => {
  it("round-trips proposals and ledger", async () => {
    await saveProposals({ p1: proposal() }, paths);
    expect(await loadProposals(paths)).toEqual({ p1: proposal() });
    await saveLedger({ k: entry("k") }, paths);
    expect(await loadLedger(paths)).toEqual({ k: entry("k") });
  });
  it("loads missing files as empty", async () => {
    expect(await loadProposals(paths)).toEqual({});
    expect(await loadLedger(paths)).toEqual({});
    expect(await loadDecisions(paths)).toEqual([]);
  });
  it("leaves exactly one of the inputs after interleaved saveLedger calls", async () => {
    const inputs = Array.from({ length: 20 }, (_, i) => ({ [`k${i}`]: entry(`k${i}`) }));
    await Promise.all(inputs.map((l) => saveLedger(l, paths)));
    const onDisk: unknown = JSON.parse(await fs.readFile(paths.ledger, "utf8"));
    expect(inputs).toContainEqual(onDisk);
  });
  it("keeps every concurrently appended decision", async () => {
    await Promise.all(
      Array.from({ length: 10 }, (_, i) =>
        appendDecision({ proposalId: `p${i}`, decision: "approve", at: "2026-12-01T00:00:00Z" }, paths),
      ),
    );
    expect(await loadDecisions(paths)).toHaveLength(10);
  });
});

describe("corrupt and invalid files", () => {
  const cases = [
    ["proposals", () => loadProposals(paths)],
    ["ledger", () => loadLedger(paths)],
    ["decisions", () => loadDecisions(paths)],
  ] as const;
  for (const [name, load] of cases) {
    it(`${name}: a corrupt file throws naming the file and is left byte-identical`, async () => {
      const file = paths[name];
      await fs.writeFile(file, "{ not json", "utf8");
      await expect(load()).rejects.toThrow(file);
      expect(await fs.readFile(file, "utf8")).toBe("{ not json");
    });
    it(`${name}: a read error other than ENOENT throws`, async () => {
      await fs.mkdir(paths[name]);
      await expect(load()).rejects.toThrow(paths[name]);
    });
  }
  it("appendDecision throws on a corrupt file and leaves it byte-identical", async () => {
    await fs.writeFile(paths.decisions, "[{broken", "utf8");
    await expect(appendDecision(dec("approve", "2026-12-01T00:00:00Z"), paths)).rejects.toThrow(paths.decisions);
    expect(await fs.readFile(paths.decisions, "utf8")).toBe("[{broken");
    await expect(appendDecision(dec("approve", "2026-12-01T00:00:00Z"), paths)).rejects.toThrow(paths.decisions);
  });
  it("appendDecision refuses an invalid decision and writes nothing", async () => {
    const bad = { proposalId: "p1", decision: "maybe", at: "2026-12-01T00:00:00Z" } as unknown as Decision;
    await expect(appendDecision(bad, paths)).rejects.toThrow(/invalid decision.*decision/);
    await expect(fs.readFile(paths.decisions, "utf8")).rejects.toThrow(/ENOENT/);
    await appendDecision(dec("approve", "2026-12-01T00:00:00Z"), paths);
    expect(await loadDecisions(paths)).toHaveLength(1);
  });
  it("rejects a decision with a bad decision value or non-date at", async () => {
    await fs.writeFile(
      paths.decisions,
      JSON.stringify([{ proposalId: "p1", decision: "maybe", at: "2026-12-01T00:00:00Z" }]),
    );
    await expect(loadDecisions(paths)).rejects.toThrow(/\.decision/);
    await fs.writeFile(paths.decisions, JSON.stringify([{ proposalId: "p1", decision: "approve", at: "yesterday" }]));
    await expect(loadDecisions(paths)).rejects.toThrow(/\.at/);
  });
  it("rejects schema-invalid proposals and ledger entries", async () => {
    await fs.writeFile(paths.proposals, JSON.stringify({ p1: { id: "p1" } }));
    await expect(loadProposals(paths)).rejects.toThrow(paths.proposals);
    await fs.writeFile(paths.ledger, JSON.stringify({ k: { key: "k" } }));
    await expect(loadLedger(paths)).rejects.toThrow(paths.ledger);
  });
  it("loads a valid decisions file", async () => {
    await fs.writeFile(paths.decisions, JSON.stringify([dec("approve", "2026-12-01T00:00:00Z")]));
    expect(await loadDecisions(paths)).toEqual([dec("approve", "2026-12-01T00:00:00Z")]);
  });
});

describe("currentState", () => {
  const now = new Date("2026-12-10T00:00:00Z");
  it("is drafted with no decision", () => {
    expect(currentState(proposal(), [], now)).toBe("drafted");
  });
  it("lets the latest decision win", () => {
    const ds = [dec("reject", "2026-12-02T00:00:00Z"), dec("approve", "2026-12-05T00:00:00Z")];
    expect(currentState(proposal(), ds, now)).toBe("approved");
  });
  it("returns drafted for a defer older than 30 days", () => {
    expect(currentState(proposal(), [dec("defer", "2026-10-01T00:00:00Z")], now)).toBe("drafted");
    expect(currentState(proposal(), [dec("defer", "2026-12-01T00:00:00Z")], now)).toBe("deferred");
  });
  it("treats exactly 30 days as still deferred, just over as drafted", () => {
    const day = 24 * 60 * 60 * 1000;
    const at = new Date(now.getTime() - 30 * day).toISOString();
    expect(currentState(proposal(), [dec("defer", at)], now)).toBe("deferred");
    const over = new Date(now.getTime() - 30 * day - 1000).toISOString();
    expect(currentState(proposal(), [dec("defer", over)], now)).toBe("drafted");
    const under = new Date(now.getTime() - 30 * day + 1000).toISOString();
    expect(currentState(proposal(), [dec("defer", under)], now)).toBe("deferred");
  });
  it("keeps reject as rejected", () => {
    expect(currentState(proposal(), [dec("reject", "2026-01-01T00:00:00Z")], now)).toBe("rejected");
  });
});

describe("ProposalSchema", () => {
  it("accepts a grounded proposal", () => {
    expect(ProposalSchema.safeParse(proposal()).success).toBe(true);
  });
  it("rejects verdict propose with zero citations", () => {
    const p = proposal();
    p.grounding.citations = [];
    expect(ProposalSchema.safeParse(p).success).toBe(false);
  });
  it.each(["already-have", "not-fit", "need-info"] as const)("accepts %s with empty citations", (verdict) => {
    const p = proposal();
    p.grounding = { ...p.grounding, verdict, citations: [] };
    expect(ProposalSchema.safeParse(p).success).toBe(true);
  });
});
