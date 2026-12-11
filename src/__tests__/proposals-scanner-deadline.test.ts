import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createLocalGitScanner } from "../proposals/scanners/local-git.js";

const NOW = new Date("2026-06-01T00:00:00Z");
let root: string;

beforeAll(() => {
  root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "deadline-")));
  for (let i = 0; i < 5; i++) fs.mkdirSync(path.join(root, `r${i}`, ".git"), { recursive: true });
});
afterAll(() => fs.rmSync(root, { recursive: true, force: true }));

function fakeGit(onCall: () => void) {
  return async (cwd: string, args: string[]): Promise<string> => {
    onCall();
    if (args[0] === "rev-parse") return ".git\n";
    if (args[0] === "log") return `${path.basename(cwd)}\t2026-05-30T00:00:00Z\n`;
    throw new Error("no remote");
  };
}

describe("local scanner limits", () => {
  it("stops at the overall deadline with a warning and truncated: true", async () => {
    let t = 0;
    const report = await createLocalGitScanner({
      roots: [root],
      authorPatterns: ["me"],
      runGit: fakeGit(() => {
        t += 600;
      }),
      deadlineMs: 5000,
      clock: () => t,
    }).scan(NOW);
    expect(report.healthy).toBe(true);
    expect(report.truncated).toBe(true);
    expect(report.warnings?.some((w) => /^scan deadline reached after \d+ repos$/.test(w))).toBe(true);
    expect(report.repos.length).toBeGreaterThan(0);
    expect(report.repos.length).toBeLessThan(5);
  });

  it("defaults to 30 minutes and does not truncate a fast scan", async () => {
    const report = await createLocalGitScanner({
      roots: [root],
      authorPatterns: ["me"],
      runGit: fakeGit(() => {}),
    }).scan(NOW);
    expect(report.repos).toHaveLength(5);
    expect(report.truncated).toBeUndefined();
  });

  it("checks the kill switch between repos", async () => {
    let calls = 0;
    const report = await createLocalGitScanner({
      roots: [root],
      authorPatterns: ["me"],
      runGit: fakeGit(() => {}),
      killSwitch: () => ++calls > 2,
    }).scan(NOW);
    expect(report.truncated).toBe(true);
    expect(report.warnings?.some((w) => /kill switch/.test(w))).toBe(true);
    expect(report.repos.length).toBeLessThan(5);
  });

  it("checks the deadline and kill switch in the git-dir discovery loop too", async () => {
    let calls = 0;
    const report = await createLocalGitScanner({
      roots: [root],
      authorPatterns: ["me"],
      runGit: fakeGit(() => {}),
      killSwitch: () => ++calls > 1,
    }).scan(NOW);
    expect(report.repos).toHaveLength(0);
    expect(report.truncated).toBe(true);
    expect(report.warnings?.[0]).toMatch(/kill switch/);
  });

  it("keeps the halt warning first so the warning cap cannot hide it", async () => {
    const many = fs.mkdtempSync(path.join(os.tmpdir(), "deadline-many-"));
    const good = fs.mkdtempSync(path.join(os.tmpdir(), "deadline-good-"));
    try {
      for (let i = 0; i < 30; i++) fs.mkdirSync(path.join(many, `b${i}`, ".git"), { recursive: true });
      for (let i = 0; i < 3; i++) fs.mkdirSync(path.join(good, `g${i}`, ".git"), { recursive: true });
      let t = 0;
      const runGit = async (cwd: string, args: string[]): Promise<string> => {
        if (args[0] === "rev-parse") {
          if (cwd.startsWith(fs.realpathSync(many))) throw new Error("broken repo");
          return ".git\n";
        }
        if (args[0] === "log") {
          t += 1000;
          return `${path.basename(cwd)}\t2026-05-30T00:00:00Z\n`;
        }
        throw new Error("no remote");
      };
      const report = await createLocalGitScanner({
        roots: [many, good],
        authorPatterns: ["me"],
        runGit,
        deadlineMs: 1500,
        clock: () => t,
      }).scan(NOW);
      expect(report.truncated).toBe(true);
      expect(report.warnings?.[0]).toMatch(/^scan deadline reached after \d+ repos$/);
      expect(report.warnings?.at(-1)).toMatch(/more warnings$/);
    } finally {
      fs.rmSync(many, { recursive: true, force: true });
      fs.rmSync(good, { recursive: true, force: true });
    }
  });
});
