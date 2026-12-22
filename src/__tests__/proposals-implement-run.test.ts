import { describe, expect, it } from "vitest";
import type { ImplementJob, ImplementResult } from "../proposals/implement/port.js";
import {
  type ImplementationRecord,
  type ImplementDeps,
  reportMarkdown,
  runImplementations,
} from "../proposals/implement/run.js";
import { type AuditEvent, PolicySchema } from "../proposals/policy.js";
import type { Decision, Proposal } from "../proposals/types.js";

// Everything is injected: no disk, no process, no network. Paths are invented.
const NOW = new Date("2026-12-20T10:00:00.000Z");

function proposal(id: string, over: Partial<Proposal> = {}): Proposal {
  return {
    id,
    project: "alpha",
    learningIds: ["l1"],
    title: `Title ${id}`,
    summary: "s",
    evidenceTier: "A",
    unverifiedClaims: [],
    grounding: {
      verdict: "propose",
      reason: "r",
      citations: [{ file: "a.ts", line: 1, quote: "q" }],
      files: ["a.ts"],
      newFiles: [],
      effort: "S",
      risk: "low",
      firstPr: "f",
    },
    score: 1,
    createdAt: "2026-12-01T00:00:00.000Z",
    repoHead: "abc",
    weekKey: "2026-W49",
    ...over,
  };
}
const approve = (proposalId: string, at = "2026-12-10T00:00:00.000Z"): Decision => ({
  proposalId,
  decision: "approve",
  at,
});
const DONE: ImplementResult = { status: "done", summary: "ok", testsRan: true, testsPassed: true, log: "log" };

function setup(proposals: Proposal[], decisions: Decision[], over: Partial<ImplementDeps> = {}) {
  const events: string[] = [];
  const audits: AuditEvent[] = [];
  const reports: Record<string, string> = {};
  const jobs: ImplementJob[] = [];
  let records: Record<string, ImplementationRecord> = {};
  const repo = (level: string) => ({
    level,
    remote: "github",
    source: { path: "/fake/dev/alpha" },
    defaultBranch: "main",
  });
  const deps: ImplementDeps = {
    now: () => NOW,
    policy: PolicySchema.parse({ repos: { alpha: repo("propose+implement"), beta: repo("propose") } }),
    proposals: Object.fromEntries(proposals.map((p) => [p.id, p])),
    loadDecisions: async () => decisions,
    records: {
      load: async () => records,
      save: async (r) => {
        records = r;
      },
    },
    implementer: {
      name: "claude-code",
      run: async (job) => {
        jobs.push(job);
        events.push(`run ${job.proposal.id}`);
        return DONE;
      },
    },
    target: async () => ({
      repoPath: "/fake/dev/alpha",
      profile: {
        name: "alpha",
        purpose: "",
        stack: [],
        rules: "",
        commands: { test: "npm test" },
        recentThemes: [],
        defaultBranch: "main",
      },
    }),
    worktree: {
      create: async ({ proposalId }) => {
        events.push(`create ${proposalId}`);
        return { path: `/fake/dev/feat/${proposalId}`, branch: `feat/proposal-${proposalId}` };
      },
      close: async (p) => {
        events.push(`close ${p}`);
      },
      leftover: () => null,
      state: async () => ({ head: "sha", changed: [], untracked: [] }),
    },
    runTests: async () => {
      events.push("tests");
      return { command: "npm test", passed: true, log: "all green" };
    },
    openPr: async ({ proposal: p }) => {
      events.push(`pr ${p.id}`);
      return { url: `https://github.com/acme/alpha/pull/${p.id.length}` };
    },
    writeReport: async (id, md) => {
      reports[id] = md;
    },
    killSwitch: () => false,
    audit: async (e) => {
      audits.push(e);
    },
    log: () => {},
    maxJobs: 3,
    budgetTokens: 1000,
    timeoutMs: 1000,
    ...over,
  };
  return {
    deps,
    events,
    audits,
    reports,
    jobs,
    records: () => records,
    setRecords: (r: typeof records) => (records = r),
  };
}

describe("runImplementations: what is allowed to run", () => {
  it("runs approved proposals only, oldest first, one at a time", async () => {
    const s = setup(
      [
        proposal("new", { createdAt: "2026-12-05T00:00:00.000Z" }),
        proposal("old", { createdAt: "2026-12-01T00:00:00.000Z" }),
        proposal("drafted"),
        proposal("no"),
        proposal("later"),
      ],
      [
        approve("new"),
        approve("old"),
        { proposalId: "no", decision: "reject", at: "2026-12-10T00:00:00.000Z" },
        { proposalId: "later", decision: "defer", at: "2026-12-10T00:00:00.000Z" },
      ],
    );
    const r = await runImplementations(s.deps);
    expect(r.ran).toBe(2);
    expect(s.events).toEqual([
      "create old",
      "run old",
      "tests",
      "pr old",
      "close /fake/dev/feat/old",
      "create new",
      "run new",
      "tests",
      "pr new",
      "close /fake/dev/feat/new",
    ]);
  });

  it("skips a repo at level propose, and one that is not enrolled, with a reason", async () => {
    const s = setup(
      [proposal("b", { project: "beta" }), proposal("c", { project: "gone" })],
      [approve("b"), approve("c")],
    );
    const r = await runImplementations(s.deps);
    expect(r.ran).toBe(0);
    expect(r.skipped.map((x) => x.id)).toEqual(["b", "c"]);
    for (const x of r.skipped) expect(x.reason).not.toBe("");
    expect(s.events).toEqual([]);
  });

  it("honours a rejection given while an earlier job was running", async () => {
    const decisions = [approve("a"), approve("b")];
    const s = setup([proposal("a"), proposal("b")], decisions);
    s.deps.implementer.run = async () => {
      decisions.push({ proposalId: "b", decision: "reject", at: "2026-12-20T09:59:00.000Z" });
      return DONE;
    };
    const r = await runImplementations(s.deps);
    expect(r.ran).toBe(1);
    expect(r.skipped.map((x) => x.id)).toEqual(["b"]);
  });

  it("stops at maxJobs, and skipped proposals do not use up the limit", async () => {
    const ps = [
      proposal("b", { project: "beta", createdAt: "2026-11-01T00:00:00.000Z" }),
      proposal("p1"),
      proposal("p2"),
    ];
    const s = setup(
      ps,
      ps.map((p) => approve(p.id)),
      { maxJobs: 1 },
    );
    const r = await runImplementations(s.deps);
    expect([r.ran, r.stoppedBy, r.opened.length]).toEqual([1, "max-jobs", 1]);
  });

  it("skips, without spending anything, a repo that cannot be built here", async () => {
    const s = setup([proposal("a")], [approve("a")], {
      target: async () => {
        throw new Error("no test command");
      },
    });
    const r = await runImplementations(s.deps);
    expect(r.skipped).toEqual([{ id: "a", reason: "no test command" }]);
    expect(s.records()).toEqual({});
  });
});

describe("runImplementations: kill switch", () => {
  it("stops before the next job", async () => {
    let on = false;
    const s = setup([proposal("a"), proposal("b")], [approve("a"), approve("b")], { killSwitch: () => on });
    s.deps.worktree.close = async () => {
      on = true;
    };
    const r = await runImplementations(s.deps);
    expect([r.ran, r.stoppedBy]).toEqual([1, "kill-switch"]);
  });

  it.each(["agent", "tests"])("pushes nothing when it is turned on during the %s step", async (when) => {
    let on = false;
    const s = setup([proposal("a")], [approve("a")], { killSwitch: () => on });
    if (when === "agent")
      s.deps.implementer.run = async () => {
        on = true;
        return DONE;
      };
    else
      s.deps.runTests = async () => {
        on = true;
        return { command: "npm test", passed: true, log: "" };
      };
    const r = await runImplementations(s.deps);
    expect(r.failed).toEqual(["a"]);
    expect(s.events).not.toContain("pr a");
  });
});

describe("runImplementations: outcomes", () => {
  it("records the pull request in the record and the audit log", async () => {
    const s = setup([proposal("a")], [approve("a")]);
    const r = await runImplementations(s.deps);
    const url = "https://github.com/acme/alpha/pull/1";
    expect(r.opened).toEqual([url]);
    expect(s.records().a).toMatchObject({ state: "pr-open", url, approvedAt: "2026-12-10T00:00:00.000Z" });
    expect(s.audits.map((e) => e.kind)).toEqual(["implement-start", "implement-pr-open"]);
    expect(s.audits[1]).toMatchObject({ detail: url, proposalId: "a", project: "alpha" });
    expect(s.jobs[0]).toMatchObject({ worktree: "/fake/dev/feat/a", branch: "feat/proposal-a", budgetTokens: 1000 });
  });

  it.each(["failed", "blocked"] as const)(
    "keeps the worktree and writes a report when the agent ends %s",
    async (status) => {
      const s = setup([proposal("a")], [approve("a")]);
      s.deps.implementer.run = async () => ({ ...DONE, status, summary: "could not do it" });
      const r = await runImplementations(s.deps);
      expect(r.failed).toEqual(["a"]);
      expect(s.records().a?.state).toBe("failed");
      expect(s.reports.a).toContain("could not do it");
      expect(s.reports.a).toContain("/fake/dev/feat/a");
      expect(s.events).toEqual(["create a"]);
    },
  );

  it("does not believe the agent: failing tests mean no pull request", async () => {
    const s = setup([proposal("a")], [approve("a")], {
      runTests: async () => ({ command: "npm test", passed: false, log: "1 failed" }),
    });
    const r = await runImplementations(s.deps);
    expect(r.failed).toEqual(["a"]);
    expect(s.events).not.toContain("pr a");
    expect(s.reports.a).toContain("1 failed");
  });

  it.each([
    ["an unstaged fix", { changed: ["a.ts"], untracked: [] }],
    ["a file it forgot to add", { changed: [], untracked: ["b.ts"] }],
  ])("does not test or publish when the agent left %s", async (_n, state) => {
    const s = setup([proposal("a")], [approve("a")]);
    s.deps.worktree.state = async () => ({ head: "sha", ...state });
    expect((await runImplementations(s.deps)).failed).toEqual(["a"]);
    expect(s.events).toEqual(["create a", "run a"]);
  });

  it.each([
    ["moves the commit", { head: "other", changed: [] }],
    ["edits a tracked file", { head: "sha", changed: ["a.ts"] }],
  ])("publishes nothing when the test run %s", async (_n, later) => {
    const s = setup([proposal("a")], [approve("a")]);
    let looks = 0;
    s.deps.worktree.state = async () =>
      ++looks === 1 ? { head: "sha", changed: [], untracked: [] } : { ...later, untracked: [] };
    expect((await runImplementations(s.deps)).failed).toEqual(["a"]);
    expect(s.events).not.toContain("pr a");
  });

  it("names the kept worktree instead of using up a new approval", async () => {
    const s = setup([proposal("a")], [approve("a")]);
    s.deps.worktree.leftover = () => "/fake/dev/feat/proposal-a";
    const r = await runImplementations(s.deps);
    expect(r.skipped[0]?.reason).toContain("/fake/dev/feat/proposal-a");
    expect([r.ran, s.records(), s.reports]).toEqual([0, {}, {}]);
  });

  it("goes on to the next proposal after a failure", async () => {
    const s = setup([proposal("a"), proposal("b")], [approve("a"), approve("b")]);
    s.deps.worktree.create = async ({ proposalId }) => {
      if (proposalId === "a") throw new Error("workforge create failed");
      return { path: "/fake/dev/feat/b", branch: "feat/proposal-b" };
    };
    const r = await runImplementations(s.deps);
    expect(r.failed).toEqual(["a"]);
    expect(r.opened).toHaveLength(1);
    expect(s.reports.a).toContain("none was made");
  });

  it("does not turn an opened pull request into a failure when the clean-up fails", async () => {
    const s = setup([proposal("a")], [approve("a")]);
    s.deps.worktree.close = async () => {
      throw new Error("busy");
    };
    const r = await runImplementations(s.deps);
    expect([r.opened.length, r.failed.length]).toEqual([1, 0]);
    expect(s.records().a?.state).toBe("pr-open");
  });
});

describe("runImplementations: one approval, one attempt", () => {
  const rec = (state: ImplementationRecord["state"]): ImplementationRecord => ({
    state,
    at: "2026-12-11T00:00:00.000Z",
    approvedAt: "2026-12-10T00:00:00.000Z",
  });

  it.each(["failed", "implementing", "pr-open"] as const)(
    "does not repeat a proposal recorded as %s",
    async (state) => {
      const s = setup([proposal("a")], [approve("a")]);
      s.setRecords({ a: rec(state) });
      const r = await runImplementations(s.deps);
      expect(r.ran).toBe(0);
      expect(r.skipped).toHaveLength(1);
    },
  );

  it("retries a failure after a newer approval, but never a proposal with an open pull request", async () => {
    const again = [approve("a"), approve("a", "2026-12-12T00:00:00.000Z")];
    const failed = setup([proposal("a")], again);
    failed.setRecords({ a: rec("failed") });
    expect((await runImplementations(failed.deps)).ran).toBe(1);
    const open = setup([proposal("a")], again);
    open.setRecords({ a: rec("pr-open") });
    expect((await runImplementations(open.deps)).ran).toBe(0);
  });

  it("marks the proposal before any work starts, so a crash cannot run it twice", async () => {
    const s = setup([proposal("a")], [approve("a")]);
    let during: string | undefined;
    s.deps.worktree.create = async () => {
      during = s.records().a?.state;
      return { path: "/fake/dev/feat/a", branch: "feat/proposal-a" };
    };
    await runImplementations(s.deps);
    expect(during).toBe("implementing");
  });
});

describe("reportMarkdown", () => {
  it("keeps untrusted text inside its fence", () => {
    const md = reportMarkdown({
      proposal: proposal("a", { title: "one\n# two" }),
      at: "t",
      reason: "r",
      result: { ...DONE, summary: "```\n# escaped" },
    });
    expect(md).toContain("# Not built: one # two");
    expect(md).toContain("````text\n```\n# escaped\n````");
  });
});
