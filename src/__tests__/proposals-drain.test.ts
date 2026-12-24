import { describe, expect, it } from "vitest";
import type { MappingSet } from "../agents/project-mapper.js";
import type { Candidate } from "../proposals/candidates.js";
import {
  DEFAULT_CALL_ESTIMATE,
  DrainCallError,
  type DrainDeps,
  type DrainGround,
  type DrainInputs,
  interleaveByProject,
  runDrain,
} from "../proposals/drain.js";
import { GroundBusyError } from "../proposals/grounding.js";
import type { AuditEvent, Policy } from "../proposals/policy.js";
import { fitFromConfidence, scoreProposal, valueFromGrounding, weekKey } from "../proposals/scoring.js";
import { proposalKey } from "../proposals/store.js";
import type { GroundingResult, LedgerEntry, Proposal } from "../proposals/types.js";
import type { ProjectBriefs } from "../schemas/brief.js";

const T0 = new Date("2026-12-10T02:00:00Z");

function memStore<T>(initial: T) {
  let value = initial;
  const store = {
    saves: 0,
    snapshots: [] as T[],
    async load(): Promise<T> {
      return structuredClone(value);
    },
    async save(v: T): Promise<void> {
      store.saves++;
      value = structuredClone(v);
      store.snapshots.push(structuredClone(v));
    },
    get value(): T {
      return value;
    },
  };
  return store;
}

function policyOf(names: string[], dailyTokenBudget = 2_000_000): Policy {
  const repos: Policy["repos"] = {};
  for (const n of names) {
    repos[n] = { level: "propose", remote: "github", source: { path: `/x/${n}` }, defaultBranch: "main" };
  }
  return { repos, dailyTokenBudget, githubLogins: [], ignoreRepos: [] } as unknown as Policy;
}

function result(over: Partial<GroundingResult> = {}): GroundingResult {
  return {
    verdict: "propose",
    reason: "adds a cache layer",
    citations: [
      { file: "a.ts", line: 1, quote: "const cache = 1" },
      { file: "a.ts", line: 2, quote: "const cache = 2" },
    ],
    files: ["a.ts"],
    newFiles: [],
    effort: "S",
    risk: "low",
    firstPr: "add the cache",
    ...over,
  };
}

const accepted = (over: Partial<GroundingResult> = {}, tokens = 1000) =>
  ({ status: "accepted", result: result(over), tokens }) as const;

function inputsFor(pairs: Array<[string, string, "high" | "medium" | "low"]>, briefs: ProjectBriefs = {}): DrainInputs {
  const mappings: MappingSet = {};
  const learnings: DrainInputs["learnings"] = {};
  for (const [id, project, confidence] of pairs) {
    mappings[id] = [...(mappings[id] ?? []), { project, confidence, reason: "r" }];
    learnings[id] = { id, title: `Title of ${id}`, takeaways: ["t"], toolNames: [], links: [] };
  }
  return { mappings, briefs, learnings };
}

interface Harness {
  deps: DrainDeps;
  ledger: ReturnType<typeof memStore<Record<string, LedgerEntry>>>;
  proposals: ReturnType<typeof memStore<Record<string, Proposal>>>;
  archive: ReturnType<typeof memStore<Record<string, Proposal>>>;
  usage: ReturnType<typeof memStore<Record<string, number>>>;
  audits: AuditEvent[];
  logs: string[];
  groundCalls: Candidate[];
  prepared: string[];
  clock: { now: Date };
}

function harness(
  pairs: Array<[string, string, "high" | "medium" | "low"]>,
  over: Partial<DrainDeps> & {
    ground?: DrainGround;
    stores?: Partial<Pick<Harness, "ledger" | "proposals" | "archive" | "usage">>;
  } = {},
): Harness {
  const ledger = over.stores?.ledger ?? memStore<Record<string, LedgerEntry>>({});
  const proposals = over.stores?.proposals ?? memStore<Record<string, Proposal>>({});
  const archive = over.stores?.archive ?? memStore<Record<string, Proposal>>({});
  const usage = over.stores?.usage ?? memStore<Record<string, number>>({});
  const audits: AuditEvent[] = [];
  const logs: string[] = [];
  const groundCalls: Candidate[] = [];
  const prepared: string[] = [];
  const clock = { now: T0 };
  const names = [...new Set(pairs.map((p) => p[1]))];
  const { ground: injected, stores: _stores, ...rest } = over;
  const deps: DrainDeps = {
    now: () => clock.now,
    policy: policyOf(names),
    loadInputs: async () => inputsFor(pairs),
    ground: async (c) => {
      groundCalls.push(c);
      return injected ? injected(c) : accepted();
    },
    prepare: async (project) => {
      prepared.push(project);
    },
    grade: async () => ({ tier: "A", unverifiedClaims: [] }),
    repoHead: () => "head1",
    ledger,
    proposals,
    archive,
    usage,
    killSwitch: () => false,
    audit: async (e) => {
      audits.push(e);
    },
    log: (l) => logs.push(l),
    deadline: new Date(T0.getTime() + 4 * 3_600_000),
    maxCandidates: 40,
    budget: { estimatePerCall: 1000 },
    ...rest,
  };
  return { deps, ledger, proposals, archive, usage, audits, logs, groundCalls, prepared, clock };
}

const key = (id: string, p: string) => proposalKey(id, p);

describe("runDrain resume and ledger", () => {
  it("resumes after a kill raised after 2 answers: no duplicate, first entries unchanged", async () => {
    const pairs: Array<[string, string, "high"]> = [
      ["v1", "a", "high"],
      ["v2", "a", "high"],
      ["v3", "a", "high"],
      ["v4", "a", "high"],
    ];
    const h = harness(pairs);
    h.deps.killSwitch = () => h.ledger.saves >= 2;
    const first = await runDrain(h.deps);
    expect(first.stoppedBy).toBe("kill-switch");
    expect(first.answered).toBe(2);
    const afterFirst = structuredClone(h.ledger.value);
    expect(Object.keys(afterFirst)).toHaveLength(2);

    h.deps.killSwitch = () => false;
    h.groundCalls.length = 0;
    const second = await runDrain(h.deps);
    expect(second.stoppedBy).toBe("done");
    expect(second.answered).toBe(2);
    expect(Object.keys(h.ledger.value).sort()).toEqual([
      key("v1", "a"),
      key("v2", "a"),
      key("v3", "a"),
      key("v4", "a"),
    ]);
    for (const k of Object.keys(afterFirst)) expect(h.ledger.value[k]).toEqual(afterFirst[k]);
    expect(h.groundCalls.map((c) => c.learningId)).toEqual(["v3", "v4"]);
  });

  it("saves the ledger after every answered candidate", async () => {
    const h = harness([
      ["v1", "a", "high"],
      ["v2", "a", "high"],
      ["v3", "a", "high"],
    ]);
    await runDrain(h.deps);
    expect(h.ledger.saves).toBe(3);
    expect(h.ledger.snapshots.map((s) => Object.keys(s).length)).toEqual([1, 2, 3]);
  });

  it("checks the kill switch before each candidate", async () => {
    let checks = 0;
    const h = harness([
      ["v1", "a", "high"],
      ["v2", "a", "high"],
      ["v3", "a", "high"],
    ]);
    h.deps.killSwitch = () => {
      checks++;
      return false;
    };
    await runDrain(h.deps);
    expect(checks).toBeGreaterThanOrEqual(3);
    const h2 = harness([["v1", "a", "high"]]);
    h2.deps.killSwitch = () => true;
    const s = await runDrain(h2.deps);
    expect(s.stoppedBy).toBe("kill-switch");
    expect(h2.groundCalls).toHaveLength(0);
  });

  it("stops before the next candidate once the deadline passes", async () => {
    const h = harness([
      ["v1", "a", "high"],
      ["v2", "a", "high"],
      ["v3", "a", "high"],
    ]);
    h.deps.ground = async (c) => {
      h.groundCalls.push(c);
      h.clock.now = new Date(h.deps.deadline.getTime() + 1);
      return accepted();
    };
    const s = await runDrain(h.deps);
    expect(s.stoppedBy).toBe("deadline");
    expect(s.answered).toBe(1);
    expect(h.groundCalls).toHaveLength(1);
  });

  it("respects maxCandidates", async () => {
    const h = harness(
      [
        ["v1", "a", "high"],
        ["v2", "a", "high"],
        ["v3", "a", "high"],
      ],
      { maxCandidates: 2 },
    );
    const s = await runDrain(h.deps);
    expect(s.answered).toBe(2);
    expect(s.stoppedBy).toBe("done");
  });
});

describe("runDrain failures", () => {
  it("records need-info with the redacted first line for a thrown error and continues", async () => {
    let n = 0;
    const h = harness(
      [
        ["v1", "a", "high"],
        ["v2", "a", "high"],
      ],
      {
        ground: async () => {
          if (n++ === 0) throw new Error("boom with Bearer abcdefghijklmnop1234\nsecond line");
          return accepted();
        },
      },
    );
    const s = await runDrain(h.deps);
    expect(s.answered).toBe(2);
    const e = h.ledger.value[key("v1", "a")];
    expect(e.verdict).toBe("need-info");
    expect(e.note).toContain("boom");
    expect(e.note).not.toContain("abcdefghijklmnop1234");
    expect(e.note).not.toContain("second line");
    expect(h.ledger.value[key("v2", "a")].verdict).toBe("propose");
  });

  it("stops with errors after 5 consecutive errors, and a success in between resets the count", async () => {
    const pairs: Array<[string, string, "high"]> = Array.from({ length: 12 }, (_, i) => [
      `v${String(i).padStart(2, "0")}`,
      "a",
      "high",
    ]);
    const h = harness(pairs, {
      ground: async () => {
        throw new Error("flaky");
      },
    });
    const s = await runDrain(h.deps);
    expect(s.stoppedBy).toBe("errors");
    expect(h.groundCalls).toHaveLength(5);
    expect(Object.keys(h.ledger.value)).toHaveLength(5);

    // 4 errors, success, 4 errors, success ... never reaches 5 in a row.
    let n = 0;
    const h2 = harness(pairs, {
      ground: async () => {
        n++;
        if (n % 5 === 0) return accepted();
        throw new Error("flaky");
      },
    });
    const s2 = await runDrain(h2.deps);
    expect(s2.stoppedBy).toBe("done");
    expect(s2.answered).toBe(12);
  });

  it("stops immediately on a blocked outcome: nothing recorded for it, audited, no retry", async () => {
    let n = 0;
    const h = harness(
      [
        ["v1", "a", "high"],
        ["v2", "a", "high"],
        ["v3", "a", "high"],
      ],
      {
        ground: async () => {
          if (++n === 2) return { status: "blocked", reason: "prohibited by organization's policy" };
          return accepted();
        },
      },
    );
    const s = await runDrain(h.deps);
    expect(s.stoppedBy).toBe("blocked");
    expect(h.groundCalls).toHaveLength(2);
    expect(Object.keys(h.ledger.value)).toEqual([key("v1", "a")]);
    expect(h.audits).toHaveLength(1);
    expect(h.audits[0].kind).toBe("drain-blocked");
    expect(h.audits[0].project).toBe("a");
  });

  it("a refusal-looking message thrown by ground is an ordinary candidate error (only the model call maps to blocked)", async () => {
    let n = 0;
    const h = harness(
      [
        ["v1", "a", "high"],
        ["v2", "a", "high"],
      ],
      {
        ground: async () => {
          if (n++ === 0) throw new Error("git clone failed: 403 Forbidden");
          return accepted();
        },
      },
    );
    const s = await runDrain(h.deps);
    expect(s.stoppedBy).toBe("done");
    expect(h.ledger.value[key("v1", "a")].verdict).toBe("need-info");
  });

  it("records a rejected grounding as need-info with an index-only note", async () => {
    const h = harness([["v1", "a", "high"]], {
      ground: async () => ({ status: "rejected", reason: "citation 2 was not found in the file", tokens: 500 }),
    });
    const s = await runDrain(h.deps);
    expect(s.byVerdict["need-info"]).toBe(1);
    expect(h.ledger.value[key("v1", "a")].note).toBe("grounding rejected: citation 2 was not found in the file");
    expect(s.tokensUsed).toBe(500);
  });

  it("does not let a rejected outcome count as an error", async () => {
    const pairs: Array<[string, string, "high"]> = Array.from({ length: 8 }, (_, i) => [`v${i}`, "a", "high"]);
    const h = harness(pairs, { ground: async () => ({ status: "rejected", reason: "x" }) });
    const s = await runDrain(h.deps);
    expect(s.stoppedBy).toBe("done");
    expect(s.answered).toBe(8);
  });
});

describe("runDrain verdicts and proposals", () => {
  it("only propose creates a proposal; the others are ledger-only with a note", async () => {
    const verdicts = ["propose", "already-have", "not-fit", "need-info"] as const;
    const h = harness(
      verdicts.map((_, i) => [`v${i}`, "a", "high"] as [string, string, "high"]),
      {
        ground: async (c) =>
          accepted({ verdict: verdicts[Number(c.learningId.slice(1))], reason: "because of reasons" }),
      },
    );
    const s = await runDrain(h.deps);
    expect(s.byVerdict).toEqual({ propose: 1, "already-have": 1, "not-fit": 1, "need-info": 1 });
    expect(s.proposed).toBe(1);
    expect(Object.keys(h.proposals.value)).toHaveLength(1);
    expect(h.ledger.value[key("v1", "a")].note).toBe("because of reasons");
    expect(h.ledger.value[key("v0", "a")].proposalId).toBeDefined();
    expect(h.ledger.value[key("v0", "a")].note).toBeUndefined();
  });

  it("builds the proposal fields: stable id, weekKey, score, repoHead, cleaned and capped title", async () => {
    const run = async () => {
      const h = harness([["v1", "a", "medium"]], {
        loadInputs: async () => {
          const i = inputsFor([["v1", "a", "medium"]]);
          i.learnings.v1.title = `  Great${String.fromCharCode(0x202e)}  idea${String.fromCharCode(0)} ${"x".repeat(300)}`;
          return i;
        },
      });
      await runDrain(h.deps);
      return Object.values(h.proposals.value)[0];
    };
    const p = await run();
    const p2 = await run();
    expect(p.id).toBe(p2.id);
    expect(p.id).toMatch(/^[0-9a-f]{12}$/);
    expect(p.project).toBe("a");
    expect(p.learningIds).toEqual(["v1"]);
    expect(p.weekKey).toBe(weekKey(T0));
    expect(p.repoHead).toBe("head1");
    expect(p.createdAt).toBe(T0.toISOString());
    expect(p.title.length).toBeLessThanOrEqual(120);
    expect(p.title.startsWith("Great idea x")).toBe(true);
    expect(Array.from(p.title).some((ch) => ch.charCodeAt(0) === 0x202e || ch.charCodeAt(0) === 0)).toBe(false);
    expect(p.summary).toBe("adds a cache layer");
    expect(p.evidenceTier).toBe("A");
    const g = p.grounding;
    expect(p.score).toBe(
      scoreProposal(
        { fit: fitFromConfidence("medium"), tier: "A", value: valueFromGrounding(g), effort: g.effort },
        { multiplier: 1 },
      ),
    );
  });

  it("takes the title from the brief action when the learning is in a brief", async () => {
    const briefs: ProjectBriefs = {
      a: { hash: "h", generatedAt: "t", actions: [{ title: "Brief action title", detail: "d", basedOn: ["v1"] }] },
    };
    const h = harness([["v1", "a", "high"]], {
      loadInputs: async () => inputsFor([["v1", "a", "high"]], briefs),
    });
    await runDrain(h.deps);
    expect(Object.values(h.proposals.value)[0].title).toBe("Brief action title");
  });

  it("saves proposals after each proposal", async () => {
    const h = harness([
      ["v1", "a", "high"],
      ["v2", "a", "high"],
    ]);
    await runDrain(h.deps);
    expect(h.proposals.snapshots.map((s) => Object.keys(s).length).slice(0, 2)).toEqual([1, 2]);
  });

  it("falls back to tier C when grading throws", async () => {
    const h = harness([["v1", "a", "high"]], {
      grade: async () => {
        throw new Error("gh missing");
      },
    });
    await runDrain(h.deps);
    // Small, low risk and tier C scores 0.32: shown, and the page labels the tier.
    expect(Object.values(h.proposals.value)[0].evidenceTier).toBe("C");
  });
});

describe("runDrain quota and archive", () => {
  it("skips a capped repo BEFORE any ground call while other repos continue", async () => {
    const existing: Record<string, Proposal> = {};
    for (const id of ["p1", "p2"]) {
      existing[id] = {
        id,
        project: "a",
        learningIds: [id],
        title: "t",
        summary: "s",
        evidenceTier: "A",
        unverifiedClaims: [],
        grounding: result(),
        score: 0.9,
        createdAt: T0.toISOString(),
        repoHead: "h",
        weekKey: weekKey(T0),
      };
    }
    const h = harness(
      [
        ["v1", "a", "high"],
        ["v2", "a", "high"],
        ["v3", "b", "high"],
        ["v4", "b", "high"],
      ],
      { quota: { min: 1, max: 2, minScore: 0.5 }, stores: { proposals: memStore(existing) } },
    );
    const s = await runDrain(h.deps);
    expect(h.groundCalls.map((c) => c.project)).toEqual(["b", "b"]);
    expect(s.answered).toBe(2);
    // Both repos are at the weekly maximum when the run ends.
    expect(s.stoppedBy).toBe("quota");
  });

  it("stays done when a repo is not at its cap", async () => {
    const h = harness(
      [
        ["v1", "a", "high"],
        ["v2", "b", "high"],
      ],
      { quota: { min: 1, max: 2, minScore: 0.5 } },
    );
    expect((await runDrain(h.deps)).stoppedBy).toBe("done");
  });

  it("stops being able to propose once the repo reaches the weekly max during the run", async () => {
    const h = harness(
      [
        ["v1", "a", "high"],
        ["v2", "a", "high"],
        ["v3", "a", "high"],
      ],
      { quota: { min: 1, max: 2, minScore: 0.5 } },
    );
    const s = await runDrain(h.deps);
    expect(h.groundCalls).toHaveLength(2);
    expect(s.proposed).toBe(2);
    expect(Object.keys(h.ledger.value)).toHaveLength(2);
  });

  it("moves proposals below the minimum score to the archive, not proposals.json", async () => {
    const h = harness(
      [
        ["v1", "a", "high"],
        ["v2", "a", "high"],
      ],
      {
        ground: async (c) => accepted(c.learningId === "v1" ? { effort: "L" } : {}),
      },
    );
    await runDrain(h.deps);
    expect(Object.keys(h.proposals.value)).toHaveLength(1);
    expect(Object.values(h.proposals.value)[0].learningIds).toEqual(["v2"]);
    const archived = Object.values(h.archive.value);
    expect(archived).toHaveLength(1);
    expect(archived[0].learningIds).toEqual(["v1"]);
    // The ledger still says it was proposed, pointing at the archived id.
    expect(h.ledger.value[key("v1", "a")].verdict).toBe("propose");
    expect(h.ledger.value[key("v1", "a")].proposalId).toBe(archived[0].id);
  });

  it("an already-archived low score left in proposals.json by a killed run is archived next run", async () => {
    const low: Proposal = {
      id: "low1",
      project: "a",
      learningIds: ["old"],
      title: "t",
      summary: "s",
      evidenceTier: "C",
      unverifiedClaims: [],
      grounding: result(),
      score: 0.1,
      createdAt: T0.toISOString(),
      repoHead: "h",
      weekKey: weekKey(T0),
    };
    const h = harness([["v1", "a", "high"]], { stores: { proposals: memStore({ low1: low }) } });
    await runDrain(h.deps);
    expect(h.proposals.value.low1).toBeUndefined();
    expect(h.archive.value.low1).toBeDefined();
  });
});

describe("runDrain token budget", () => {
  it("stops with budget when today's total plus the estimate would exceed the daily budget", async () => {
    const h = harness(
      [
        ["v1", "a", "high"],
        ["v2", "a", "high"],
        ["v3", "a", "high"],
      ],
      { policy: policyOf(["a"], 2500), ground: async () => accepted({}, 1000) },
    );
    const s = await runDrain(h.deps);
    // After two calls 2000 is used; 2000 + 1000 estimate > 2500.
    expect(s.stoppedBy).toBe("budget");
    expect(s.answered).toBe(2);
    expect(s.tokensUsed).toBe(2000);
    expect(h.usage.value).toEqual({ "2026-12-10": 2000 });
    expect(h.usage.saves).toBe(2);
  });

  it("a new UTC day starts again from zero, and earlier days are kept", async () => {
    const h = harness([["v1", "a", "high"]], {
      policy: policyOf(["a"], 1500),
      stores: { usage: memStore({ "2026-12-09": 1_400_000 }) },
    });
    const s = await runDrain(h.deps);
    expect(s.stoppedBy).toBe("done");
    expect(h.usage.value).toEqual({ "2026-12-09": 1_400_000, "2026-12-10": 1000 });
  });

  it("counts usage already on file for today: an exhausted budget runs no call", async () => {
    const h = harness([["v1", "a", "high"]], {
      policy: policyOf(["a"], 5000),
      stores: { usage: memStore({ "2026-12-10": 5000 }) },
    });
    const s = await runDrain(h.deps);
    expect(s.stoppedBy).toBe("budget");
    expect(h.groundCalls).toHaveLength(0);
  });

  it("uses the last observed call size as the next estimate", async () => {
    const h = harness(
      [
        ["v1", "a", "high"],
        ["v2", "a", "high"],
      ],
      { policy: policyOf(["a"], 5000), ground: async () => accepted({}, 4500) },
    );
    const s = await runDrain(h.deps);
    expect(s.stoppedBy).toBe("budget");
    expect(s.answered).toBe(1);
  });
});

describe("runDrain dry run", () => {
  it("makes no ground calls and no writes", async () => {
    const h = harness(
      [
        ["v1", "a", "high"],
        ["v2", "b", "high"],
      ],
      { dryRun: true },
    );
    const s = await runDrain(h.deps);
    expect(h.groundCalls).toHaveLength(0);
    expect(h.ledger.saves + h.proposals.saves + h.archive.saves + h.usage.saves).toBe(0);
    expect(h.audits).toHaveLength(0);
    expect(s.answered).toBe(0);
    expect(h.logs.join("\n")).toContain("dry run");
  });
});

describe("runDrain logging", () => {
  it("logs a progress line per candidate and backlog totals, never learning text", async () => {
    const h = harness([
      ["v1", "a", "high"],
      ["v2", "b", "high"],
    ]);
    await runDrain(h.deps);
    const text = h.logs.join("\n");
    expect(text).toMatch(/\[1\/2\] a v1: propose \(\d+s\)/);
    expect(text).toMatch(/\[2\/2\] b v2: propose \(\d+s\)/);
    expect(text).toContain("backlog");
    expect(text).not.toContain("Title of");
    expect(text).not.toContain("adds a cache layer");
  });
});

describe("interleaveByProject", () => {
  const c = (id: string, project: string, confidence: Candidate["confidence"]): Candidate => ({
    key: proposalKey(id, project),
    learningId: id,
    project,
    confidence,
    fromBrief: false,
  });

  it("round-robins projects inside a confidence tier, tiers stay in order", () => {
    const out = interleaveByProject([
      c("1", "big", "high"),
      c("2", "big", "high"),
      c("3", "big", "high"),
      c("4", "small", "high"),
      c("5", "mid", "high"),
      c("6", "big", "medium"),
      c("7", "small", "medium"),
    ]);
    expect(out.map((x) => x.learningId)).toEqual(["1", "5", "4", "2", "3", "6", "7"]);
  });

  it("is deterministic regardless of input project order", () => {
    const list = [c("1", "z", "high"), c("2", "a", "high"), c("3", "z", "high"), c("4", "a", "high")];
    expect(interleaveByProject(list).map((x) => x.learningId)).toEqual(["2", "1", "4", "3"]);
  });

  it("drain grounds in interleaved order", async () => {
    const h = harness([
      ["v1", "big", "high"],
      ["v2", "big", "high"],
      ["v3", "small", "high"],
    ]);
    await runDrain(h.deps);
    expect(h.groundCalls.map((x) => x.project)).toEqual(["big", "small", "big"]);
  });
});

// ---- Review round 1 ----

const proposalOf = (id: string, project: string, score: number, wk: string, learning = id): Proposal => ({
  id,
  project,
  learningIds: [learning],
  title: "t",
  summary: "s",
  evidenceTier: "A",
  unverifiedClaims: [],
  grounding: result(),
  score,
  createdAt: T0.toISOString(),
  repoHead: "h",
  weekKey: wk,
});

describe("prepare step (I2)", () => {
  it("a failed prepare skips the project: no ground, no ledger entry, no error count, others proceed", async () => {
    const h = harness(
      [
        ["v1", "a", "high"],
        ["v2", "a", "high"],
        ["v3", "b", "high"],
      ],
      {
        maxCandidates: 1,
        prepare: async (p) => {
          h0.prepared.push(p);
          if (p === "a") throw new Error("git clone failed: HTTP 403 Forbidden\nsecond line");
        },
      },
    );
    const h0 = h;
    const s = await runDrain(h.deps);
    expect(h.groundCalls.map((c) => c.project)).toEqual(["b"]);
    expect(Object.keys(h.ledger.value)).toEqual([key("v3", "b")]);
    expect(s.stoppedBy).not.toBe("blocked");
    expect(h.prepared.filter((p) => p === "a")).toHaveLength(1);
    expect(h.audits.map((a) => a.kind)).toContain("drain-prepare-failed");
    expect(h.audits[0].project).toBe("a");
    expect(JSON.stringify(h.audits)).not.toContain("second line");
  });

  it("prepare failures never feed the error streak", async () => {
    const pairs: Array<[string, string, "high"]> = Array.from({ length: 8 }, (_, i) => [`v${i}`, `p${i}`, "high"]);
    const h = harness(pairs, {
      prepare: async () => {
        throw new Error("clone failed");
      },
    });
    const s = await runDrain(h.deps);
    expect(s.stoppedBy).toBe("done");
    expect(h.groundCalls).toHaveLength(0);
    expect(Object.keys(h.ledger.value)).toHaveLength(0);
  });

  it("skips a candidate whose learning text is missing: no ledger entry, no error, logged once", async () => {
    const h = harness(
      [
        ["v1", "a", "high"],
        ["v2", "a", "high"],
      ],
      {
        loadInputs: async () => {
          const i = inputsFor([
            ["v1", "a", "high"],
            ["v2", "a", "high"],
          ]);
          delete i.learnings.v1;
          return i;
        },
      },
    );
    const s = await runDrain(h.deps);
    expect(h.groundCalls.map((c) => c.learningId)).toEqual(["v2"]);
    expect(Object.keys(h.ledger.value)).toEqual([key("v2", "a")]);
    expect(s.stoppedBy).toBe("done");
    expect(h.logs.filter((l) => l.includes("not in the search index"))).toHaveLength(1);
  });
});

describe("timeout and tokens (I3, I4)", () => {
  it("a timeout is recorded as need-info (timed out) and the run goes on: tokens counted and saved, audited", async () => {
    const h = harness(
      [
        ["v1", "a", "high"],
        ["v2", "a", "high"],
        ["v3", "a", "high"],
      ],
      {
        ground: async (c) =>
          c.learningId === "v1"
            ? { status: "timeout", reason: "grounding timed out after 1200 s", tokens: 700 }
            : accepted({ verdict: "not-fit" }, 100),
      },
    );
    const s = await runDrain(h.deps);
    expect(s.stoppedBy).toBe("done");
    expect(h.groundCalls.map((c) => c.learningId).sort()).toEqual(["v1", "v2", "v3"]);
    const e = h.ledger.value[key("v1", "a")];
    expect(e).toMatchObject({ verdict: "need-info", answeredAt: T0.toISOString(), repoHead: "head1" });
    expect(e.note).toMatch(/^timed out/);
    expect(s.tokensUsed).toBe(900);
    expect(h.usage.value).toEqual({ "2026-12-10": 900 });
    expect(h.audits.map((a) => a.kind)).toEqual(["drain-timeout"]);
  });

  it("a timed-out candidate is skipped by the next run and retried only after 14 days", async () => {
    const pairs: Array<[string, string, "high"]> = [
      ["v1", "a", "high"],
      ["v2", "a", "high"],
    ];
    const ledger = memStore<Record<string, LedgerEntry>>({});
    const h1 = harness(pairs, {
      stores: { ledger },
      ground: async (c) =>
        c.learningId === "v1" ? { status: "timeout", reason: "timed out" } : accepted({ verdict: "not-fit" }),
    });
    await runDrain(h1.deps);
    // v2 is answered for good; drop it so only v1's retry window is under test.
    const kept = { ...ledger.value };
    delete kept[key("v2", "a")];
    await ledger.save(kept);
    const h2 = harness(pairs, {
      stores: { ledger },
      ground: async () => accepted({ verdict: "not-fit" }),
      deadline: new Date(T0.getTime() + 86_400_000 + 3_600_000),
    });
    h2.clock.now = new Date(T0.getTime() + 86_400_000);
    await runDrain(h2.deps);
    expect(h2.groundCalls.map((c) => c.learningId)).toEqual(["v2"]);
    const h3 = harness(pairs, {
      stores: { ledger },
      ground: async () => accepted({ verdict: "not-fit" }),
      deadline: new Date(T0.getTime() + 15 * 86_400_000 + 3_600_000),
    });
    h3.clock.now = new Date(T0.getTime() + 15 * 86_400_000);
    await runDrain(h3.deps);
    expect(h3.groundCalls.map((c) => c.learningId)).toContain("v1");
  });

  it("two timeouts in a row stop the run with exit reason timeout, both recorded", async () => {
    let n = 0;
    const h = harness(
      [
        ["v1", "a", "high"],
        ["v2", "a", "high"],
        ["v3", "a", "high"],
      ],
      {
        ground: async () => (n++ < 2 ? { status: "timeout", reason: "timed out" } : accepted({ verdict: "not-fit" })),
      },
    );
    const s = await runDrain(h.deps);
    expect(s.stoppedBy).toBe("timeout");
    expect(h.groundCalls).toHaveLength(2);
    expect(Object.values(h.ledger.value).map((e) => e.note)).toEqual([
      expect.stringMatching(/^timed out/),
      expect.stringMatching(/^timed out/),
    ]);
  });

  it("a stuck earlier call stops the run, and the candidates it blocked are not recorded", async () => {
    let n = 0;
    const h = harness(
      [
        ["v1", "a", "high"],
        ["v2", "a", "high"],
        ["v3", "a", "high"],
      ],
      {
        ground: async () => {
          if (n++ === 0) return { status: "timeout", reason: "timed out" };
          throw new GroundBusyError();
        },
      },
    );
    const s = await runDrain(h.deps);
    expect(s).toMatchObject({ stoppedBy: "timeout", answered: 1 });
    expect(h.groundCalls).toHaveLength(2);
    expect(Object.values(h.ledger.value).map((e) => e.note)).toEqual([expect.stringMatching(/^timed out/)]);
  });

  it("a timeout between answered candidates does not stop the run", async () => {
    let n = 0;
    const h = harness(
      [
        ["v1", "a", "high"],
        ["v2", "a", "high"],
        ["v3", "a", "high"],
        ["v4", "a", "high"],
      ],
      {
        ground: async () =>
          n++ % 2 === 0 ? { status: "timeout", reason: "timed out" } : accepted({ verdict: "not-fit" }),
      },
    );
    const s = await runDrain(h.deps);
    expect(s.stoppedBy).toBe("done");
    expect(h.groundCalls).toHaveLength(4);
  });

  it("a policy refusal still stops the run and is never recorded in the ledger", async () => {
    const h = harness(
      [
        ["v1", "a", "high"],
        ["v2", "a", "high"],
      ],
      { ground: async () => ({ status: "blocked", reason: "prohibited by organization's policy" }) },
    );
    const s = await runDrain(h.deps);
    expect(s.stoppedBy).toBe("blocked");
    expect(h.groundCalls).toHaveLength(1);
    expect(h.ledger.value).toEqual({});
  });

  it("counts the tokens of a call that threw", async () => {
    let n = 0;
    const h = harness(
      [
        ["v1", "a", "high"],
        ["v2", "a", "high"],
      ],
      {
        ground: async () => {
          if (n++ === 0) throw new DrainCallError("boom", 800);
          return accepted({}, 100);
        },
      },
    );
    const s = await runDrain(h.deps);
    expect(s.tokensUsed).toBe(900);
    expect(h.usage.value).toEqual({ "2026-12-10": 900 });
  });

  it("saves usage for a blocked call before stopping", async () => {
    const h = harness([["v1", "a", "high"]], {
      ground: async () => ({ status: "blocked", reason: "prohibited by organization's policy", tokens: 300 }),
    });
    const s = await runDrain(h.deps);
    expect(s.stoppedBy).toBe("blocked");
    expect(h.usage.value).toEqual({ "2026-12-10": 300 });
    expect(s.tokensUsed).toBe(300);
  });

  it("reserves the larger of the average and the last call: a big last call stops the run one call earlier", async () => {
    expect(DEFAULT_CALL_ESTIMATE).toBe(50_000);
    // After three calls 8000 are used; average 2667, last 6000. Budget 12000: average-only would allow call 4.
    const sizes = [1000, 1000, 6000, 1000, 1000];
    let n = 0;
    const h = harness(
      [
        ["v1", "a", "high"],
        ["v2", "a", "high"],
        ["v3", "a", "high"],
        ["v4", "a", "high"],
        ["v5", "a", "high"],
      ],
      { policy: policyOf(["a"], 12_000), ground: async () => accepted({}, sizes[n++]) },
    );
    const s = await runDrain(h.deps);
    expect(s.answered).toBe(3);
    expect(s.stoppedBy).toBe("budget");
  });

  it("uses 50,000 before any call, but never more than what is left of the budget (M-a)", async () => {
    const h2 = harness([["v1", "a", "high"]], {
      policy: policyOf(["a"], 100_000),
      budget: { estimatePerCall: DEFAULT_CALL_ESTIMATE },
      stores: { usage: memStore({ "2026-12-10": 60_000 }) },
    });
    // 60,000 used, 40,000 left: the first call may still run (reservation capped at 40,000).
    const s2 = await runDrain(h2.deps);
    expect(s2.stoppedBy).not.toBe("budget");
    expect(h2.groundCalls).toHaveLength(1);
    const h3 = harness([["v1", "a", "high"]], {
      policy: policyOf(["a"], 30_000),
      budget: { estimatePerCall: DEFAULT_CALL_ESTIMATE },
    });
    expect((await runDrain(h3.deps)).answered).toBe(1);
    const h4 = harness([["v1", "a", "high"]], {
      policy: policyOf(["a"], 100_000),
      stores: { usage: memStore({ "2026-12-10": 100_000 }) },
    });
    expect((await runDrain(h4.deps)).stoppedBy).toBe("budget");
    expect(h4.groundCalls).toHaveLength(0);
  });
});

describe("usage keys (I7)", () => {
  it("ignores a future-dated key and keeps it out of the 60-day cap", async () => {
    const usage: Record<string, number> = { "2027-06-01": 9_999_999_999, "2027-06-02": 1 };
    for (let i = 1; i <= 65; i++) usage[new Date(Date.UTC(2026, 9, i)).toISOString().slice(0, 10)] = i;
    const h = harness([["v1", "a", "high"]], { stores: { usage: memStore(usage) } });
    const s = await runDrain(h.deps);
    expect(s.stoppedBy).toBe("done");
    const keys = Object.keys(h.usage.value);
    expect(keys.filter((k) => k <= "2026-12-10")).toHaveLength(60);
    expect(keys).toContain("2027-06-01");
    expect(keys).toContain("2027-06-02");
    expect(h.usage.value["2026-12-10"]).toBe(1000);
  });
});

describe("write order, archive at write time and reconcile (I6, I1)", () => {
  it("writes the ledger first, then the archive or the proposals", async () => {
    const events: string[] = [];
    const tap = <T>(name: string, st: ReturnType<typeof memStore<T>>) => {
      const save = st.save.bind(st);
      st.save = async (v: T) => {
        events.push(name);
        await save(v);
      };
      return st;
    };
    const h = harness(
      [
        ["v1", "a", "high"],
        ["v2", "a", "high"],
      ],
      {
        ground: async (c) => accepted(c.learningId === "v1" ? { effort: "L" } : {}),
        stores: {
          ledger: tap("ledger", memStore<Record<string, LedgerEntry>>({})),
          proposals: tap("proposals", memStore<Record<string, Proposal>>({})),
          archive: tap("archive", memStore<Record<string, Proposal>>({})),
        },
      },
    );
    await runDrain(h.deps);
    expect(events).toEqual(["ledger", "archive", "ledger", "proposals"]);
  });

  it("reconciles a proposal that has no ledger entry without a model call", async () => {
    const p = proposalOf("pp1", "a", 0.9, weekKey(T0), "v1");
    const h = harness([["v1", "a", "high"]], { stores: { proposals: memStore({ pp1: p }) } });
    const s = await runDrain(h.deps);
    expect(h.groundCalls).toHaveLength(0);
    expect(h.ledger.value[key("v1", "a")]).toMatchObject({ verdict: "propose", proposalId: "pp1" });
    expect(s.answered).toBe(0);
    expect(h.logs.join("\n")).toContain("reconcile");
  });

  it("marks a ledger propose whose proposal is nowhere as need-info and re-grounds it", async () => {
    const lost: LedgerEntry = {
      key: key("v1", "a"),
      verdict: "propose",
      proposalId: "gone",
      answeredAt: T0.toISOString(),
      repoHead: "h",
    };
    const h = harness([["v1", "a", "high"]], { stores: { ledger: memStore({ [lost.key]: lost }) } });
    await runDrain(h.deps);
    expect(h.groundCalls.map((c) => c.learningId)).toEqual(["v1"]);
    expect(h.ledger.value[lost.key].verdict).toBe("propose");
    expect(Object.keys(h.proposals.value)).toHaveLength(1);
    expect(h.logs.join("\n")).toMatch(/reconcile.*1 lost/);
  });

  it("keeps the 'proposal lost, retry' note when the retry is blocked", async () => {
    const lost: LedgerEntry = {
      key: key("v1", "a"),
      verdict: "propose",
      proposalId: "gone",
      answeredAt: T0.toISOString(),
      repoHead: "h",
    };
    const h = harness([["v1", "a", "high"]], {
      stores: { ledger: memStore({ [lost.key]: lost }) },
      ground: async () => ({ status: "blocked", reason: "prohibited by organization's policy" }),
    });
    await runDrain(h.deps);
    expect(h.ledger.value[lost.key]).toMatchObject({ verdict: "need-info", note: "proposal lost, retry" });
  });

  it("drops a proposal that sits in both proposals.json and the archive (a kill between the two saves)", async () => {
    const p = proposalOf("dup", "a", 0.2, weekKey(T0), "v1");
    const led: LedgerEntry = {
      key: key("v1", "a"),
      verdict: "propose",
      proposalId: "dup",
      answeredAt: T0.toISOString(),
      repoHead: "h",
    };
    const h = harness([["v1", "a", "high"]], {
      stores: { proposals: memStore({ dup: p }), archive: memStore({ dup: p }), ledger: memStore({ [led.key]: led }) },
    });
    await runDrain(h.deps);
    expect(h.proposals.value.dup).toBeUndefined();
    expect(h.archive.value.dup).toBeDefined();
  });

  it("a kill at any save leaves the same final state as an uninterrupted run", async () => {
    const pairs: Array<[string, string, "high"]> = [
      ["v1", "a", "high"],
      ["v2", "a", "high"],
      ["v3", "b", "high"],
      ["v4", "b", "high"],
    ];
    const ground: DrainGround = async (c) =>
      accepted(c.learningId === "v2" ? { effort: "L" } : c.learningId === "v4" ? { verdict: "already-have" } : {});
    const ref = harness(pairs, { ground });
    await runDrain(ref.deps);
    const total = ref.ledger.saves + ref.proposals.saves + ref.archive.saves;
    expect(total).toBeGreaterThanOrEqual(7);
    for (let n = 1; n <= total; n++) {
      const ledger = memStore<Record<string, LedgerEntry>>({});
      const proposals = memStore<Record<string, Proposal>>({});
      const archive = memStore<Record<string, Proposal>>({});
      let count = 0;
      for (const st of [ledger, proposals, archive]) {
        const save = st.save.bind(st);
        (st as { save: (v: never) => Promise<void> }).save = async (v: never) => {
          if (++count === n) throw new Error("simulated kill");
          await save(v);
        };
      }
      const crashed = harness(pairs, { ground, stores: { ledger, proposals, archive } });
      await expect(runDrain(crashed.deps)).rejects.toThrow("simulated kill");
      // Resume with healthy saves on the same data.
      const resumed = harness(pairs, {
        ground,
        stores: {
          ledger: memStore(structuredClone(ledger.value)),
          proposals: memStore(structuredClone(proposals.value)),
          archive: memStore(structuredClone(archive.value)),
        },
      });
      await runDrain(resumed.deps);
      expect(resumed.ledger.value, `ledger after a kill at save ${n}`).toEqual(ref.ledger.value);
      expect(resumed.proposals.value, `proposals after a kill at save ${n}`).toEqual(ref.proposals.value);
      expect(resumed.archive.value, `archive after a kill at save ${n}`).toEqual(ref.archive.value);
    }
  });
});

describe("weekly grouping (I1, I7)", () => {
  it("applies the cap per the proposal's own week when the clock crosses the ISO week boundary", async () => {
    const sunday = new Date("2026-12-13T23:59:00Z");
    expect(weekKey(sunday)).not.toBe(weekKey(new Date(sunday.getTime() + 120_000)));
    const h = harness(
      [
        ["v1", "a", "high"],
        ["v2", "a", "high"],
      ],
      { quota: { min: 1, max: 1, minScore: 0.5 } },
    );
    h.clock.now = sunday;
    h.deps.deadline = new Date(sunday.getTime() + 3_600_000);
    // The clock moves past midnight after the first proposal has been written.
    const save = h.ledger.save.bind(h.ledger);
    h.ledger.save = async (v) => {
      await save(v);
      if (h.ledger.saves === 1) h.clock.now = new Date(sunday.getTime() + 120_000);
    };
    await runDrain(h.deps);
    const weeks = Object.values(h.proposals.value)
      .map((p) => p.weekKey)
      .sort();
    expect(weeks).toEqual([weekKey(sunday), weekKey(new Date(sunday.getTime() + 120_000))].sort());
    expect(Object.keys(h.archive.value)).toHaveLength(0);
  });

  it("a proposal from last week does not count toward this week's cap", async () => {
    const last = proposalOf("old1", "a", 0.9, "2026-W48", "x1");
    const h = harness([["v1", "a", "high"]], {
      quota: { min: 1, max: 1, minScore: 0.5 },
      stores: { proposals: memStore({ old1: last }) },
    });
    await runDrain(h.deps);
    expect(h.groundCalls).toHaveLength(1);
  });

  it("archives below-minimum leftovers of any earlier week and keeps good ones", async () => {
    const low = proposalOf("low1", "a", 0.1, "2026-W45", "x1");
    const good = proposalOf("good1", "a", 0.9, "2026-W45", "x2");
    const h = harness([["v1", "a", "high"]], { stores: { proposals: memStore({ low1: low, good1: good }) } });
    await runDrain(h.deps);
    expect(h.proposals.value.low1).toBeUndefined();
    expect(h.archive.value.low1).toBeDefined();
    expect(h.proposals.value.good1).toBeDefined();
  });
});

describe("stored model text is redacted and cleaned (F-B1)", () => {
  const TOKEN = `ghp_${"Z9".repeat(18)}`;
  const leaky = () =>
    result({
      reason: `reason with ${TOKEN}`,
      firstPr: `first pr with ${TOKEN}`,
      citations: [
        { file: "a.ts", line: 1, quote: `const cache = "${TOKEN}"` },
        { file: `dir-${TOKEN}/b.ts`, line: 2, quote: `token ${TOKEN} here` },
      ],
      files: [`a-${TOKEN}.ts`],
      newFiles: [`new-${TOKEN}.ts`],
    });

  it("never writes a token the model echoed to proposals.json", async () => {
    const h = harness([["v1", "a", "high"]], {
      ground: async () => ({ status: "accepted", result: leaky(), tokens: 10 }),
      quota: { min: 0, max: 5, minScore: 0 },
    });
    await runDrain(h.deps);
    const text = JSON.stringify(h.proposals.value);
    expect(Object.keys(h.proposals.value)).toHaveLength(1);
    expect(text).not.toContain(TOKEN);
    expect(text).toContain("[redacted]");
    const g = Object.values(h.proposals.value)[0].grounding;
    expect(g.reason).toBe("reason with [redacted]");
    expect(g.firstPr).toBe("first pr with [redacted]");
    expect(g.citations[0].quote).toBe('const cache = "[redacted]"');
    expect(g.files).toEqual(["a-[redacted].ts"]);
    expect(g.newFiles).toEqual(["new-[redacted].ts"]);
  });

  it("never writes a token the model echoed to proposal_archive.json", async () => {
    const h = harness([["v1", "a", "high"]], {
      ground: async () => ({ status: "accepted", result: leaky(), tokens: 10 }),
      quota: { min: 0, max: 5, minScore: 99 },
      grade: async () => ({ tier: "C", unverifiedClaims: [`claim ${TOKEN}`] }),
    });
    await runDrain(h.deps);
    expect(Object.keys(h.archive.value)).toHaveLength(1);
    expect(Object.values(h.archive.value)[0].unverifiedClaims).toEqual(["claim [redacted]"]);
    const text = JSON.stringify(h.archive.value);
    expect(text).not.toContain(TOKEN);
    expect(text).toContain("[redacted]");
  });

  it("strips hidden characters from stored grounding text, keeping newlines and tabs", async () => {
    const h = harness([["v1", "a", "high"]], {
      ground: async () => ({
        status: "accepted",
        result: result({
          reason: "line one\u202e\nline\ttwo\u200b",
          firstPr: "do\u2066 it",
          citations: [
            { file: "a.ts", line: 1, quote: "const\u200d cache = 1" },
            { file: "a.ts", line: 2, quote: "const cache = 2" },
          ],
        }),
        tokens: 10,
      }),
      quota: { min: 0, max: 5, minScore: 0 },
    });
    await runDrain(h.deps);
    const g = Object.values(h.proposals.value)[0].grounding;
    expect(g.reason).toBe("line one\nline\ttwo");
    expect(g.firstPr).toBe("do it");
    expect(g.citations[0].quote).toBe("const cache = 1");
  });

  it("tidy strips U+FE0F, U+3164 and U+034F from title and summary", async () => {
    const pairs: Array<[string, string, "high"]> = [["v1", "a", "high"]];
    const h = harness(pairs, {
      ground: async () => ({
        status: "accepted",
        result: result({ reason: "add\ufe0f a\u3164cache\u034f layer" }),
        tokens: 10,
      }),
      quota: { min: 0, max: 5, minScore: 0 },
      loadInputs: async () => {
        const i = inputsFor(pairs);
        i.learnings.v1.title = "Cache\ufe0f the\u3164 calls\u034f";
        return i;
      },
    });
    await runDrain(h.deps);
    const p = Object.values(h.proposals.value)[0];
    for (const ch of ["\ufe0f", "\u3164", "\u034f"]) {
      expect(p.title).not.toContain(ch);
      expect(p.summary).not.toContain(ch);
    }
    expect(p.title).toBe("Cache the calls");
    expect(p.summary).toBe("add a cache layer");
  });
});
