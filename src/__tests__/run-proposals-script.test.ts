// Runner-level tests: real bash, a stub in place of node, a temp repo directory. Production code has no test hook:
// the test runs a COPY of scripts/run-proposals.sh with the node-discovery block and the node command line replaced.
import { execFileSync, spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.setConfig({ testTimeout: 280_000, hookTimeout: 60_000 });

const REAL = path.resolve("scripts");
let root: string;
let marker: string;
const procs: Array<ReturnType<typeof spawn>> = [];

const STUB = `#!/bin/sh
echo $$ > "$STUB_DIR/stub.pid"
if [ "$STUB_ADOPT" = 1 ]; then
  # What the CLI's adoptLock does: the lock's owner becomes this process, start time included.
  cp "$PROPOSALS_LOCK_DIR/pid" "$PROPOSALS_LOCK_DIR/runner_pid"
  printf '%s' $$ > "$PROPOSALS_LOCK_DIR/pid"
  TZ=UTC LC_ALL=C ps -o lstart= -p $$ | tr -s ' ' | sed 's/^ //;s/ $//' > "$PROPOSALS_LOCK_DIR/owner_lstart"
fi
case "$STUB_MODE" in
  exit0) exit 0;;
  exit3) exit 3;;
  exit3secret) echo "vertex said no for ghp_Q1w2E3r4T5y6U7i8O9p0A1s2D3f4G5h6J7k8"; exit 3;;
  exit4) exit 4;;
  exit7) exit 7;;
  hang) while :; do sleep 0.1; done;;
  hangterm)
    trap 'echo termed > "$STUB_DIR/termed"; sleep 1; exit 0' TERM
    while :; do sleep 0.1; done;;
esac
`;

function makeRepo(): void {
  root = fs.mkdtempSync(path.join(os.tmpdir(), "runprop-"));
  marker = `MARK${process.pid}x${Date.now()}`;
  fs.mkdirSync(path.join(root, "scripts"));
  fs.copyFileSync(path.join(REAL, "lock.sh"), path.join(root, "scripts", "lock.sh"));
  fs.copyFileSync(path.join(REAL, "google-key.sh"), path.join(root, "scripts", "google-key.sh"));
  fs.writeFileSync(
    path.join(root, "scripts", "notify-failure.sh"),
    '#!/bin/bash\nprintf "%s\\n" "${1:-}" >> "$(dirname "$0")/../notified.txt"\n',
  );
  fs.writeFileSync(path.join(root, "stub.sh"), STUB);
  const src = fs.readFileSync(path.join(REAL, "run-proposals.sh"), "utf8");
  const start = src.indexOf('NODE_BIN=""');
  const end = src.indexOf('echo "Using node');
  const run = '"$NODE_BIN" dist/proposals/cli-drain.js --hours 4 &';
  expect(start).toBeGreaterThan(0);
  expect(end).toBeGreaterThan(start);
  expect(src).toContain(run);
  const copy = `${src.slice(0, start)}NODE_BIN=/bin/sh\n\n${src.slice(end)}`.replace(
    run,
    `"$NODE_BIN" "${path.join(root, "stub.sh")}" ${marker} &`,
  );
  fs.writeFileSync(path.join(root, "scripts", "run-proposals.sh"), copy);
}

const STUB_DIR = () => path.join(root, "stubdir");
function runner(env: Record<string, string>) {
  fs.mkdirSync(STUB_DIR(), { recursive: true });
  const child = spawn("bash", [path.join(root, "scripts", "run-proposals.sh")], {
    cwd: root,
    stdio: "ignore",
    env: { ...process.env, GOOGLE_APPLICATION_CREDENTIALS: "", STUB_DIR: STUB_DIR(), ...env },
  });
  procs.push(child);
  const done = new Promise<number | null>((res) => child.on("close", (code, sig) => res(code ?? (sig ? 128 : null))));
  return { child, done };
}

/** Watchdog seconds that leave a busy machine time to start the stub before the watchdog fires. */
const ROOMY = "15";
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
async function until(cond: () => boolean, ms = 180_000): Promise<void> {
  const t = Date.now();
  while (!cond()) {
    if (Date.now() - t > ms) throw new Error("timed out waiting");
    await wait(25);
  }
}
const alive = (pid: number) => {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
};
/** 0 until the stub has written its pid: the shell creates the file a moment before the number is in it. */
const stubPid = (): number => {
  const file = path.join(STUB_DIR(), "stub.pid");
  return fs.existsSync(file) ? Number(fs.readFileSync(file, "utf8")) : 0;
};
const lockDir = () => path.join(root, ".locks", "proposals");
const notified = () =>
  fs.existsSync(path.join(root, "notified.txt")) ? fs.readFileSync(path.join(root, "notified.txt"), "utf8") : "";
const logText = () => {
  const dir = path.join(root, "logs");
  return fs.existsSync(dir)
    ? fs
        .readdirSync(dir)
        .map((f) => fs.readFileSync(path.join(dir, f), "utf8"))
        .join("\n")
    : "";
};
const runnerProcs = (): number[] => {
  try {
    return execFileSync("pgrep", ["-f", `${root}/scripts/run-proposals.sh`], { encoding: "utf8" })
      .split("\n")
      .filter(Boolean)
      .map(Number)
      .filter((p) => p !== process.pid);
  } catch {
    return [];
  }
};
const pgrep = (): number[] => {
  try {
    return execFileSync("pgrep", ["-f", marker], { encoding: "utf8" })
      .split("\n")
      .filter(Boolean)
      .map(Number)
      .filter((p) => p !== process.pid);
  } catch {
    return [];
  }
};

beforeEach(makeRepo);
afterEach(async () => {
  for (const c of procs.splice(0)) {
    try {
      c.kill("SIGKILL");
    } catch {}
  }
  for (const p of [...pgrep(), ...runnerProcs()]) {
    try {
      process.kill(p, "SIGKILL");
    } catch {}
  }
  await wait(100);
  const orphans = [...pgrep(), ...runnerProcs()];
  fs.rmSync(root, { recursive: true, force: true });
  expect(orphans, "orphan stub processes").toEqual([]);
});

describe("exit codes", () => {
  it.each([
    ["exit0", 0],
    ["exit3", 3],
    ["exit4", 4],
  ])("%s: exit code %i is logged, not a hard failure", async (mode, code) => {
    const r = runner({ STUB_MODE: mode });
    expect(await r.done).toBe(code);
    expect(notified()).toBe("");
    expect(logText()).not.toMatch(/Terminated/); // no "Terminated: 15 sleep 1" noise from stopping the watchdog
    expect(fs.existsSync(lockDir())).toBe(false);
  });
  it("another exit code is a hard failure and notifies", async () => {
    const r = runner({ STUB_MODE: "exit7" });
    expect(await r.done).toBe(7);
    expect(notified()).toContain("rc=7");
  });
});

describe("unreadable Google key", () => {
  it("does not start the drain, alerts and frees the lock", async () => {
    const r = runner({ STUB_MODE: "exit0", GOOGLE_APPLICATION_CREDENTIALS: path.join(root, "missing.json") });
    expect(await r.done).toBe(5);
    expect(stubPid()).toBe(0);
    expect(notified()).toContain("Google key file cannot be read");
    expect(fs.existsSync(lockDir())).toBe(false);
  });
});

describe("repeated exit 3 and 4 alert from the third night in a row (F-C2)", () => {
  const night = async (mode: string, code: number) => {
    const r = runner({ STUB_MODE: mode });
    expect(await r.done).toBe(code);
  };

  it("exit 3 three nights in a row notifies on the third, naming the code and the last log line", async () => {
    await night("exit3", 3);
    await night("exit3", 3);
    expect(notified()).toBe("");
    await night("exit3", 3);
    expect(notified()).toMatch(/exit 3/);
    expect(notified()).toMatch(/3 nights in a row/);
    expect(notified().trim().split("\n")).toHaveLength(1);
  });

  it("a different code resets the count: 3, 3, 4, 4, 4 notifies once, for exit 4", async () => {
    await night("exit3", 3);
    await night("exit3", 3);
    await night("exit4", 4);
    await night("exit4", 4);
    expect(notified()).toBe("");
    await night("exit4", 4);
    expect(notified()).toMatch(/exit 4/);
    expect(notified()).not.toMatch(/exit 3/);
  });

  it("a clean night resets the count", async () => {
    await night("exit3", 3);
    await night("exit3", 3);
    await night("exit0", 0);
    await night("exit3", 3);
    expect(notified()).toBe("");
  });

  it("the last log line in the alert is redacted", async () => {
    for (let i = 0; i < 3; i++) await night("exit3secret", 3);
    expect(notified()).toContain("vertex said no for [redacted]");
    expect(notified()).not.toContain("ghp_Q1w2");
  });
});

describe("a signal to the runner (N1)", () => {
  it("TERM is forwarded to node, the runner waits for it, and the lock outlives it only until it is gone", async () => {
    const r = runner({ STUB_MODE: "hangterm" });
    await until(() => stubPid() > 0);
    const stub = stubPid();
    expect(fs.existsSync(lockDir())).toBe(true);
    process.kill(r.child.pid as number, "SIGTERM");
    await until(() => fs.existsSync(path.join(STUB_DIR(), "termed")));
    // The stub is still winding down (it sleeps 1 s): the runner must still be alive and the lock must still exist.
    expect(alive(stub)).toBe(true);
    expect(alive(r.child.pid as number)).toBe(true);
    expect(fs.existsSync(lockDir())).toBe(true);
    await r.done;
    expect(alive(stub)).toBe(false);
    expect(fs.existsSync(lockDir())).toBe(false);
  });

  it("SIGKILL of the runner leaves the lock naming the live node, and a second runner exits busy", async () => {
    const r = runner({ STUB_MODE: "hang", STUB_ADOPT: "1" });
    await until(() => stubPid() > 0);
    const stub = stubPid();
    await until(() => fs.readFileSync(path.join(lockDir(), "pid"), "utf8") === String(stub));
    process.kill(r.child.pid as number, "SIGKILL");
    await r.done;
    expect(alive(stub)).toBe(true);
    expect(fs.readFileSync(path.join(lockDir(), "pid"), "utf8")).toBe(String(stub));
    // The watchdog must die with the runner: a leaked one would later TERM and KILL a pid that may be someone else's.
    await until(() => runnerProcs().length === 0, 30_000).catch(() => undefined);
    expect(runnerProcs(), "leaked watchdog (a copy of the runner still alive after SIGKILL)").toEqual([]);
    const second = runner({ STUB_MODE: "exit0" });
    expect(await second.done).toBe(0);
    expect(logText()).toContain("Skipped");
    expect(alive(stub)).toBe(true);
  });
});

describe("the watchdog (N4)", () => {
  it("kills a hung node and notifies as a hard failure", async () => {
    const r = runner({ STUB_MODE: "hang", PROPOSALS_WATCHDOG_SECONDS: "1" });
    const code = await r.done;
    expect(code).not.toBe(0);
    expect(notified()).toMatch(/watchdog/i);
    expect(fs.existsSync(path.join(root, "logs", "proposals-watchdog.marker"))).toBe(false);
    expect(fs.existsSync(lockDir())).toBe(false);
  });
  it("notifies even when node answers the TERM and exits 0", async () => {
    const r = runner({ STUB_MODE: "hangterm", PROPOSALS_WATCHDOG_SECONDS: ROOMY });
    expect(await r.done).toBe(0);
    expect(notified()).toMatch(/watchdog/i);
    expect(fs.existsSync(path.join(root, "logs", "proposals-watchdog.marker"))).toBe(false);
  });
  it("a normal run is not mistaken for a watchdog kill by an old marker", async () => {
    fs.mkdirSync(path.join(root, "logs"), { recursive: true });
    fs.writeFileSync(path.join(root, "logs", "proposals-watchdog.marker"), "old");
    const r = runner({ STUB_MODE: "exit0" });
    expect(await r.done).toBe(0);
    expect(notified()).toBe("");
  });
  it("ignores a non-numeric override and uses 18000 seconds", async () => {
    const r = runner({ STUB_MODE: "exit0", PROPOSALS_WATCHDOG_SECONDS: "abc" });
    expect(await r.done).toBe(0);
    expect(logText()).toContain("watchdog 18000 s");
  });
});

describe("skipped nights (N3.3)", () => {
  it("notifies after 3 skips in a row naming the lock pid, and a normal run resets the count", async () => {
    const holder = spawn("sleep", ["600"], { stdio: "ignore" });
    procs.push(holder);
    fs.mkdirSync(lockDir(), { recursive: true });
    fs.writeFileSync(path.join(lockDir(), "pid"), String(holder.pid));
    fs.writeFileSync(path.join(lockDir(), "started"), String(Math.floor(Date.now() / 1000) - 7200));
    for (let i = 1; i <= 2; i++) {
      expect(await runner({ STUB_MODE: "exit0" }).done).toBe(0);
      expect(notified()).toBe("");
    }
    expect(await runner({ STUB_MODE: "exit0" }).done).toBe(0);
    expect(notified()).toContain(String(holder.pid));
    expect(notified()).toMatch(/3 nights/);
    expect(fs.readFileSync(path.join(root, "logs", "proposals-skips.count"), "utf8").trim()).toBe("3");
    holder.kill("SIGKILL");
    await wait(100);
    expect(await runner({ STUB_MODE: "exit0" }).done).toBe(0);
    expect(fs.readFileSync(path.join(root, "logs", "proposals-skips.count"), "utf8").trim()).toBe("0");
  });
});

describe("the watchdog is bound to its runner and its node (round 3)", () => {
  it("a run that ends on its own leaves no watchdog behind and no marker", async () => {
    // The stub exits at once; a watchdog that fired late would be aimed at a different process. The marker must
    // not appear and no notification must be sent for a run that ended on its own.
    const r = runner({ STUB_MODE: "exit0", PROPOSALS_WATCHDOG_SECONDS: ROOMY });
    expect(await r.done).toBe(0);
    await wait(1500);
    expect(notified()).toBe("");
    expect(fs.existsSync(path.join(root, "logs", "proposals-watchdog.marker"))).toBe(false);
    expect(runnerProcs()).toEqual([]);
  });
  it("still fires when the marker cannot be written (the write is best effort)", async () => {
    const r = runner({ STUB_MODE: "hang", PROPOSALS_WATCHDOG_SECONDS: ROOMY });
    await until(() => stubPid() > 0);
    const logs = path.join(root, "logs");
    fs.chmodSync(logs, 0o555); // the log file is already open; creating the marker file now fails
    try {
      const code = await Promise.race([r.done, wait(120_000).then(() => "stuck" as const)]);
      expect(code, "the watchdog did not fire").not.toBe("stuck");
      expect(code).not.toBe(0);
    } finally {
      fs.chmodSync(logs, 0o755);
    }
    expect(notified()).toMatch(/rc=/);
  });
});
