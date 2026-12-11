import { execFileSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { applyCommand, reviewText, safeShutdown } from "../proposals/cli-registry-lib.js";
import { loadPolicy } from "../proposals/policy.js";
import type { RepoProfile } from "../proposals/profile.js";
import { redactSecrets } from "../proposals/redact.js";
import { diffRegistry, type RegistryDiff, refreshRegistry } from "../proposals/registry.js";
import type { ActiveRepo, ScanReport } from "../proposals/scanners/types.js";
import type { Project } from "../schemas/projects.js";

const NOW = new Date("2026-12-10T00:00:00Z");

function repo(name: string): ActiveRepo {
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
  };
}

function proj(name: string): Project {
  return { name, description: `${name} desc`, keywords: [], facets: [] };
}

describe("item 1: the URL credentials pattern is linear", () => {
  it.each(["a.a.a.", "a-a-a-"])("scrubs 100 KB of %s in under 2000 ms", (unit) => {
    const text = unit.repeat(Math.ceil(100_000 / unit.length));
    const t0 = performance.now();
    redactSecrets(text, { env: {} });
    expect(performance.now() - t0).toBeLessThan(2000);
  });

  it("still redacts a real URL credential", () => {
    const out = redactSecrets("fetch https://user:pass@host/x now", { env: {} });
    expect(out).toBe("fetch https://[redacted]@host/x now");
  });
});

describe("item 2: Basic and Bearer do not eat prose", () => {
  it.each(["Basic Authentication required", "basic information", "bearer token missing", "Bearer token missing"])(
    "leaves %s alone",
    (text) => {
      expect(redactSecrets(text, { env: {} })).toBe(text);
    },
  );

  it("redacts a Basic credential, any case", () => {
    for (const kw of ["Basic", "basic", "BASIC"]) {
      expect(redactSecrets(`Authorization: ${kw} dXNlcjpwYXNz`, { env: {} })).toBe("Authorization: [redacted]");
    }
    expect(redactSecrets("Authorization: Basic dXNlcjpwYXNzMTI=", { env: {} })).toBe("Authorization: [redacted]");
  });

  it("redacts a long Bearer token, any case", () => {
    const token = "abcdefghij0123456789ABCDEFGHIJ";
    expect(token).toHaveLength(30);
    expect(redactSecrets(`x Bearer ${token} y`, { env: {} })).toBe("x [redacted] y");
    expect(redactSecrets(`x BEARER ${token} y`, { env: {} })).toBe("x [redacted] y");
    expect(redactSecrets(`x bearer ${"abcdefghijklmnop"} y`, { env: {} })).toBe("x [redacted] y");
  });
});

describe("item 3: safeShutdown", () => {
  it("swallows a failing shutdown", async () => {
    await expect(
      safeShutdown(async () => {
        throw new Error("shutdown failed");
      }),
    ).resolves.toBeUndefined();
  });

  it("swallows a synchronous throw too", async () => {
    await expect(
      safeShutdown(() => {
        throw new Error("sync");
      }),
    ).resolves.toBeUndefined();
  });
});

describe("item 4: a failing audit does not fail a finished apply", () => {
  let dir: string;
  beforeEach(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), "carried-"));
    fs.writeFileSync(path.join(dir, "projects.json"), JSON.stringify([proj("Old")]));
    const diff: RegistryDiff = {
      id: "abcd1234",
      createdAt: new Date(NOW.getTime() - 86_400_000).toISOString(),
      add: [proj("New")],
      retire: [],
      reword: [],
      health: [],
    };
    fs.writeFileSync(path.join(dir, "diff.json"), JSON.stringify(diff));
  });
  afterEach(() => fs.rmSync(dir, { recursive: true, force: true }));

  it("returns success with a one-line warning, after the file changed", async () => {
    const res = await applyCommand({
      id: "abcd1234",
      accept: ["add:New"],
      projectsFile: path.join(dir, "projects.json"),
      diffFile: path.join(dir, "diff.json"),
      now: () => NOW,
      audit: async () => {
        throw new Error(`disk full ${"ghp_"}AbCdEf0123456789\nsecond line`);
      },
    });
    expect(JSON.parse(fs.readFileSync(path.join(dir, "projects.json"), "utf8"))).toHaveLength(2);
    expect(res.projects).toHaveLength(2);
    expect(res.auditWarning).toMatch(/audit/i);
    expect(res.auditWarning).toContain("disk full");
    expect(res.auditWarning).not.toContain("AbCdEf0123456789");
    expect(res.auditWarning).not.toContain("\n");
  });
});

describe("item 5: githubLogins entries", () => {
  const load = (logins: unknown) => loadPolicy(() => JSON.stringify({ githubLogins: logins }));
  it("accepts plain logins", () => {
    expect(load(["sachiny09", "a-b-1"]).githubLogins).toEqual(["sachiny09", "a-b-1"]);
  });
  it.each(["a b", "a/b", "a?b", "a&b", "", "x".repeat(40)])("rejects %j", (bad) => {
    expect(() => load([bad])).toThrow();
  });
});

describe("item 6: display name fallback", () => {
  const names = (r: ActiveRepo) =>
    diffRegistry([], [r], new Map([[r.name, proj(r.name)]]), NOW, [r]).add.map((p) => p.name);

  it("uses the basename without the org when it has no ASCII letters or digits", () => {
    expect(names(repo("org/项目"))).toEqual(["项目"]);
    expect(names(repo("org/项目-二"))).toEqual(["项目 二"]);
  });

  it("falls back to Repo plus six sha1 hex characters when nothing is left", () => {
    const sha = crypto.createHash("sha1").update("org/---").digest("hex").slice(0, 6);
    expect(names(repo("org/---"))).toEqual([`Repo ${sha}`]);
  });
});

describe("item 7: the To apply hint", () => {
  const base: RegistryDiff = {
    id: "abcd1234",
    createdAt: NOW.toISOString(),
    add: [],
    retire: [],
    reword: [],
    health: [],
  };
  const hintArg = (text: string): string => {
    const line = text.split("\n").find((l) => l.startsWith("To apply:")) ?? "";
    const prefix = "To apply: npm run registry:apply -- abcd1234 --accept ";
    expect(line.startsWith(prefix)).toBe(true);
    return line.slice(prefix.length);
  };
  // Only inert strings: the shell parses the argument and printf echoes it back.
  const viaShell = (arg: string): string => execFileSync("/bin/sh", ["-c", `printf %s ${arg}`], { encoding: "utf8" });

  it("quotes the accept list when an entry has spaces", () => {
    const text = reviewText({
      ...base,
      add: [proj("Svelte Ui Components")],
      reword: [{ name: "Breeze Nimble", before: "a", after: "b" }],
    });
    expect(hintArg(text)).toBe("'add:Svelte Ui Components,reword:Breeze Nimble'");
  });

  it("leaves a list of safe characters unquoted, exactly", () => {
    expect(hintArg(reviewText({ ...base, add: [proj("New"), proj("a_b-c.d")] }))).toBe("add:New,add:a_b-c.d");
  });

  it.each([
    "Pay $HOME",
    "tick `echo hi`",
    "a\\b",
    'say "hi"',
    "it's",
    "a;b",
    "a&b",
    "a|b",
    "a*b",
    "f(x)",
    "$(echo hi)",
    "many  spaces and 'both' \"kinds\"",
  ])("round-trips %j through a shell", (name) => {
    const d = { ...base, add: [proj(name), proj("Plain")], reword: [{ name: "Re word", before: "a", after: "b" }] };
    const arg = hintArg(reviewText(d));
    expect(viaShell(arg)).toBe(`add:${name},add:Plain,reword:Re word`);
  });

  it("round-trips a name with a metacharacter and no whitespace", () => {
    const arg = hintArg(reviewText({ ...base, add: [proj("a;b")] }));
    expect(arg).toBe("'add:a;b'");
    expect(viaShell(arg)).toBe("add:a;b");
  });

  it("leaves out entries with a comma and says so", () => {
    const text = reviewText({ ...base, add: [proj("A,B"), proj("Good")], retire: [{ name: "X,Y", reason: "r" }] });
    expect(hintArg(text)).toBe("add:Good");
    expect(text).toContain("2 entries with a comma in the name are not shown; apply them with a separate command");
  });

  it("adds no comma line when nothing was left out", () => {
    expect(reviewText({ ...base, add: [proj("Good")] })).not.toContain("with a comma");
  });
});

describe("item 8: 120-day warnings reach diff.health", () => {
  const prof: RepoProfile = {
    name: "x",
    purpose: "p",
    stack: [],
    rules: "",
    commands: {},
    recentThemes: [],
    defaultBranch: "main",
  };
  const run = (warn120: string[] | undefined) =>
    refreshRegistry({
      scanners: [
        {
          name: "fake",
          async scan(_now, w): Promise<ScanReport> {
            return {
              source: "fake",
              healthy: true,
              ...(w === 120 && warn120 ? { truncated: true, warnings: warn120 } : {}),
              repos: [],
            };
          },
        },
      ],
      now: () => NOW,
      killSwitch: () => false,
      loadProjects: () => [],
      buildProfile: async () => prof,
      generate: async () => ({}),
      writeDiff: async () => undefined,
    });

  it("adds a scan-120d entry with the warnings", async () => {
    const d = await run(["cut after 50 pages", `retry https://u:p4ssw0rd!@h.example/x`]);
    const h = d.health.find((x) => x.source === "scan-120d");
    expect(h?.healthy).toBe(true);
    expect(h?.warnings?.join("\n")).toContain("cut after 50 pages");
    expect(JSON.stringify(h)).not.toContain("p4ssw0rd");
  });

  it("adds no entry when the 120-day scan is clean", async () => {
    const d = await run(undefined);
    expect(d.health.find((x) => x.source === "scan-120d")).toBeUndefined();
  });
});

describe("safeShutdown time limit", () => {
  it("gives up on a shutdown that never finishes and leaves no timer behind", async () => {
    const t = Date.now();
    await safeShutdown(() => new Promise(() => undefined), 30);
    expect(Date.now() - t).toBeLessThan(2000);
    const timers = (process as unknown as { getActiveResourcesInfo(): string[] })
      .getActiveResourcesInfo()
      .filter((r) => r === "Timeout").length;
    await safeShutdown(async () => undefined, 60_000);
    const after = (process as unknown as { getActiveResourcesInfo(): string[] })
      .getActiveResourcesInfo()
      .filter((r) => r === "Timeout").length;
    expect(after).toBeLessThanOrEqual(timers);
  });
});
