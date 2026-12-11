import fs from "node:fs";
import fsp from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { CONFIG } from "../pipeline/config.js";
import { type AuditEvent, audit, killSwitchOn, levelFor, loadPolicy } from "../proposals/policy.js";

const REPO = { remote: "github", source: { path: "/tmp/x" }, defaultBranch: "main" };

describe("loadPolicy and levelFor", () => {
  it("defaults an enrolled repo with no level to propose", () => {
    const policy = loadPolicy(() => JSON.stringify({ repos: { Dopamine: REPO } }));
    expect(levelFor(policy, "Dopamine")).toBe("propose");
  });

  it("treats a project not in the policy as off", () => {
    const policy = loadPolicy(() => JSON.stringify({ repos: { Dopamine: REPO } }));
    expect(levelFor(policy, "Unknown")).toBe("off");
  });

  it("honours an explicit level", () => {
    const policy = loadPolicy(() =>
      JSON.stringify({ repos: { Tara: { ...REPO, level: "propose+implement" }, Sara: { ...REPO, level: "off" } } }),
    );
    expect(levelFor(policy, "Tara")).toBe("propose+implement");
    expect(levelFor(policy, "Sara")).toBe("off");
  });

  it("defaults protectedBranches, implementer and budget", () => {
    const policy = loadPolicy(() => "{}");
    expect(policy.protectedBranches).toEqual(["main", "master", "release"]);
    expect(policy.implementer).toBe("claude-code");
    expect(policy.dailyTokenBudget).toBe(2000000);
    expect(policy.authorPatterns).toEqual([]);
  });

  it("throws naming proposals.policy.json on bad JSON", () => {
    expect(() => loadPolicy(() => "{nope")).toThrow(/proposals\.policy\.json.*not valid JSON/);
  });

  it("throws naming proposals.policy.json and the field on a bad shape", () => {
    expect(() => loadPolicy(() => JSON.stringify({ repos: { A: { ...REPO, level: "bogus" } } }))).toThrow(
      /proposals\.policy\.json.*repos\.A\.level/,
    );
  });

  it("returns an empty policy (everything off) when the file is missing", () => {
    const policy = loadPolicy(() => {
      throw Object.assign(new Error("nope"), { code: "ENOENT" });
    });
    expect(levelFor(policy, "Dopamine")).toBe("off");
  });

  it("throws on other read errors", () => {
    expect(() =>
      loadPolicy(() => {
        throw Object.assign(new Error("denied"), { code: "EACCES" });
      }),
    ).toThrow(/proposals\.policy\.json.*denied/);
  });
});

describe("kill switch and audit", () => {
  let dir: string;
  beforeEach(async () => {
    dir = await fsp.mkdtemp(path.join(os.tmpdir(), "policy-"));
  });
  afterEach(async () => {
    await fsp.rm(dir, { recursive: true, force: true });
  });

  it("killSwitchOn is true only when the stop file exists", async () => {
    const stop = path.join(dir, "proposals.stop");
    expect(killSwitchOn(stop)).toBe(false);
    await fsp.writeFile(stop, "");
    expect(killSwitchOn(stop)).toBe(true);
  });

  it("audit appends exactly one JSON line per call", async () => {
    const file = path.join(dir, "sub", "audit.json");
    await audit({ at: "2026-12-10T00:00:00Z", kind: "run-start" }, file);
    await audit({ at: "2026-12-10T00:00:01Z", kind: "skip", project: "Tara", proposalId: "p1", detail: "x" }, file);
    const lines = fs.readFileSync(file, "utf8").split("\n");
    expect(lines.pop()).toBe("");
    expect(lines).toHaveLength(2);
    expect(JSON.parse(lines[1])).toMatchObject({ kind: "skip", project: "Tara", proposalId: "p1" });
  });

  it("drops extra fields such as env from the written line", async () => {
    const file = path.join(dir, "audit.json");
    const withEnv = { at: "t", kind: "k", env: { TOKEN: "x" } };
    await audit(withEnv, file);
    const row = JSON.parse(fs.readFileSync(file, "utf8").trim());
    expect(row).not.toHaveProperty("env");
    // @ts-expect-error env is not part of AuditEvent
    const bad: AuditEvent = { at: "t", kind: "k", env: 1 };
    expect(bad).toBeDefined();
  });

  it("writes 50 concurrent calls as 50 JSON lines", async () => {
    const file = path.join(dir, "audit.json");
    await Promise.all(Array.from({ length: 50 }, (_, i) => audit({ at: "t", kind: "k", detail: `d${i}` }, file)));
    const lines = fs.readFileSync(file, "utf8").trim().split("\n");
    expect(lines).toHaveLength(50);
    for (const l of lines) expect(() => JSON.parse(l)).not.toThrow();
  });

  it("redacts env values and token shapes and caps detail", async () => {
    const file = path.join(dir, "audit.json");
    const envSecret = "fake-env-secret-value-123";
    const slack = "xoxp-1234567890-abcdefghij";
    process.env.FAKE_TEST_TOKEN = envSecret;
    try {
      await audit({ at: "t", kind: "k", detail: `env ${envSecret} slack ${slack} Bearer abc.def-ghi` }, file);
      await audit({ at: "t", kind: "k", detail: "x".repeat(2000) }, file);
    } finally {
      delete process.env.FAKE_TEST_TOKEN;
    }
    const raw = fs.readFileSync(file, "utf8");
    expect(raw).not.toContain(envSecret);
    expect(raw).not.toContain(slack);
    expect(raw).not.toContain("abc.def-ghi");
    const [a, b] = raw
      .trim()
      .split("\n")
      .map((l) => JSON.parse(l) as AuditEvent);
    expect(a.detail).toBe("env [redacted] slack [redacted] [redacted]");
    expect(b.detail?.length).toBeLessThan(530);
    expect(b.detail).toContain("[truncated]");
  });

  it("killSwitchOn fails closed: a directory at the path is on", async () => {
    const stop = path.join(dir, "stopdir");
    await fsp.mkdir(stop);
    expect(killSwitchOn(stop)).toBe(true);
  });

  it.skipIf(process.getuid?.() === 0)("killSwitchOn fails closed on an unreadable parent", async () => {
    const parent = path.join(dir, "locked");
    await fsp.mkdir(parent);
    await fsp.chmod(parent, 0o000);
    try {
      expect(killSwitchOn(path.join(parent, "proposals.stop"))).toBe(true);
    } finally {
      await fsp.chmod(parent, 0o755);
    }
  });
});

describe("example policy file", () => {
  it("loads and enrols Dopamine, Tara and Sara at propose", () => {
    const policy = loadPolicy(() => fs.readFileSync(path.resolve("proposals.policy.example.json"), "utf8"));
    for (const name of ["Dopamine", "Tara", "Sara"]) expect(levelFor(policy, name)).toBe("propose");
    expect(policy.authorPatterns).toEqual([]);
  });
});

describe("githubLogins", () => {
  it("defaults to an empty list and is present, empty, in the example file", () => {
    expect(loadPolicy(() => "{}").githubLogins).toEqual([]);
    const example = JSON.parse(fs.readFileSync(path.resolve("proposals.policy.example.json"), "utf8"));
    expect(example.githubLogins).toEqual([]);
  });
});

describe("repo source", () => {
  it("must name a path or a cloneUrl", () => {
    const policy = (source: object) =>
      JSON.stringify({ repos: { X: { remote: "github", source, defaultBranch: "main" } } });
    expect(() => loadPolicy(() => policy({}))).toThrow(/repos\.X\.source.*path or a cloneUrl/);
    expect(loadPolicy(() => policy({ path: "/p" })).repos.X?.source.path).toBe("/p");
    expect(loadPolicy(() => policy({ cloneUrl: "https://example.com/x.git" })).repos.X?.source.cloneUrl).toBe(
      "https://example.com/x.git",
    );
  });
});

describe("audit file name", () => {
  it("is a JSON lines file", () => {
    expect(path.basename(CONFIG.STATE.PROPOSAL_AUDIT)).toBe("proposal_audit.jsonl");
  });
});

describe("ignoreRepos", () => {
  it("defaults to empty, accepts strings, rejects non-strings, and is in the example", () => {
    expect(loadPolicy(() => "{}").ignoreRepos).toEqual([]);
    expect(loadPolicy(() => JSON.stringify({ ignoreRepos: ["docmost", "o/x"] })).ignoreRepos).toEqual([
      "docmost",
      "o/x",
    ]);
    expect(() => loadPolicy(() => JSON.stringify({ ignoreRepos: [1] }))).toThrow(/invalid/);
    expect(() => loadPolicy(() => JSON.stringify({ ignoreRepos: "docmost" }))).toThrow(/invalid/);
    const example = JSON.parse(fs.readFileSync(path.resolve("proposals.policy.example.json"), "utf8"));
    expect(example.ignoreRepos).toEqual([]);
    expect(example.repos.Sara.remote).toBe("github");
    expect(example.repos.Sara.source.path).toBeTruthy();
  });
});

describe("dailyTokenBudget minimum", () => {
  it("rejects a budget under 50,000 with a clear message and accepts 50,000", () => {
    expect(() => loadPolicy(() => JSON.stringify({ dailyTokenBudget: 10_000 }))).toThrow(/dailyTokenBudget.*50000/);
    expect(loadPolicy(() => JSON.stringify({ dailyTokenBudget: 50_000 })).dailyTokenBudget).toBe(50_000);
  });
});
