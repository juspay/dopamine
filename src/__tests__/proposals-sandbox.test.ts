import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { defaultRunGit } from "../proposals/git.js";
import { CLONE_TIMEOUT_MS, createReadOnlyTools, prepareClone, ToolDenied } from "../proposals/sandbox.js";

let tmp: string;
let repo: string;
let outside: string;

const ID = [
  "-c",
  "core.hooksPath=/dev/null",
  "-c",
  "user.name=t",
  "-c",
  "user.email=t@example.invalid",
  "-c",
  "commit.gpgsign=false",
];

function write(rel: string, content: string | Buffer): void {
  const p = path.join(repo, rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, content);
}

async function commitAll(dir: string, msg: string): Promise<void> {
  await defaultRunGit(dir, ["add", "-A", "-f"]);
  await defaultRunGit(dir, [...ID, "commit", "-q", "-m", msg]);
}

const denied = async (p: Promise<unknown>) => {
  const e = await p.catch((x: unknown) => x);
  expect(e).toBeInstanceOf(ToolDenied);
  expect((e as ToolDenied).code).toBe("denied");
  return e as ToolDenied;
};

beforeAll(async () => {
  tmp = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "sandbox-")));
  repo = path.join(tmp, "repo");
  outside = path.join(tmp, "outside");
  fs.mkdirSync(repo);
  fs.mkdirSync(outside);
  fs.writeFileSync(path.join(outside, "secret.txt"), "outside-secret");
  await defaultRunGit(repo, ["init", "-q", "-b", "main"]);
  write("src/a.ts", "line1\nline2\nline3\nline4\nNeedle here\n");
  write("README.md", "hello\n");
  write(".env", "TOPSECRETVALUE=abc123\n");
  write(".env.local", "x=1\n");
  write("node_modules/dep/index.js", "needle in tracked node_modules\n");
  write("bin.dat", Buffer.from([1, 2, 0, 3]));
  write("big.txt", `${"x".repeat(300 * 1024)}\n`);
  write("many.txt", Array.from({ length: 150 }, (_, i) => `hit ${i}`).join("\n"));
  for (const n of ["many2.txt", "many3.txt"]) write(n, Array.from({ length: 150 }, (_, i) => `hit ${i}`).join("\n"));
  write("long.txt", `needle ${"y".repeat(500)}\n`);
  write("-dash.txt", "a -v literal\n");
  write("src/.env", "NESTEDSECRET=zzz\n");
  write("src/config.json", "{}\n");
  write("docs/secrets-overview.md", "ok\n");
  write("notes.asc", "kept\n");
  fs.symlinkSync(outside, path.join(repo, "link-out"));
  fs.symlinkSync(path.join(outside, "secret.txt"), path.join(repo, "link-file"));
  fs.symlinkSync(path.join(repo, "README.md"), path.join(repo, "link-in"));
  fs.symlinkSync(path.join(repo, ".env"), path.join(repo, "link-env"));
  await commitAll(repo, "init");
  write("untracked-nm/x", "needle untracked\n");
  fs.mkdirSync(path.join(repo, "node_modules/other"), { recursive: true });
  fs.writeFileSync(path.join(repo, "node_modules/other/u.js"), "needle untracked nm\n");
});

afterAll(() => fs.rmSync(tmp, { recursive: true, force: true }));

describe("readFile confinement", { timeout: 60_000 }, () => {
  it("denies traversal, absolute, backslash and NUL paths", async () => {
    const t = createReadOnlyTools(repo);
    await expect(t.readFile("../../etc/passwd")).rejects.toBeInstanceOf(ToolDenied);
    await expect(t.readFile("src/../../x")).rejects.toBeInstanceOf(ToolDenied);
    await expect(t.readFile("/etc/passwd")).rejects.toBeInstanceOf(ToolDenied);
    await expect(t.readFile("src\\a.ts")).rejects.toBeInstanceOf(ToolDenied);
    await expect(t.readFile("src/a.ts\0.png")).rejects.toBeInstanceOf(ToolDenied);
  });

  it("refuses symlinks that leave the root, allows ones that stay inside", async () => {
    const t = createReadOnlyTools(repo);
    const e = await denied(t.readFile("link-file"));
    expect(e.message).not.toContain(tmp);
    await denied(t.readFile("link-out/secret.txt"));
    await denied(t.listDir("link-out"));
    expect(await t.readFile("link-in")).toBe("hello\n");
    await denied(t.readFile("link-env"));
  });

  it.each([
    ".env",
    ".env.local",
    "ENV/.ENV.production",
    "a/server.pem",
    "k.key",
    "x.p12",
    "x.pfx",
    "x.keystore",
    "x.jks",
    "id_rsa",
    "id_rsa.pub",
    "id_ed25519",
    "id_ecdsa",
    "credentials.json",
    "terraform.tfstate",
    ".npmrc",
    ".netrc",
    ".pgpass",
    "secrets.yml",
    "my.secret",
    "service-account-prod.json",
    ".git/config",
    "sub/.git/HEAD",
    ".GIT/config",
    ".git-credentials",
    ".envrc",
    ".env-x",
    ".env_x",
    "k.p8",
    "k.ppk",
    "id_dsa",
    ".pypirc",
    ".dockercfg",
    ".htpasswd",
    "prod.tfvars",
    "terraform.tfstate.backup",
    "a.tfstate.1",
    "db.kdbx",
    "kubeconfig",
    "kubeconfig-prod",
    ".yarnrc",
    ".yarnrc.yml",
    ".ssh/config",
    ".aws/credentials-x",
    ".gnupg/pubring",
    "secrets/a.txt",
    ".secrets/a.txt",
    ".docker/config.json",
    ".kube/config",
    ".kube/cache/x",
    ".terraformrc",
  ])("denies %s", async (rel) => {
    const e = await denied(createReadOnlyTools(repo).readFile(rel));
    expect(e.message).not.toContain(tmp);
  });

  it("reports missing files without absolute paths", async () => {
    const e = await createReadOnlyTools(repo)
      .readFile("nope.txt")
      .catch((x: unknown) => x);
    expect(e).toBeInstanceOf(Error);
    const msg = (e as Error).message;
    expect(msg).toContain("nope.txt");
    expect(msg).not.toContain(tmp);
  });
});

describe("readFile content", { timeout: 60_000 }, () => {
  it("caps at 200 KB with a truncation line", async () => {
    const out = await createReadOnlyTools(repo).readFile("big.txt");
    expect(out.length).toBeLessThan(200 * 1024 + 200);
    expect(out).toContain(`[truncated: file is ${300 * 1024 + 1} bytes]`);
  });

  it("refuses binary files", async () => {
    await expect(createReadOnlyTools(repo).readFile("bin.dat")).rejects.toThrow(/binary/i);
  });

  it("supports 1-based inclusive line ranges", async () => {
    const t = createReadOnlyTools(repo);
    expect(await t.readFile("src/a.ts", 2, 3)).toBe("line2\nline3");
    expect(await t.readFile("src/a.ts", 4)).toBe("line4\nNeedle here");
    expect(await t.readFile("src/a.ts", 1, 999)).toBe("line1\nline2\nline3\nline4\nNeedle here");
    await expect(t.readFile("src/a.ts", 3, 2)).rejects.toThrow(/endLine/);
    await expect(t.readFile("src/a.ts", 0)).rejects.toThrow(/startLine/);
    await expect(t.readFile("src/a.ts", 1.5)).rejects.toThrow(/startLine/);
  });

  it("refuses to read a directory", async () => {
    await expect(createReadOnlyTools(repo).readFile("src")).rejects.toThrow(/not a file/);
  });
});

describe("tracked denied file in a normal directory", { timeout: 60_000 }, () => {
  it("readFile refuses, listDir omits, search finds nothing", async () => {
    const t = createReadOnlyTools(repo);
    await denied(t.readFile("src/.env"));
    expect(await t.listDir("src")).not.toContain(".env");
    expect(await t.listDir("src")).toContain("a.ts");
    expect(await t.search("NESTEDSECRET")).toEqual([]);
  });

  it("does not over-deny near-miss names", async () => {
    const t = createReadOnlyTools(repo);
    expect(await t.readFile("docs/secrets-overview.md")).toBe("ok\n");
    expect(await t.readFile("notes.asc")).toBe("kept\n");
    expect(await t.readFile("src/config.json")).toBe("{}\n");
  });
});

describe("listDir", { timeout: 60_000 }, () => {
  it("lists sorted, marks dirs, omits denied and escaping entries", async () => {
    const out = await createReadOnlyTools(repo).listDir(".");
    expect(out).toContain("src/");
    expect(out).toContain("README.md");
    expect(out).toContain("link-in");
    expect(out).not.toContain(".env");
    expect(out).not.toContain(".env.local");
    expect(out).not.toContain(".git/");
    expect(out).not.toContain("link-out/");
    expect(out).not.toContain("link-file");
    expect(out).not.toContain("link-env");
    expect(out).toEqual([...out].sort());
  });

  it("replaces control characters in names", async () => {
    const d = path.join(tmp, "ctl");
    fs.mkdirSync(d);
    fs.writeFileSync(path.join(d, "a\nb"), "");
    expect(await createReadOnlyTools(d).listDir(".")).toEqual(["a?b"]);
  });

  it("escapes C1 controls and bidi overrides in names", async () => {
    const d = path.join(tmp, "uni");
    fs.mkdirSync(d);
    for (const n of ["a\u0085b", "c\u202ed", "e\u2066f", "g\u200eh"]) fs.writeFileSync(path.join(d, n), "");
    expect(await createReadOnlyTools(d).listDir(".")).toEqual(["a?b", "c?d", "e?f", "g?h"]);
  });

  it("does not leak the root path when the root is missing", async () => {
    const e = await createReadOnlyTools(path.join(tmp, "no-such-root-dir"))
      .readFile("a.txt")
      .catch((x: unknown) => x);
    expect(e).toBeInstanceOf(Error);
    expect((e as Error).message).not.toContain(tmp);
  });

  it("denies a denied directory and caps at 500 entries", async () => {
    const t = createReadOnlyTools(repo);
    await denied(t.listDir(".git"));
    const big = path.join(tmp, "bigdir");
    fs.mkdirSync(big);
    for (let i = 0; i < 600; i++) fs.writeFileSync(path.join(big, `f${String(i).padStart(3, "0")}`), "");
    const out = await createReadOnlyTools(big).listDir(".");
    expect(out.length).toBeLessThanOrEqual(500);
    expect(out[out.length - 1]).toMatch(/truncated/);
  });
});

describe("search", { timeout: 60_000 }, () => {
  it("finds tracked hits, skips node_modules and untracked files", async () => {
    const hits = await createReadOnlyTools(repo).search("NEEDLE");
    const files = hits.map((h) => h.file);
    expect(files).toContain("src/a.ts");
    expect(files).toContain("long.txt");
    expect(files.some((f) => f.includes("node_modules"))).toBe(false);
    expect(files.some((f) => f.includes("untracked"))).toBe(false);
    const a = hits.find((h) => h.file === "src/a.ts");
    expect(a).toEqual({ file: "src/a.ts", line: 5, text: "Needle here" });
  });

  it("returns an empty list for no matches", async () => {
    expect(await createReadOnlyTools(repo).search("zzz-no-such-string")).toEqual([]);
  });

  it("never returns hits from denied files", async () => {
    const t = createReadOnlyTools(repo);
    expect(await t.search("TOPSECRETVALUE")).toEqual([]);
    expect((await t.search("x=1")).some((h) => h.file.startsWith(".env"))).toBe(false);
  });

  it("caps hits at 100 with a marker and cuts long lines at 300 chars", async () => {
    const t = createReadOnlyTools(repo);
    const single = await t.search("hit ", "many.txt");
    expect(single).toHaveLength(51);
    expect(single[50]?.text).toMatch(/truncated/);
    const hits = await t.search("hit ", "many*.txt");
    expect(hits).toHaveLength(101);
    expect(hits[100]).toEqual({ file: "", line: 0, text: "[truncated: more matches exist]" });
    const long = await t.search("needle yyy", "long.txt");
    expect(long[0]?.text.length).toBe(300);
  });

  it("applies a glob and rejects unsafe globs and patterns", async () => {
    const t = createReadOnlyTools(repo);
    expect((await t.search("needle", "src/*.ts")).map((h) => h.file)).toEqual(["src/a.ts"]);
    await expect(t.search("needle", ":(top)x")).rejects.toThrow(/glob/);
    await expect(t.search("needle", "a b")).rejects.toThrow(/glob/);
    await expect(t.search("needle", "-x")).rejects.toThrow(/glob/);
    await expect(t.search("")).rejects.toThrow(/pattern/);
    await expect(t.search("a".repeat(201))).rejects.toThrow(/pattern/);
    await expect(t.search("a\nb")).rejects.toThrow(/pattern/);
  });

  it("caps a real-git search that matches more than 100 lines", async () => {
    const hits = await createReadOnlyTools(repo).search("hit ", "many*.txt");
    expect(hits).toHaveLength(101);
    expect(hits[100]?.text).toMatch(/truncated/);
  });

  it("treats exit code 1 as no matches and other failures as errors", async () => {
    const noMatch = async () => {
      throw Object.assign(new Error("whatever text"), { code: 1 });
    };
    expect(await createReadOnlyTools(repo, noMatch).search("x")).toEqual([]);
    const other = async () => {
      throw Object.assign(new Error("fatal: boom in /abs/path"), { code: 128 });
    };
    const e = await createReadOnlyTools(repo, other)
      .search("x")
      .catch((x: unknown) => x);
    expect((e as Error).message).not.toContain("/abs");
    // a code-1 style message with stderr text must not be mistaken: only the code decides
    const textOnly = async () => {
      throw new Error("Command failed: git grep\n");
    };
    await expect(createReadOnlyTools(repo, textOnly).search("x")).rejects.toThrow();
  });

  it("returns capped hits from partial output when the buffer overflows", async () => {
    const line = (i: number) => `f.txt\0${i}\0text ${i}\n`;
    const partial = Array.from({ length: 20 }, (_, i) => line(i + 1)).join("") + "f.txt\0 21\0cut";
    const overflow = async () => {
      throw Object.assign(new Error("maxBuffer exceeded"), {
        code: "ERR_CHILD_PROCESS_STDIO_MAXBUFFER",
        stdout: partial,
      });
    };
    const hits = await createReadOnlyTools(repo, overflow).search("x");
    expect(hits).toHaveLength(21);
    expect(hits[20]).toEqual({ file: "", line: 0, text: "[truncated: more matches exist]" });
    expect(hits[0]).toEqual({ file: "f.txt", line: 1, text: "text 1" });
  });

  it("pins git to the root with --git-dir/--work-tree and bounds output", async () => {
    let seen: string[] = [];
    let opts: unknown;
    const spy = async (_cwd: string, args: string[], o?: unknown) => {
      seen = args;
      opts = o;
      return "";
    };
    await createReadOnlyTools(repo, spy).search("needle");
    expect(seen.slice(0, 4)).toEqual(["--git-dir", path.join(repo, ".git"), "--work-tree", repo]);
    expect(seen).toContain("-m");
    expect((opts as { maxBuffer: number }).maxBuffer).toBe(8 * 1024 * 1024);
  });

  it("passes bounded denylist pathspec excludes to git", async () => {
    let seen: string[] = [];
    const spy = async (_c: string, args: string[]) => {
      seen = args;
      return "";
    };
    await createReadOnlyTools(repo, spy).search("x");
    const ex = seen.filter((a) => a.startsWith(":(exclude,icase,glob)"));
    expect(ex.length).toBeGreaterThan(20);
    expect(ex.length).toBeLessThan(80);
    expect(seen).toContain("core.fsmonitor=false");
    for (const want of [
      "**/.env*/**",
      "**/credentials*/**",
      "**/secrets/**",
      "**/.env*",
      "**/*.pem",
      "**/id_rsa*",
      "**/.git/**",
      "**/.ssh/**",
      "**/*.tfstate*",
    ]) {
      expect(ex).toContain(`:(exclude,icase,glob)${want}`);
    }
  });

  it("a denied file with 100,000 matching lines hides no real hit and adds no marker", async () => {
    const d = path.join(tmp, "flood");
    fs.mkdirSync(d);
    await defaultRunGit(d, ["init", "-q", "-b", "main"]);
    fs.writeFileSync(path.join(d, ".env.prod"), "floodmatch\n".repeat(100_000));
    fs.writeFileSync(path.join(d, "real.txt"), "floodmatch real\n");
    await commitAll(d, "flood");
    const hits = await createReadOnlyTools(d).search("floodmatch");
    expect(hits).toEqual([{ file: "real.txt", line: 1, text: "floodmatch real" }]);
  });

  it("treats a pattern starting with a dash literally", async () => {
    const hits = await createReadOnlyTools(repo).search("-v literal");
    expect(hits.map((h) => h.file)).toEqual(["-dash.txt"]);
  });
});

describe("prepareClone", { timeout: 60_000 }, () => {
  let base: string;
  let src: string;

  beforeAll(async () => {
    base = path.join(tmp, "clones");
    fs.mkdirSync(base, { recursive: true });
    fs.writeFileSync(path.join(base, ".dopamine-clone-base"), "");
    src = path.join(tmp, "src-repo");
    fs.mkdirSync(src);
    await defaultRunGit(src, ["init", "-q", "-b", "main"]);
    fs.writeFileSync(path.join(src, "one.txt"), "1\n");
    await commitAll(src, "one");
    fs.writeFileSync(path.join(src, "uncommitted.txt"), "dirty\n");
  });

  it("clones committed code only and returns the full HEAD sha", async () => {
    const dir = path.join(base, "a");
    const r = await prepareClone({ path: src, branch: "main" }, dir, defaultRunGit, base);
    expect(r.root).toBe(dir);
    expect(r.head).toMatch(/^[0-9a-f]{40}$/);
    expect(fs.existsSync(path.join(dir, "one.txt"))).toBe(true);
    expect(fs.existsSync(path.join(dir, "uncommitted.txt"))).toBe(false);
  });

  it("updates an existing clone in place", async () => {
    const dir = path.join(base, "upd");
    const first = await prepareClone({ path: src, branch: "main" }, dir, defaultRunGit, base);
    fs.writeFileSync(path.join(src, "two.txt"), "2\n");
    await commitAll(src, "two");
    const second = await prepareClone({ path: src, branch: "main" }, dir, defaultRunGit, base);
    expect(fs.existsSync(path.join(dir, "two.txt"))).toBe(true);
    expect(second.head).not.toBe(first.head);
  });

  it("replaces a corrupted clone dir", async () => {
    const dir = path.join(base, "corrupt");
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, ".git"), "gitdir: /nonexistent\n");
    fs.writeFileSync(path.join(dir, "junk"), "x");
    const r = await prepareClone({ path: src, branch: "main" }, dir, defaultRunGit, base);
    expect(fs.statSync(path.join(dir, ".git")).isDirectory()).toBe(true);
    expect(fs.existsSync(path.join(dir, "junk"))).toBe(false);
    expect(r.head).toMatch(/^[0-9a-f]{40}$/);
  });

  it("refuses a dir outside the base and touches nothing", async () => {
    const calls: string[][] = [];
    const spy = async (cwd: string, args: string[]) => {
      calls.push([cwd, ...args]);
      return defaultRunGit(cwd, args);
    };
    const victim = path.join(tmp, "victim");
    fs.mkdirSync(path.join(victim, ".git"), { recursive: true });
    fs.writeFileSync(path.join(victim, "keep"), "k");
    for (const bad of [
      victim,
      base,
      path.join(base, "..", "victim"),
      src,
      path.join(base, "a", "..", "..", "victim"),
    ]) {
      await expect(prepareClone({ path: src, branch: "main" }, bad, spy, base)).rejects.toThrow();
    }
    expect(calls).toEqual([]);
    expect(fs.readFileSync(path.join(victim, "keep"), "utf8")).toBe("k");
  });

  it("replaces a symlinked clone dir without touching its target", async () => {
    const victim = path.join(tmp, "victim2");
    fs.mkdirSync(path.join(victim, ".git"), { recursive: true });
    fs.mkdirSync(base, { recursive: true });
    const dir = path.join(base, "sym");
    fs.symlinkSync(victim, dir);
    const r = await prepareClone({ path: src, branch: "main" }, dir, defaultRunGit, base);
    expect(fs.lstatSync(r.root).isSymbolicLink()).toBe(false);
    expect(fs.readdirSync(victim)).toEqual([".git"]);
    expect(fs.readdirSync(path.join(victim, ".git"))).toEqual([]);
    expect(fs.existsSync(path.join(victim, ".git"))).toBe(true);
  });

  describe("a broken or redirected .git never touches another repository", () => {
    const makeParent = async (name: string) => {
      const other = path.join(tmp, `${name}-other`);
      const parent = path.join(tmp, `${name}-parent`);
      for (const [d, file] of [
        [other, "other.txt"],
        [parent, "keep.txt"],
      ] as const) {
        fs.mkdirSync(d);
        await defaultRunGit(d, ["init", "-q", "-b", "main"]);
        fs.writeFileSync(path.join(d, file), `${file}\n`);
        await commitAll(d, file);
      }
      await defaultRunGit(parent, ["remote", "add", "origin", `file://${other}`]);
      return parent;
    };
    const snap = async (parent: string) => ({
      head: (await defaultRunGit(parent, ["rev-parse", "HEAD"])).trim(),
      refs: await defaultRunGit(parent, ["for-each-ref"]),
      status: await defaultRunGit(parent, ["status", "--porcelain", "--", ".", ":(exclude)base"]),
      shallow: fs.existsSync(path.join(parent, ".git", "shallow")),
      fetchHead: fs.existsSync(path.join(parent, ".git", "FETCH_HEAD")),
      files: fs
        .readdirSync(parent)
        .filter((f) => f !== "base")
        .sort(),
      keep: fs.readFileSync(path.join(parent, "keep.txt"), "utf8"),
    });
    const cases: [string, (dir: string, parent: string) => void][] = [
      ["an empty .git directory", (d) => fs.mkdirSync(path.join(d, ".git"), { recursive: true })],
      ["a .git holding only an empty refs dir", (d) => fs.mkdirSync(path.join(d, ".git", "refs"), { recursive: true })],
      [
        "a .git holding only a HEAD file",
        (d) => {
          fs.mkdirSync(path.join(d, ".git"), { recursive: true });
          fs.writeFileSync(path.join(d, ".git", "HEAD"), "ref: refs/heads/main\n");
        },
      ],
      [
        "a .git that is a symlink to the parent's .git",
        (d, parent) => {
          fs.mkdirSync(d, { recursive: true });
          fs.symlinkSync(path.join(parent, ".git"), path.join(d, ".git"));
        },
      ],
      [
        "a real .git directory with a commondir pointing at the parent's .git",
        (d, parent) => {
          fs.mkdirSync(path.join(d, ".git", "objects"), { recursive: true });
          fs.mkdirSync(path.join(d, ".git", "refs"), { recursive: true });
          fs.writeFileSync(path.join(d, ".git", "HEAD"), "ref: refs/heads/main\n");
          fs.writeFileSync(path.join(d, ".git", "commondir"), `${path.join(parent, ".git")}\n`);
        },
      ],
    ];
    it.each(cases)("%s", async (label, mk) => {
      const parent = await makeParent(`c${cases.findIndex((c) => c[0] === label)}`);
      expect(parent.startsWith(os.tmpdir()) || parent.startsWith(fs.realpathSync(os.tmpdir()))).toBe(true);
      const before = await snap(parent);
      const pbase = path.join(parent, "base");
      const dir = path.join(pbase, "x");
      fs.mkdirSync(pbase, { recursive: true });
      fs.writeFileSync(path.join(pbase, ".dopamine-clone-base"), "");
      mk(dir, parent);
      const outcome = await prepareClone({ path: src, branch: "main" }, dir, defaultRunGit, pbase).catch(
        (e: unknown) => e,
      );
      expect(await snap(parent)).toEqual(before);
      expect(outcome).not.toBeInstanceOf(Error);
      const cloned = outcome as { root: string; head: string };
      expect(cloned.head).toMatch(/^[0-9a-f]{40}$/);
      expect(cloned.head).not.toBe(before.head);
      expect(fs.lstatSync(path.join(dir, ".git")).isDirectory()).toBe(true);
      expect(fs.existsSync(path.join(dir, ".git", "commondir"))).toBe(false);
      expect(fs.existsSync(path.join(dir, "one.txt"))).toBe(true);
      const hit = await createReadOnlyTools(dir).search("1");
      expect(hit.map((h) => h.file)).toContain("one.txt");
    });
  });

  it("refuses a symlinked intermediate directory and creates nothing outside", async () => {
    const out = path.join(tmp, "outside-parent");
    fs.mkdirSync(out);
    fs.mkdirSync(base, { recursive: true });
    fs.symlinkSync(out, path.join(base, "owner"));
    await expect(
      prepareClone({ path: src, branch: "main" }, path.join(base, "owner", "repo"), defaultRunGit, base),
    ).rejects.toThrow();
    await expect(
      prepareClone({ path: src, branch: "main" }, path.join(base, "owner", "n1", "n2"), defaultRunGit, base),
    ).rejects.toThrow();
    expect(fs.readdirSync(out)).toEqual([]);
  });

  it("clones a git-repo source when the base sits next to it under a shared parent", async () => {
    const r = await prepareClone({ path: src, branch: "main" }, path.join(base, "sibling"), defaultRunGit, base);
    expect(r.head).toMatch(/^[0-9a-f]{40}$/);
  });

  it("rejects ssh urls with a leading-dash host", async () => {
    const go = (u: string) => prepareClone({ cloneUrl: u, branch: "main" }, path.join(base, "u"), defaultRunGit, base);
    await expect(go("ssh://-oProxyCommand=x/repo.git")).rejects.toThrow();
    await expect(go("git@-evil:repo.git")).rejects.toThrow();
  });

  it("passes the long clone/fetch timeout and hardening flags to git", async () => {
    const seen: { args: string[]; opts: unknown }[] = [];
    const spy = async (cwd: string, args: string[], opts?: unknown) => {
      seen.push({ args, opts });
      return defaultRunGit(cwd, args, opts as undefined);
    };
    const dir = path.join(base, "flags");
    await prepareClone({ path: src, branch: "main" }, dir, spy, base);
    await prepareClone({ path: src, branch: "main" }, dir, spy, base);
    const sub = (name: string) => seen.filter((c) => c.args.includes(name));
    for (const name of ["clone", "fetch"]) {
      expect(sub(name).length).toBeGreaterThan(0);
      for (const c of sub(name)) expect(c.opts).toEqual({ timeoutMs: CLONE_TIMEOUT_MS });
    }
    expect(CLONE_TIMEOUT_MS).toBe(15 * 60_000);
    for (const name of ["clone", "fetch", "reset"]) {
      for (const c of sub(name)) {
        const i = c.args.indexOf("core.hooksPath=/dev/null");
        expect(i).toBeGreaterThan(0);
        expect(c.args).toContain("core.fsmonitor=false");
      }
    }
  });

  it("fetches from the configured source, not the stored origin", async () => {
    const srcB = path.join(tmp, "src-b");
    fs.mkdirSync(srcB);
    await defaultRunGit(srcB, ["init", "-q", "-b", "main"]);
    fs.writeFileSync(path.join(srcB, "b-only.txt"), "b\n");
    await commitAll(srcB, "b");
    const dir = path.join(base, "reuse");
    await prepareClone({ path: src, branch: "main" }, dir, defaultRunGit, base);
    expect(fs.existsSync(path.join(dir, "one.txt"))).toBe(true);
    const r = await prepareClone({ path: srcB, branch: "main" }, dir, defaultRunGit, base);
    expect(fs.existsSync(path.join(dir, "b-only.txt"))).toBe(true);
    expect(fs.existsSync(path.join(dir, "one.txt"))).toBe(false);
    expect(r.head).toBe((await defaultRunGit(srcB, ["rev-parse", "HEAD"])).trim());
  });

  it("removes untracked and ignored leftovers when reusing a clone", async () => {
    const dir = path.join(base, "leftovers");
    await prepareClone({ path: src, branch: "main" }, dir, defaultRunGit, base);
    fs.writeFileSync(path.join(dir, "leftover.txt"), "needle-left\n");
    fs.mkdirSync(path.join(dir, "node_modules"));
    fs.writeFileSync(path.join(dir, "node_modules", "x.js"), "x");
    await prepareClone({ path: src, branch: "main" }, dir, defaultRunGit, base);
    expect(fs.existsSync(path.join(dir, "leftover.txt"))).toBe(false);
    expect(fs.existsSync(path.join(dir, "node_modules"))).toBe(false);
  });

  it("creates the clone base owner-only", async () => {
    const b2 = path.join(tmp, "private-base");
    await prepareClone({ path: src, branch: "main" }, path.join(b2, "a"), defaultRunGit, b2);
    expect(fs.statSync(b2).mode & 0o777).toBe(0o700);
  });

  async function mkRepo(dir: string, files: Record<string, string>): Promise<void> {
    fs.mkdirSync(dir, { recursive: true });
    await defaultRunGit(dir, ["init", "-q", "-b", "main"]);
    for (const [f, c] of Object.entries(files)) fs.writeFileSync(path.join(dir, f), c);
    await commitAll(dir, "c");
  }

  it("never follows a symlinked clone dir into a valid repo outside the base", async () => {
    const other = path.join(tmp, "sym-other");
    const victim = path.join(tmp, "sym-victim");
    await mkRepo(other, { "other.txt": "o\n" });
    await mkRepo(victim, { "tracked.txt": "t\n" });
    await defaultRunGit(victim, ["remote", "add", "origin", `file://${other}`]);
    fs.writeFileSync(path.join(victim, ".env"), "SECRET=1\n");
    fs.writeFileSync(path.join(victim, ".gitignore"), ".env\n");
    fs.writeFileSync(path.join(victim, "work.txt"), "wip\n");
    const snap = async () => ({
      head: (await defaultRunGit(victim, ["rev-parse", "HEAD"])).trim(),
      refs: await defaultRunGit(victim, ["for-each-ref"]),
      status: await defaultRunGit(victim, ["status", "--porcelain"]),
      env: fs.readFileSync(path.join(victim, ".env"), "utf8"),
      ignore: fs.readFileSync(path.join(victim, ".gitignore"), "utf8"),
      work: fs.readFileSync(path.join(victim, "work.txt"), "utf8"),
      shallow: fs.existsSync(path.join(victim, ".git", "shallow")),
      fetchHead: fs.existsSync(path.join(victim, ".git", "FETCH_HEAD")),
    });
    const before = await snap();
    const dir = path.join(base, "sym-valid");
    fs.mkdirSync(base, { recursive: true });
    fs.symlinkSync(victim, dir);
    const r = await prepareClone({ path: src, branch: "main" }, dir, defaultRunGit, base);
    expect(await snap()).toEqual(before);
    expect(fs.lstatSync(dir).isDirectory()).toBe(true);
    expect(fs.existsSync(path.join(dir, "one.txt"))).toBe(true);
    expect(fs.existsSync(path.join(dir, "tracked.txt"))).toBe(false);
    expect(r.head).toBe((await defaultRunGit(src, ["rev-parse", "HEAD"])).trim());
  });

  it("the pin stops git from falling back to a parent repo when .git breaks after validation", async () => {
    const parent = path.join(tmp, "race-parent");
    const other = path.join(tmp, "race-other");
    await mkRepo(other, { "other.txt": "o\n" });
    await mkRepo(parent, { "keep.txt": "keep\n" });
    await defaultRunGit(parent, ["remote", "add", "origin", `file://${other}`]);
    const pbase = path.join(parent, "base");
    const dir = path.join(pbase, "x");
    await prepareClone({ path: src, branch: "main" }, dir, defaultRunGit, pbase);
    const head0 = (await defaultRunGit(parent, ["rev-parse", "HEAD"])).trim();
    let broke = false;
    const racy = async (cwd: string, args: string[], o?: unknown) => {
      const out = await defaultRunGit(cwd, args, o as undefined);
      if (!broke && args.includes("rev-parse") && args.includes("--git-dir")) {
        broke = true;
        fs.rmSync(path.join(dir, ".git", "objects"), { recursive: true, force: true });
      }
      return out;
    };
    const outcome = await prepareClone({ path: src, branch: "main" }, dir, racy, pbase).catch((e: unknown) => e);
    expect(broke).toBe(true);
    expect(fs.existsSync(path.join(parent, ".git", "shallow"))).toBe(false);
    expect(fs.existsSync(path.join(parent, ".git", "FETCH_HEAD"))).toBe(false);
    expect((await defaultRunGit(parent, ["rev-parse", "HEAD"])).trim()).toBe(head0);
    expect(fs.existsSync(path.join(parent, "keep.txt"))).toBe(true);
    if (!(outcome instanceof Error)) expect((outcome as { head: string }).head).toMatch(/^[0-9a-f]{40}$/);
  });

  it("keeps the last good clone when a refresh fails", async () => {
    const dir = path.join(base, "keepme");
    const first = await prepareClone({ path: src, branch: "main" }, dir, defaultRunGit, base);
    const e = await prepareClone(
      { path: path.join(tmp, "missing-source"), branch: "main" },
      dir,
      defaultRunGit,
      base,
    ).catch((x: unknown) => x);
    expect(e).toBeInstanceOf(Error);
    expect((e as Error).message).not.toContain(tmp);
    expect(fs.existsSync(path.join(dir, "one.txt"))).toBe(true);
    expect((await defaultRunGit(dir, ["--git-dir", path.join(dir, ".git"), "rev-parse", "HEAD"])).trim()).toBe(
      first.head,
    );
  });

  it("reports a source with no commits clearly and leaves an existing clone alone", async () => {
    const empty = path.join(tmp, "empty-src");
    fs.mkdirSync(empty);
    await defaultRunGit(empty, ["init", "-q", "-b", "main"]);
    const fresh = path.join(base, "empty-fresh");
    await expect(prepareClone({ path: empty, branch: "main" }, fresh, defaultRunGit, base)).rejects.toThrow(
      /default branch "main" was not found in the source repository \(the branch is missing or the repository has no commits\)/,
    );
    expect(fs.existsSync(fresh)).toBe(false);
    expect(fs.readdirSync(base).filter((n) => n.startsWith(".tmp-"))).toEqual([]);
    const dir = path.join(base, "empty-reuse");
    await prepareClone({ path: src, branch: "main" }, dir, defaultRunGit, base);
    await expect(prepareClone({ path: empty, branch: "main" }, dir, defaultRunGit, base)).rejects.toThrow(/no commits/);
    expect(fs.existsSync(path.join(dir, "one.txt"))).toBe(true);
  });

  it("replaces a broken clone with fresh content through a temp dir", async () => {
    const dir = path.join(base, "refresh-fresh");
    fs.mkdirSync(path.join(dir, ".git"), { recursive: true });
    fs.writeFileSync(path.join(dir, "stale.txt"), "s");
    await prepareClone({ path: src, branch: "main" }, dir, defaultRunGit, base);
    expect(fs.existsSync(path.join(dir, "stale.txt"))).toBe(false);
    expect(fs.existsSync(path.join(dir, "one.txt"))).toBe(true);
    expect(fs.readdirSync(base).filter((n) => n.startsWith(".tmp-"))).toEqual([]);
  });

  it("clones a source whose directory name looks like a percent escape and a fragment", async () => {
    const odd = path.join(tmp, "we ird%41#x?y");
    await mkRepo(odd, { "odd.txt": "odd\n" });
    const dir = path.join(base, "odd");
    await prepareClone({ path: odd, branch: "main" }, dir, defaultRunGit, base);
    expect(fs.existsSync(path.join(dir, "odd.txt"))).toBe(true);
    await prepareClone({ path: odd, branch: "main" }, dir, defaultRunGit, base);
    expect(fs.existsSync(path.join(dir, "odd.txt"))).toBe(true);
  });

  it("separates the fetch source with --", async () => {
    const seen: string[][] = [];
    const spy = async (cwd: string, args: string[], o?: unknown) => {
      seen.push(args);
      return defaultRunGit(cwd, args, o as undefined);
    };
    const dir = path.join(base, "dd");
    await prepareClone({ path: src, branch: "main" }, dir, spy, base);
    await prepareClone({ path: src, branch: "main" }, dir, spy, base);
    const f = seen.find((a) => a.includes("fetch"));
    expect(f).toBeDefined();
    const i = (f ?? []).indexOf("--");
    expect(i).toBeGreaterThan(0);
    expect((f ?? [])[i + 2]).toBe("refs/heads/main");
  });

  it("tightens an existing base to 0700", async () => {
    const b3 = path.join(tmp, "loose-base");
    fs.mkdirSync(b3, { mode: 0o755 });
    fs.chmodSync(b3, 0o755);
    await prepareClone({ path: src, branch: "main" }, path.join(b3, "a"), defaultRunGit, b3);
    expect(fs.statSync(b3).mode & 0o777).toBe(0o700);
  });

  it.each([".git/index.lock", ".git/shallow.lock"])("a stale %s does not wedge the clone", async (lock) => {
    const srcL = path.join(tmp, `lock-src-${path.basename(lock)}`);
    await mkRepo(srcL, { "v1.txt": "1\n" });
    const dir = path.join(base, `lock-${path.basename(lock)}`);
    await prepareClone({ path: srcL, branch: "main" }, dir, defaultRunGit, base);
    fs.writeFileSync(path.join(srcL, "v2.txt"), "2\n");
    await commitAll(srcL, "v2");
    fs.writeFileSync(path.join(dir, lock), "");
    const r = await prepareClone({ path: srcL, branch: "main" }, dir, defaultRunGit, base);
    expect(fs.existsSync(path.join(dir, "v2.txt"))).toBe(true);
    expect(fs.existsSync(path.join(dir, lock))).toBe(false);
    expect(r.head).toBe((await defaultRunGit(srcL, ["rev-parse", "HEAD"])).trim());
  });

  it("when refresh and fresh clone both fail it throws with both reasons and keeps the old clone", async () => {
    const dir = path.join(base, "both-fail");
    const first = await prepareClone({ path: src, branch: "main" }, dir, defaultRunGit, base);
    const e = await prepareClone(
      { path: path.join(tmp, "gone-source"), branch: "main" },
      dir,
      defaultRunGit,
      base,
    ).catch((x: unknown) => x);
    const msg = (e as Error).message;
    expect(msg).toMatch(/previous clone was kept/);
    expect(msg).toMatch(/refresh:/);
    expect(msg).toMatch(/fresh clone:/);
    expect(msg).not.toContain(tmp);
    expect(fs.existsSync(path.join(dir, "one.txt"))).toBe(true);
    expect((await defaultRunGit(dir, ["--git-dir", path.join(dir, ".git"), "rev-parse", "HEAD"])).trim()).toBe(
      first.head,
    );
  });

  it("removes only old .tmp-* leftovers and rejects a .tmp- target", async () => {
    const parentDir = path.join(base, "tmpscan");
    fs.mkdirSync(parentDir, { recursive: true });
    const old = path.join(parentDir, ".tmp-deadbeef0000");
    const young = path.join(parentDir, ".tmp-feedface0000");
    const odd = path.join(parentDir, ".tmp-notahexname");
    for (const d of [old, young, odd]) fs.mkdirSync(path.join(d, "x"), { recursive: true });
    const past = new Date(Date.now() - CLONE_TIMEOUT_MS - 60_000);
    fs.utimesSync(old, past, past);
    fs.utimesSync(odd, past, past);
    await prepareClone({ path: src, branch: "main" }, path.join(parentDir, "r"), defaultRunGit, base);
    expect(fs.existsSync(old)).toBe(false);
    expect(fs.existsSync(young)).toBe(true);
    expect(fs.existsSync(odd)).toBe(true);
    await expect(
      prepareClone({ path: src, branch: "main" }, path.join(base, ".tmp-abc"), defaultRunGit, base),
    ).rejects.toThrow();
  });

  it("re-checks the parent right before the swap", async () => {
    const outside = path.join(tmp, "swap-outside");
    fs.mkdirSync(path.join(outside, "repo"), { recursive: true });
    fs.writeFileSync(path.join(outside, "repo", "keep.txt"), "keep");
    const owner = path.join(base, "swap-owner");
    fs.mkdirSync(owner, { recursive: true });
    const hook = async (cwd: string, args: string[], o?: unknown) => {
      const out = await defaultRunGit(cwd, args, o as undefined);
      if (args.includes("clone")) {
        const tmpDir = args[args.length - 1] as string;
        fs.cpSync(tmpDir, path.join(outside, path.basename(tmpDir)), { recursive: true });
        fs.renameSync(owner, `${owner}-moved`);
        fs.symlinkSync(outside, owner);
      }
      return out;
    };
    await expect(prepareClone({ path: src, branch: "main" }, path.join(owner, "repo"), hook, base)).rejects.toThrow();
    expect(fs.readFileSync(path.join(outside, "repo", "keep.txt"), "utf8")).toBe("keep");
    expect(fs.existsSync(path.join(outside, "repo", "one.txt"))).toBe(false);
  });

  describe("the clone base marker", () => {
    const MARK = ".dopamine-clone-base";
    it("creates a missing base with the marker and 0700", async () => {
      const b = path.join(tmp, "mk-fresh");
      await prepareClone({ path: src, branch: "main" }, path.join(b, "a"), defaultRunGit, b);
      expect(fs.existsSync(path.join(b, MARK))).toBe(true);
      expect(fs.statSync(b).mode & 0o777).toBe(0o700);
    });

    it("refuses a non-empty directory without the marker and leaves it untouched", async () => {
      const b = path.join(tmp, "mk-real-repos");
      fs.mkdirSync(path.join(b, "some-repo", ".git"), { recursive: true });
      fs.chmodSync(b, 0o755);
      const e = await prepareClone({ path: src, branch: "main" }, path.join(b, "some-repo"), defaultRunGit, b).catch(
        (x: unknown) => x,
      );
      expect((e as Error).message).toMatch(
        /is not a Dopamine clone base: it has contents but no \.dopamine-clone-base marker/,
      );
      expect(fs.readdirSync(b)).toEqual(["some-repo"]);
      expect(fs.readdirSync(path.join(b, "some-repo"))).toEqual([".git"]);
      expect(fs.statSync(b).mode & 0o777).toBe(0o755);
    });

    it("adopts an empty directory and reuses a marked base", async () => {
      const b = path.join(tmp, "mk-empty");
      fs.mkdirSync(b);
      await prepareClone({ path: src, branch: "main" }, path.join(b, "a"), defaultRunGit, b);
      expect(fs.existsSync(path.join(b, MARK))).toBe(true);
      await prepareClone({ path: src, branch: "main" }, path.join(b, "b"), defaultRunGit, b);
      expect(fs.existsSync(path.join(b, "b", "one.txt"))).toBe(true);
    });
  });

  describe("the default branch (F-A1)", () => {
    let wipSrc: string;
    const tip = async (dir: string, ref: string) => (await defaultRunGit(dir, ["rev-parse", ref])).trim();

    beforeAll(async () => {
      wipSrc = path.join(tmp, "wip-src");
      await mkRepo(wipSrc, { "main.txt": "main\n" });
      await defaultRunGit(wipSrc, ["checkout", "-q", "-b", "wip"]);
      fs.writeFileSync(path.join(wipSrc, "wip-secret.txt"), "WIP secret experiment\n");
      await commitAll(wipSrc, "WIP secret experiment");
    });

    it("a fresh clone takes the default branch tip, not the source's checked-out branch", async () => {
      const dir = path.join(base, "def-fresh");
      const r = await prepareClone({ path: wipSrc, branch: "main" }, dir, defaultRunGit, base);
      expect(r.head).toBe(await tip(wipSrc, "refs/heads/main"));
      expect(r.head).not.toBe(await tip(wipSrc, "HEAD"));
      expect(fs.existsSync(path.join(dir, "wip-secret.txt"))).toBe(false);
    });

    it("a reused clone fetches the default branch, not the source's checked-out branch", async () => {
      const dir = path.join(base, "def-reuse");
      await prepareClone({ path: wipSrc, branch: "main" }, dir, defaultRunGit, base);
      const seen: string[][] = [];
      const spy = async (cwd: string, args: string[], o?: unknown) => {
        seen.push(args);
        return defaultRunGit(cwd, args, o as undefined);
      };
      const r = await prepareClone({ path: wipSrc, branch: "main" }, dir, spy, base);
      expect(seen.some((a) => a.includes("fetch"))).toBe(true);
      expect(seen.some((a) => a.includes("clone"))).toBe(false);
      expect(r.head).toBe(await tip(wipSrc, "refs/heads/main"));
      expect(fs.existsSync(path.join(dir, "wip-secret.txt"))).toBe(false);
    });

    it("a missing default branch is a clear refusal, never a fallback to HEAD", async () => {
      const fresh = path.join(base, "def-missing");
      await expect(prepareClone({ path: wipSrc, branch: "trunk" }, fresh, defaultRunGit, base)).rejects.toThrow(
        /default branch "trunk" was not found in the source repository/,
      );
      expect(fs.existsSync(fresh)).toBe(false);
      const dir = path.join(base, "def-missing-reuse");
      await prepareClone({ path: wipSrc, branch: "main" }, dir, defaultRunGit, base);
      const e = await prepareClone({ path: wipSrc, branch: "trunk" }, dir, defaultRunGit, base).catch(
        (x: unknown) => x,
      );
      expect((e as Error).message).toMatch(/default branch "trunk" was not found/);
      expect(fs.existsSync(path.join(dir, "main.txt"))).toBe(true);
    });

    it.each(["", "-upload", "a..b", "/abs", "x y", "end/", "x.lock"])(
      "refuses the branch name %j before running git",
      async (bad) => {
        const calls: string[][] = [];
        const spy = async (cwd: string, args: string[]) => {
          calls.push(args);
          return defaultRunGit(cwd, args);
        };
        await expect(
          prepareClone({ path: wipSrc, branch: bad }, path.join(base, "def-bad"), spy, base),
        ).rejects.toThrow(/invalid default branch name/);
        expect(calls).toEqual([]);
      },
    );
  });

  it("a clone failure reason carries git's actual cause (the last stderr line), redacted", async () => {
    const e = await prepareClone(
      { path: path.join(tmp, "no-such-source"), branch: "main" },
      path.join(base, "cause"),
      defaultRunGit,
      base,
    ).catch((x: unknown) => x);
    const msg = (e as Error).message;
    expect(msg).toMatch(/clone failed for cause: /);
    expect(msg).toMatch(/does not appear to be a git repository/);
    expect(msg).not.toContain(tmp);
  });

  it("a clone failure reason redacts a secret in git's last stderr line", async () => {
    const token = `ghp_${"A1".repeat(18)}`;
    const failing = async (_cwd: string, args: string[]) => {
      if (args.includes("clone"))
        throw new Error(`Command failed: git clone\nremote: denied\nfatal: bad token ${token}`);
      return "";
    };
    const e = await prepareClone({ path: src, branch: "main" }, path.join(base, "cause-redact"), failing, base).catch(
      (x: unknown) => x,
    );
    const msg = (e as Error).message;
    expect(msg).toMatch(/fatal: bad token \[redacted\]/);
    expect(msg).not.toContain(token);
  });

  it("rejects bad sources", async () => {
    const dir = path.join(base, "bad");
    const go = (s: { path?: string; cloneUrl?: string }) =>
      prepareClone({ ...s, branch: "main" }, dir, defaultRunGit, base);
    await expect(go({ path: "relative/repo" })).rejects.toThrow();
    await expect(go({ path: "-oevil" })).rejects.toThrow();
    await expect(go({ cloneUrl: "--upload-pack=x" })).rejects.toThrow();
    await expect(go({ cloneUrl: "http://example.invalid/x.git" })).rejects.toThrow();
    await expect(go({ cloneUrl: "file:///etc" })).rejects.toThrow();
    await expect(go({})).rejects.toThrow();
    expect(fs.existsSync(dir)).toBe(false);
  });

  it("reads from the cloneUrl when a path is set too", async () => {
    const both = { path: src, cloneUrl: "http://example.invalid/x.git", branch: "main" };
    await expect(prepareClone(both, path.join(base, "both"), defaultRunGit, base)).rejects.toThrow(/clone url must be/);
  });
});

describe("hostile git environment", { timeout: 60_000 }, () => {
  it("search and prepareClone ignore GIT_DIR and GIT_INDEX_FILE", async () => {
    const sink = fs.mkdtempSync(path.join(tmp, "sink-"));
    const keys = [
      "GIT_DIR",
      "GIT_INDEX_FILE",
      "GIT_WORK_TREE",
      "GIT_CONFIG_PARAMETERS",
      "GIT_CONFIG_COUNT",
      "GIT_CEILING_DIRECTORIES",
    ] as const;
    const saved = keys.map((k) => process.env[k]);
    const base = path.join(tmp, "hostile-clones");
    try {
      process.env.GIT_DIR = path.join(sink, "nope.git");
      process.env.GIT_INDEX_FILE = path.join(sink, "nope-index");
      process.env.GIT_WORK_TREE = path.join(sink, "nope-tree");
      process.env.GIT_CONFIG_PARAMETERS = "'core.worktree=/nonexistent'";
      process.env.GIT_CONFIG_COUNT = "1";
      process.env.GIT_CEILING_DIRECTORIES = sink;
      const hits = await createReadOnlyTools(repo).search("Needle here");
      expect(hits.map((h) => h.file)).toEqual(["src/a.ts"]);
      const r = await prepareClone({ path: repo, branch: "main" }, path.join(base, "h"), defaultRunGit, base);
      expect(r.head).toMatch(/^[0-9a-f]{40}$/);
      await prepareClone({ path: repo, branch: "main" }, path.join(base, "h"), defaultRunGit, base);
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

describe("canonicalPath (F-A2)", () => {
  it("resolves file and directory symlinks inside the repo to the real repo-relative path", async () => {
    const dir = fs.mkdtempSync(path.join(tmp, "canon-"));
    fs.mkdirSync(path.join(dir, "src"));
    fs.writeFileSync(path.join(dir, "AGENTS.md"), "rules\n");
    fs.writeFileSync(path.join(dir, "src", "a.ts"), "x\n");
    fs.symlinkSync("AGENTS.md", path.join(dir, "CLAUDE.md"));
    fs.symlinkSync("src", path.join(dir, "lib"));
    const tools = createReadOnlyTools(dir);
    expect(await tools.canonicalPath("CLAUDE.md")).toBe("AGENTS.md");
    expect(await tools.canonicalPath("lib/a.ts")).toBe("src/a.ts");
    expect(await tools.canonicalPath("./src//a.ts")).toBe("src/a.ts");
  });

  it("is confined like readFile", async () => {
    const tools = createReadOnlyTools(repo);
    await denied(tools.canonicalPath("link-out/secret.txt"));
    await denied(tools.canonicalPath(".env"));
    await denied(tools.canonicalPath("../outside/secret.txt"));
    expect(await tools.canonicalPath("link-in")).toBe("README.md");
  });
});
