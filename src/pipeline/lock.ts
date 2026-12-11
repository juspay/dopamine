import { execFileSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

/** A lock directory with no readable pid is a lock still being created: live for this long, then stale. */
const NO_PID_GRACE_MS = 60_000;

function readFileTrim(file: string): string | undefined {
  try {
    return fs.readFileSync(file, "utf8").trim();
  } catch {
    return undefined;
  }
}

function readPid(lockPath: string): number | undefined {
  const pid = Number.parseInt(readFileTrim(path.join(lockPath, "pid")) ?? "", 10);
  return Number.isInteger(pid) && pid > 0 ? pid : undefined;
}

function pidAlive(pid: number): boolean {
  try {
    process.kill(pid, 0);
    return true;
  } catch (err) {
    // EPERM: the process exists but belongs to someone else. scripts/lock.sh applies the same rule.
    return (err as NodeJS.ErrnoException).code === "EPERM";
  }
}

/** The process start time as `ps -o lstart=` prints it, spaces collapsed. undefined when ps cannot tell. */
function lstartOf(pid: number): string | undefined {
  try {
    const out = execFileSync("ps", ["-o", "lstart=", "-p", String(pid)], {
      encoding: "utf8",
      timeout: 3000,
      stdio: ["ignore", "pipe", "ignore"],
      // The same time zone and locale as scripts/lock.sh uses, so the two sides compare equal strings.
      env: { ...process.env, TZ: "UTC", LC_ALL: "C" },
    });
    return out.replace(/\s+/g, " ").trim() || undefined;
  } catch {
    return undefined;
  }
}

type Verdict = { kind: "missing" } | { kind: "held" } | { kind: "stale"; pid: number | undefined };

/**
 * The shared rule (scripts/lock.sh applies the same): the recorded pid decides, never the age of the directory.
 * A live pid whose current start time differs from the recorded `owner_lstart` is a REUSED pid, so the lock is
 * stale; when ps cannot tell, the owner counts as alive. A directory with no pid is a lock being created: held
 * for 60 seconds from its mtime. A directory that cannot be read is held (never reclaimed on a guess).
 */
function judge(lockPath: string): Verdict {
  let st: fs.Stats;
  try {
    st = fs.statSync(lockPath);
  } catch (err) {
    return (err as NodeJS.ErrnoException).code === "ENOENT" ? { kind: "missing" } : { kind: "held" };
  }
  const pid = readPid(lockPath);
  if (pid === undefined) {
    return Date.now() - st.mtimeMs < NO_PID_GRACE_MS ? { kind: "held" } : { kind: "stale", pid: undefined };
  }
  if (!pidAlive(pid)) return { kind: "stale", pid };
  const recorded = readFileTrim(path.join(lockPath, "owner_lstart"));
  if (recorded) {
    const current = lstartOf(pid);
    if (current !== undefined && current !== recorded) return { kind: "stale", pid };
  }
  return { kind: "held" };
}

/** True when the lock directory exists and its owner is alive. */
export function isLockHeld(lockPath: string): boolean {
  return judge(lockPath).kind === "held";
}

function writeAtomic(file: string, content: string): void {
  const tmp = path.join(path.dirname(file), `.tmp.${path.basename(file)}.${process.pid}`);
  fs.writeFileSync(tmp, content);
  fs.renameSync(tmp, file);
}

let myLstart: string | undefined | null = null; // null: not computed yet

function claim(lockPath: string): void {
  fs.mkdirSync(lockPath);
  try {
    fs.writeFileSync(path.join(lockPath, "pid"), String(process.pid));
    fs.writeFileSync(path.join(lockPath, "started"), String(Math.floor(Date.now() / 1000)));
    if (myLstart === null) myLstart = lstartOf(process.pid);
    if (myLstart) fs.writeFileSync(path.join(lockPath, "owner_lstart"), myLstart);
  } catch (err) {
    fs.rmSync(lockPath, { recursive: true, force: true });
    throw new Error(`cannot record the lock owner in ${lockPath}: ${err instanceof Error ? err.message : String(err)}`);
  }
}

const GUARD_STALE_MS = 30_000;
const GUARD_WAIT_MS = 5_000;

function sleepMs(ms: number): void {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}

/**
 * A guard left by a crashed caller is moved aside by rename once it is more than 30 s old (so two cleaners cannot
 * delete each other's fresh guard); the renamed copy is deleted only if it really was old, otherwise put back.
 * Failing to remove it is fine: the caller's loop still sleeps and counts toward its deadline.
 */
function clearOldGuard(guard: string): void {
  try {
    if (Date.now() - fs.statSync(guard).mtimeMs <= GUARD_STALE_MS) return;
    const aside = `${guard}.old.${process.pid}.${randomBytes(4).toString("hex")}`;
    fs.renameSync(guard, aside);
    let old = true;
    try {
      old = Date.now() - fs.statSync(aside).mtimeMs > GUARD_STALE_MS;
    } catch {
      // gone: nothing to put back
    }
    if (old) fs.rmSync(aside, { recursive: true, force: true });
    else if (!fs.existsSync(guard)) fs.renameSync(aside, guard);
  } catch {
    // cannot be cleared (not ours, not removable): the caller keeps waiting until its deadline
  }
}

/** The `<lock>.reclaim` guard. Held for milliseconds; every pass sleeps and counts toward the 5 s deadline. */
function takeGuard(guard: string): boolean {
  const deadline = Date.now() + GUARD_WAIT_MS;
  for (;;) {
    try {
      fs.mkdirSync(guard);
      return true;
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code !== "EEXIST") throw err;
    }
    if (Date.now() > deadline) return false;
    clearOldGuard(guard);
    sleepMs(10);
  }
}

/**
 * mkdir-based advisory lock shared with scripts/lock.sh: the lock directory holds the owner's `pid`, a `started`
 * epoch and the owner's `owner_lstart`. A stale lock (dead owner, reused pid, or an empty directory older than
 * 60 s) is reclaimed.
 *
 * Everything that can change who owns the lock (taking a free lock, reclaiming a stale one) happens while holding
 * the `<lock>.reclaim` guard, so a stale judgement can never be overtaken. Without the guard a dying owner removes
 * its own lock, a new caller creates a fresh one, and a reclaimer that judged the OLD lock moves the NEW one aside:
 * two callers then both think they hold it. Only a live owner removing its OWN lock happens outside the guard
 * (nobody can reclaim a lock whose owner is alive). Returns false when another live run holds it (or the guard stayed
 * busy for 5 s, which is the safe answer).
 */
export function acquireLock(lockPath: string): boolean {
  const guard = `${lockPath}.reclaim`;
  // A live lock is simply busy: answer without the guard ("busy" is always safe). Only a free or a stale lock
  // needs the guard, and it is judged again under it.
  if (judge(lockPath).kind === "held") return false;
  if (myLstart === null) myLstart = lstartOf(process.pid); // computed before the guard: ps is slow on a busy machine
  if (!takeGuard(guard)) return false;
  try {
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        claim(lockPath);
        return true;
      } catch (err) {
        if ((err as NodeJS.ErrnoException).code !== "EEXIST") throw err;
      }
      const verdict = judge(lockPath);
      if (verdict.kind === "missing") continue; // released between the failed mkdir and now: mkdir again
      if (verdict.kind !== "stale") return false;
      const aside = path.join(path.dirname(lockPath), `.stale.${process.pid}.${randomBytes(6).toString("hex")}`);
      try {
        fs.renameSync(lockPath, aside);
      } catch {
        // the owner's own release removed it first
      }
      fs.rmSync(aside, { recursive: true, force: true });
    }
    return false;
  } finally {
    fs.rmSync(guard, { recursive: true, force: true });
  }
}

/**
 * The CLI under scripts/run-proposals.sh takes over the runner's lock: `pid` becomes this process (so a SIGKILLed
 * runner still leaves a live owner) and the runner's pid is kept in `runner_pid`. Every file is replaced by a
 * rename of a temp file inside the lock directory, so there is never a moment without a pid. owner_lstart is
 * dropped for the instant between the pid switch and its rewrite (the check then falls back to the pid alone).
 */
export function adoptLock(lockPath: string): void {
  const old = readFileTrim(path.join(lockPath, "pid"));
  if (old) writeAtomic(path.join(lockPath, "runner_pid"), old);
  fs.rmSync(path.join(lockPath, "owner_lstart"), { force: true });
  writeAtomic(path.join(lockPath, "pid"), String(process.pid));
  const lstart = lstartOf(process.pid);
  if (lstart) writeAtomic(path.join(lockPath, "owner_lstart"), lstart);
}

/** Removes the lock only when this process is its recorded owner (never one with no pid: it may be someone's fresh lock). */
export function releaseLock(lockPath: string): void {
  if (readPid(lockPath) !== process.pid) return;
  try {
    fs.rmSync(lockPath, { recursive: true, force: true });
  } catch {
    // already gone — nothing to release
  }
}
