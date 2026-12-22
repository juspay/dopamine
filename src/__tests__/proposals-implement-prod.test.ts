import { describe, expect, it } from "vitest";
import { githubSlug, parseImplementArgs, reportFile, runRepoTests, testArgv } from "../proposals/implement/prod.js";
import type { AgentRun } from "../proposals/implement/spawn-agent.js";
import type { RepoProfile } from "../proposals/profile.js";

// Nothing is run and no file is touched: paths are invented and the process runner is a fake.
const WT = "/fake/dev/feat/proposal-x";
const TMP = "/fake/tmp/run-1";
const profile = (test?: string): RepoProfile => ({
  name: "alpha",
  purpose: "",
  stack: [],
  rules: "",
  commands: { test },
  recentThemes: [],
  defaultBranch: "main",
});
const ended = (over: Partial<AgentRun> = {}): AgentRun => ({
  code: 0,
  stopped: null,
  spawnError: null,
  log: "out",
  stderr: "",
  ...over,
});

describe("parseImplementArgs", () => {
  it("reads the options and refuses anything else", () => {
    expect(parseImplementArgs([])).toEqual({ max: 3, dryRun: false, help: false });
    expect(parseImplementArgs(["--max", "1", "--dry-run"])).toEqual({ max: 1, dryRun: true, help: false });
    expect(parseImplementArgs(["--max=2"]).max).toBe(2);
    for (const bad of [["--max"], ["--max", "0"], ["--max=x"], ["--force"], ["x"]]) {
      expect(() => parseImplementArgs(bad), bad.join(" ")).toThrow();
    }
  });
});

describe("githubSlug", () => {
  it("reads the usual spellings and refuses other hosts", () => {
    for (const url of ["git@github.com:a/b.git", "https://github.com/a/b", "ssh://git@github.com/a/b.git\n"]) {
      expect(githubSlug(url)).toBe("a/b");
    }
    for (const url of ["https://github.com.evil.io/a/b", "git@bitbucket.org:a/b.git", "https://x@github.com/a/b", ""]) {
      expect(() => githubSlug(url), url).toThrow();
    }
  });
});

describe("testArgv", () => {
  it("splits a plain command and refuses none, shell syntax and commands the agent may not run", () => {
    expect(testArgv(profile("npm run test"), WT)).toEqual(["npm", "run", "test"]);
    for (const bad of [undefined, "npm test && curl x", "npm test; ls", "git push origin main"]) {
      expect(() => testArgv(profile(bad), WT), String(bad)).toThrow();
    }
  });
});

describe("runRepoTests", () => {
  const go = (run: AgentRun) => {
    const seen: { limits?: unknown; call?: Record<string, unknown> } = {};
    const result = runRepoTests(
      { worktree: WT, tempDir: TMP, profile: profile("npm run test"), env: { PATH: "/bin", API_TOKEN: "t" } },
      {
        confine: (argv, limits) => {
          seen.limits = limits;
          return ["sandbox", ...argv];
        },
        exec: async (o) => {
          seen.call = o as unknown as Record<string, unknown>;
          return run;
        },
      },
    );
    return { seen, result };
  };

  it("may write only to the worktree and the temp folder, and gets no token from the environment", async () => {
    const { seen, result } = go(ended());
    expect(await result).toEqual({ command: "npm run test", passed: true, log: "out" });
    expect(seen.limits).toEqual({ writable: [WT, TMP], readOnly: [`${WT}/.git`] });
    expect(seen.call).toMatchObject({ bin: "sandbox", args: ["npm", "run", "test"], cwd: WT });
    expect(seen.call?.env).toMatchObject({ TMPDIR: TMP, npm_config_cache: `${TMP}/npm-cache` });
    expect(seen.call?.env).not.toHaveProperty("API_TOKEN");
  });

  it.each([
    ["a failing exit code", ended({ code: 1 })],
    ["a time-out, even with exit code 0", ended({ stopped: "timed out" })],
    ["a command that did not start", ended({ spawnError: "ENOENT" })],
    ["a killed command", ended({ code: null })],
  ])("counts %s as failed", async (_n, run) => {
    expect((await go(run).result).passed).toBe(false);
  });
});

describe("reportFile", () => {
  it("never lets an id choose the folder", () => {
    expect(reportFile("p-1", "/fake/reports")).toBe("/fake/reports/p-1.md");
    for (const id of ["../x", "a/b", ".hidden", ""]) {
      expect(reportFile(id, "/fake/reports")).toMatch(/^\/fake\/reports\/proposal-[a-z0-9-]+\.md$/);
    }
  });
});
