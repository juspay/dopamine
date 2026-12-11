import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  applyCommand,
  assertKillSwitchOff,
  bitbucketScannerFromEnv,
  createBitbucketRest,
  githubScannerFor,
  repoFileReader,
  requireAuthorPatterns,
  resolveBitbucketUrl,
  reviewText,
  scanRoots,
} from "../proposals/cli-registry-lib.js";
import type { AuditEvent } from "../proposals/policy.js";
import type { RepoProfile } from "../proposals/profile.js";
import {
  applyRegistryDiff,
  diffRegistry,
  isNoiseRepo,
  matchesProject,
  type RegistryDiff,
  RegistryDiffSchema,
  refreshRegistry,
} from "../proposals/registry.js";
import type { ActiveRepo, RepoScanner, ScanReport } from "../proposals/scanners/types.js";
import type { Project } from "../schemas/projects.js";

const NOW = new Date("2026-12-10T00:00:00Z");

function repo(name: string, over: Partial<ActiveRepo> = {}): ActiveRepo {
  return {
    name,
    remote: `https://github.com/${name}.git`,
    host: "github",
    localPath: `/work/${name.split("/").pop()}`,
    ownCommits60d: 5,
    countUnit: "commits",
    windowDays: 60,
    lastActivity: "2026-12-01T00:00:00Z",
    sources: ["local-git"],
    ...over,
  };
}

function proj(name: string, over: Partial<Project> = {}): Project {
  return {
    name,
    description: `${name} desc`,
    keywords: [],
    facets: [],
    ...over,
  };
}

describe("matchesProject", () => {
  it.each([
    ["Breeze Lighthouse", "bz/lighthouse"],
    ["UI Components", "juspay/svelte-ui-components"],
    ["Juspay Portal", "jbiz/juspay-portal"],
    ["Neurolink", "juspay/neurolink-blog"],
  ])("matches %s to %s", (name, repoName) => {
    expect(matchesProject(proj(name), repo(repoName))).toBe(true);
  });

  it("does not match Dopamine to juspay/director", () => {
    expect(matchesProject(proj("Dopamine"), repo("juspay/director"))).toBe(false);
  });

  it("matches Yama to yama-ui through the shared token yama", () => {
    expect(matchesProject(proj("Yama"), repo("juspay/yama-ui"))).toBe(true);
  });

  it("does not let a generic token be the only shared token", () => {
    expect(matchesProject(proj("UI"), repo("juspay/ui"))).toBe(false);
    expect(matchesProject(proj("Web UI"), repo("juspay/ui-kit"))).toBe(false);
  });

  it("matches by path inside the repo's local path", () => {
    expect(matchesProject(proj("X", { path: "/work/a/sub" }), repo("o/zzz", { localPath: "/work/a" }))).toBe(true);
    expect(matchesProject(proj("X", { path: "/work/ab" }), repo("o/zzz", { localPath: "/work/a" }))).toBe(false);
  });

  it("uses the remote basename without .git when name has no useful segment", () => {
    expect(matchesProject(proj("Lighthouse"), repo("x", { remote: "git@bb:BZ/lighthouse.git" }))).toBe(true);
  });
});

describe("diffRegistry", () => {
  it("adds an active unmatched repo that has a generated entry", () => {
    const r = repo("juspay/newthing");
    const gen = new Map([["juspay/newthing", proj("newthing")]]);
    const d = diffRegistry([], [r], gen, NOW, [r]);
    expect(d.add.map((p) => p.name)).toEqual(["Newthing"]);
    expect(d.add[0].path).toBe("/work/newthing");
    expect(d.id).toMatch(/^[0-9a-f]{8}$/);
  });

  it("leaves path unset for bitbucket repos", () => {
    const r = repo("BZ/work", { host: "bitbucket", localPath: "/work/work" });
    const d = diffRegistry([], [r], new Map([["BZ/work", proj("work", { path: "/evil" })]]), NOW, [r]);
    expect(d.add[0].path).toBeUndefined();
  });

  it("skips an add with no generated entry", () => {
    const r = repo("juspay/newthing");
    expect(diffRegistry([], [r], new Map(), NOW, [r]).add).toEqual([]);
  });

  it("retires a project with a path that matches nothing at 120 days, never one without a path", () => {
    const withPath = proj("Old", { path: "/gone/old" });
    const noPath = proj("Pathless");
    const d = diffRegistry([withPath, noPath], [], new Map(), NOW, []);
    expect(d.retire).toHaveLength(1);
    expect(d.retire[0].name).toBe("Old");
    expect(d.retire[0].reason).toContain("120");
  });

  it("does not retire a project still active inside 120 days", () => {
    const p = proj("Slow", { path: "/work/slow" });
    const r = repo("o/slow");
    const d = diffRegistry([p], [], new Map(), NOW, [r]);
    expect(d.retire).toEqual([]);
  });

  it("gives an empty diff for equal sets", () => {
    const r = repo("o/same");
    const p = proj("same", { path: "/work/same" });
    const d = diffRegistry([p], [r], new Map([["o/same", { ...p }]]), NOW, [r]);
    expect(d.add).toEqual([]);
    expect(d.retire).toEqual([]);
    expect(d.reword).toEqual([]);
  });

  const longA = "A payments dashboard for merchants. Improved by learnings about checkout analytics and alerts.";
  const exactRepo = repo("o/same");
  const exactProj = (description: string): Project => proj("same", { description, path: "/work/same" });

  it("does not reword identical text", () => {
    const d = diffRegistry(
      [exactProj(longA)],
      [exactRepo],
      new Map([["o/same", proj("same", { description: longA })]]),
      NOW,
      [exactRepo],
    );
    expect(d.reword).toEqual([]);
  });

  it("does not reword a paraphrase with similarity at or above 0.4", () => {
    const para = "A payments dashboard for merchants. Improved by learnings about checkout analytics and monitoring.";
    const d = diffRegistry(
      [exactProj(longA)],
      [exactRepo],
      new Map([["o/same", proj("same", { description: para })]]),
      NOW,
      [exactRepo],
    );
    expect(d.reword).toEqual([]);
  });

  it("rewords a very different description on an exact match", () => {
    const other = "Command line tool compiling Rust crates into WebAssembly bundles.";
    const d = diffRegistry(
      [exactProj(longA)],
      [exactRepo],
      new Map([["o/same", proj("same", { description: other })]]),
      NOW,
      [exactRepo],
    );
    expect(d.reword).toEqual([{ name: "same", before: longA, after: other }]);
  });

  it("never rewords from a loose subset match: Neurolink vs juspay/neurolink-blog", () => {
    const r = repo("juspay/neurolink-blog");
    const d = diffRegistry(
      [proj("Neurolink", { description: longA })],
      [r],
      new Map([
        [
          "juspay/neurolink-blog",
          proj("x", {
            description: "Totally different Rust wasm compiler tool.",
          }),
        ],
      ]),
      NOW,
      [r],
    );
    expect(d.reword).toEqual([]);
    expect(d.add).toEqual([]);
  });

  it("does not reword when two repos match exactly", () => {
    const r1 = repo("a/same", { localPath: "/w/a" });
    const r2 = repo("b/same", { localPath: "/w/b" });
    const g = new Map([
      [
        "a/same",
        proj("same", {
          description: "Totally different Rust wasm compiler tool.",
        }),
      ],
      [
        "b/same",
        proj("same", {
          description: "Totally different Rust wasm compiler tool.",
        }),
      ],
    ]);
    expect(diffRegistry([proj("same", { description: longA })], [r1, r2], g, NOW, [r1, r2]).reword).toEqual([]);
  });
});

describe("display names for added projects", () => {
  const gen = (...names: string[]) => new Map(names.map((n) => [n, proj(n)]));

  it("title-cases the repo basename tokens", () => {
    const r = repo("juspay/svelte-ui-components");
    const d = diffRegistry([], [r], gen("juspay/svelte-ui-components"), NOW, [r]);
    expect(d.add.map((p) => p.name)).toEqual(["Svelte Ui Components"]);
  });

  it("prefixes the org when the name collides with a current project", () => {
    const r = repo("juspay/ui");
    const d = diffRegistry([proj("UI")], [r], gen("juspay/ui"), NOW, [r]);
    expect(d.add.map((p) => p.name)).toEqual(["Juspay Ui"]);
  });

  it("prefixes the org when two adds share a basename", () => {
    const a = repo("juspay/foo", { localPath: "/w/a/foo" });
    const b = repo("acme/foo", { localPath: "/w/b/foo" });
    const d = diffRegistry([], [a, b], gen("juspay/foo", "acme/foo"), NOW, [a, b]);
    expect(d.add.map((p) => p.name)).toEqual(["Juspay Foo", "Acme Foo"]);
  });

  it("keeps two remote-less local repos with the same basename apart", async () => {
    const a = repo("foo", { remote: "", host: "local", localPath: "/w/alpha/foo" });
    const b = repo("foo", { remote: "", host: "local", localPath: "/w/beta/foo" });
    const descs = new Map([
      ["/w/alpha/foo", "Alpha tool. Improved by learnings about alpha."],
      ["/w/beta/foo", "Beta tool. Improved by learnings about beta."],
    ]);
    let current: ActiveRepo | undefined;
    const d = await refreshRegistry({
      scanners: [
        {
          name: "local",
          async scan(): Promise<ScanReport> {
            return { source: "local", healthy: true, repos: [a, b] };
          },
        },
      ],
      now: () => NOW,
      killSwitch: () => false,
      loadProjects: () => [],
      buildProfile: async (r) => {
        current = r;
        return {
          name: r.name,
          purpose: "p",
          stack: [],
          rules: "",
          commands: {},
          recentThemes: [],
          defaultBranch: "main",
        };
      },
      generate: async () => ({ description: descs.get(current?.localPath ?? ""), keywords: [], facets: [] }),
      writeDiff: async () => {},
    });
    expect(d.add.map((p) => [p.name, p.path, p.description])).toEqual([
      ["Alpha Foo", "/w/alpha/foo", descs.get("/w/alpha/foo")],
      ["Beta Foo", "/w/beta/foo", descs.get("/w/beta/foo")],
    ]);
  });
});

describe("applyRegistryDiff", () => {
  const diff: RegistryDiff = {
    id: "abcd1234",
    createdAt: NOW.toISOString(),
    add: [proj("New")],
    retire: [{ name: "Old", reason: "x" }],
    reword: [{ name: "Keep", before: "a", after: "b" }],
    health: [],
  };
  const current = [proj("Old"), proj("Keep", { description: "a" })];

  it("applies only the accepted entries", () => {
    const out = applyRegistryDiff(current, diff, ["add:New"]);
    expect(out.map((p) => p.name)).toEqual(["Old", "Keep", "New"]);
    const out2 = applyRegistryDiff(current, diff, ["retire:Old", "reword:Keep"]);
    expect(out2).toEqual([proj("Keep", { description: "b" })]);
  });

  it("is idempotent", () => {
    const once = applyRegistryDiff(current, diff, ["add:New", "retire:Old", "reword:Keep"]);
    const twice = applyRegistryDiff(once, diff, ["add:New", "retire:Old", "reword:Keep"]);
    expect(twice).toEqual(once);
  });

  it("rejects duplicate project names in current, naming the duplicate", () => {
    expect(() => applyRegistryDiff([proj("Dup"), proj("Dup")], diff, ["add:New"])).toThrow(/duplicate.*"Dup"/);
  });

  it("throws naming an unknown entry", () => {
    expect(() => applyRegistryDiff(current, diff, ["add:Nope"])).toThrow(/add:Nope/);
    expect(() => applyRegistryDiff(current, diff, ["bogus"])).toThrow(/bogus/);
  });
});

describe("refreshRegistry", () => {
  const prof: RepoProfile = {
    name: "o/new",
    purpose: "p",
    stack: [],
    rules: "",
    commands: {},
    recentThemes: [],
    defaultBranch: "main",
  };
  function scanner(repos: ActiveRepo[], healthy = true): RepoScanner & { windows: (number | undefined)[] } {
    const windows: (number | undefined)[] = [];
    return {
      name: "fake",
      windows,
      async scan(_now, w): Promise<ScanReport> {
        windows.push(w);
        return {
          source: "fake",
          healthy,
          ...(healthy ? {} : { error: "boom" }),
          repos,
        };
      },
    };
  }

  it("scans at 60 and 120 days, generates entries, and writes only through writeDiff", async () => {
    const s = scanner([repo("o/new")]);
    const written: RegistryDiff[] = [];
    const d = await refreshRegistry({
      scanners: [s],
      now: () => NOW,
      killSwitch: () => false,
      loadProjects: () => [],
      buildProfile: async () => prof,
      generate: async () => ({
        description: "A thing. Improved by learnings about x.",
        keywords: [],
        facets: [],
      }),
      writeDiff: async (x) => {
        written.push(x);
      },
    });
    expect(s.windows).toEqual([undefined, 120]);
    expect(d.add.map((p) => p.name)).toEqual(["New"]);
    expect(written).toEqual([d]);
  });

  it("records generation failure in health and never writes a partial entry", async () => {
    const written: RegistryDiff[] = [];
    const d = await refreshRegistry({
      scanners: [scanner([repo("o/new")])],
      now: () => NOW,
      killSwitch: () => false,
      loadProjects: () => [],
      buildProfile: async () => prof,
      generate: async () => {
        throw new Error("model down");
      },
      writeDiff: async (x) => {
        written.push(x);
      },
    });
    expect(d.add).toEqual([]);
    const h = d.health.find((x) => x.source === "generate:o/new");
    expect(h?.healthy).toBe(false);
    expect(h?.error).toContain("model down");
    expect(written).toHaveLength(1);
  });

  const okGen = async (): Promise<unknown> => ({
    description: "d",
    keywords: [],
    facets: [],
  });

  it("carries scanner health into the diff", async () => {
    const d = await refreshRegistry({
      scanners: [scanner([repo("o/same")], false)],
      now: () => NOW,
      killSwitch: () => false,
      loadProjects: () => [],
      buildProfile: async () => prof,
      generate: okGen,
      writeDiff: async () => {},
    });
    expect(d.health.some((h) => h.source === "fake" && !h.healthy && h.error === "boom")).toBe(true);
  });

  it("builds a profile for an exact-match repo but none for a loosely matched one", async () => {
    const built: string[] = [];
    await refreshRegistry({
      scanners: [scanner([repo("o/same"), repo("juspay/neurolink-blog")])],
      now: () => NOW,
      killSwitch: () => false,
      loadProjects: () => [proj("same", { description: "d", path: "/work/same" }), proj("Neurolink")],
      buildProfile: async (r) => {
        built.push(r.name);
        return prof;
      },
      generate: okGen,
      writeDiff: async () => {},
    });
    expect(built).toEqual(["o/same"]);
  });

  it("suppresses retire and records a health line when a 120-day scan is unhealthy", async () => {
    const s: RepoScanner = {
      name: "flaky",
      async scan(_now, w): Promise<ScanReport> {
        return w === 120
          ? { source: "flaky", healthy: false, error: "down", repos: [] }
          : { source: "flaky", healthy: true, repos: [] };
      },
    };
    const d = await refreshRegistry({
      scanners: [s],
      now: () => NOW,
      killSwitch: () => false,
      loadProjects: () => [proj("Old", { path: "/gone/old" })],
      buildProfile: async () => prof,
      generate: okGen,
      writeDiff: async () => {},
    });
    expect(d.retire).toEqual([]);
    expect(d.health.find((h) => h.source === "retire")?.healthy).toBe(false);
  });

  it("does not generate an entry from an empty profile and records why", async () => {
    let calls = 0;
    const remoteOnly = repo("BZ/empty", { host: "bitbucket", localPath: undefined });
    const d = await refreshRegistry({
      scanners: [scanner([remoteOnly])],
      now: () => NOW,
      killSwitch: () => false,
      loadProjects: () => [],
      buildProfile: async () => ({ ...prof, name: "BZ/empty", purpose: "", stack: [], recentThemes: [] }),
      generate: async () => {
        calls++;
        return okGen();
      },
      writeDiff: async () => {},
    });
    expect(calls).toBe(0);
    expect(d.add).toEqual([]);
    expect(d.health).toContainEqual({ source: "generate:BZ/empty", healthy: false, error: "no local clone to read" });
  });

  it("adds a bitbucket repo without a path", async () => {
    const bb = repo("BZ/work", {
      host: "bitbucket",
      remote: "https://bitbucket.juspay.net/scm/bz/work.git",
      localPath: undefined,
    });
    const d = await refreshRegistry({
      scanners: [scanner([bb])],
      now: () => NOW,
      killSwitch: () => false,
      loadProjects: () => [],
      buildProfile: async () => ({ ...prof, name: "BZ/work" }),
      generate: okGen,
      writeDiff: async () => {},
    });
    expect(d.add.map((p) => p.name)).toEqual(["Work"]);
    expect(d.add[0].path).toBeUndefined();
  });
});

describe("refreshRegistry safety stops", () => {
  const prof: RepoProfile = {
    name: "x",
    purpose: "p",
    stack: [],
    rules: "",
    commands: {},
    recentThemes: [],
    defaultBranch: "main",
  };
  const fixed = (repos: ActiveRepo[]): RepoScanner => ({
    name: "fake",
    async scan(): Promise<ScanReport> {
      return { source: "fake", healthy: true, repos };
    },
  });

  it.each([
    "Request is prohibited by organization's policy",
    "Google Vertex AI Permission Denied",
    "provider returned HTTP 403 Forbidden",
  ])("stops at an organisation-policy refusal (%s) and writes no diff", async (msg) => {
    let calls = 0;
    const written: RegistryDiff[] = [];
    await expect(
      refreshRegistry({
        scanners: [fixed([repo("o/one"), repo("o/two"), repo("o/three")])],
        now: () => NOW,
        killSwitch: () => false,
        loadProjects: () => [],
        buildProfile: async () => prof,
        generate: async () => {
          calls++;
          throw new Error(msg);
        },
        writeDiff: async (d) => {
          written.push(d);
        },
      }),
    ).rejects.toThrow(/refused by organisation policy/);
    expect(calls).toBe(1);
    expect(written).toEqual([]);
  });

  it("stops between repos when the kill switch turns on, writing nothing", async () => {
    let calls = 0;
    let on = false;
    const written: RegistryDiff[] = [];
    await expect(
      refreshRegistry({
        scanners: [fixed([repo("o/one"), repo("o/two"), repo("o/three")])],
        now: () => NOW,
        killSwitch: () => on,
        loadProjects: () => [],
        buildProfile: async () => prof,
        generate: async () => {
          calls++;
          on = true;
          return { description: "d", keywords: [], facets: [] };
        },
        writeDiff: async (d) => {
          written.push(d);
        },
      }),
    ).rejects.toThrow(/kill switch/);
    expect(calls).toBe(1);
    expect(written).toEqual([]);
  });

  it("does not scan at all when the kill switch is already on", async () => {
    let scans = 0;
    await expect(
      refreshRegistry({
        scanners: [
          {
            name: "s",
            async scan(): Promise<ScanReport> {
              scans++;
              return { source: "s", healthy: true, repos: [] };
            },
          },
        ],
        now: () => NOW,
        killSwitch: () => true,
        loadProjects: () => [],
        buildProfile: async () => prof,
        generate: async () => ({}),
        writeDiff: async () => {},
      }),
    ).rejects.toThrow(/kill switch/);
    expect(scans).toBe(0);
  });

  it("reads projects.json before scanning, so a missing file fails first", async () => {
    let scans = 0;
    await expect(
      refreshRegistry({
        scanners: [
          {
            name: "s",
            async scan(): Promise<ScanReport> {
              scans++;
              return { source: "s", healthy: true, repos: [] };
            },
          },
        ],
        now: () => NOW,
        killSwitch: () => false,
        loadProjects: () => {
          throw new Error("ENOENT: projects.json");
        },
        buildProfile: async () => prof,
        generate: async () => ({}),
        writeDiff: async () => {},
      }),
    ).rejects.toThrow(/projects.json/);
    expect(scans).toBe(0);
  });
});

describe("refreshRegistry health", () => {
  const prof: RepoProfile = {
    name: "x",
    purpose: "p",
    stack: [],
    rules: "",
    commands: {},
    recentThemes: [],
    defaultBranch: "main",
  };

  it("carries scanner warnings into the diff and redacts secrets in errors and warnings", async () => {
    const ghToken = `${"ghp_"}AbCdEf0123456789`;
    const written: RegistryDiff[] = [];
    const d = await refreshRegistry({
      scanners: [
        {
          name: "a",
          async scan(): Promise<ScanReport> {
            return {
              source: "a",
              healthy: true,
              truncated: true,
              warnings: ["cut after 50 pages", `retry https://u:p4ssw0rd!@h.example/x`],
              repos: [],
            };
          },
        },
        {
          name: "b",
          async scan(): Promise<ScanReport> {
            return { source: "b", healthy: false, error: `HTTP 401 token ${ghToken}`, repos: [] };
          },
        },
        {
          name: "c",
          async scan(): Promise<ScanReport> {
            return { source: "c", healthy: true, repos: [repo("o/new")] };
          },
        },
      ],
      now: () => NOW,
      killSwitch: () => false,
      loadProjects: () => [],
      buildProfile: async () => prof,
      generate: async () => {
        throw new Error(`model down, key ${"AIza"}SyD-abc_123`);
      },
      writeDiff: async (x) => {
        written.push(x);
      },
    });
    const a = d.health.find((h) => h.source === "a");
    expect(a?.warnings?.[0]).toBe("cut after 50 pages");
    expect(a?.warnings).toHaveLength(2);
    const text = JSON.stringify(written);
    expect(text).not.toContain("p4ssw0rd");
    expect(text).not.toContain(ghToken);
    expect(text).not.toContain("SyD-abc_123");
    expect(RegistryDiffSchema.safeParse(written[0]).success).toBe(true);
  });

  it("review prints every warning of a source", () => {
    const text = reviewText({
      id: "abcd1234",
      createdAt: NOW.toISOString(),
      add: [],
      retire: [],
      reword: [],
      health: [{ source: "github", healthy: true, warnings: ["results for me cut at 1000", "second"] }],
    });
    expect(text).toContain("github: healthy, 2 warnings");
    expect(text).toContain("results for me cut at 1000");
    expect(text).toContain("second");
  });
});

describe("cli safety", () => {
  it("checks the kill switch for refresh and apply, not for review", () => {
    expect(() => assertKillSwitchOff("refresh", () => true)).toThrow(/kill switch/);
    expect(() => assertKillSwitchOff("apply", () => true)).toThrow(/kill switch/);
    expect(() => assertKillSwitchOff("review", () => true)).not.toThrow();
    expect(() => assertKillSwitchOff("refresh", () => false)).not.toThrow();
  });

  it("trims author patterns and refuses when none is usable", () => {
    expect(requireAuthorPatterns(["  Sachin  ", "", "   "])).toEqual(["Sachin"]);
    expect(() => requireAuthorPatterns(["  ", ""])).toThrow(/authorPatterns/);
    expect(() => requireAuthorPatterns([])).toThrow(/authorPatterns/);
  });

  it("fetches Bitbucket with a timeout and without following redirects", async () => {
    const seen: { url: string; init: RequestInit | undefined }[] = [];
    const fetchImpl = async (url: string | URL | Request, init?: RequestInit): Promise<Response> => {
      seen.push({ url: String(url), init });
      return new Response(JSON.stringify({ ok: 1 }), { status: 200 });
    };
    const rest = createBitbucketRest("https://bb.example.com", "tok-value-1234", fetchImpl);
    expect(await rest("/rest/api/1.0/x")).toEqual({ ok: 1 });
    expect(seen[0]?.url).toBe("https://bb.example.com/rest/api/1.0/x");
    expect(seen[0]?.init?.redirect).toBe("error");
    expect(seen[0]?.init?.signal).toBeInstanceOf(AbortSignal);
    const failing = createBitbucketRest(
      "https://bb.example.com",
      "tok-value-1234",
      async () => new Response("", { status: 500 }),
    );
    await expect(failing("/rest/api/1.0/x")).rejects.toThrow(/HTTP 500/);
  });

  it("reports an invalid BITBUCKET_BASE_URL as an unhealthy source, not a crash", async () => {
    const s = bitbucketScannerFromEnv({
      BITBUCKET_BASE_URL: "not a url",
      BITBUCKET_USERNAME: "me",
      BITBUCKET_TOKEN: "tok-value-1234",
    });
    const r = await s.scan(NOW);
    expect(r).toMatchObject({ source: "bitbucket", healthy: false, error: "BITBUCKET_BASE_URL is not a valid URL" });
  });

  it("names missing Bitbucket variables without their values", async () => {
    const r = await bitbucketScannerFromEnv({ BITBUCKET_USERNAME: "me" }).scan(NOW);
    expect(r.healthy).toBe(false);
    expect(r.error).toBe("BITBUCKET_BASE_URL, BITBUCKET_TOKEN not set");
  });
});

describe("github logins", () => {
  const search =
    (calls: string[][]) =>
    async (args: string[]): Promise<string> => {
      calls.push(args);
      if (args[1] === "user") return "fromgh\n";
      return JSON.stringify({ total_count: 0, items: [] });
    };

  it("searches the configured logins and never asks gh who is logged in", async () => {
    const calls: string[][] = [];
    const r = await githubScannerFor(["murdore", "sachiny09"], search(calls)).scan(NOW);
    expect(r.healthy).toBe(true);
    expect(calls.some((a) => a[1] === "user")).toBe(false);
    expect(calls.some((a) => a[1]?.includes("author:murdore"))).toBe(true);
    expect(calls.some((a) => a[1]?.includes("author:sachiny09"))).toBe(true);
  });

  it("falls back to the gh login when none is configured", async () => {
    const calls: string[][] = [];
    const r = await githubScannerFor([], search(calls)).scan(NOW);
    expect(r.healthy).toBe(true);
    expect(calls[0]).toEqual(["api", "user", "-q", ".login"]);
    expect(calls.some((a) => a[1]?.includes("author:fromgh"))).toBe(true);
  });

  it("is unhealthy with a clear message when no login can be found", async () => {
    const failing = await githubScannerFor([], async () => {
      throw new Error("gh api failed");
    }).scan(NOW);
    expect(failing.healthy).toBe(false);
    expect(failing.error).toMatch(/githubLogins/);
    const empty = await githubScannerFor(["  "], async (args) => (args[1] === "user" ? "\n" : "{}")).scan(NOW);
    expect(empty.healthy).toBe(false);
    expect(empty.error).toMatch(/githubLogins/);
  });
});

describe("cli helpers", () => {
  it("scan roots are the union of ~/Developer and policy paths, without duplicates", () => {
    expect(scanRoots("/h", [])).toEqual(["/h/Developer"]);
    expect(scanRoots("/h", ["/x/a", "/h/Developer", "/x/a"])).toEqual(["/h/Developer", "/x/a"]);
  });

  it("refuses a Bitbucket path that leaves the base origin", () => {
    const base = "https://bb.example.com";
    expect(resolveBitbucketUrl(base, "/rest/api/1.0/x?y=1")).toBe("https://bb.example.com/rest/api/1.0/x?y=1");
    expect(() => resolveBitbucketUrl(base, "https://evil.example.com/x")).toThrow(/outside/);
    expect(() => resolveBitbucketUrl(base, "//evil.example.com/x")).toThrow(/outside/);
  });

  it("keeps a path prefix in the Bitbucket base URL and still pins the origin", () => {
    for (const base of ["https://bb.example.com/bitbucket", "https://bb.example.com/bitbucket/"]) {
      expect(resolveBitbucketUrl(base, "/rest/api/1.0/x?y=1")).toBe(
        "https://bb.example.com/bitbucket/rest/api/1.0/x?y=1",
      );
      expect(() => resolveBitbucketUrl(base, "https://evil.example.com/x")).toThrow(/outside/);
      expect(() => resolveBitbucketUrl(base, "//evil.example.com/x")).toThrow(/outside/);
    }
  });

  it("RegistryDiffSchema rejects a diff missing fields", () => {
    expect(RegistryDiffSchema.safeParse({ id: "x" }).success).toBe(false);
  });
});

describe("registry apply CLI", () => {
  let dir: string;
  let projectsFile: string;
  let diffFile: string;
  const diff: RegistryDiff = {
    id: "abcd1234",
    createdAt: new Date(NOW.getTime() - 86_400_000).toISOString(),
    add: [proj("New")],
    retire: [],
    reword: [],
    health: [],
  };
  let events: AuditEvent[] = [];
  beforeEach(() => {
    events = [];
    dir = fs.mkdtempSync(path.join(os.tmpdir(), "reg-"));
    projectsFile = path.join(dir, "projects.json");
    diffFile = path.join(dir, "registry_diff.json");
    fs.writeFileSync(projectsFile, JSON.stringify([proj("Old")]));
    fs.writeFileSync(diffFile, JSON.stringify(diff));
  });
  afterEach(() => fs.rmSync(dir, { recursive: true, force: true }));
  const run = (id: string, accept: string[] | undefined) =>
    applyCommand({
      id,
      accept,
      projectsFile,
      diffFile,
      now: () => NOW,
      audit: async (e) => {
        events.push(e);
      },
    });

  it("writes one audit event naming the accepted entries and the backup", async () => {
    const res = await run("abcd1234", ["add:New"]);
    expect(events).toHaveLength(1);
    expect(events[0]?.kind).toBe("registry-apply");
    expect(events[0]?.detail).toContain("add:New");
    expect(events[0]?.detail).toContain(res.backup);
    expect(events[0]?.detail).toContain("abcd1234");
  });

  it("writes no audit event when the apply is refused", async () => {
    await expect(run("deadbeef", ["add:New"])).rejects.toThrow();
    expect(events).toEqual([]);
  });

  it("writes a mode 600 backup first, then the new projects file, leaving the diff untouched", async () => {
    const before = fs.readFileSync(diffFile, "utf8");
    const res = await run("abcd1234", ["add:New"]);
    const baks = fs.readdirSync(dir).filter((f) => f.startsWith("projects.json.bak-"));
    expect(baks).toHaveLength(1);
    expect(baks[0]).toContain("20261210T");
    expect(res.backup).toBe(path.join(dir, baks[0]));
    expect(fs.statSync(path.join(dir, baks[0])).mode & 0o777).toBe(0o600);
    expect(JSON.parse(fs.readFileSync(path.join(dir, baks[0]), "utf8"))).toEqual([proj("Old")]);
    expect(JSON.parse(fs.readFileSync(projectsFile, "utf8")).map((p: Project) => p.name)).toEqual(["Old", "New"]);
    expect(fs.readFileSync(diffFile, "utf8")).toBe(before);
  });

  it("refuses an unknown id, a missing --accept, and a stale diff, changing nothing", async () => {
    await expect(run("deadbeef", ["add:New"])).rejects.toThrow(/unknown|no diff/i);
    await expect(run("abcd1234", undefined)).rejects.toThrow(/--accept/);
    await expect(run("abcd1234", [])).rejects.toThrow(/--accept/);
    fs.writeFileSync(
      diffFile,
      JSON.stringify({
        ...diff,
        createdAt: new Date(NOW.getTime() - 8 * 86_400_000).toISOString(),
      }),
    );
    await expect(run("abcd1234", ["add:New"])).rejects.toThrow(/older than 7 days/);
    expect(fs.readdirSync(dir).filter((f) => f.includes(".bak-"))).toEqual([]);
    expect(JSON.parse(fs.readFileSync(projectsFile, "utf8"))).toEqual([proj("Old")]);
  });

  it("throws a clear error naming the file for a malformed diff", async () => {
    fs.writeFileSync(diffFile, JSON.stringify({ id: "abcd1234", createdAt: "x" }));
    await expect(run("abcd1234", ["add:New"])).rejects.toThrow(new RegExp(`${diffFile}.*invalid at add`));
    fs.writeFileSync(diffFile, "{nope");
    await expect(run("abcd1234", ["add:New"])).rejects.toThrow(/not valid JSON/);
  });

  it("refuses an accepted add whose project is invalid, leaving projects.json byte-identical", async () => {
    // Written directly: the schema would stop a bad entry at read, so the apply-time check is covered
    // by an entry that parses but whose result fails (a duplicate-name free list with an empty name edit).
    const bad: RegistryDiff = {
      ...diff,
      add: [],
      reword: [{ name: "Old", before: "a", after: "" }],
    };
    fs.writeFileSync(diffFile, JSON.stringify(bad));
    const before = fs.readFileSync(projectsFile);
    await expect(run("abcd1234", ["reword:Old"])).rejects.toThrow(/refusing to write projects.json/);
    expect(fs.readFileSync(projectsFile).equals(before)).toBe(true);
    expect(fs.readdirSync(dir).filter((f) => f.includes(".bak-"))).toEqual([]);
  });

  it("refuses a diff file whose add holds an invalid project", async () => {
    const bad = { ...diff, add: [{ name: "Bad", description: "" }] };
    fs.writeFileSync(diffFile, JSON.stringify(bad));
    const before = fs.readFileSync(projectsFile);
    await expect(run("abcd1234", ["add:Bad"])).rejects.toThrow(/invalid at add/);
    expect(fs.readFileSync(projectsFile).equals(before)).toBe(true);
  });

  it("review text names the entries and says which source is unhealthy", () => {
    const text = reviewText({
      ...diff,
      health: [
        {
          source: "bitbucket",
          healthy: false,
          error: "BITBUCKET_TOKEN not set",
        },
      ],
    });
    expect(text).toContain("abcd1234");
    expect(text).toContain("add: New");
    expect(text).toContain("bitbucket");
    expect(text).toContain("BITBUCKET_TOKEN not set");
    expect(text).toMatch(/retire proposals reflect the scan taken at .* not re-checked/);
  });
});

describe("isNoiseRepo", () => {
  it.each([
    ["juspay/pr-proof", "/Users/x/Developer/reports/svelte-ui-docs-home-preview/pr-proof"],
    ["juspay/published-proof", "/Users/x/Developer/reports/svelte-ui-dogfood-repairs-c5b4f40e/published-proof"],
    ["juspay/e2e-real", "/Users/x/Developer/temp/tara-local-real/e2e-real"],
    ["o/evidence-store", "/work/evidence-store"],
    ["o/x", "/work/node_modules/x"],
    ["o/x", "/work/.superpowers/x"],
    ["o/x", "/work/Worktrees/x"],
    ["o/app-worktree", "/work/app-worktree"],
    ["o/x", "/work/Fixtures/x"],
  ])("%s at %s is noise", (name, localPath) => {
    expect(isNoiseRepo(repo(name, { localPath }))).toBe(true);
  });

  it.each([
    ["juspay/dopamine", "/Users/x/Developer/temp/dopamine"],
    ["juspay/nimble", "/Users/x/Developer/Official/nimble"],
    ["juspay/svelte-ui-components", "/Users/x/Developer/temp/svelte-ui-components"],
    ["juspay/lighthouse", "/Users/x/Developer/temp/lighthouse-fork/lighthouse"],
    ["o/proofreader", "/work/proofreader"],
  ])("%s at %s is not noise", (name, localPath) => {
    expect(isNoiseRepo(repo(name, { localPath }))).toBe(false);
  });

  it("checks the name when there is no local path", () => {
    expect(isNoiseRepo(repo("o/sandbox-app", { localPath: undefined }))).toBe(true);
    expect(isNoiseRepo(repo("o/app", { localPath: undefined }))).toBe(false);
  });
});

describe("refreshRegistry noise, ignore, progress and timeout", () => {
  const prof: RepoProfile = {
    name: "o/new",
    purpose: "p",
    stack: [],
    rules: "",
    commands: {},
    recentThemes: [],
    defaultBranch: "main",
  };
  const good = async () => ({ description: "A thing. Improved by learnings about x.", keywords: [], facets: [] });
  function scan(repos: ActiveRepo[]): RepoScanner {
    return {
      name: "fake",
      async scan(): Promise<ScanReport> {
        return { source: "fake", healthy: true, repos };
      },
    };
  }
  function base(repos: ActiveRepo[], over: Record<string, unknown> = {}) {
    return {
      scanners: [scan(repos)],
      now: () => NOW,
      killSwitch: () => false,
      loadProjects: () => [] as Project[],
      buildProfile: async () => prof,
      generate: good,
      writeDiff: async () => undefined,
      ...over,
    };
  }

  it("skips noise repos before the model, but keeps them for retirement", async () => {
    const noise = repo("juspay/pr-proof", { localPath: "/r/reports/x/pr-proof" });
    const generate = vi.fn(good);
    const d = await refreshRegistry(
      base([noise, repo("o/real")], { generate, loadProjects: () => [proj("Old", { path: "/r/reports/x/pr-proof" })] }),
    );
    expect(d.add.map((p) => p.name)).toEqual(["Real"]);
    expect(generate).toHaveBeenCalledTimes(1);
    expect(d.retire).toEqual([]);
    const h = d.health.find((x) => x.source === "ignore");
    expect(h?.healthy).toBe(true);
    expect(h?.warnings?.[0]).toMatch(/skipped 1 ignored or noise repos: juspay\/pr-proof/);
  });

  it.each([["docmost"], ["DocMost"], ["juspay/docmost"], ["JUSPAY/Docmost"]])(
    "ignoreRepos entry %s drops juspay/docmost",
    async (entry) => {
      const generate = vi.fn(good);
      const d = await refreshRegistry(
        base([repo("juspay/docmost"), repo("o/real")], { generate, ignoreRepos: [entry] }),
      );
      expect(d.add.map((p) => p.name)).toEqual(["Real"]);
      expect(generate).toHaveBeenCalledTimes(1);
      expect(d.health.some((x) => x.source === "ignore")).toBe(true);
    },
  );

  it("matches ignore entries by full name, and non-matching entries do nothing", async () => {
    const d = await refreshRegistry(base([repo("o/real")], { ignoreRepos: ["o/real"] }));
    expect(d.add).toEqual([]);
    const d2 = await refreshRegistry(base([repo("o/real")], { ignoreRepos: ["doc", "other/real", "eal"] }));
    expect(d2.add.map((p) => p.name)).toEqual(["Real"]);
    expect(d2.health.some((x) => x.source === "ignore")).toBe(false);
  });

  it("lists at most 10 skipped names then says how many more", async () => {
    const many = Array.from({ length: 13 }, (_, i) => repo(`o/skip${i}`));
    const d = await refreshRegistry(base(many, { ignoreRepos: many.map((r) => r.name) }));
    const w = d.health.find((x) => x.source === "ignore")?.warnings?.[0] ?? "";
    expect(w).toContain("skipped 13 ignored or noise repos");
    expect(w).toContain("o/skip9");
    expect(w).not.toContain("o/skip10");
    expect(w).toMatch(/and 3 more/);
  });

  it("logs scan progress and per-repo model lines, first error line only", async () => {
    const lines: string[] = [];
    let n = 0;
    await refreshRegistry(
      base([repo("o/a"), repo("o/b")], {
        log: (l: string) => lines.push(l),
        generate: async () => {
          if (n++ === 1) throw new Error("kaboom\nsecret stack line");
          return good();
        },
      }),
    );
    const text = lines.join("\n");
    expect(lines.filter((l) => /scan/i.test(l)).length).toBeGreaterThanOrEqual(4);
    expect(text).toMatch(/\[1\/2\] o\/a: generating \(add candidate\)/);
    expect(text).toMatch(/\[1\/2\] o\/a: done in \d+s \(add\)/);
    expect(text).toMatch(/\[2\/2\] o\/b: skipped: .*kaboom/);
    expect(text).not.toContain("secret stack line");
  });

  it("times out a hung model call, records health, and continues", async () => {
    let calls = 0;
    const d = await refreshRegistry(
      base([repo("o/a"), repo("o/b")], {
        generateTimeoutMs: 50,
        generate: (): Promise<unknown> => (calls++ === 0 ? new Promise(() => undefined) : good()),
      }),
    );
    expect(d.add.map((p) => p.name)).toEqual(["B"]);
    const h = d.health.find((x) => x.source === "generate:o/a");
    expect(h).toMatchObject({ healthy: false, error: "model call timed out after 0.05 s" });
  });

  it("reports the default timeout as 180 s and leaves no timer after a call finishes", async () => {
    vi.useFakeTimers();
    try {
      await refreshRegistry(base([repo("o/a")]));
      expect(vi.getTimerCount()).toBe(0);
    } finally {
      vi.useRealTimers();
    }
  });
});

describe("registry refresh reads repo files confined (F-A3)", () => {
  let dir: string;
  beforeEach(() => {
    dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "reg-read-")));
  });
  afterEach(() => fs.rmSync(dir, { recursive: true, force: true }));

  it("reads an ordinary file", async () => {
    fs.writeFileSync(path.join(dir, "README.md"), "# Hello\n");
    expect(await repoFileReader(dir)("README.md")).toBe("# Hello\n");
  });

  it("does not follow a symlink that leaves the repo", async () => {
    const outside = fs.mkdtempSync(path.join(os.tmpdir(), "reg-out-"));
    try {
      fs.writeFileSync(path.join(outside, "hosts"), "OUTSIDE-SECRET\n");
      fs.symlinkSync(path.join(outside, "hosts"), path.join(dir, "CLAUDE.md"));
      fs.symlinkSync("/etc/hosts", path.join(dir, "README.md"));
      expect(await repoFileReader(dir)("CLAUDE.md")).toBeNull();
      expect(await repoFileReader(dir)("README.md")).toBeNull();
    } finally {
      fs.rmSync(outside, { recursive: true, force: true });
    }
  });

  it("does not hang on a FIFO", async () => {
    execFileSync("mkfifo", [path.join(dir, "CLAUDE.md")]);
    const t0 = Date.now();
    const out = await Promise.race([
      repoFileReader(dir)("CLAUDE.md"),
      new Promise((r) => setTimeout(() => r("HUNG"), 3000)),
    ]);
    expect(out).toBeNull();
    expect(Date.now() - t0).toBeLessThan(3000);
  });

  it("caps a huge file", async () => {
    fs.writeFileSync(path.join(dir, "README.md"), "x".repeat(5 * 1024 * 1024));
    const out = (await repoFileReader(dir)("README.md")) ?? "";
    expect(out.length).toBeGreaterThan(0);
    expect(out.length).toBeLessThan(300 * 1024);
  });

  it("returns null with no local path", async () => {
    expect(await repoFileReader(undefined)("README.md")).toBeNull();
  });
});
