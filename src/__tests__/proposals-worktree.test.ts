import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  checkoutState,
  closeWorktree,
  createWorktree,
  leftoverWorktree,
  proposalSlug,
  type WorktreeFs,
} from "../proposals/implement/worktree.js";

/**
 * Every test here runs against this in-memory filesystem. Nothing in this file may import `node:fs`,
 * create a temp directory or name a real path: on 2026-12-11 a mutated build of `worktree.ts`, driven by
 * a test that named the real home directory, deleted the owner's `.env` files. All paths below are
 * invented and live under `/fake`. The module can no longer delete anything.
 */
type Node = { kind: "dir" } | { kind: "file"; text: string } | { kind: "link"; target: string };

class FakeFs implements WorktreeFs {
  nodes = new Map<string, Node>([["/", { kind: "dir" }]]);

  mkdir(p: string): void {
    const parts = p.split("/").filter(Boolean);
    let cur = "";
    for (const part of parts) {
      cur += `/${part}`;
      if (!this.nodes.has(cur)) this.nodes.set(cur, { kind: "dir" });
    }
  }
  write(p: string, text = "SECRET=1"): void {
    this.mkdir(path.posix.dirname(p));
    this.nodes.set(p, { kind: "file", text });
  }
  link(p: string, target: string): void {
    this.mkdir(path.posix.dirname(p));
    this.nodes.set(p, { kind: "link", target });
  }
  has(p: string): boolean {
    return this.nodes.has(p);
  }

  exists = (p: string) => this.nodes.has(p);
  realpathSync = (p: string): string => {
    let cur = "";
    for (const part of path.posix.normalize(p).split("/").filter(Boolean)) {
      cur += `/${part}`;
      const n = this.nodes.get(cur);
      if (!n) throw new Error(`ENOENT: ${p}`);
      if (n.kind === "link") cur = this.realpathSync(n.target);
    }
    return cur || "/";
  };
  isDirectory = (p: string): boolean => {
    const n = this.nodes.get(p);
    if (!n) throw new Error(`ENOENT: ${p}`);
    return n.kind === "dir";
  };
}

const BASE = "/fake/home/owner/dev";
const REPO = `${BASE}/repo`;
const wtPath = (slug: string) => `${BASE}/feat/${slug}`;

/** A fresh machine: the owner's home with secrets in it, and the repository with its own `.env`. */
function machine(): FakeFs {
  const f = new FakeFs();
  f.mkdir(`${REPO}/.git/worktrees`);
  f.write(`${REPO}/.env`, "OWNER_SECRET=1");
  f.write("/fake/home/owner/.env", "HOME_SECRET=1");
  f.write("/fake/home/owner/other-project/.env", "OTHER_SECRET=1");
  return f;
}

/** What `workforge create` leaves behind: a linked worktree with the owner's env files copied in. */
function plantWorktree(
  f: FakeFs,
  slug: string,
  opts: { gitMarker?: "file" | "dir" | "none" | "foreign" } = {},
): string {
  const wt = wtPath(slug);
  f.mkdir(`${wt}/apps/x`);
  const marker = opts.gitMarker ?? "file";
  if (marker === "file") f.write(`${wt}/.git`, `gitdir: ${REPO}/.git/worktrees/${slug}\n`);
  if (marker === "foreign") f.write(`${wt}/.git`, "gitdir: /fake/home/owner/other-project/.git/worktrees/x\n");
  if (marker === "dir") f.mkdir(`${wt}/.git`);
  for (const rel of [".env", ".env.local", ".envrc", "apps/x/.env", ".env.example", ".env.sample", ".env.template"]) {
    f.write(`${wt}/${rel}`);
  }
  f.write(`${wt}/node_modules/p/.env`);
  f.write(`${wt}/keep.txt`, "keep");
  return wt;
}

type Call = [string, string[]];
type RunOpts = { branch?: string; plant?: boolean; reportPath?: string; failCreate?: boolean };

function fakeRun(f: FakeFs, calls: Call[], opts: RunOpts = {}) {
  return async (cwd: string, args: string[]): Promise<string> => {
    calls.push([cwd, args]);
    if (args[0] === "workforge" && args[1] === "create") {
      if (opts.failCreate) throw new Error(`boom ghp_abcdefghijklmnopqrstuvwxyz0123 ${"x".repeat(1000)}`);
      if (opts.plant !== false) plantWorktree(f, args[5] as string);
      return "";
    }
    if (args[0] === "git" && args[1] === "worktree") {
      const slug = (calls.find((c) => c[1][1] === "create") as Call)[1][5] as string;
      const reported = opts.reportPath ?? wtPath(slug);
      return `worktree ${REPO}\nHEAD abc\nbranch refs/heads/main\n\nworktree ${reported}\nHEAD abc\nbranch refs/heads/${opts.branch ?? `feat/${slug}`}\n`;
    }
    return "";
  };
}

describe("proposalSlug", () => {
  it("slugs ids safely, bounded and collision-proof", () => {
    const a = proposalSlug("My Proposal/../ID 1");
    expect(a).toMatch(/^proposal-[a-z0-9-]+$/);
    expect(a.length).toBeLessThanOrEqual(40);
    expect(proposalSlug("a b")).not.toBe(proposalSlug("a-b"));
    expect(proposalSlug("x".repeat(500)).length).toBeLessThanOrEqual(40);
    expect(proposalSlug("!!!")).toMatch(/^proposal-[0-9a-f]{8}$/);
  });
});

describe("createWorktree", () => {
  it("calls workforge with argv, returns the worktree and leaves every file in place", async () => {
    const f = machine();
    const calls: Call[] = [];
    const r = await createWorktree({ repoPath: REPO, proposalId: "P One", run: fakeRun(f, calls), fs: f });
    const slug = proposalSlug("P One");
    expect(calls[0]).toEqual([REPO, ["workforge", "create", "-t", "feat", "-n", slug, "-y"]]);
    expect(r).toEqual({ path: wtPath(slug), branch: `feat/${slug}` });
    for (const kept of [".env", ".env.local", "apps/x/.env", ".env.example", "keep.txt", ".git"]) {
      expect(f.has(`${r.path}/${kept}`), kept).toBe(true);
    }
  });

  it("forks from the given base branch and refuses one that could pass for an option", async () => {
    const f = machine();
    const calls: Call[] = [];
    await createWorktree({ repoPath: REPO, proposalId: "p", baseBranch: "release", run: fakeRun(f, calls), fs: f });
    expect(calls[0]?.[1].slice(-2)).toEqual(["-b", "release"]);
    await expect(
      createWorktree({ repoPath: REPO, proposalId: "q", baseBranch: "--force", run: fakeRun(f, calls), fs: f }),
    ).rejects.toThrow(/base branch/);
  });

  it("refuses to reuse a folder that existed before it ran ", async () => {
    const f = machine();
    plantWorktree(f, proposalSlug("p"));
    const calls: Call[] = [];
    await expect(createWorktree({ repoPath: REPO, proposalId: "p", run: fakeRun(f, calls), fs: f })).rejects.toThrow(
      /already exists/,
    );
    expect(calls).toEqual([]);
  });

  it.each([
    ["the home directory", "/fake/home/owner"],
    ["the repository", REPO],
    ["another project", "/fake/home/owner/other-project"],
  ])("rejects a tool that reports %s as the worktree", async (_n, reported) => {
    const f = machine();
    const run = fakeRun(f, [], { reportPath: reported });
    await expect(createWorktree({ repoPath: REPO, proposalId: "p", run, fs: f })).rejects.toThrow(/path check failed/);
  });

  it("rejects a missing worktree, a wrong branch and a worktree that is a link", async () => {
    const f = machine();
    await expect(
      createWorktree({ repoPath: REPO, proposalId: "p", run: fakeRun(f, [], { plant: false }), fs: f }),
    ).rejects.toThrow();
    const g = machine();
    await expect(
      createWorktree({ repoPath: REPO, proposalId: "p", run: fakeRun(g, [], { branch: "main" }), fs: g }),
    ).rejects.toThrow();
    const h = machine();
    const slug = proposalSlug("p");
    const linked = async (_cwd: string, args: string[]) => {
      if (args[1] === "create") h.link(wtPath(slug), "/fake/home/owner");
      return args[0] === "git" ? `worktree ${wtPath(slug)}\nHEAD a\nbranch refs/heads/feat/${slug}\n` : "";
    };
    await expect(createWorktree({ repoPath: REPO, proposalId: "p", run: linked, fs: h })).rejects.toThrow();
  });

  it("throws redacted and capped on a workforge failure", async () => {
    const f = machine();
    const e = await createWorktree({
      repoPath: REPO,
      proposalId: "p",
      run: fakeRun(f, [], { failCreate: true }),
      fs: f,
    }).then(
      () => new Error("did not throw"),
      (x: Error) => x,
    );
    expect(e.message).not.toContain("ghp_abcdefghijklmnopqrstuvwxyz0123");
    expect(e.message.length).toBeLessThan(400);
  });
});

describe("leftoverWorktree and checkoutState", () => {
  it("finds the kept worktree of a proposal", () => {
    const f = machine();
    expect(leftoverWorktree(REPO, "p", f)).toBeNull();
    const at = plantWorktree(f, proposalSlug("p"));
    expect(leftoverWorktree(REPO, "p", f)).toBe(at);
  });

  it("reports changed, hidden and untracked files, and leaves out copied env files", async () => {
    const out: Record<string, string> = {
      "rev-parse": "sha\n",
      status: " M src/a.ts\0?? new file.ts\0?? .env\0?? apps/x/.env.local\0",
      "ls-files": "H src/a.ts\0h src/hidden.ts\0S src/skipped.ts\0",
    };
    const run = async (_cwd: string, args: string[]) => out[args.find((a) => Object.hasOwn(out, a)) ?? ""] ?? "";
    expect(await checkoutState("/fake/dev/feat/x", run)).toEqual({
      head: "sha",
      changed: ["src/a.ts", "src/hidden.ts", "src/skipped.ts"],
      untracked: ["new file.ts"],
    });
  });
});

describe("closeWorktree", () => {
  const branchOk = "feat/proposal-x-12345678";
  function closer(wt: string, branch: string, calls: Call[], fail = false) {
    return async (cwd: string, args: string[]) => {
      calls.push([cwd, args]);
      if (args[0] === "git")
        return `worktree ${REPO}\nHEAD a\nbranch refs/heads/main\n\nworktree ${wt}\nHEAD a\nbranch refs/heads/${branch}\n`;
      if (fail) throw new Error("close failed ghp_abcdefghijklmnopqrstuvwxyz0123");
      return "";
    };
  }
  function setup() {
    const f = machine();
    const wt = plantWorktree(f, "proposal-x-12345678");
    return { f, wt };
  }

  it("closes a linked proposal worktree with -s so .env is never synced back", async () => {
    const { f, wt } = setup();
    const calls: Call[] = [];
    await closeWorktree(wt, closer(wt, branchOk, calls), f);
    expect(calls[1]).toEqual([path.dirname(wt), ["workforge", "close", wt, "-s", "-y"]]);
  });

  it("refuses anything that is not a linked proposal worktree", async () => {
    const { f, wt } = setup();
    await expect(closeWorktree(wt, closer(wt, "feat/mine", []), f)).rejects.toThrow(/not a proposal/);
    await expect(closeWorktree(wt, closer(wt, "main", []), f)).rejects.toThrow();
    await expect(closeWorktree(REPO, closer(wt, branchOk, []), f)).rejects.toThrow(/main worktree/);
    await expect(closeWorktree("rel/path", closer(wt, branchOk, []), f)).rejects.toThrow(/absolute/);
    await expect(closeWorktree(BASE, closer(wt, branchOk, []), f)).rejects.toThrow(/not a worktree/);
    const e = await closeWorktree(wt, closer(wt, branchOk, [], true), f).then(
      () => new Error("did not throw"),
      (x: Error) => x,
    );
    expect(e.message).toMatch(/workforge close failed/);
    expect(e.message).not.toContain("ghp_abcdefghijklmnopqrstuvwxyz0123");
  });

  it("closes the first linked worktree when the main checkout is detached", async () => {
    const { f, wt } = setup();
    const calls: Call[] = [];
    await closeWorktree(
      wt,
      async (cwd, args) => {
        calls.push([cwd, args]);
        return args[0] === "git"
          ? `worktree ${REPO}\nHEAD a\ndetached\n\nworktree ${wt}\nHEAD a\nbranch refs/heads/${branchOk}\n`
          : "";
      },
      f,
    );
    expect(calls).toHaveLength(2);
  });

  it("does not mistake a folder for a worktree whose name only adds a space", async () => {
    const { f, wt } = setup();
    f.mkdir(`${wt} `);
    const calls: Call[] = [];
    await expect(closeWorktree(wt, closer(`${wt} `, branchOk, calls), f)).rejects.toThrow(/not a worktree/);
    expect(calls).toHaveLength(1);
  });
});
