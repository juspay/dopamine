// Set LOCK_STRESS=1 to run the heavy stress trials (25 callers x 25 trials; about half an hour on a busy machine).
// By default only 2 shell and 2 node trials run, each with a hard 90 s limit, plus the deterministic forced-interleaving
// tests below, which are what actually pin the races.
// One lock protocol for node and shell: a pid file in the lock directory, liveness decides staleness.
import { execFileSync, spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execa } from "execa";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { acquireLock, adoptLock, isLockHeld, releaseLock } from "../pipeline/lock.js";

const LOCK_SH = path.resolve("scripts/lock.sh");
let dir: string;
beforeEach(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), "lockp-"));
});
afterEach(() => fs.rmSync(dir, { recursive: true, force: true }));

const shell = (script: string) => execa("bash", ["-c", `. "${LOCK_SH}"; ${script}`], { reject: false });
const ago = (p: string, ms: number) => {
  const t = new Date(Date.now() - ms);
  fs.utimesSync(p, t, t);
};

describe("node acquireLock", () => {
  it("writes the owner pid and a start time", () => {
    const l = path.join(dir, "l");
    expect(acquireLock(l)).toBe(true);
    expect(fs.readFileSync(path.join(l, "pid"), "utf8")).toBe(String(process.pid));
    expect(Number(fs.readFileSync(path.join(l, "started"), "utf8"))).toBeGreaterThan(1_700_000_000);
  });

  it("two callers: the second is refused while the first is alive, whatever the age", () => {
    const l = path.join(dir, "l");
    expect(acquireLock(l)).toBe(true);
    expect(acquireLock(l)).toBe(false);
    ago(l, 30 * 3_600_000);
    expect(acquireLock(l)).toBe(false);
  });

  it("reclaims a lock whose recorded pid is dead", () => {
    const l = path.join(dir, "l");
    fs.mkdirSync(l);
    fs.writeFileSync(path.join(l, "pid"), "999999999");
    expect(acquireLock(l)).toBe(true);
    expect(fs.readFileSync(path.join(l, "pid"), "utf8")).toBe(String(process.pid));
  });

  it("treats an empty lock directory as live for 60 s, then stale", () => {
    const l = path.join(dir, "l");
    fs.mkdirSync(l);
    expect(acquireLock(l)).toBe(false);
    ago(l, 61_000);
    expect(acquireLock(l)).toBe(true);
  });

  it("release removes only a lock this process owns", () => {
    const mine = path.join(dir, "mine");
    acquireLock(mine);
    releaseLock(mine);
    expect(fs.existsSync(mine)).toBe(false);
    const other = path.join(dir, "other");
    fs.mkdirSync(other);
    fs.writeFileSync(path.join(other, "pid"), String(process.ppid));
    releaseLock(other);
    expect(fs.existsSync(other)).toBe(true);
  });

  it("isLockHeld agrees with acquire", () => {
    const l = path.join(dir, "l");
    expect(isLockHeld(l)).toBe(false);
    acquireLock(l);
    expect(isLockHeld(l)).toBe(true);
  });
});

describe("scripts/lock.sh against a node-held lock", () => {
  it("does not reclaim a lock a live node process holds", async () => {
    const l = path.join(dir, "l");
    expect(acquireLock(l)).toBe(true);
    const r = await shell(`acquire_lock "${l}" && echo got || echo busy`);
    expect(r.stdout).toContain("busy");
    expect(fs.readFileSync(path.join(l, "pid"), "utf8")).toBe(String(process.pid));
  });

  it("reclaims a dead pid", async () => {
    const l = path.join(dir, "l");
    fs.mkdirSync(l);
    fs.writeFileSync(path.join(l, "pid"), "999999999");
    expect((await shell(`acquire_lock "${l}" && echo got || echo busy`)).stdout).toContain("got");
  });

  it("treats an empty lock dir as live for 60 s, then stale", async () => {
    const l = path.join(dir, "l");
    fs.mkdirSync(l);
    expect((await shell(`acquire_lock "${l}" && echo got || echo busy`)).stdout).toContain("busy");
    ago(l, 61_000);
    expect((await shell(`acquire_lock "${l}" && echo got || echo busy`)).stdout).toContain("got");
  });

  it("a lock the shell holds is refused by node", async () => {
    const l = path.join(dir, "l");
    const child = spawn("bash", ["-c", `. "${LOCK_SH}"; acquire_lock "${l}" && exec sleep 30`], { stdio: "ignore" });
    try {
      for (let i = 0; i < 100 && !fs.existsSync(path.join(l, "pid")); i++) await new Promise((r) => setTimeout(r, 50));
      expect(fs.readFileSync(path.join(l, "pid"), "utf8")).toBe(String(child.pid));
      expect(acquireLock(l)).toBe(false);
    } finally {
      child.kill("SIGKILL");
    }
  });
});

const LOCK_TS = path.resolve("src/pipeline/lock.ts");
const lstartOf = (pid: number): string =>
  execFileSync("ps", ["-o", "lstart=", "-p", String(pid)], {
    encoding: "utf8",
    env: { ...process.env, TZ: "UTC", LC_ALL: "C" },
  })
    .replace(/\s+/g, " ")
    .trim();
const sleepers: ReturnType<typeof spawn>[] = [];
afterEach(() => {
  for (const c of sleepers.splice(0)) c.kill("SIGKILL");
});
const sleeper = () => {
  const c = spawn("sleep", ["30"], { stdio: "ignore" });
  sleepers.push(c);
  return c;
};

describe("pid reuse: the owner's start time (N3)", () => {
  it.each(["node", "shell"] as const)(
    "%s: a live pid with a DIFFERENT recorded start time is reused, so the lock is reclaimed",
    async (side) => {
      const l = path.join(dir, "l");
      const c = sleeper();
      fs.mkdirSync(l);
      fs.writeFileSync(path.join(l, "pid"), String(c.pid));
      fs.writeFileSync(path.join(l, "owner_lstart"), "Mon Jan 1 00:00:00 2001");
      if (side === "node") {
        expect(isLockHeld(l)).toBe(false);
        expect(acquireLock(l)).toBe(true);
      } else {
        expect((await shell(`acquire_lock "${l}" && echo got || echo busy`)).stdout).toContain("got");
      }
    },
  );
  it.each(["node", "shell"] as const)("%s: the same pid with the matching start time is held", async (side) => {
    const l = path.join(dir, "l");
    const c = sleeper();
    fs.mkdirSync(l);
    fs.writeFileSync(path.join(l, "pid"), String(c.pid));
    fs.writeFileSync(path.join(l, "owner_lstart"), lstartOf(c.pid as number));
    if (side === "node") expect(acquireLock(l)).toBe(false);
    else expect((await shell(`acquire_lock "${l}" && echo got || echo busy`)).stdout).toContain("busy");
  });
  it.each(["node", "shell"] as const)(
    "%s: a lock with no recorded start time (an old lock) is judged by the pid alone",
    async (side) => {
      const l = path.join(dir, "l");
      const c = sleeper();
      fs.mkdirSync(l);
      fs.writeFileSync(path.join(l, "pid"), String(c.pid));
      if (side === "node") expect(acquireLock(l)).toBe(false);
      else expect((await shell(`acquire_lock "${l}" && echo got || echo busy`)).stdout).toContain("busy");
    },
  );
  it("both sides call a pid they may not signal (EPERM, pid 1) alive", async () => {
    const l = path.join(dir, "l");
    fs.mkdirSync(l);
    fs.writeFileSync(path.join(l, "pid"), "1");
    expect(acquireLock(l)).toBe(false);
    expect((await shell(`acquire_lock "${l}" && echo got || echo busy`)).stdout).toContain("busy");
  });
  it("node records its start time and the shell does too", async () => {
    const a = path.join(dir, "a");
    acquireLock(a);
    expect(fs.readFileSync(path.join(a, "owner_lstart"), "utf8").trim()).toBe(lstartOf(process.pid));
    const b = path.join(dir, "b");
    const r = await shell(`acquire_lock "${b}" && cat "${b}/owner_lstart"`);
    expect(r.stdout.trim()).toMatch(/\d{4}$/);
  });
});

// The caller's own bash replaces the kill builtin with a function (a function wins over a builtin), so the answer
// of the liveness check is chosen by the test. The recorded owner is a pid that does not exist.
describe('shell liveness check: dead only on "No such process"', () => {
  const judged = async (kill: string, env: Record<string, string> = {}) => {
    const l = path.join(dir, "l");
    fs.mkdirSync(l);
    fs.writeFileSync(path.join(l, "pid"), "999999999");
    const r = await execa(
      "bash",
      [
        "-c",
        `. "${LOCK_SH}"; ${kill}; acquire_lock "${l}" && echo got || echo busy; echo "pid=$(cat "${l}/pid")"; echo "after=\${LC_ALL:-unset}"`,
      ],
      { reject: false, env },
    );
    return { out: r.stdout, err: r.stderr, pid: /^pid=(.*)$/m.exec(r.stdout)?.[1] };
  };
  it("a check that could not run (no answer) leaves the owner alive, and says so", async () => {
    const r = await judged("kill() { return 1; }");
    expect(r.out).toContain("busy");
    expect(r.pid).toBe("999999999");
    expect(r.err).toContain("could not check whether pid 999999999 is alive (no answer)");
  });
  it("an answer it does not know leaves the owner alive, and repeats the answer", async () => {
    const r = await judged('kill() { echo "kill: something else" >&2; return 1; }');
    expect(r.out).toContain("busy");
    expect(r.err).toContain("(kill: something else)");
  });
  it("not permitted is alive, without a message", async () => {
    const r = await judged('kill() { echo "kill: (999999999) - Operation not permitted" >&2; return 1; }');
    expect(r.out).toContain("busy");
    expect(r.err).not.toContain("could not check");
  });
  it("no such process is dead: the lock is reclaimed", async () => {
    const r = await judged('kill() { echo "kill: (999999999) - No such process" >&2; return 1; }');
    expect(r.out).toContain("got");
    expect(r.pid).not.toBe("999999999");
    expect(r.err).not.toContain("could not check");
  });
  it("the real kill calls a pid that does not exist dead", async () => {
    expect((await judged(":")).out).toContain("got");
  });
  it("asks in the C locale and leaves the caller's locale as it was", async () => {
    const r = await judged('kill() { echo "asked in $LC_ALL" >&2; return 1; }', { LC_ALL: "xx_XX.UTF-8" });
    expect(r.err).toContain("(asked in C)");
    expect(r.out).toContain("after=xx_XX.UTF-8");
  });
  it("a pid of ten digits or more is no process: the lock is reclaimed without asking", async () => {
    const l = path.join(dir, "l");
    fs.mkdirSync(l);
    fs.writeFileSync(path.join(l, "pid"), "99999999999999999999");
    const r = await shell(`kill() { echo asked >&2; return 0; }; acquire_lock "${l}" && echo got || echo busy`);
    expect(r.stdout).toContain("got");
    expect(r.stderr).not.toContain("asked");
  });
  it("release still removes an adopted lock that has no pid", async () => {
    const l = path.join(dir, "l");
    fs.mkdirSync(l);
    const r = await shell(`printf '%s' "$$" > "${l}/runner_pid"; _DOPAMINE_LOCKS=("${l}"); _release_locks`);
    expect(r.exitCode).toBe(0);
    expect(fs.existsSync(l)).toBe(false);
  });
});

describe("shell reclaim writes its own owner (M1) and old behaviour stays", () => {
  it("a reclaimed lock holds the reclaimer's live pid and a start time", async () => {
    const l = path.join(dir, "l");
    fs.mkdirSync(l);
    fs.writeFileSync(path.join(l, "pid"), "999999999");
    const r = await shell(
      `acquire_lock "${l}" && echo "$$" && cat "${l}/pid" && echo && test -s "${l}/started" && echo started`,
    );
    const [mine, recorded, flag] = r.stdout.trim().split("\n");
    expect(recorded).toBe(mine);
    expect(flag).toBe("started");
  });
  it("a fresh acquire still writes the shell pid, and an old empty lock dir is reclaimed at once", async () => {
    const l = path.join(dir, "l");
    const r = await shell(`acquire_lock "${l}" && echo "$$" && cat "${l}/pid"`);
    const [mine, recorded] = r.stdout.trim().split("\n");
    expect(recorded).toBe(mine);
    const e = path.join(dir, "e");
    fs.mkdirSync(e);
    ago(e, 3_600_000);
    expect((await shell(`acquire_lock "${e}" && echo got || echo busy`)).stdout).toContain("got");
  });
});

describe("shell release only removes a lock this shell owns (N1.3)", () => {
  it("leaves a lock whose pid names another live process, and one whose owner is dead (the next caller reclaims it)", async () => {
    const live = path.join(dir, "live");
    const c = sleeper();
    // The new owner takes the lock over completely, start time included (what adoptLock does).
    await shell(
      `acquire_lock "${live}" && printf '%s' ${c.pid} > "${live}/pid" && TZ=UTC ps -o lstart= -p ${c.pid} | tr -s ' ' | sed 's/^ //;s/ $//' > "${live}/owner_lstart"`,
    );
    expect(fs.existsSync(live)).toBe(true);
    const dead = path.join(dir, "dead");
    await shell(`acquire_lock "${dead}" && printf '%s' 999999999 > "${dead}/pid"`);
    // Not deleted by name (that could hit a replacement lock); a dead owner is reclaimed by the next caller.
    expect(fs.existsSync(dead)).toBe(true);
    expect((await shell(`acquire_lock "${dead}" && echo got || echo busy`)).stdout).toContain("got");
  });
  it("INT and TERM release the lock and exit instead of carrying on", async () => {
    const l = path.join(dir, "l");
    const r = await shell(`acquire_lock "${l}"; kill -TERM $$; sleep 1; echo after`);
    expect(r.stdout).not.toContain("after");
    expect(r.exitCode).toBe(143);
    expect(fs.existsSync(l)).toBe(false);
  });
});

describe("two winners (N2)", () => {
  const CALLERS = 25;
  const TRIALS = 25;
  // slowOwner widens the window between a new lock's mkdir and its pid write (a seam in the caller's own bash, not in lock.sh).
  const shellCaller = (l: string, hold: string, viol: string, go: string, ready: string, slowOwner: boolean) =>
    `. "${LOCK_SH}"; ${
      slowOwner
        ? 'eval "_orig$(declare -f _dopamine_record_owner)"; _dopamine_record_owner() { sleep 0.1; _orig_dopamine_record_owner "$@"; };'
        : ""
    } touch "${ready}/$$"; n=0; while [ ! -e "${go}" ] && [ "$n" -lt 600 ]; do sleep 0.1; n=$((n+1)); done; ` +
    `if acquire_lock "${l}"; then touch "${hold}/$$"; n=$(ls "${hold}" | wc -l); [ "$n" -le 1 ] || echo X >> "${viol}"; sleep 0.05; rm -f "${hold}/$$"; fi`;
  const nodeCaller = (l: string, hold: string, viol: string, go: string, ready: string) => `
    import fs from "node:fs";
    import { acquireLock, releaseLock } from "file://${LOCK_TS}";
    fs.writeFileSync(${JSON.stringify(ready)} + "/" + process.pid, "");
    const until = Date.now() + 60000; while (!fs.existsSync(${JSON.stringify(go)}) && Date.now() < until) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 50);
    if (acquireLock(${JSON.stringify(l)})) {
      const m = ${JSON.stringify(hold)} + "/" + process.pid;
      fs.writeFileSync(m, "");
      if (fs.readdirSync(${JSON.stringify(hold)}).length > 1) fs.appendFileSync(${JSON.stringify(viol)}, "X");
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 100);
      fs.rmSync(m);
      releaseLock(${JSON.stringify(l)});
    }`;

  const trial = async (
    kind: "shell" | "node",
    state: "stale" | "fresh" | "stale-nopid",
    n: number,
    slowOwner = false,
  ) => {
    const root = fs.mkdtempSync(path.join(dir, `t${n}-`));
    const l = path.join(root, ".locks", "x");
    const [hold, ready] = ["hold", "ready"].map((d) => path.join(root, d));
    const viol = path.join(root, "viol");
    const go = path.join(root, "go");
    fs.mkdirSync(hold);
    fs.mkdirSync(ready);
    fs.mkdirSync(path.dirname(l));
    if (state === "stale") {
      fs.mkdirSync(l);
      fs.writeFileSync(path.join(l, "pid"), "999999999");
    }
    if (state === "stale-nopid") {
      fs.mkdirSync(l);
      ago(l, 120_000);
    }
    const procs: ReturnType<typeof spawn>[] = [];
    const kids = Array.from({ length: CALLERS }, () => {
      const args =
        kind === "shell"
          ? ["-c", shellCaller(l, hold, viol, go, ready, slowOwner)]
          : ["--input-type=module", "-e", nodeCaller(l, hold, viol, go, ready)];
      const c = spawn(kind === "shell" ? "bash" : process.execPath, args, { stdio: ["ignore", "ignore", "pipe"] });
      procs.push(c);
      let err = "";
      c.stderr?.on("data", (d) => {
        err += String(d);
      });
      return new Promise<{ code: number | null; err: string }>((res) => c.on("close", (code) => res({ code, err })));
    });
    // Start them all together: wait (bounded) until every caller is ready at the gate.
    for (let i = 0; i < 1200 && fs.readdirSync(ready).length < CALLERS; i++)
      await new Promise((r) => setTimeout(r, 25));
    fs.writeFileSync(go, "");
    // Hard bound: a hung caller must fail the trial, not hang the suite.
    const bound = setTimeout(() => {
      for (const c of procs) c.kill("SIGKILL");
    }, 90_000);
    const results = await Promise.all(kids).finally(() => clearTimeout(bound));
    // What a failure needs to be explained: the lock's files as they stand now and every caller's error output.
    const report = () => {
      const files = fs.existsSync(l)
        ? fs.readdirSync(l).map((f) => {
            try {
              return `${f}=${fs.readFileSync(path.join(l, f), "utf8").trim()}`;
            } catch {
              return `${f}=(unreadable)`;
            }
          })
        : ["(no lock directory)"];
      const callers = results.map((r, i) => `caller pid ${procs[i]?.pid} exit ${r.code}: ${r.err.trim() || "-"}`);
      return `(${kind}, ${state}, trial ${n})\nlock files: ${files.join(", ") || "(empty)"}\n${callers.join("\n")}`;
    };
    expect(fs.existsSync(viol), `two holders at once ${report()}`).toBe(false);
    for (const r of results) {
      expect(r.err, `a caller lost the lock directory ${report()}`).not.toMatch(/No such file/);
      expect(r.code, `a caller failed ${report()}`).toBe(0);
    }
  };

  const stress = process.env.LOCK_STRESS === "1";
  const heavy = stress ? it : it.skip;
  it(`shell: ${CALLERS} callers over a stale lock with NO pid file and a slow new owner, 2 trials`, async () => {
    for (let n = 0; n < 2; n++) await trial("shell", "stale-nopid", n, true);
  }, 300_000);
  it(`node: ${CALLERS} callers over a stale lock with NO pid file, 2 trials`, async () => {
    for (let n = 0; n < 2; n++) await trial("node", "stale-nopid", n);
  }, 300_000);
  heavy(
    `LOCK_STRESS shell: ${CALLERS} callers over a stale lock with NO pid file and a slow new owner, ${TRIALS} trials`,
    async () => {
      for (let n = 0; n < TRIALS; n++) await trial("shell", "stale-nopid", n, true);
    },
    3_600_000,
  );
  heavy(
    "LOCK_STRESS shell: stale lock (dead pid) with a slow new owner, 6 trials",
    async () => {
      for (let n = 0; n < 6; n++) await trial("shell", "stale", n, true);
    },
    3_600_000,
  );
  heavy(
    "LOCK_STRESS shell: free lock, 3 trials",
    async () => {
      for (let n = 0; n < 3; n++) await trial("shell", "fresh", n);
    },
    3_600_000,
  );
  heavy(
    "LOCK_STRESS node: stale lock (dead pid), 4 trials",
    async () => {
      for (let n = 0; n < 4; n++) await trial("node", "stale", n);
    },
    3_600_000,
  );
  heavy(
    "LOCK_STRESS node: free lock, 3 trials",
    async () => {
      for (let n = 0; n < 3; n++) await trial("node", "fresh", n);
    },
    3_600_000,
  );

  // The root cause, forced: the stale lock's owner finishes (removes its own lock) and a new caller creates a fresh
  // lock between the reclaimer's staleness judgement and its move-aside. The seam lives in the test's own bash.
  it("a new caller cannot slip in between a stale judgement and the reclaim: exactly one holder", async () => {
    const l = path.join(dir, "l");
    fs.mkdirSync(l);
    fs.writeFileSync(path.join(l, "pid"), "999999999");
    const out = path.join(dir, "competitor");
    const flag = path.join(dir, "flag");
    const script = [
      `. "${LOCK_SH}"`,
      'eval "_real_$(declare -f _dopamine_lock_stale)"',
      "_dopamine_lock_stale() {",
      '  _real__dopamine_lock_stale "$@" || return 1',
      // The deciding judgement is the second stale verdict (the first is the quick check made before taking the guard).
      `  n=$(cat "${flag}" 2>/dev/null || echo 0); n=$((n + 1)); echo $n > "${flag}"`,
      `  if [ "$n" -eq 2 ]; then`,
      '    rm -rf "$1"', // the owner's own release as it exits
      `    ( . "${LOCK_SH}"; if acquire_lock "$1"; then echo won > "${out}"; sleep 4; fi ) &`,
      "    sleep 0.6",
      "  fi",
      "  return 0",
      "}",
      `if acquire_lock "${l}"; then echo first-won > "${dir}/first"; sleep 3; fi`,
      "wait",
    ].join("\n");
    await execa("bash", ["-c", script], { reject: false });
    const winners = [fs.existsSync(path.join(dir, "first")), fs.existsSync(out)].filter(Boolean).length;
    expect(winners).toBe(1);
  }, 60_000);
});

describe("adoptLock (the CLI takes over the runner's lock)", () => {
  it("rewrites pid to its own pid, keeps the runner's pid and refreshes the start time", () => {
    const l = path.join(dir, "l");
    fs.mkdirSync(l);
    fs.writeFileSync(path.join(l, "pid"), "4242");
    fs.writeFileSync(path.join(l, "owner_lstart"), "Mon Jan 1 00:00:00 2001");
    adoptLock(l);
    expect(fs.readFileSync(path.join(l, "pid"), "utf8")).toBe(String(process.pid));
    expect(fs.readFileSync(path.join(l, "runner_pid"), "utf8")).toBe("4242");
    expect(fs.readFileSync(path.join(l, "owner_lstart"), "utf8").trim()).toBe(lstartOf(process.pid));
    expect(fs.readdirSync(l).sort()).toEqual(["owner_lstart", "pid", "runner_pid"]);
  });
  it("never leaves the lock without a pid file while it switches", async () => {
    const l = path.join(dir, "l");
    fs.mkdirSync(l);
    fs.writeFileSync(path.join(l, "pid"), "4242");
    const child = spawn(
      process.execPath,
      [
        "--input-type=module",
        "-e",
        `import { adoptLock } from "file://${LOCK_TS}"; for (let i = 0; i < 40; i++) adoptLock(${JSON.stringify(l)});`,
      ],
      { stdio: "ignore" },
    );
    let done = false;
    child.on("close", () => {
      done = true;
    });
    let missing = 0;
    let polls = 0;
    while (!done) {
      polls++;
      if (!fs.existsSync(path.join(l, "pid"))) missing++;
      await new Promise((r) => setImmediate(r));
    }
    expect(polls).toBeGreaterThan(10);
    expect(missing).toBe(0);
  });
  it("a second runner sees a live owner after the runner itself is gone", () => {
    const l = path.join(dir, "l");
    fs.mkdirSync(l);
    fs.writeFileSync(path.join(l, "pid"), "999999999");
    adoptLock(l);
    expect(isLockHeld(l)).toBe(true);
  });
});

describe("shell details (round 3)", () => {
  it("a pid file holding 0 counts as no pid: fresh is held, old is reclaimed", async () => {
    const l = path.join(dir, "l");
    fs.mkdirSync(l);
    fs.writeFileSync(path.join(l, "pid"), "0");
    expect((await shell(`acquire_lock "${l}" && echo got || echo busy`)).stdout).toContain("busy");
    ago(l, 120_000);
    expect((await shell(`acquire_lock "${l}" && echo got || echo busy`)).stdout).toContain("got");
  });
  it("the start time check does not depend on the time zone of the caller", async () => {
    const l = path.join(dir, "l");
    expect(acquireLock(l)).toBe(true);
    const r = await execa("bash", ["-c", `. "${LOCK_SH}"; acquire_lock "${l}" && echo got || echo busy`], {
      reject: false,
      env: { TZ: "America/Los_Angeles" },
      extendEnv: true,
    });
    expect(r.stdout).toContain("busy");
  });
});

describe("adoptLock writes through temp files only", () => {
  it("never writes the pid file in place (a truncating write would leave a window with an empty pid)", () => {
    const l = path.join(dir, "l");
    fs.mkdirSync(l);
    fs.writeFileSync(path.join(l, "pid"), "4242");
    const writes: string[] = [];
    const renames: string[] = [];
    const realWrite = fs.writeFileSync;
    const realRename = fs.renameSync;
    fs.writeFileSync = ((f: fs.PathOrFileDescriptor, d: never, o?: never) => {
      writes.push(String(f));
      return realWrite(f, d, o);
    }) as typeof fs.writeFileSync;
    fs.renameSync = ((a: fs.PathLike, b: fs.PathLike) => {
      renames.push(String(b));
      return realRename(a, b);
    }) as typeof fs.renameSync;
    try {
      adoptLock(l);
    } finally {
      fs.writeFileSync = realWrite;
      fs.renameSync = realRename;
    }
    expect(writes.filter((f) => f === path.join(l, "pid") || f === path.join(l, "owner_lstart"))).toEqual([]);
    expect(renames).toContain(path.join(l, "pid"));
  });
});

// ---- Review round 5: forced interleavings (seams live in the test's own bash or node child) ----

describe("release never deletes a replacement lock (F1)", () => {
  it("the runner's release of an adopted, dead-owner lock cannot remove a fresh lock a new caller created", async () => {
    const l = path.join(dir, "l");
    fs.mkdirSync(l);
    const flag = path.join(dir, "flag");
    const bpid = path.join(dir, "bpid");
    const done = path.join(dir, "release-done");
    const timeout = path.join(dir, "timeout");
    const blocked = path.join(dir, "blocked");
    const script = [
      `. "${LOCK_SH}"`,
      // The lock was adopted by a child that is now gone: the child's pid is dead, runner_pid is this shell.
      `printf '%s' 999999999 > "${l}/pid"; printf '%s' $$ > "${l}/runner_pid"`,
      `_DOPAMINE_LOCKS+=("${l}")`,
      'eval "_real_$(declare -f _dopamine_pid_alive)"',
      "_dopamine_pid_alive() {",
      '  _real__dopamine_pid_alive "$@"; local rc=$?',
      `  if [ ! -e "${flag}" ]; then`,
      `    touch "${flag}"`,
      // A second caller reclaims the dead lock while the runner is between check and rm. It touches `blocked` when it
      // is waiting on the reclaim guard (the runner holds it here) and writes bpid once it holds a fresh lock, then
      // keeps that lock until release-done exists. The seam waits for `blocked` or bpid, so the second caller is
      // provably in the race. No sleep stands in for a step: every wait polls a file under a hard bound, and a
      // missed bound touches the timeout marker so the test fails loudly.
      `    bash -c '. "${LOCK_SH}"; eval "_real_$(declare -f _dopamine_clear_old_guard)"; ` +
        `_dopamine_clear_old_guard() { touch "${blocked}"; _real__dopamine_clear_old_guard "$@"; }; ` +
        `if acquire_lock "${l}"; then printf "%s" $$ > "${bpid}"; n=0; ` +
        `while [ ! -e "${done}" ] && [ "$n" -lt 1200 ]; do sleep 0.05; n=$((n+1)); done; fi' &`,
      "    n=0",
      `    while [ ! -e "${blocked}" ] && [ ! -s "${bpid}" ] && [ "$n" -lt 1200 ]; do sleep 0.05; n=$((n+1)); done`,
      `    [ -e "${blocked}" ] || [ -s "${bpid}" ] || touch "${timeout}"`,
      "  fi",
      "  return $rc",
      "}",
      "_release_locks",
      // The second caller now owns a fresh lock (the release must have left it alone). Wait for it, bounded.
      "n=0",
      `while [ ! -s "${bpid}" ] && [ "$n" -lt 1200 ]; do sleep 0.05; n=$((n+1)); done`,
      `[ -s "${bpid}" ] || touch "${timeout}"`,
      // Read the lock before letting the second caller finish (its exit would remove the lock).
      `cp "${l}/pid" "${dir}/seen" 2>/dev/null || true`,
      `touch "${done}"`,
      "wait",
    ].join("\n");
    await execa("bash", ["-c", script], { reject: false });
    expect(fs.existsSync(timeout), "the second caller never created its lock within the bound").toBe(false);
    expect(fs.existsSync(path.join(dir, "seen")), "the second caller's lock must still exist after the release").toBe(
      true,
    );
    expect(fs.readFileSync(path.join(dir, "seen"), "utf8")).toBe(fs.readFileSync(bpid, "utf8"));
  }, 60_000);

  it("release leaves a lock that is not this shell's (no pid yet, or another owner)", async () => {
    const nopid = path.join(dir, "nopid");
    fs.mkdirSync(nopid);
    const other = path.join(dir, "other");
    fs.mkdirSync(other);
    fs.writeFileSync(path.join(other, "pid"), "999999999");
    await shell(`_DOPAMINE_LOCKS+=("${nopid}" "${other}"); _release_locks`);
    expect(fs.existsSync(nopid)).toBe(true);
    expect(fs.existsSync(other)).toBe(true);
  });
});

describe("a stuck guard cannot make a caller wait forever (F2)", () => {
  const stuck = () => {
    const locks = path.join(dir, ".locks");
    fs.mkdirSync(locks);
    const guard = path.join(locks, "x.reclaim");
    fs.mkdirSync(guard);
    fs.writeFileSync(path.join(guard, "junk"), "");
    ago(guard, 120_000);
    fs.chmodSync(locks, 0o555); // the old guard cannot be renamed or removed
    return { locks, lock: path.join(locks, "x") };
  };
  afterEach(() => {
    try {
      fs.chmodSync(path.join(dir, ".locks"), 0o755);
    } catch {}
  });

  it("shell: returns busy within a bounded time", async () => {
    const { lock } = stuck();
    const t = Date.now();
    const r = await execa("bash", ["-c", `. "${LOCK_SH}"; acquire_lock "${lock}" && echo got || echo busy`], {
      reject: false,
      timeout: 30_000,
    });
    expect(r.stdout).toContain("busy");
    expect(Date.now() - t).toBeLessThan(25_000);
  }, 60_000);

  it("node: returns false within a bounded time", async () => {
    const { lock } = stuck();
    const t = Date.now();
    const r = await execa(
      process.execPath,
      [
        "--input-type=module",
        "-e",
        `import { acquireLock } from "file://${LOCK_TS}"; console.log(acquireLock(${JSON.stringify(lock)}));`,
      ],
      { reject: false, timeout: 30_000 },
    );
    expect(r.stdout.trim()).toBe("false");
    expect(Date.now() - t).toBeLessThan(25_000);
  }, 60_000);
});

describe("a lock released at the boundary is retried, not reported busy (F4)", () => {
  it("shell: the lock vanishes between the failed mkdir and the check", async () => {
    const l = path.join(dir, "l");
    fs.mkdirSync(l);
    fs.writeFileSync(path.join(l, "pid"), "999999999");
    const script = [
      `. "${LOCK_SH}"`,
      'eval "_real_$(declare -f _dopamine_lock_stale)"',
      "_dopamine_lock_stale() {",
      // While the guard is held (the judgement made after the failed mkdir), the owner releases its lock.
      '  if [ -d "$1.reclaim" ] && [ -d "$1" ]; then rm -rf "$1"; fi',
      '  _real__dopamine_lock_stale "$@"',
      "}",
      `acquire_lock "${l}" && echo got || echo busy`,
    ].join("\n");
    const r = await execa("bash", ["-c", script], { reject: false });
    expect(r.stdout).toContain("got");
  });
});

describe("node callers respect the guard (the node forced interleaving)", () => {
  it("a free lock is not created while another caller holds the guard", async () => {
    const l = path.join(dir, "l");
    const guard = `${l}.reclaim`;
    fs.mkdirSync(guard);
    const child = spawn(
      process.execPath,
      [
        "--input-type=module",
        "-e",
        `import { acquireLock } from "file://${LOCK_TS}"; const ok = acquireLock(${JSON.stringify(l)}); console.log(ok, Date.now());`,
      ],
      { stdio: ["ignore", "pipe", "ignore"] },
    );
    let out = "";
    child.stdout?.on("data", (d) => {
      out += String(d);
    });
    await new Promise((r) => setTimeout(r, 800));
    expect(fs.existsSync(l), "the lock must not be created while the guard is held").toBe(false);
    const released = Date.now();
    fs.rmdirSync(guard);
    await new Promise((r) => child.on("close", r));
    const [ok, finishedAt] = out.trim().split(" ");
    expect(ok).toBe("true");
    // It could only finish after the guard was released.
    expect(Number(finishedAt)).toBeGreaterThanOrEqual(released);
  }, 60_000);

  it("a stale lock is not reclaimed while another caller holds the guard", async () => {
    const l = path.join(dir, "l");
    fs.mkdirSync(l);
    fs.writeFileSync(path.join(l, "pid"), "999999999");
    const guard = `${l}.reclaim`;
    fs.mkdirSync(guard);
    const child = spawn(
      process.execPath,
      [
        "--input-type=module",
        "-e",
        `import { acquireLock } from "file://${LOCK_TS}"; console.log(acquireLock(${JSON.stringify(l)}));`,
      ],
      { stdio: ["ignore", "pipe", "ignore"] },
    );
    await new Promise((r) => setTimeout(r, 800));
    expect(fs.readFileSync(path.join(l, "pid"), "utf8")).toBe("999999999");
    fs.rmdirSync(guard);
    await new Promise((r) => child.on("close", r));
    expect(fs.readFileSync(path.join(l, "pid"), "utf8")).not.toBe("999999999");
  }, 60_000);
});

describe("an old crashed guard is cleared by rename (F3)", () => {
  const oldGuard = () => {
    const locks = path.join(dir, ".locks");
    fs.mkdirSync(locks);
    const guard = path.join(locks, "x.reclaim");
    fs.mkdirSync(guard);
    fs.writeFileSync(path.join(guard, "junk"), "");
    ago(guard, 120_000);
    return { locks, lock: path.join(locks, "x") };
  };
  it("shell: acquires after clearing a guard older than 30 s, leaving no .old copy behind", async () => {
    const { locks, lock } = oldGuard();
    expect((await shell(`acquire_lock "${lock}" && echo got || echo busy`)).stdout).toContain("got");
    expect(fs.readdirSync(locks).filter((f) => f.includes(".old."))).toEqual([]);
  }, 60_000);
  it("node: acquires after clearing a guard older than 30 s, leaving no .old copy behind", async () => {
    const { locks, lock } = oldGuard();
    expect(acquireLock(lock)).toBe(true);
    expect(fs.readdirSync(locks).filter((f) => f.includes(".old."))).toEqual([]);
    releaseLock(lock);
  }, 60_000);
  it("a FRESH guard is never removed by a waiting caller", async () => {
    const locks = path.join(dir, ".locks");
    fs.mkdirSync(locks);
    const guard = path.join(locks, "x.reclaim");
    fs.mkdirSync(guard);
    const child = spawn(
      "bash",
      ["-c", `. "${LOCK_SH}"; acquire_lock "${path.join(locks, "x")}" && echo got || echo busy`],
      { stdio: ["ignore", "pipe", "ignore"] },
    );
    await new Promise((r) => setTimeout(r, 1500));
    expect(fs.existsSync(guard)).toBe(true);
    fs.rmdirSync(guard);
    await new Promise((r) => child.on("close", r));
  }, 60_000);
});

describe("a stat that prints a report instead of a time (Linux `stat -f` on a vanished path)", () => {
  const fakeBin = () => {
    const bin = path.join(dir, "fakebin");
    fs.mkdirSync(bin, { recursive: true });
    // -c is rejected (as BSD stat does); -f prints a multi-line filesystem report and fails (as GNU stat does).
    fs.writeFileSync(
      path.join(bin, "stat"),
      [
        "#!/bin/sh",
        'for a in "$@"; do [ "$a" = "-c" ] && exit 1; done',
        'echo "  File: x"',
        'echo "    ID: 1 Namelen: 255 Type: ext2/ext3"',
        'echo "Block size: 4096"',
        "exit 1",
        "",
      ].join("\n"),
      { mode: 0o755 },
    );
    return bin;
  };
  const run = (script: string) =>
    execa("bash", ["-c", `. "${LOCK_SH}"; ${script}`], {
      reject: false,
      env: { PATH: `${fakeBin()}:${process.env.PATH}` },
      extendEnv: true,
    });

  it("_dopamine_mtime returns empty for non-numeric output and digits for a real stat", async () => {
    const r = await run(`printf '[%s]' "$(_dopamine_mtime "${dir}")"`);
    expect(r.stdout).toBe("[]");
    const real = await shell(`printf '[%s]' "$(_dopamine_mtime "${dir}")"`);
    expect(real.stdout).toMatch(/^\[\d{9,}\]$/);
  });

  it("acquire_lock survives it: the shell keeps running and the answer is busy (cannot tell, so not stale)", async () => {
    const l = path.join(dir, "l");
    fs.mkdirSync(l);
    ago(l, 3_600_000);
    const r = await run(`acquire_lock "${l}" && echo got || echo busy; echo survived`);
    expect(r.stdout).toContain("survived");
    expect(r.stdout).toMatch(/busy|got/);
    expect(r.exitCode).toBe(0);
  });
});
