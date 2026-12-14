import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { resolveCloneDir } from "../pipeline/config.js";
import { defaultRunGit, SCANNER_GIT_TIMEOUT_MS } from "../proposals/git.js";

let tmp: string;
beforeAll(() => {
  tmp = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "gitrunner-")));
});
afterAll(() => fs.rmSync(tmp, { recursive: true, force: true }));

describe("defaultRunGit hardening", () => {
  it("sets non-interactive vars and no GIT_DIR even when the parent has a hostile one", async () => {
    const saved = process.env.GIT_DIR;
    try {
      process.env.GIT_DIR = path.join(tmp, "nope.git");
      const out = await defaultRunGit(tmp, ["-c", "alias.printenv=!env", "printenv"]);
      expect(out).toMatch(/^GIT_TERMINAL_PROMPT=0$/m);
      expect(out).toMatch(/^GIT_ASKPASS=\/bin\/false$/m);
      expect(out).toMatch(/^GIT_SSH_COMMAND=ssh -o BatchMode=yes -o ConnectTimeout=20$/m);
      expect(out).toMatch(/^GIT_LFS_SKIP_SMUDGE=1$/m);
      expect(out).not.toMatch(/^GIT_DIR=/m);
    } finally {
      if (saved === undefined) delete process.env.GIT_DIR;
      else process.env.GIT_DIR = saved;
    }
  });

  it("rejects with a timeout message", { timeout: 30_000 }, async () => {
    const e = await defaultRunGit(tmp, ["-c", "alias.slp=!sleep 3", "slp"], { timeoutMs: 200 }).catch(
      (x: unknown) => x,
    );
    expect((e as Error).message).toMatch(/timed out after 0\.2 s|timed out after 1 s|timed out after \d+(\.\d+)? s/);
  });

  it("attaches the numeric exit code", async () => {
    const e = await defaultRunGit(tmp, ["-c", "alias.f=!exit 3", "f"]).catch((x: unknown) => x);
    expect((e as { code?: unknown }).code).toBe(3);
  });

  it("never echoes userinfo from argv", async () => {
    const e = await defaultRunGit(tmp, ["clone", "https://user:secret@127.0.0.1:1/x.git", path.join(tmp, "c")]).catch(
      (x: unknown) => x,
    );
    expect((e as Error).message).not.toContain("secret");
    expect((e as Error).message).toContain("failed");
  });
});

describe("scanner timeout and clone dir config", () => {
  it("scanners get a 10 minute budget", () => {
    expect(SCANNER_GIT_TIMEOUT_MS).toBe(10 * 60_000);
  });

  // Every path here is invented. No test names the real home directory, the root or a system folder,
  // not even as the value to reject: a mutant that drops the check would turn that value into a target.
  const HOME = "/invented-volume/people/someone";
  const DEFAULT = "/invented-volume/people/someone/.cache/dopamine/proposals/clones";

  it("ignores a relative PROPOSALS_CLONE_DIR with one warning", () => {
    const warnings: string[] = [];
    const warn = (m: string) => warnings.push(m);
    expect(resolveCloneDir("relative/dir", warn, HOME)).toBe(DEFAULT);
    expect(warnings).toHaveLength(1);
    expect(resolveCloneDir(undefined, warn, HOME)).toBe(DEFAULT);
    expect(resolveCloneDir("", warn, HOME)).toBe(DEFAULT);
    expect(resolveCloneDir("/invented-volume/dir/clones", warn, HOME)).toBe("/invented-volume/dir/clones");
    expect(resolveCloneDir("/invented-volume/people/someone/clones", warn, HOME)).toBe(
      "/invented-volume/people/someone/clones",
    );
    expect(warnings).toHaveLength(1);
  });

  it.each([
    ["one level deep", "/invented-volume"],
    ["two levels deep", "/invented-volume/people"],
    ["two levels deep, written with a trailing slash", "/invented-volume/people/"],
    ["the home folder itself", HOME],
    ["the home folder with a trailing slash", `${HOME}/`],
    ["the home folder reached through ..", `${HOME}/x/..`],
  ])("rejects a too-broad clone dir: %s", (_what, v) => {
    const warnings: string[] = [];
    expect(resolveCloneDir(v, (m) => warnings.push(m), HOME)).toBe(DEFAULT);
    expect(warnings).toHaveLength(1);
  });

  it("uses the given home folder for the default, and rejects only that one", () => {
    const other = "/invented-volume/people/another";
    const warnings: string[] = [];
    expect(resolveCloneDir(HOME, (m) => warnings.push(m), other)).toBe(HOME);
    expect(warnings).toHaveLength(0);
    expect(resolveCloneDir(undefined, (m) => warnings.push(m), other)).toBe(
      `${other}/.cache/dopamine/proposals/clones`,
    );
  });
});
