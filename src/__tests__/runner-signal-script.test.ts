// Runner-level tests: real bash, a stub in place of node, a temp repo directory. Production code has no test hook:
// each test runs a COPY of a live runner with the node-discovery block and the node script path replaced.
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.setConfig({ testTimeout: 60_000 });

const REAL = path.resolve("scripts");

const STUB = `#!/bin/sh
echo $$ > "$STUB_DIR/stub.pid"
case "$STUB_MODE" in
  exit0) exit 0;;
  exit7) exit 7;;
  hang) while :; do sleep 0.1; done;;
esac
`;

const RUNNERS = [
  {
    script: "run-pipeline.sh",
    node: "dist/pipeline/runner.js",
    lock: "pipeline",
    message: (rc: number) => `Pipeline run failed (rc=${rc})`,
  },
  {
    script: "run-piggyback.sh",
    node: "dist/pipeline/piggyback/harvester.js",
    lock: "piggyback",
    message: (rc: number) => `Piggyback harvest failed (rc=${rc})`,
  },
  {
    script: "run-x-harvest.sh",
    node: "dist/pipeline/x-harvest/harvester.js",
    lock: "xharvest",
    message: (rc: number) => `X harvest failed (rc=${rc})`,
  },
] as const;

const roots: string[] = [];
const children: Array<ReturnType<typeof spawn>> = [];

function makeRepo(script: string, node: string): string {
  const root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "runsig-")));
  roots.push(root);
  fs.mkdirSync(path.join(root, "scripts"));
  fs.mkdirSync(path.join(root, "logs"));
  fs.mkdirSync(path.join(root, "stubdir"));
  fs.copyFileSync(path.join(REAL, "lock.sh"), path.join(root, "scripts", "lock.sh"));
  fs.copyFileSync(path.join(REAL, "google-key.sh"), path.join(root, "scripts", "google-key.sh"));
  fs.writeFileSync(
    path.join(root, "scripts", "notify-failure.sh"),
    '#!/bin/bash\nprintf "%s\\n" "${1:-}" >> "$(dirname "$0")/../notified.txt"\n',
  );
  fs.writeFileSync(path.join(root, "stub.sh"), STUB);
  const src = fs.readFileSync(path.join(REAL, script), "utf8");
  const start = src.indexOf('NODE_BIN=""');
  const guard = src.indexOf('if [ -z "$NODE_BIN" ]; then', start);
  const end = src.indexOf("\nfi\n", guard) + "\nfi\n".length;
  expect(start).toBeGreaterThan(0);
  expect(guard).toBeGreaterThan(start);
  expect(src).toContain(node);
  const copy = `${src.slice(0, start)}NODE_BIN=/bin/sh\n${src.slice(end)}`.replace(node, path.join(root, "stub.sh"));
  fs.writeFileSync(path.join(root, "scripts", script), copy);
  return root;
}

function run(root: string, script: string, mode: string, env: Record<string, string> = {}) {
  const child = spawn("bash", [path.join(root, "scripts", script)], {
    cwd: root,
    stdio: "ignore",
    detached: true,
    env: {
      ...process.env,
      GOOGLE_APPLICATION_CREDENTIALS: "",
      STUB_DIR: path.join(root, "stubdir"),
      STUB_MODE: mode,
      ...env,
    },
  });
  children.push(child);
  const done = new Promise<number | null>((res) => child.on("close", (code) => res(code)));
  return { child, done };
}

const notified = (root: string) => {
  const f = path.join(root, "notified.txt");
  return fs.existsSync(f) ? fs.readFileSync(f, "utf8") : "";
};

async function until(cond: () => boolean, ms = 20_000): Promise<void> {
  const t = Date.now();
  while (!cond()) {
    if (Date.now() - t > ms) throw new Error("timed out waiting");
    await new Promise((r) => setTimeout(r, 25));
  }
}

afterEach(() => {
  for (const c of children.splice(0)) {
    try {
      if (c.pid) process.kill(-c.pid, "SIGKILL");
    } catch {}
  }
  for (const r of roots.splice(0)) fs.rmSync(r, { recursive: true, force: true });
});

describe.each(RUNNERS)("$script: a signal still raises the failure alert (F-C1)", ({ script, node, lock, message }) => {
  it.each([
    ["SIGTERM", 143],
    ["SIGINT", 130],
  ] as const)("%s ends the run with rc %i, alerts, and frees the lock", async (sig, rc) => {
    const root = makeRepo(script, node);
    const r = run(root, script, "hang");
    await until(() => fs.existsSync(path.join(root, "stubdir", "stub.pid")));
    expect(fs.existsSync(path.join(root, ".locks", lock))).toBe(true);
    // launchd signals the whole job: the process group, runner and node alike.
    process.kill(-(r.child.pid as number), sig);
    expect(await r.done).toBe(rc);
    expect(notified(root)).toContain(message(rc));
    expect(fs.existsSync(path.join(root, ".locks", lock))).toBe(false);
  });

  it("control: a clean run does not alert", async () => {
    const root = makeRepo(script, node);
    const r = run(root, script, "exit0");
    expect(await r.done).toBe(0);
    expect(notified(root)).toBe("");
  });
});

describe("run-pipeline.sh: unreadable Google key", () => {
  it("does not start the pipeline, alerts and frees the lock", async () => {
    const root = makeRepo("run-pipeline.sh", "dist/pipeline/runner.js");
    const r = run(root, "run-pipeline.sh", "exit0", {
      GOOGLE_APPLICATION_CREDENTIALS: path.join(root, "missing.json"),
    });
    expect(await r.done).toBe(5);
    expect(fs.existsSync(path.join(root, "stubdir", "stub.pid"))).toBe(false);
    expect(notified(root)).toContain("Google key file cannot be read");
    expect(fs.existsSync(path.join(root, ".locks", "pipeline"))).toBe(false);
  });
});
