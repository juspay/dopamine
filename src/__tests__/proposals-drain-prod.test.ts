import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { Candidate } from "../proposals/candidates.js";
import {
  cloneSlug,
  countingNeuroLink,
  DRAIN_USAGE,
  exitCodeFor,
  GenerateError,
  isMainModule,
  loadLearnings,
  loadUsage,
  lockHeld,
  parseDrainArgs,
  runnerLockTrusted,
  saveUsage,
  startGate,
  wrapGround,
} from "../proposals/drain-prod.js";
import { createVertexGroundGenerate, GroundBusyError } from "../proposals/grounding.js";
import { openSearchDb } from "../search/db.js";

const cand: Candidate = { key: "v1::a", learningId: "v1", project: "a", confidence: "high", fromBrief: false };
const accepted = { status: "accepted", result: {} } as never;

describe("parseDrainArgs", () => {
  it("defaults", () => {
    expect(parseDrainArgs([])).toEqual({ hours: 4, repos: undefined, max: undefined, dryRun: false, help: false });
  });
  it("reads every option, with a space or an equals sign", () => {
    expect(parseDrainArgs(["--hours", "2.5", "--repos", "A, b", "--max=7", "--dry-run"])).toEqual({
      hours: 2.5,
      repos: ["A", "b"],
      max: 7,
      dryRun: true,
      help: false,
    });
    expect(parseDrainArgs(["--hours=1"]).hours).toBe(1);
  });
  it("--help", () => {
    expect(parseDrainArgs(["--help"]).help).toBe(true);
    expect(parseDrainArgs(["-h"]).help).toBe(true);
    expect(DRAIN_USAGE).toContain("proposals:drain");
  });
  it.each([
    [["--hours", "-1"], /hours/],
    [["--hours", "0"], /hours/],
    [["--hours", "abc"], /hours/],
    [["--hours", "25"], /hours/],
    [["--hours"], /hours/],
    [["--max", "x"], /max/],
    [["--max", "0"], /max/],
    [["--max", "1.5"], /max/],
    [["--max", "-3"], /max/],
    [["--repos"], /repos/],
    [["--repos", ","], /repos/],
    [["--bogus"], /unknown/i],
    [["stray"], /unknown/i],
  ])("rejects %j", (args, re) => {
    expect(() => parseDrainArgs(args as string[])).toThrow(re);
  });
});

describe("exitCodeFor", () => {
  it("maps blocked to 3, errors to 4 and every other stop to 0", () => {
    expect(exitCodeFor("blocked")).toBe(3);
    expect(exitCodeFor("errors")).toBe(4);
    expect(exitCodeFor("timeout")).toBe(4);
    for (const s of ["done", "deadline", "kill-switch", "budget", "quota"] as const) expect(exitCodeFor(s)).toBe(0);
  });
});

describe("cloneSlug", () => {
  it("is lowercase alphanumerics and hyphens with a stable hash, never a path", () => {
    const s = cloneSlug("My Repo/../../etc");
    expect(s).toMatch(/^[a-z0-9-]+$/);
    expect(s).not.toContain("..");
    expect(cloneSlug("My Repo/../../etc")).toBe(s);
    expect(s).toMatch(/^my-repo-etc-[0-9a-f]{8}$/);
  });
  it("differs for names that collapse to the same words", () => {
    expect(cloneSlug("a b")).not.toBe(cloneSlug("a-b"));
    expect(cloneSlug("A.B")).not.toBe(cloneSlug("a_b"));
  });
  it("has a fallback and a length cap for odd names", () => {
    expect(cloneSlug("###")).toMatch(/^repo-[0-9a-f]{8}$/);
    expect(cloneSlug("x".repeat(500)).length).toBeLessThanOrEqual(50);
    expect(cloneSlug(".tmp-evil")).not.toMatch(/^\./);
  });
});

describe("wrapGround", () => {
  it("passes an outcome through with the tokens, restarting the count per candidate", async () => {
    const tally = { tokens: 0 };
    const g = wrapGround(async () => {
      tally.tokens += 1234;
      return accepted;
    }, tally);
    expect(await g(cand)).toMatchObject({ status: "accepted", tokens: 1234 });
    expect(await g(cand)).toMatchObject({ tokens: 1234 });
  });
  it.each([
    "Google Vertex AI Permission Denied",
    "Request is prohibited by organization's policy",
    "HTTP 403 Forbidden from provider",
  ])("maps the refusal %j from the model call to blocked, keeping the tokens", async (msg) => {
    const tally = { tokens: 0 };
    const g = wrapGround(async () => {
      tally.tokens = 321;
      throw new GenerateError(msg);
    }, tally);
    expect(await g(cand)).toMatchObject({ status: "blocked", tokens: 321 });
  });
  it("the same refusal text from anything but the model call is an ordinary error (a git 403 is not a refusal)", async () => {
    const g = wrapGround(
      async () => {
        throw new Error("git fetch failed: HTTP 403");
      },
      { tokens: 0 },
    );
    await expect(g(cand)).rejects.toThrow("git fetch failed");
  });
  it("an ordinary error is rethrown with the tokens used so far", async () => {
    const tally = { tokens: 0 };
    const g = wrapGround(async () => {
      tally.tokens = 555;
      throw new Error("socket hang up");
    }, tally);
    await expect(g(cand)).rejects.toMatchObject({ message: "socket hang up", tokens: 555 });
  });
  it("a timeout aborts the call and returns a timeout outcome with the tokens counted", async () => {
    const tally = { tokens: 0 };
    let seen: AbortSignal | undefined;
    const g = wrapGround(
      (_c, signal) =>
        new Promise((_, reject) => {
          seen = signal;
          tally.tokens = 900;
          signal.addEventListener("abort", () => reject(new Error("aborted")));
        }),
      tally,
      20,
    );
    const out = await g(cand);
    expect(out).toMatchObject({ status: "timeout", tokens: 900 });
    expect(seen?.aborted).toBe(true);
  });
  it("a timeout still returns when the call ignores the abort signal", async () => {
    const g = wrapGround(() => new Promise(() => undefined), { tokens: 0 }, 20);
    expect(await g(cand)).toMatchObject({ status: "timeout" });
  });
  it("clears the timer when the call settles, so nothing keeps the process alive", async () => {
    const g = wrapGround(async () => accepted, { tokens: 0 }, 60_000);
    const before = (process as unknown as { getActiveResourcesInfo(): string[] })
      .getActiveResourcesInfo()
      .filter((r) => r === "Timeout").length;
    await g(cand);
    const after = (process as unknown as { getActiveResourcesInfo(): string[] })
      .getActiveResourcesInfo()
      .filter((r) => r === "Timeout").length;
    expect(after).toBeLessThanOrEqual(before);
  });
  it("a call refused because a timed-out one is still stuck keeps its own error type", async () => {
    const nl = {
      registerTool: () => undefined,
      unregisterTool: () => undefined,
      generate: () => new Promise(() => undefined),
    };
    const gen = createVertexGroundGenerate(nl as never);
    const g = wrapGround((_c, signal) => gen("p", {} as never, signal).then(() => accepted), { tokens: 0 }, 20);
    expect(await g(cand)).toMatchObject({ status: "timeout" });
    await expect(g(cand)).rejects.toBeInstanceOf(GroundBusyError);
  });
  it("after a timeout the grounding in-flight guard is clear and the next call works", async () => {
    let calls = 0;
    const nl = {
      registerTool: () => undefined,
      unregisterTool: () => undefined,
      generate: (o: { abortSignal?: AbortSignal }) => {
        calls++;
        if (calls > 1) return Promise.resolve({ content: "{}" });
        return new Promise((_, reject) => o.abortSignal?.addEventListener("abort", () => reject(new Error("aborted"))));
      },
    };
    const gen = createVertexGroundGenerate(nl as never);
    const tools = {} as never;
    const g = wrapGround((_c, signal) => gen("p", tools, signal).then(() => accepted), { tokens: 0 }, 20);
    expect(await g(cand)).toMatchObject({ status: "timeout" });
    await new Promise((r) => setTimeout(r, 10));
    expect(await g(cand)).toMatchObject({ status: "accepted" });
  });
});

describe("createVertexGroundGenerate abort signal", () => {
  it("forwards the signal as abortSignal and omits it without one", async () => {
    const seen: unknown[] = [];
    const nl = {
      registerTool: () => undefined,
      unregisterTool: () => undefined,
      generate: async (o: Record<string, unknown>) => {
        seen.push(o.abortSignal);
        return { content: "{}" };
      },
    };
    const gen = createVertexGroundGenerate(nl as never);
    const ctl = new AbortController();
    await gen("p", {} as never, ctl.signal);
    await gen("p", {} as never);
    expect(seen).toEqual([ctl.signal, undefined]);
  });
});

describe("countingNeuroLink", () => {
  const base = () => {
    const calls: unknown[] = [];
    return {
      calls,
      nl: {
        registerTool: (...a: unknown[]) => void calls.push(["reg", ...a]),
        unregisterTool: (...a: unknown[]) => void calls.push(["unreg", ...a]),
        generate: async (o: { input: { text: string } }) => ({
          content: "x".repeat(40),
          usage: { input: 1, output: 2, total: 300 },
          o,
        }),
      },
    };
  };
  it("counts the provider's total usage", async () => {
    const { nl } = base();
    const tally = { tokens: 0 };
    const c = countingNeuroLink(nl as never, tally);
    await c.generate({ input: { text: "hello" } } as never);
    await c.generate({ input: { text: "hello" } } as never);
    expect(tally.tokens).toBe(600);
  });
  it("estimates chars/4 of prompt plus response when usage is missing", async () => {
    const nl = {
      registerTool: () => undefined,
      unregisterTool: () => undefined,
      generate: async () => ({ content: "y".repeat(40) }),
    };
    const tally = { tokens: 0 };
    const c = countingNeuroLink(nl as never, tally);
    await c.generate({ input: { text: "z".repeat(80) } } as never);
    expect(tally.tokens).toBe(30);
  });
  it("marks an error from the model call as a GenerateError", async () => {
    const nl = {
      registerTool: () => undefined,
      unregisterTool: () => undefined,
      generate: async () => {
        throw new Error("Vertex AI Permission Denied");
      },
    };
    const c = countingNeuroLink(nl as never, { tokens: 0 });
    await expect(c.generate({ input: { text: "x" } } as never)).rejects.toBeInstanceOf(GenerateError);
  });
  it("forwards register and unregister", () => {
    const { nl, calls } = base();
    const c = countingNeuroLink(nl as never, { tokens: 0 });
    c.registerTool("t", {} as never, {} as never);
    c.unregisterTool("t");
    expect(calls).toHaveLength(2);
  });
});

describe("usage store", () => {
  let dir: string;
  beforeEach(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), "drain-usage-"));
  });
  afterEach(() => fs.rmSync(dir, { recursive: true, force: true }));

  it("round-trips and starts empty", async () => {
    const f = path.join(dir, "u.json");
    expect(await loadUsage(f)).toEqual({});
    await saveUsage({ "2026-12-10": 5 }, f);
    expect(await loadUsage(f)).toEqual({ "2026-12-10": 5 });
  });
  it("refuses a corrupt or malformed file instead of overwriting it", async () => {
    const f = path.join(dir, "u.json");
    fs.writeFileSync(f, "{nope");
    await expect(loadUsage(f)).rejects.toThrow(/u\.json/);
    fs.writeFileSync(f, JSON.stringify({ "2026-12-10": "many" }));
    await expect(loadUsage(f)).rejects.toThrow(/u\.json/);
  });
});

describe("loadLearnings", () => {
  let dir: string;
  beforeEach(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), "drain-learn-"));
  });
  afterEach(() => fs.rmSync(dir, { recursive: true, force: true }));

  it("reads titles, takeaways, tools, links and the verification state", async () => {
    const f = path.join(dir, "search.db");
    const db = openSearchDb(f);
    const ins = db.prepare(
      "INSERT INTO videos (id, title, category, creator, source_url, verification, takeaways_json) VALUES (?,?,?,?,?,?,?)",
    );
    ins.run("v1", "Title 1", "c", "x", "https://x/1", "verified_useful", JSON.stringify(["use a cache", "2x faster"]));
    ins.run("v2", "Title 2", "c", "x", "", "unknown", "{{not json");
    const tool = db.prepare("INSERT INTO tools (name, url, video_id) VALUES (?,?,?)");
    tool.run("foo", "https://github.com/o/foo", "v1");
    tool.run("nourl", "", "v1");
    db.close();

    const out = await loadLearnings(f);
    expect(out.v1).toEqual({
      id: "v1",
      title: "Title 1",
      takeaways: ["use a cache", "2x faster"],
      toolNames: ["foo", "nourl"],
      links: ["https://github.com/o/foo"],
      verification: "verified_useful",
    });
    expect(out.v2.takeaways).toEqual([]);
    expect(out.v2.verification).toBeUndefined();
  });
  it("fails clearly when the index is missing", async () => {
    await expect(loadLearnings(path.join(dir, "missing.db"))).rejects.toThrow(/search index/);
  });
});

describe("lockHeld", () => {
  let dir: string;
  beforeEach(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), "drain-lock-"));
  });
  afterEach(() => fs.rmSync(dir, { recursive: true, force: true }));

  it("is false for a missing directory", () => {
    expect(lockHeld(path.join(dir, "none"))).toBe(false);
  });
  it("is true when the pid file names a live process, false for a dead one", () => {
    const l = path.join(dir, "live");
    fs.mkdirSync(l);
    fs.writeFileSync(path.join(l, "pid"), String(process.pid));
    expect(lockHeld(l)).toBe(true);
    const dead = path.join(dir, "dead");
    fs.mkdirSync(dead);
    fs.writeFileSync(path.join(dead, "pid"), "999999999");
    expect(lockHeld(dead)).toBe(false);
  });
  it("without a pid file, a fresh directory is held for 60 s and then is not", () => {
    const l = path.join(dir, "nopid");
    fs.mkdirSync(l);
    expect(lockHeld(l)).toBe(true);
    const old = new Date(Date.now() - 61_000);
    fs.utimesSync(l, old, old);
    expect(lockHeld(l)).toBe(false);
  });
});

describe("usage keys", () => {
  it("rejects a key that is not YYYY-MM-DD instead of resetting", async () => {
    const d = fs.mkdtempSync(path.join(os.tmpdir(), "drain-uk-"));
    const f = path.join(d, "u.json");
    fs.writeFileSync(f, JSON.stringify({ today: 5 }));
    await expect(loadUsage(f)).rejects.toThrow(/u\.json/);
    fs.rmSync(d, { recursive: true, force: true });
  });
});

describe("parseDrainArgs edge cases", () => {
  it.each([
    [["--hours="], /hours/],
    [["--hours", "1e1"], /hours/],
    [["--hours", "0x10"], /hours/],
    [["--hours", " "], /hours/],
    [["--hours", "Infinity"], /hours/],
    [["--max", "1e1"], /max/],
    [["--max", "0x10"], /max/],
    [["--max="], /max/],
    [["--dry-run=1"], /value/],
    [["--help=1"], /value/],
    [["--repos="], /repos/],
    [["--hours", "--max", "3"], /hours/],
  ])("rejects %j", (args, re) => {
    expect(() => parseDrainArgs(args as string[])).toThrow(re);
  });
  it("the last value wins and empty repo entries are dropped", () => {
    expect(parseDrainArgs(["--hours", "4", "--hours", "2"]).hours).toBe(2);
    expect(parseDrainArgs(["--repos=a,,b"]).repos).toEqual(["a", "b"]);
  });
});

describe("runnerLockTrusted (the handshake with scripts/run-proposals.sh)", () => {
  const lock = "/repo/.locks/proposals";
  const base = { repoLockDir: lock, ppid: 4242, readPid: () => "4242" };
  it("accepts the real parent that holds exactly the repo lock", () => {
    expect(runnerLockTrusted({ ...base, env: { PROPOSALS_LOCK_DIR: lock } })).toBe(true);
  });
  it("rejects a lock whose pid is not the parent", () => {
    expect(runnerLockTrusted({ ...base, readPid: () => "9999", env: { PROPOSALS_LOCK_DIR: lock } })).toBe(false);
  });
  it("rejects an env var that names another directory", () => {
    expect(runnerLockTrusted({ ...base, env: { PROPOSALS_LOCK_DIR: "/tmp/elsewhere" } })).toBe(false);
    expect(runnerLockTrusted({ ...base, env: { PROPOSALS_LOCK_DIR: `${lock}/../proposals` } })).toBe(false);
  });
  it("rejects when the variable is missing, or the old bare flag is all that is set", () => {
    expect(runnerLockTrusted({ ...base, env: {} })).toBe(false);
    expect(runnerLockTrusted({ ...base, env: { PROPOSALS_LOCK_HELD: "1" } })).toBe(false);
  });
  it("rejects an unreadable pid file", () => {
    expect(
      runnerLockTrusted({
        ...base,
        readPid: () => {
          throw new Error("ENOENT");
        },
        env: { PROPOSALS_LOCK_DIR: lock },
      }),
    ).toBe(false);
  });
});

describe("startGate", () => {
  const trusted = { env: {}, ppid: 1, repoLockDir: "/r/.locks/proposals", readPid: () => "1" };
  it("skips tonight when the pipeline holds its lock, without waiting", () => {
    const g = startGate({ ...trusted, dryRun: false, pipelineHeld: () => true });
    expect(g).toEqual({ action: "skip", message: "pipeline running, skipping tonight" });
  });
  it("a dry run never skips and never locks", () => {
    expect(startGate({ ...trusted, dryRun: true, pipelineHeld: () => true })).toEqual({ action: "run", lock: "none" });
  });
  it("takes its own lock unless the runner's handshake holds", () => {
    expect(startGate({ ...trusted, dryRun: false, pipelineHeld: () => false })).toEqual({ action: "run", lock: "own" });
    expect(
      startGate({
        ...trusted,
        env: { PROPOSALS_LOCK_DIR: trusted.repoLockDir },
        dryRun: false,
        pipelineHeld: () => false,
      }),
    ).toEqual({ action: "run", lock: "runner" });
  });
});

describe("isMainModule", () => {
  let d: string;
  beforeEach(() => {
    d = fs.mkdtempSync(path.join(os.tmpdir(), "drain-main-"));
  });
  afterEach(() => fs.rmSync(d, { recursive: true, force: true }));
  it("is true for the same file, with spaces in the path and through a symlink", () => {
    const dir = path.join(d, "a dir");
    fs.mkdirSync(dir);
    const file = path.join(dir, "cli drain.js");
    fs.writeFileSync(file, "");
    const url = pathToFileURL(fs.realpathSync(file)).href;
    expect(isMainModule(url, file)).toBe(true);
    const link = path.join(d, "link.js");
    fs.symlinkSync(file, link);
    expect(isMainModule(url, link)).toBe(true);
  });
  it("is false for another file, a missing argv and a missing file", () => {
    const file = path.join(d, "x.js");
    fs.writeFileSync(file, "");
    const other = path.join(d, "y.js");
    fs.writeFileSync(other, "");
    expect(isMainModule(pathToFileURL(fs.realpathSync(file)).href, other)).toBe(false);
    expect(isMainModule(pathToFileURL(file).href, undefined)).toBe(false);
    expect(isMainModule(pathToFileURL(file).href, path.join(d, "none.js"))).toBe(false);
  });
});
