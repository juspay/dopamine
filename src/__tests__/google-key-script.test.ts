import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

vi.setConfig({ testTimeout: 60_000 });

let dir: string;
beforeEach(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), "gkey-"));
});
afterEach(() => fs.rmSync(dir, { recursive: true, force: true }));

const check = (key: string, wait = "30") =>
  spawnSync(
    "bash",
    [
      "-c",
      'set -euo pipefail; . "$1"; google_key_readable "$2"',
      "_",
      path.resolve("scripts/google-key.sh"),
      process.execPath,
    ],
    {
      env: { ...process.env, GOOGLE_APPLICATION_CREDENTIALS: key, GOOGLE_KEY_WAIT_SECONDS: wait },
      timeout: 50_000,
    },
  ).status;

it("accepts a readable key and an unset one", () => {
  const key = path.join(dir, "key.json");
  fs.writeFileSync(key, "{}");
  expect(check(key)).toBe(0);
  expect(check("")).toBe(0);
});

it("rejects a missing key", () => {
  expect(check(path.join(dir, "missing.json"))).not.toBe(0);
});

it("gives up on a key whose open never returns", () => {
  // Opening a named pipe with no writer blocks, like a file behind an unanswered macOS privacy prompt.
  const key = path.join(dir, "pipe");
  execFileSync("mkfifo", [key]);
  expect(check(key, "2")).toBe(1);
});
