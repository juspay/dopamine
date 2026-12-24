import { describe, expect, it } from "vitest";
import type { MappingSet } from "../agents/project-mapper.js";
import { countBacklog, selectCandidates } from "../proposals/candidates.js";
import type { Policy } from "../proposals/policy.js";
import { proposalKey } from "../proposals/store.js";
import type { LedgerEntry } from "../proposals/types.js";
import type { ProjectBriefs } from "../schemas/brief.js";

const NOW = new Date("2026-12-10T00:00:00Z");
const DAY = 86_400_000;

function policy(repos: Record<string, "off" | "propose" | "propose+implement">): Policy {
  const out: Policy["repos"] = {};
  for (const [name, level] of Object.entries(repos)) {
    out[name] = { level, remote: "github", source: { path: `/x/${name}` }, defaultBranch: "main" };
  }
  return { repos: out } as Policy;
}

function entry(key: string, verdict: LedgerEntry["verdict"], answeredAt: string): LedgerEntry {
  return { key, verdict, answeredAt, repoHead: "abc" };
}

const noBriefs: ProjectBriefs = {};

describe("selectCandidates", () => {
  it("orders by confidence, then brief-sourced, then key", () => {
    const mappings: MappingSet = {
      v3: [{ project: "a", confidence: "low", reason: "" }],
      v2: [{ project: "a", confidence: "medium", reason: "" }],
      v1: [{ project: "a", confidence: "high", reason: "" }],
      v5: [{ project: "a", confidence: "high", reason: "" }],
      v4: [{ project: "a", confidence: "high", reason: "" }],
    };
    const briefs: ProjectBriefs = {
      a: { hash: "h", generatedAt: "t", actions: [{ title: "t", detail: "d", basedOn: ["v5"] }] },
    };
    const out = selectCandidates({
      mappings,
      briefs,
      ledger: {},
      policy: policy({ a: "propose" }),
      now: NOW,
      limit: 10,
    });
    expect(out.map((c) => c.learningId)).toEqual(["v5", "v1", "v4", "v2", "v3"]);
    expect(out[0]).toEqual({
      key: proposalKey("v5", "a"),
      learningId: "v5",
      project: "a",
      confidence: "high",
      fromBrief: true,
    });
    expect(out[1].fromBrief).toBe(false);
  });

  it("is deterministic regardless of input order", () => {
    const a: MappingSet = {
      v2: [{ project: "a", confidence: "high", reason: "" }],
      v1: [{ project: "a", confidence: "high", reason: "" }],
    };
    const b: MappingSet = { v1: a.v1, v2: a.v2 };
    const p = policy({ a: "propose" });
    const run = (m: MappingSet) =>
      selectCandidates({ mappings: m, briefs: noBriefs, ledger: {}, policy: p, now: NOW, limit: 5 });
    expect(run(a)).toEqual(run(b));
  });

  it("skips ledger keys except need-info older than 14 days", () => {
    const mappings: MappingSet = {
      done: [{ project: "a", confidence: "high", reason: "" }],
      oldNeed: [{ project: "a", confidence: "high", reason: "" }],
      freshNeed: [{ project: "a", confidence: "high", reason: "" }],
      badDate: [{ project: "a", confidence: "high", reason: "" }],
      oldProp: [{ project: "a", confidence: "high", reason: "" }],
    };
    const iso = (d: number) => new Date(NOW.getTime() - d * DAY).toISOString();
    const ledger: Record<string, LedgerEntry> = {};
    for (const [id, v, at] of [
      ["done", "propose", iso(1)],
      ["oldNeed", "need-info", iso(15)],
      ["freshNeed", "need-info", iso(13)],
      ["badDate", "need-info", "not-a-date"],
      ["oldProp", "propose", iso(100)],
    ] as const) {
      const k = proposalKey(id, "a");
      ledger[k] = entry(k, v, at);
    }
    const out = selectCandidates({
      mappings,
      briefs: noBriefs,
      ledger,
      policy: policy({ a: "propose" }),
      now: NOW,
      limit: 10,
    });
    expect(out.map((c) => c.learningId)).toEqual(["oldNeed"]);
  });

  it("skips off and unenrolled projects", () => {
    const mappings: MappingSet = {
      v1: [
        { project: "a", confidence: "high", reason: "" },
        { project: "off", confidence: "high", reason: "" },
        { project: "ghost", confidence: "high", reason: "" },
      ],
    };
    const out = selectCandidates({
      mappings,
      briefs: noBriefs,
      ledger: {},
      policy: policy({ a: "propose+implement", off: "off" }),
      now: NOW,
      limit: 10,
    });
    expect(out.map((c) => c.project)).toEqual(["a"]);
  });

  it("applies limit after sorting", () => {
    const mappings: MappingSet = {
      v1: [{ project: "a", confidence: "low", reason: "" }],
      v2: [{ project: "a", confidence: "high", reason: "" }],
      v3: [{ project: "a", confidence: "medium", reason: "" }],
    };
    const out = selectCandidates({
      mappings,
      briefs: noBriefs,
      ledger: {},
      policy: policy({ a: "propose" }),
      now: NOW,
      limit: 2,
    });
    expect(out.map((c) => c.learningId)).toEqual(["v2", "v3"]);
  });

  it("ignores malformed mappings and dedupes pairs keeping highest confidence", () => {
    const hostile = [
      { project: 5, confidence: "high", reason: "" },
      { confidence: "high", reason: "" },
      { project: "a", confidence: "urgent", reason: "" },
      null,
      { project: "a", confidence: "low", reason: "" },
      { project: "a", confidence: "high", reason: "" },
      { project: "a", confidence: "medium", reason: "" },
    ] as unknown as MappingSet[string];
    const mappings: MappingSet = { v1: hostile, v2: "nope" as unknown as MappingSet[string] };
    const out = selectCandidates({
      mappings,
      briefs: noBriefs,
      ledger: {},
      policy: policy({ a: "propose" }),
      now: NOW,
      limit: 10,
    });
    expect(out).toHaveLength(1);
    expect(out[0].confidence).toBe("high");
  });

  it("tolerates malformed briefs", () => {
    const mappings: MappingSet = { v1: [{ project: "a", confidence: "high", reason: "" }] };
    const briefs = { a: { actions: [{ basedOn: "v1" }, null] } } as unknown as ProjectBriefs;
    const out = selectCandidates({
      mappings,
      briefs,
      ledger: {},
      policy: policy({ a: "propose" }),
      now: NOW,
      limit: 10,
    });
    expect(out[0].fromBrief).toBe(false);
  });
});

describe("a video saved a second time under a rounded id", () => {
  const exact = "u_3890428129637670275";
  const rounded = "u_3890428129637670400";
  const mapped = (confidence: "high" | "low") => [{ project: "a", confidence, reason: "" }];
  const p = policy({ a: "propose" });
  const pick = (mappings: MappingSet, ledger: Record<string, LedgerEntry> = {}) =>
    selectCandidates({ mappings, briefs: noBriefs, ledger, policy: p, now: NOW, limit: 9 }).map((c) => c.learningId);

  it("is asked about once, under the exact id, whatever the order", () => {
    expect(pick({ [rounded]: mapped("high"), [exact]: mapped("high") })).toEqual([exact]);
    expect(pick({ [exact]: mapped("high"), [rounded]: mapped("high") })).toEqual([exact]);
    expect(pick({ [exact]: mapped("low"), [rounded]: mapped("high") })).toEqual([rounded]);
  });

  it("is not asked about again after an answer for either copy", () => {
    const mappings: MappingSet = { [exact]: mapped("high"), [rounded]: mapped("high") };
    for (const id of [exact, rounded]) {
      const k = proposalKey(id, "a");
      const ledger = { [k]: entry(k, "not-fit", NOW.toISOString()) };
      expect(pick(mappings, ledger)).toEqual([]);
      expect(countBacklog(mappings, ledger, p, NOW)).toEqual({ a: { answered: 1, total: 1 } });
    }
  });
});

describe("one video saved under two usernames", () => {
  const first = "alpha_3890428129637670275";
  const second = "beta_3890428129637670275";
  const rounded = "beta_3890428129637670400";
  const mapped = (confidence: "high" | "low", project = "a") => [{ project, confidence, reason: "" }];
  const p = policy({ a: "propose", b: "propose" });
  const pick = (mappings: MappingSet, ledger: Record<string, LedgerEntry> = {}) =>
    selectCandidates({ mappings, briefs: noBriefs, ledger, policy: p, now: NOW, limit: 9 }).map((c) => c.learningId);

  it("is one candidate per project, the same one whatever the order", () => {
    expect(pick({ [second]: mapped("high"), [first]: mapped("high") })).toEqual([first]);
    expect(pick({ [first]: mapped("high"), [second]: mapped("high") })).toEqual([first]);
    expect(pick({ [first]: mapped("low"), [second]: mapped("high") })).toEqual([second]);
    expect(pick({ [first]: mapped("high"), [second]: mapped("high", "b") })).toEqual([first, second]);
    expect(countBacklog({ [first]: mapped("high"), [second]: mapped("high") }, {}, p, NOW)).toEqual({
      a: { answered: 0, total: 1 },
    });
  });

  it("prefers the exact id over another username's rounded copy", () => {
    expect(pick({ [rounded]: mapped("high"), [first]: mapped("high") })).toEqual([first]);
    expect(pick({ [first]: mapped("high"), [rounded]: mapped("high") })).toEqual([first]);
  });

  it("counts an answer for one username as an answer for the other", () => {
    const mappings: MappingSet = { [first]: mapped("high"), [second]: mapped("high") };
    for (const id of [first, second, rounded]) {
      const k = proposalKey(id, "a");
      const ledger = { [k]: entry(k, "not-fit", NOW.toISOString()) };
      expect(pick(mappings, ledger)).toEqual([]);
      expect(countBacklog(mappings, ledger, p, NOW)).toEqual({ a: { answered: 1, total: 1 } });
    }
  });

  it("keeps different media ids apart", () => {
    const other = "beta_3890428129637680275";
    const k = proposalKey(first, "a");
    const mappings: MappingSet = { [first]: mapped("high"), [other]: mapped("high") };
    expect(pick(mappings)).toEqual([first, other]);
    expect(pick(mappings, { [k]: entry(k, "not-fit", NOW.toISOString()) })).toEqual([other]);
  });
});

describe("countBacklog", () => {
  it("counts total and answered per enrolled project", () => {
    const mappings: MappingSet = {
      v1: [
        { project: "a", confidence: "high", reason: "" },
        { project: "off", confidence: "high", reason: "" },
      ],
      v2: [{ project: "a", confidence: "low", reason: "" }],
      v3: [{ project: "a", confidence: "low", reason: "" }],
    };
    const iso = (d: number) => new Date(NOW.getTime() - d * DAY).toISOString();
    const ledger: Record<string, LedgerEntry> = {
      [proposalKey("v1", "a")]: entry(proposalKey("v1", "a"), "propose", iso(1)),
      [proposalKey("v2", "a")]: entry(proposalKey("v2", "a"), "need-info", iso(20)),
    };
    const out = countBacklog(mappings, ledger, policy({ a: "propose", off: "off" }), NOW);
    expect(out).toEqual({ a: { answered: 1, total: 3 } });
  });
});

describe("countBacklog with prototype-named projects (F-X1)", () => {
  it.each(["constructor", "__proto__", "toString", "hasOwnProperty"])("counts a project named %s", (name) => {
    const repos = Object.fromEntries([
      [name, { level: "propose", remote: "github", source: { path: "/x/p" }, defaultBranch: "main" }],
    ]);
    const mappings: MappingSet = {
      v1: [{ project: name, confidence: "high", reason: "" }],
      v2: [{ project: name, confidence: "low", reason: "" }],
    };
    const k = proposalKey("v1", name);
    const out = countBacklog(mappings, { [k]: entry(k, "propose", NOW.toISOString()) }, { repos } as Policy, NOW);
    expect(Object.keys(out)).toEqual([name]);
    expect(Object.hasOwn(out, name)).toBe(true);
    expect(out[name]).toEqual({ answered: 1, total: 2 });
  });
});
