import nodeFs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { HARDENED_GIT_ARGS } from "../proposals/implement/guards.js";
import { createPrRunner, openBitbucketPr, openGithubPr } from "../proposals/implement/pr.js";
import type { McpToolClient } from "../proposals/mcp-client.js";
import type { Proposal } from "../proposals/types.js";

const root = nodeFs.mkdtempSync(path.join(os.tmpdir(), "pr-test-"));
afterAll(() => nodeFs.rmSync(root, { recursive: true, force: true }));

const WT = "/fake/feat/proposal-x";
const BRANCH = "feat/proposal-x";
const REPO = "acme/widget";
const URL = "https://github.com/acme/widget/pull/7";
// Assembled at runtime so secret scanners do not flag this file.
const FAKE_TOKEN = ["ghp", "_", "a1B2".repeat(9)].join("");

const proposal = (over: Partial<Proposal> = {}): Proposal => ({
  id: "p1",
  project: "widget",
  learningIds: ["vid1", "https://example.com/post", "javascript:alert(1)"],
  title: "Cache the parsed config",
  summary: "Parsing happens on every request.",
  evidenceTier: "B",
  unverifiedClaims: [],
  grounding: {
    verdict: "propose",
    reason: "r",
    citations: [{ file: "src/config.ts", line: 12, quote: "JSON.parse(raw)" }],
    files: ["src/config.ts"],
    newFiles: [],
    effort: "S",
    risk: "low",
    firstPr: "cache it",
  },
  score: 1,
  createdAt: "2026-01-01T00:00:00Z",
  repoHead: "abc",
  weekKey: "2026-W01",
  ...over,
});

interface Fake {
  config?: string;
  configAfterFirst?: string;
  head?: string;
  staged?: string;
  count?: string;
  changes?: [string, string][];
  diff?: string;
  files?: Record<string, string>;
  log?: string;
  list?: string;
  created?: string;
  remoteBase?: string | null;
  localBase?: string;
  pushError?: boolean;
}

function harness(fake: Fake = {}) {
  const calls: string[][] = [];
  const made: string[] = [];
  const removed: string[] = [];
  let body = "";
  let configReads = 0;
  const run = async (cwd: string, argv: string[]): Promise<string> => {
    expect(cwd).toBe(WT);
    calls.push(argv);
    const [bin, ...rest] = argv;
    if (bin === "gh") {
      if (rest[1] === "list") return fake.list ?? "[]";
      body = nodeFs.readFileSync(rest[rest.indexOf("--body-file") + 1] as string, "utf8");
      return fake.created ?? `${URL}\n`;
    }
    const [sub, ...args] = rest.slice(HARDENED_GIT_ARGS.length);
    const remote = fake.remoteBase === undefined ? "base1" : fake.remoteBase;
    switch (sub) {
      case "config":
        configReads++;
        return (configReads > 1 ? fake.configAfterFirst : fake.config) ?? "";
      case "rev-parse":
        if (args[0] === "--abbrev-ref") return `${fake.head ?? BRANCH}\n`;
        if (args.at(-1)?.startsWith("refs/remotes/") && remote === null) throw new Error("no ref");
        return "sha\n";
      case "merge-base": {
        if (args[0] === "HEAD") return args[1]?.startsWith("refs/remotes/") ? `${remote}` : (fake.localBase ?? "base1");
        return args[0] as string;
      }
      case "rev-list":
        return fake.count ?? "3\n";
      case "diff":
        if (args.includes("--cached")) return fake.staged ?? "";
        if (args.includes("--name-status")) {
          return (fake.changes ?? [["M", "src/config.ts"]]).map(([s, f]) => `${s}\0${f}\0`).join("");
        }
        return fake.diff ?? "diff --git a/src/config.ts b/src/config.ts\n@@ -1 +1 @@\n-a\n+b\n";
      case "show":
        return fake.files?.[args[0] as string] ?? "";
      case "log":
        return fake.log ?? "wip\n\nCo-Authored-By: someone\n";
      case "push":
        if (fake.pushError) throw new Error("push rejected");
        return "";
      default:
        return "";
    }
  };
  const input = (over: Partial<Parameters<typeof openGithubPr>[0]> = {}) => ({
    worktree: WT,
    branch: BRANCH,
    baseBranch: "main",
    repo: REPO,
    proposal: proposal(),
    run,
    testedHead: "sha",
    makeTempDir: async () => {
      const dir = nodeFs.mkdtempSync(path.join(root, "body-"));
      made.push(dir);
      return dir;
    },
    removeTempDir: async (dir: string) => {
      removed.push(dir);
    },
    ...over,
  });
  const gitSubs = () => calls.filter((c) => c[0] === "git").map((c) => c.slice(1 + HARDENED_GIT_ARGS.length));
  const has = (sub: string) => gitSubs().some((c) => c[0] === sub);
  const created = () => calls.find((c) => c[0] === "gh" && c[2] === "create");
  const flag = (name: string) => {
    const argv = created() ?? [];
    return argv[argv.indexOf(name) + 1] as string;
  };
  return { calls, made, removed, input, gitSubs, has, created, flag, body: () => body };
}

function assertSafeArgv(calls: string[][]) {
  const banned = ["merge", "--force", "-f", "--force-with-lease", "--no-verify", "--mirror", "--delete", "--all"];
  for (const argv of calls) {
    expect(["git", "gh"]).toContain(argv[0]);
    if (argv[0] === "git") expect(argv.slice(1, 1 + HARDENED_GIT_ARGS.length)).toEqual([...HARDENED_GIT_ARGS]);
    for (const a of argv) {
      expect(banned).not.toContain(a);
      expect(a.startsWith("+")).toBe(false);
    }
  }
}

async function expectAbort(fake: Fake, message: RegExp, over: Partial<Parameters<typeof openGithubPr>[0]> = {}) {
  const h = harness(fake);
  await expect(openGithubPr(h.input(over))).rejects.toThrow(message);
  expect(h.has("push")).toBe(false);
  expect(h.created()).toBeUndefined();
  assertSafeArgv(h.calls);
  return h;
}

describe("openGithubPr", () => {
  it("squashes, pushes the branch to the literal URL and opens a draft PR", async () => {
    const h = harness();
    await expect(openGithubPr(h.input({ tests: { command: "npm test", passed: true } }))).resolves.toEqual({
      url: URL,
    });
    assertSafeArgv(h.calls);
    const subs = h.gitSubs();
    expect(subs).toContainEqual(["reset", "--soft", "base1"]);
    expect(subs).toContainEqual(["commit", "-m", "feat(proposal): Cache the parsed config"]);
    expect(subs).toContainEqual([
      "push",
      `https://github.com/${REPO}.git`,
      `refs/heads/${BRANCH}:refs/heads/${BRANCH}`,
    ]);
    expect(subs[0]?.[0]).toBe("config");
    expect(h.created()).toContain("--draft");
    expect(h.flag("--title")).toBe("feat(proposal): Cache the parsed config");
    expect(h.flag("--base")).toBe("main");
    expect(h.flag("--head")).toBe(BRANCH);
    const body = h.body();
    expect(body).toContain("Parsing happens on every request.");
    expect(body).toContain("Evidence tier: B");
    expect(body).toContain("src/config.ts:12: JSON.parse(raw)");
    expect(body).toContain("- <https://example.com/post>");
    expect(body).not.toContain("<javascript:");
    expect(body).toContain("`npm test`: passed");
    expect(body).toContain("Generated by the Proposal Agent");
    expect(h.removed).toEqual(h.made);
    expect(path.dirname(h.flag("--body-file"))).toBe(h.made[0]);
  });

  it("takes the commit type from the proposal title and keeps the header within 100", async () => {
    const h = harness();
    await openGithubPr(h.input({ proposal: proposal({ title: `fix: ${"long words ".repeat(30)}.` }) }));
    const title = h.flag("--title");
    expect(title.startsWith("fix(proposal): long words")).toBe(true);
    expect(title.length).toBeLessThanOrEqual(100);
    expect(title.endsWith(" ")).toBe(false);
  });

  it("makes hostile proposal text inert in title, body and commit message", async () => {
    const evil = "Do $(touch x) `id`\n@org/team fixes #1 closes o/r#2 GH-3 <img src=x> &#64;me www.evil.example";
    const h = harness();
    await openGithubPr(
      h.input({
        proposal: proposal({ title: evil, summary: `${evil}\n${"y".repeat(100_000)}` }),
        tests: { command: evil, passed: false },
      }),
    );
    const commit = h.gitSubs().find((c) => c[0] === "commit")?.[2] as string;
    const body = h.body().replace(/^## .*$/gm, "");
    for (const text of [commit, h.flag("--title"), body]) {
      expect(text).not.toMatch(/@|#\d|GH-\d|<img|www\.|\]\(/);
    }
    expect(commit).not.toMatch(/[\n`]/);
    expect(body.match(/`/g)).toHaveLength(2);
    expect(body).toContain("FAILED");
    expect(h.body().length).toBeLessThanOrEqual(60_000);
    expect(h.body()).toContain("Generated by the Proposal Agent");
  });

  it("keeps an identical single commit so a retry stays a fast-forward", async () => {
    const h = harness({ count: "1\n", log: "feat(proposal): Cache the parsed config\n" });
    await openGithubPr(h.input());
    expect(h.has("commit")).toBe(false);
    expect(h.has("reset")).toBe(false);
    expect(h.has("push")).toBe(true);
  });

  it("returns the open PR for the branch without pushing", async () => {
    const h = harness({ list: JSON.stringify([{ url: URL, headRefOid: "sha", isCrossRepository: false }]) });
    await expect(openGithubPr(h.input())).resolves.toEqual({ url: URL });
    expect(h.has("push")).toBe(false);
    expect(h.created()).toBeUndefined();
  });

  it("refuses an open PR that holds other content, and ignores one from a fork", async () => {
    const pr = (over: object) => JSON.stringify([{ url: URL, headRefOid: "sha", isCrossRepository: false, ...over }]);
    await expectAbort({ list: pr({ headRefOid: "old" }) }, /already open with other content/);
    const fork = harness({ list: pr({ isCrossRepository: true }) });
    await openGithubPr(fork.input());
    expect(fork.has("push")).toBe(true);
  });

  it("publishes only the commit that was tested", async () => {
    await expectAbort({}, /not on the commit that was tested/, { testedHead: "other" });
  });

  it("stops at the kill switch before the push, and before the PR when it comes later", async () => {
    await expectAbort({}, /kill switch/, { stopped: () => true });
    let asked = 0;
    const h = harness();
    await expect(openGithubPr(h.input({ stopped: () => ++asked > 1 }))).rejects.toThrow(/kill switch/);
    expect(h.has("push")).toBe(true);
    expect(h.created()).toBeUndefined();
  });

  it("rejects a URL for another repository", async () => {
    const other = "https://github.com/evil/widget/pull/1";
    await expectAbort(
      { list: JSON.stringify([{ url: other, headRefOid: "sha", isCrossRepository: false }]) },
      /pull request URL/,
    );
    const h = harness({ created: `${other}\n` });
    await expect(openGithubPr(h.input())).rejects.toThrow(/pull request URL/);
    expect(h.removed).toEqual(h.made);
  });

  it("does not open a PR when the push fails", async () => {
    const h = harness({ pushError: true });
    await expect(openGithubPr(h.input())).rejects.toThrow(/push rejected/);
    expect(h.created()).toBeUndefined();
  });

  it("refuses a body folder inside the worktree", async () => {
    const h = harness();
    await expect(openGithubPr(h.input({ makeTempDir: async () => `${WT}/tmp` }))).rejects.toThrow(/outside/);
    expect(h.created()).toBeUndefined();
  });

  it("aborts on a dirty repository config, first and again before the push", async () => {
    const dirty = "local\0core.sshcommand\nevil\0";
    const own = "command\0core.hookspath\n/dev/null\0global\0core.sshcommand\nssh\0";
    await expect(openGithubPr(harness({ config: own }).input())).resolves.toEqual({ url: URL });
    const h = await expectAbort({ config: dirty }, /allowlist/);
    expect(h.calls).toHaveLength(1);
    await expectAbort({ configAfterFirst: dirty }, /allowlist/);
  });

  it("aborts on a secret in the diff without repeating it", async () => {
    const diff = `diff --git a/src/a.ts b/src/a.ts\n@@ -0,0 +1 @@\n+const k = "${FAKE_TOKEN}";\n`;
    const h = harness({ diff });
    const err = await openGithubPr(h.input()).then(
      () => "",
      (e: Error) => e.message,
    );
    expect(err).toContain("src/a.ts");
    expect(err).not.toContain(FAKE_TOKEN);
    expect(h.has("push")).toBe(false);
    expect(h.has("reset")).toBe(false);
  });

  it("aborts on a secret in the PR text", async () => {
    await expectAbort({}, /secret found/, { proposal: proposal({ summary: `++ ${FAKE_TOKEN}` }) });
  });

  it.each([
    ".github/workflows/x.yml",
    ".husky/pre-push",
    "sub/.GIT/config",
    "config/.env.production",
    "certs/server.pem",
    ".npmrc",
  ])("aborts when the diff touches %s", async (file) => {
    await expectAbort({ changes: [["M", file]] }, /needs the owner/);
  });

  it("aborts on a changed package.json script but not on other package.json changes", async () => {
    const pkg = (test: string, v: string) => JSON.stringify({ version: v, scripts: { test } });
    const changes: [string, string][] = [["M", "package.json"]];
    await expectAbort(
      { changes, files: { "base1:package.json": pkg("a", "1"), "HEAD:package.json": pkg("b", "1") } },
      /package\.json \(scripts\)/,
    );
    await expectAbort(
      { changes: [["A", "x/package.json"]], files: { "HEAD:x/package.json": pkg("a", "1") } },
      /scripts/,
    );
    await expectAbort(
      { changes, files: { "base1:package.json": "{}", "HEAD:package.json": "not json" } },
      /unreadable/,
    );
    const h = harness({
      changes,
      files: { "base1:package.json": pkg("a", "1"), "HEAD:package.json": pkg("a", "2") },
    });
    await expect(openGithubPr(h.input())).resolves.toEqual({ url: URL });
  });

  it("aborts on a new registry host in a lockfile, not on public registry or funding links", async () => {
    const resolved = (host: string) => `  "resolved": "https://${host}/a/-/a-1.tgz",\n`;
    const changes: [string, string][] = [["M", "package-lock.json"]];
    await expectAbort({ changes, files: { "HEAD:package-lock.json": resolved("evil.example") } }, /new registry/);
    const h = harness({
      changes,
      files: {
        "base1:package-lock.json": resolved("npm.corp.example"),
        "HEAD:package-lock.json": `${resolved("npm.corp.example")}${resolved("registry.npmjs.org")}  "url": "https://opencollective.example/a"\n`,
      },
    });
    await expect(openGithubPr(h.input())).resolves.toEqual({ url: URL });
  });

  it("refuses to open an empty PR", async () => {
    await expectAbort({ count: "0\n" }, /nothing to open/);
    await expectAbort({ changes: [] }, /nothing to open/);
  });

  it("aborts on the wrong branch or staged changes", async () => {
    await expectAbort({ head: "main" }, /not on the proposal branch/);
    await expectAbort({ staged: "a.ts\n" }, /staged/);
  });

  it("aborts when the local base has unpushed commits, and uses the local base without a remote one", async () => {
    await expectAbort({ localBase: "local9", remoteBase: "base1" }, /not on origin/);
    const h = harness({ remoteBase: null, localBase: "local1" });
    await openGithubPr(h.input());
    expect(h.gitSubs()).toContainEqual(["reset", "--soft", "local1"]);
  });

  it("rejects bad repo, base and branch names before running anything", async () => {
    for (const over of [
      { repo: "acme" },
      { repo: "acme/../x" },
      { repo: "acme/widget/extra" },
      { baseBranch: "-x" },
      { baseBranch: "a..b" },
      { branch: "main" },
      { branch: "feat/other" },
      { worktree: "relative" },
    ]) {
      const h = harness();
      await expect(openGithubPr(h.input(over))).rejects.toThrow();
      expect(h.calls).toEqual([]);
    }
  });

  it("refuses the default temp folder under the test runner", async () => {
    const h = harness();
    await expect(openGithubPr(h.input({ makeTempDir: undefined }))).rejects.toThrow(/disabled under test/);
  });
});

describe("openBitbucketPr", () => {
  const url = "https://bitbucket.example/projects/PRJ/repos/widget/pull-requests/4";
  const client = (result: unknown) => {
    const calls: [string, Record<string, unknown>][] = [];
    const mcp: McpToolClient = {
      listTools: async () => [],
      close: async () => {},
      call: async (name, args) => {
        calls.push([name, args]);
        return result;
      },
    };
    return { mcp, calls };
  };
  const input = { project: "PRJ", slug: "widget", branch: BRANCH, baseBranch: "main", proposal: proposal() };

  it("throws unless enabled and calls nothing", async () => {
    const c = client({});
    await expect(openBitbucketPr({ ...input, mcp: c.mcp, enabled: false })).rejects.toThrow(/disabled/);
    expect(c.calls).toEqual([]);
  });

  it("calls only create_pull_request with cleaned text", async () => {
    const c = client({ links: { self: [{ href: url }] } });
    const p = proposal({ title: "Ping @team" });
    await expect(openBitbucketPr({ ...input, proposal: p, mcp: c.mcp, enabled: true })).resolves.toEqual({ url });
    expect(c.calls.map((x) => x[0])).toEqual(["create_pull_request"]);
    expect(c.calls[0]?.[1]).toMatchObject({
      workspace: "PRJ",
      repository: "widget",
      title: "feat(proposal): Ping (at)team",
      source_branch: BRANCH,
      destination_branch: "main",
    });
  });

  it("throws when no matching URL comes back", async () => {
    const c = client("https://bitbucket.example/projects/X/repos/other/pull-requests/1");
    await expect(openBitbucketPr({ ...input, mcp: c.mcp, enabled: true })).rejects.toThrow(/URL/);
  });
});

describe("createPrRunner", () => {
  it("runs argv without a shell or inherited GIT_ variables, and redacts failures", async () => {
    const seen: { bin: string; args: string[]; env: NodeJS.ProcessEnv }[] = [];
    let fail = false;
    const exec = ((bin: string, args: string[], o: { env: NodeJS.ProcessEnv }, cb: (...a: unknown[]) => void) => {
      seen.push({ bin, args, env: o.env });
      cb(fail ? new Error("x") : null, "out", fail ? `bad ${FAKE_TOKEN}` : "");
    }) as unknown as Parameters<typeof createPrRunner>[0];
    process.env.GIT_PR_TEST_MARKER = "1";
    try {
      const run = createPrRunner(exec);
      await expect(run(WT, ["gh", "pr", "list"])).resolves.toBe("out");
      expect(seen[0]).toMatchObject({ bin: "gh", args: ["pr", "list"] });
      expect(seen[0]?.env.GIT_PR_TEST_MARKER).toBeUndefined();
      fail = true;
      await expect(run(WT, ["git", "push"])).rejects.toThrow(/git failed/);
      await expect(run(WT, ["git", "push"])).rejects.not.toThrow(FAKE_TOKEN);
    } finally {
      delete process.env.GIT_PR_TEST_MARKER;
    }
  });
});
