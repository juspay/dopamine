import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { cleanGitEnv, defaultRunGit } from "../proposals/git.js";
import type { McpToolClient } from "../proposals/mcp-client.js";
import { createBitbucketScanner } from "../proposals/scanners/bitbucket.js";
import { createGithubScanner } from "../proposals/scanners/github.js";
import { createLocalGitScanner } from "../proposals/scanners/local-git.js";
import { mergeReports } from "../proposals/scanners/merge.js";
import { type ActiveRepo, capWarnings, hostOf, normalizeRemote, type ScanReport } from "../proposals/scanners/types.js";

// These tests build real repositories in a temp folder: one test runs about 25 git commands. On a busy
// machine each takes a second or more, and the default 20 s limit then fails the test for no fault of the code.
vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

const runGit = defaultRunGit;

const NOW = new Date();
let tmp: string;

async function git(cwd: string, args: string[]): Promise<void> {
  await defaultRunGit(cwd, args);
}

async function commit(cwd: string, author: string, msg: string): Promise<void> {
  fs.writeFileSync(path.join(cwd, `${msg}.txt`), msg);
  await git(cwd, ["add", "."]);
  await git(cwd, [
    "-c",
    "commit.gpgsign=false",
    "-c",
    `user.name=${author}`,
    "-c",
    `user.email=${author.replace(/\s/g, "")}@example.com`,
    "commit",
    "-q",
    "-m",
    msg,
  ]);
}

async function initRepo(dir: string): Promise<void> {
  fs.mkdirSync(dir, { recursive: true });
  await git(dir, ["init", "-q", "-b", "main"]);
}

beforeAll(() => {
  tmp = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "scanners-")));
});
afterAll(() => {
  fs.rmSync(tmp, { recursive: true, force: true });
});

describe("local git scanner", () => {
  it("counts own commits across branches, excludes empty repos, collapses worktrees", async () => {
    const root = path.join(tmp, "root");
    const main = path.join(root, "alpha");
    await initRepo(main);
    await commit(main, "Sachin Test", "one");
    await commit(main, "Someone Else", "two");
    await git(main, ["checkout", "-q", "-b", "side"]);
    await commit(main, "Sachin Test", "three");
    await git(main, ["checkout", "-q", "main"]);
    await git(main, ["remote", "add", "origin", "git@github.com:acme/alpha.git"]);
    const wt = path.join(root, "alpha-wt");
    await git(main, ["worktree", "add", "-q", "-b", "wt-branch", wt]);
    await commit(wt, "Sachin Test", "four");

    const theirs = path.join(root, "nested", "beta");
    await initRepo(theirs);
    await commit(theirs, "Someone Else", "x");

    const ignored = path.join(root, "node_modules", "dep");
    await initRepo(ignored);
    await commit(ignored, "Sachin Test", "y");

    const scanner = createLocalGitScanner({
      roots: [root, path.join(tmp, "does-not-exist")],
      authorPatterns: ["Sachin Test"],
      runGit,
    });
    const report = await scanner.scan(NOW);
    expect(report.healthy).toBe(true);
    expect(report.repos).toHaveLength(1);
    const repo = report.repos[0]!;
    expect(repo.localPath).toBe(main);
    expect(repo.ownCommits60d).toBe(3);
    expect(repo.windowDays).toBe(60);
    expect(repo.remote).toBe("git@github.com:acme/alpha.git");
    expect(repo.host).toBe("github");
    expect(repo.sources).toEqual(["local-git"]);
  });

  it("ignores commits outside the window", async () => {
    const root = path.join(tmp, "root2");
    const dir = path.join(root, "gamma");
    await initRepo(dir);
    await commit(dir, "Sachin Test", "one");
    const far = new Date(NOW.getTime() + 90 * 86_400_000);
    expect(
      (
        await createLocalGitScanner({
          roots: [root],
          authorPatterns: ["Sachin Test"],
          runGit,
        }).scan(far)
      ).repos,
    ).toHaveLength(0);
    const wide = await createLocalGitScanner({
      roots: [root],
      authorPatterns: ["Sachin Test"],
      runGit,
    }).scan(far, 120);
    expect(wide.repos[0]?.ownCommits60d).toBe(1);
    expect(wide.repos[0]?.windowDays).toBe(120);
  });

  it("returns an unhealthy report instead of throwing when git fails", async () => {
    const root = path.join(tmp, "root3");
    await initRepo(path.join(root, "r"));
    const scanner = createLocalGitScanner({
      roots: [root],
      authorPatterns: ["x"],
      runGit: async () => {
        throw new Error("git exploded");
      },
    });
    const report = await scanner.scan(NOW);
    expect(report.healthy).toBe(false);
    expect(report.error).toContain("git exploded");
    expect(report.repos).toEqual([]);
  });
});

describe("github scanner", () => {
  const item = (repo: string, updated: string) => ({
    repository_url: `https://api.github.com/repos/${repo}`,
    updated_at: updated,
  });

  it("turns search/issues JSON into per-repo counts", async () => {
    const calls: string[][] = [];
    const gh = async (args: string[]): Promise<string> => {
      calls.push(args);
      return JSON.stringify({
        items: [
          item("juspay/dopamine", "2026-12-01T00:00:00Z"),
          item("juspay/dopamine", "2026-12-05T00:00:00Z"),
          item("juspay/neurolink", "2026-11-20T00:00:00Z"),
        ],
      });
    };
    const report = await createGithubScanner({
      gh,
      logins: ["sachiny09"],
    }).scan(NOW);
    expect(report.healthy).toBe(true);
    const byName = Object.fromEntries(report.repos.map((r) => [r.name, r]));
    expect(byName["juspay/dopamine"]?.ownCommits60d).toBe(2);
    expect(byName["juspay/dopamine"]?.lastActivity).toBe("2026-12-05T00:00:00Z");
    expect(byName["juspay/dopamine"]?.remote).toBe("https://github.com/juspay/dopamine");
    expect(byName["juspay/dopamine"]?.host).toBe("github");
    expect(byName["juspay/neurolink"]?.ownCommits60d).toBe(1);
    expect(calls[0]?.[0]).toBe("api");
    expect(calls[0]?.[1]).toContain("search/issues?q=author:sachiny09+type:pr+updated:>");
  });

  it("is unhealthy when gh fails", async () => {
    const gh = async (): Promise<string> => {
      throw new Error("gh not logged in");
    };
    const report = await createGithubScanner({ gh, logins: ["a"] }).scan(NOW);
    expect(report.healthy).toBe(false);
    expect(report.error).toContain("gh not logged in");
  });
});

describe("bitbucket scanner", () => {
  const TOKEN = "SECRET-BB-TOKEN-123";
  const mcpOk = async (): Promise<McpToolClient> => ({
    listTools: async () => ["list_projects", "list_repositories"],
    call: async () => null,
    close: async () => undefined,
  });
  const pr = (key: string, slug: string, updated: number) => ({
    updatedDate: updated,
    toRef: { repository: { slug, project: { key } } },
  });

  it("is unhealthy when the MCP factory rejects", async () => {
    const report = await createBitbucketScanner({
      mcp: async () => {
        throw new Error("connect timed out");
      },
      rest: async () => ({}),
      knownRepos: [],
    }).scan(NOW);
    expect(report.healthy).toBe(false);
    expect(report.error).toContain("connect timed out");
  });

  it("queries three states by GET dashboard paths, pages, and never leaks the token", async () => {
    const paths: string[] = [];
    const recent = NOW.getTime() - 86_400_000;
    const old = NOW.getTime() - 400 * 86_400_000;
    const rest = async (p: string): Promise<unknown> => {
      paths.push(p);
      const state = /state=(\w+)/.exec(p)?.[1];
      const start = Number(/start=(\d+)/.exec(p)?.[1] ?? "0");
      if (state === "OPEN" && start === 0) {
        return {
          isLastPage: false,
          nextPageStart: 100,
          values: [pr("PAY", "svc", recent)],
        };
      }
      if (state === "OPEN") return { isLastPage: true, values: [pr("PAY", "svc", recent)] };
      if (state === "MERGED")
        return {
          isLastPage: true,
          values: [pr("PAY", "svc", recent), pr("PAY", "old", old)],
        };
      return { isLastPage: true, values: [] };
    };
    const report = await createBitbucketScanner({
      mcp: mcpOk,
      rest,
      knownRepos: [],
    }).scan(NOW);
    expect(report.healthy).toBe(true);
    expect(paths.length).toBeGreaterThanOrEqual(4);
    for (const p of paths) {
      expect(p.startsWith("/rest/api/1.0/dashboard/pull-requests")).toBe(true);
      expect(p).not.toContain("state=ALL");
    }
    expect(new Set(paths.map((p) => /state=(\w+)/.exec(p)?.[1]))).toEqual(new Set(["OPEN", "MERGED", "DECLINED"]));
    expect(report.repos).toHaveLength(1);
    expect(report.repos[0]?.name).toBe("PAY/svc");
    expect(report.repos[0]?.ownCommits60d).toBe(3);
    expect(report.repos[0]?.host).toBe("bitbucket");
  });

  it("scrubs a bearer token from an error message", async () => {
    const report = await createBitbucketScanner({
      mcp: mcpOk,
      rest: async () => {
        throw new Error(`HTTP 401 with Authorization: Bearer ${TOKEN}`);
      },
      knownRepos: [],
    }).scan(NOW);
    expect(report.healthy).toBe(false);
    expect(JSON.stringify(report)).not.toContain(TOKEN);
  });
});

describe("capWarnings", () => {
  it("caps 60 distinct warnings to 25 plus a remainder line", () => {
    const out = capWarnings(Array.from({ length: 60 }, (_, i) => `w${i}`));
    expect(out).toHaveLength(26);
    expect(out[24]).toBe("w24");
    expect(out[25]).toBe("... and 35 more warnings");
    expect(capWarnings(["a", "b"])).toEqual(["a", "b"]);
  });

  it("mergeReports caps warnings carried into health", () => {
    const warnings = Array.from({ length: 60 }, (_, i) => `w${i}`);
    const merged = mergeReports([{ source: "s", healthy: true, truncated: true, warnings, repos: [] }]);
    expect(merged.health[0]?.warnings).toHaveLength(26);
    expect(merged.health[0]?.warnings?.at(-1)).toBe("... and 35 more warnings");
  });
});

describe("mergeReports", () => {
  const repo = (over: Partial<ActiveRepo>): ActiveRepo => ({
    name: "x",
    remote: "",
    host: "github",
    ownCommits60d: 1,
    countUnit: "commits",
    windowDays: 60,
    lastActivity: "2026-12-01T00:00:00Z",
    sources: [],
    ...over,
  });

  it("dedupes one remote seen by two sources and keeps unhealthy sources in health", () => {
    const local: ScanReport = {
      source: "local-git",
      healthy: true,
      repos: [
        repo({
          remote: "git@github.com:acme/alpha.git",
          localPath: "/p/alpha",
          host: "github",
          ownCommits60d: 5,
          sources: ["local-git"],
        }),
      ],
    };
    const gh: ScanReport = {
      source: "github",
      healthy: true,
      repos: [
        repo({
          name: "acme/alpha",
          remote: "https://github.com/acme/alpha",
          ownCommits60d: 2,
          lastActivity: "2026-12-08T00:00:00Z",
          sources: ["github"],
        }),
      ],
    };
    const bb: ScanReport = {
      source: "bitbucket",
      healthy: false,
      error: "down",
      repos: [],
    };
    const merged = mergeReports([local, gh, bb]);
    expect(merged.repos).toHaveLength(1);
    expect(merged.repos[0]?.sources.sort()).toEqual(["github", "local-git"]);
    expect(merged.repos[0]?.localPath).toBe("/p/alpha");
    expect(merged.repos[0]?.lastActivity).toBe("2026-12-08T00:00:00Z");
    expect(merged.health).toEqual([
      { source: "local-git", healthy: true },
      { source: "github", healthy: true },
      { source: "bitbucket", healthy: false, error: "down" },
    ]);
  });
});

describe("git env helper", () => {
  it("removes every GIT_ variable and keeps PATH and HOME", () => {
    const out = cleanGitEnv({
      GIT_DIR: "/x",
      GIT_INDEX_FILE: "/y",
      GIT_WORK_TREE: "/z",
      GIT_ANYTHING: "1",
      PATH: "/bin",
      HOME: "/h",
    });
    expect(out).toEqual({ PATH: "/bin", HOME: "/h" });
    expect(Object.keys(cleanGitEnv()).some((k) => k.startsWith("GIT_"))).toBe(false);
  });

  it("includes stderr when git fails", async () => {
    const err = await defaultRunGit(tmp, ["definitely-not-a-command"]).catch((e: unknown) => e as Error);
    expect((err as Error).message).toMatch(/not a git command/);
  });
});

describe("hostile git environment", () => {
  it("does not change local scan counts when GIT_* point elsewhere", async () => {
    const root = path.join(tmp, "hostile-root");
    const repo = path.join(root, "h");
    await initRepo(repo);
    await commit(repo, "Sachin Test", "one");
    await commit(repo, "Sachin Test", "two");
    const sink = fs.mkdtempSync(path.join(tmp, "sink-"));
    const keys = ["GIT_DIR", "GIT_INDEX_FILE", "GIT_WORK_TREE"] as const;
    const saved = keys.map((k) => process.env[k]);
    try {
      process.env.GIT_DIR = path.join(sink, "nope.git");
      process.env.GIT_INDEX_FILE = path.join(sink, "nope-index");
      process.env.GIT_WORK_TREE = path.join(sink, "nope-tree");
      const report = await createLocalGitScanner({
        roots: [root],
        authorPatterns: ["Sachin Test"],
        runGit: defaultRunGit,
      }).scan(NOW);
      expect(report.healthy).toBe(true);
      expect(report.repos).toHaveLength(1);
      expect(report.repos[0]?.ownCommits60d).toBe(2);
    } finally {
      keys.forEach((k, i) => {
        const v = saved[i];
        if (v === undefined) delete process.env[k];
        else process.env[k] = v;
      });
    }
    expect(fs.readdirSync(sink)).toEqual([]);
  });
});

describe("local scanner edge cases", () => {
  const scanWith = (root: string, patterns: string[], now = NOW) =>
    createLocalGitScanner({
      roots: [root],
      authorPatterns: patterns,
      runGit,
    }).scan(now);

  it("treats author patterns as literal substrings", async () => {
    const root = path.join(tmp, "lit");
    const dir = path.join(root, "r");
    await initRepo(dir);
    await commit(dir, "aab", "one");
    await commit(dir, "a+b", "two");
    await commit(dir, "SachinXTest", "three");
    expect((await scanWith(root, ["a+b"])).repos[0]?.ownCommits60d).toBe(1);
    expect((await scanWith(root, ["Sachin.Test"])).repos).toHaveLength(0);
  });

  it("is unhealthy with a clear error when no author pattern is usable", async () => {
    const root = path.join(tmp, "blank");
    const dir = path.join(root, "r");
    await initRepo(dir);
    await commit(dir, "Sachin Test", "one");
    for (const patterns of [[""], ["  "], []]) {
      const r = await scanWith(root, patterns);
      expect(r.healthy).toBe(false);
      expect(r.error).toMatch(/no usable author pattern/);
      expect(r.repos).toEqual([]);
    }
  });

  it("keeps scanning past a broken directory and a repo with no commits", async () => {
    const root = path.join(tmp, "mixed");
    await initRepo(path.join(root, "empty"));
    fs.mkdirSync(path.join(root, "broken"), { recursive: true });
    fs.writeFileSync(path.join(root, "broken", ".git"), "gitdir: /nowhere/at/all\n");
    const good = path.join(root, "good");
    await initRepo(good);
    await commit(good, "Sachin Test", "one");
    const r = await scanWith(root, ["Sachin Test"]);
    expect(r.healthy).toBe(true);
    expect(r.repos.map((x) => x.localPath)).toEqual([good]);
    expect(r.warnings?.some((w) => w.startsWith(path.join(root, "broken")))).toBe(true);
  });

  it("is unhealthy only when no root could be scanned", async () => {
    const root = path.join(tmp, "allbad");
    fs.mkdirSync(path.join(root, "broken"), { recursive: true });
    fs.writeFileSync(path.join(root, "broken", ".git"), "gitdir: /nowhere\n");
    const r = await scanWith(root, ["x"]);
    expect(r.healthy).toBe(false);
    expect(r.error).toBeTruthy();
  });

  it("warns when the depth cap hides directories", async () => {
    const root = path.join(tmp, "deep");
    fs.mkdirSync(path.join(root, "a/b/c/d/e"), { recursive: true });
    const r = await scanWith(root, ["x"]);
    expect(r.truncated).toBe(true);
    expect(r.warnings?.join(" ")).toMatch(/depth/);
  });

  it("collapses 40 depth-cap hits into one warning with a sample", async () => {
    const root = path.join(tmp, "wide");
    for (let i = 0; i < 40; i++)
      fs.mkdirSync(path.join(root, "a/b/c", `d${String(i).padStart(2, "0")}`, "x"), { recursive: true });
    const r = await scanWith(root, ["x"]);
    expect(r.truncated).toBe(true);
    expect(r.warnings).toEqual([
      `${root}: depth cap 4 reached in 40 directories (first 3: a/b/c/d00, a/b/c/d01, a/b/c/d02)`,
    ]);
  });

  it("caps total warnings at 25 and keeps truncated true", async () => {
    const root = path.join(tmp, "manybroken");
    for (let i = 0; i < 30; i++) {
      fs.mkdirSync(path.join(root, `b${i}`), { recursive: true });
      fs.writeFileSync(path.join(root, `b${i}`, ".git"), "gitdir: /nowhere\n");
    }
    await initRepo(path.join(root, "good"));
    const r = await scanWith(root, ["x"]);
    expect(r.truncated).toBe(true);
    expect(r.warnings).toHaveLength(26);
    expect(r.warnings?.at(-1)).toBe("... and 5 more warnings");
  });

  it("counts commits on a detached HEAD checkout", async () => {
    const root = path.join(tmp, "detached");
    const dir = path.join(root, "r");
    await initRepo(dir);
    await commit(dir, "Sachin Test", "one");
    await git(dir, ["checkout", "-q", "--detach"]);
    await commit(dir, "Sachin Test", "two");
    expect((await scanWith(root, ["Sachin Test"])).repos[0]?.ownCommits60d).toBe(2);
  });

  it("counts a worktree's own commits when the parent has none by the author", async () => {
    const root = path.join(tmp, "wtonly");
    const dir = path.join(root, "parent");
    await initRepo(dir);
    await commit(dir, "Someone Else", "one");
    const wt = path.join(root, "wt");
    await git(dir, ["worktree", "add", "-q", "-b", "wtb", wt]);
    await commit(wt, "Sachin Test", "two");
    const r = await scanWith(root, ["Sachin Test"]);
    expect(r.repos).toHaveLength(1);
    expect(r.repos[0]?.localPath).toBe(dir);
    expect(r.repos[0]?.ownCommits60d).toBe(1);
    expect(r.repos[0]?.countUnit).toBe("commits");
  });
});

describe("scanner truncation", () => {
  it("flags GitHub results cut by the search cap", async () => {
    let calls = 0;
    const gh = async (): Promise<string> => {
      calls++;
      const items = Array.from({ length: 100 }, () => ({
        repository_url: "https://api.github.com/repos/a/b",
        updated_at: "2026-12-01T00:00:00Z",
      }));
      return JSON.stringify({ total_count: 5000, items });
    };
    const r = await createGithubScanner({ gh, logins: ["me"] }).scan(NOW);
    expect(calls).toBe(10);
    expect(r.healthy).toBe(true);
    expect(r.truncated).toBe(true);
    expect(r.warnings?.length).toBeGreaterThan(0);
    expect(r.repos[0]?.countUnit).toBe("pull-requests");
  });

  it("terminates a Bitbucket server that never reports the last page, and flags it", async () => {
    let calls = 0;
    const rest = async (p: string): Promise<unknown> => {
      calls++;
      return {
        isLastPage: false,
        nextPageStart: Number(/start=(\d+)/.exec(p)?.[1] ?? "0") + 100,
        values: [
          {
            updatedDate: NOW.getTime(),
            toRef: { repository: { slug: "s", project: { key: "K" } } },
          },
        ],
      };
    };
    const mcp = async (): Promise<McpToolClient> => ({
      listTools: async () => [],
      call: async () => null,
      close: async () => undefined,
    });
    const r = await createBitbucketScanner({ mcp, rest, knownRepos: [] }).scan(NOW);
    expect(calls).toBeLessThanOrEqual(3 * 50);
    expect(r.truncated).toBe(true);
    expect(r.warnings?.length).toBeGreaterThan(0);
    expect(r.repos[0]?.countUnit).toBe("pull-requests");
  });
});

describe("bitbucket paging that does not advance", () => {
  it("stops when nextPageStart repeats, counts the page once, and raises no cap warning", async () => {
    let calls = 0;
    const rest = async (p: string): Promise<unknown> => {
      calls++;
      const state = /state=(\w+)/.exec(p)?.[1];
      if (state !== "OPEN") return { isLastPage: true, values: [] };
      return {
        isLastPage: false,
        nextPageStart: 100,
        values: [
          {
            updatedDate: NOW.getTime(),
            toRef: { repository: { slug: "s", project: { key: "K" } } },
          },
        ],
      };
    };
    const mcp = async (): Promise<McpToolClient> => ({
      listTools: async () => [],
      call: async () => null,
      close: async () => undefined,
    });
    const r = await createBitbucketScanner({ mcp, rest, knownRepos: [] }).scan(NOW);
    // OPEN: start=0, then start=100 which answers nextPageStart 100 again; MERGED and DECLINED: one call each.
    expect(calls).toBe(4);
    expect(r.repos[0]?.ownCommits60d).toBe(2);
    expect(r.truncated).toBeUndefined();
    expect(r.warnings).toBeUndefined();
  });
});

describe("normalizeRemote and merge spellings", () => {
  it("treats ssh, https, .git, case and /scm/ spellings as one remote", () => {
    const spellings = [
      "git@github.com:Acme/Alpha.git",
      "https://github.com/acme/alpha",
      "ssh://git@github.com/acme/alpha.git",
      "https://GitHub.com/Acme/Alpha/",
    ];
    expect(new Set(spellings.map(normalizeRemote)).size).toBe(1);
    const bb = ["ssh://git@bitbucket.juspay.net:7999/pay/svc.git", "https://bitbucket.juspay.net/scm/PAY/svc.git"];
    expect(new Set(bb.map(normalizeRemote)).size).toBe(1);
  });

  it("keeps the count and unit of the source with the largest count", () => {
    const base: ActiveRepo = {
      name: "acme/alpha",
      remote: "https://github.com/acme/alpha",
      host: "github",
      ownCommits60d: 2,
      countUnit: "pull-requests",
      windowDays: 60,
      lastActivity: "2026-12-01T00:00:00+05:30",
      sources: ["github"],
    };
    const merged = mergeReports([
      { source: "github", healthy: true, repos: [base] },
      {
        source: "local-git",
        healthy: true,
        repos: [
          {
            ...base,
            remote: "git@github.com:acme/alpha.git",
            ownCommits60d: 9,
            countUnit: "commits",
            lastActivity: "2026-11-30T20:00:00Z",
            sources: ["local-git"],
          },
        ],
      },
    ]);
    expect(merged.repos).toHaveLength(1);
    expect(merged.repos[0]?.ownCommits60d).toBe(9);
    expect(merged.repos[0]?.countUnit).toBe("commits");
    // 2026-12-01T00:00+05:30 is 2026-11-30T18:30Z, earlier than 20:00Z, so the later instant must win.
    expect(merged.repos[0]?.lastActivity).toBe("2026-11-30T20:00:00Z");
  });

  it("carries warnings and truncation into health", () => {
    const merged = mergeReports([
      {
        source: "github",
        healthy: true,
        truncated: true,
        warnings: ["cap hit"],
        repos: [],
      },
    ]);
    expect(merged.health[0]?.warnings).toEqual(["cap hit"]);
  });
});

describe("hostOf classifies by exact host", () => {
  it.each([
    ["https://github.com/o/r.git", "github"],
    ["git@github.com:o/r.git", "github"],
    ["ssh://git@ssh.bitbucket.juspay.net/bz/x.git", "bitbucket"],
    ["https://bitbucket.org/o/r", "bitbucket"],
    ["https://bitbucket.juspay.net/scm/bz/x.git", "bitbucket"],
  ])("%s is %s", (remote, host) => {
    expect(hostOf(remote)).toBe(host);
  });

  it.each([
    "https://evil.example/github.com/x",
    "git@evil.example:org/github.com.git",
    "https://github.com.evil.io/x",
    "https://notgithub.com/x",
    "https://mybitbucketthing.com/x",
    "git@evil.example:org/bitbucket-tools.git",
    "/Users/me/dev/github.com",
    "",
  ])("%s is local", (remote) => {
    expect(hostOf(remote)).toBe("local");
  });
});
