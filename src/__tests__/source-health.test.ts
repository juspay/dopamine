// src/__tests__/source-health.test.ts
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  type SourceOutcome,
  alertFailing,
  failedCollectOutcomes,
  failingSources,
  loadAllHealth,
  loadHealth,
  migrateHealthKeys,
  recordSourceRun,
  saveHealth,
} from "../sources/health.js";

const HOUR = 3_600_000;
const T0 = new Date("2026-10-18T00:00:00Z");
const at = (hours: number) => new Date(T0.getTime() + hours * HOUR);

describe("recordSourceRun", () => {
  it("records a success and clears a failing streak", () => {
    let h = recordSourceRun({}, "youtube", { ok: false, error: "boom" }, T0);
    h = recordSourceRun(h, "youtube", { ok: true }, at(1));
    expect(h.youtube).toMatchObject({ last_success: at(1).toISOString(), failing_since: null });
    expect(failingSources(h, at(100))).toEqual([]);
  });

  it("keeps the start of a failing streak across repeated failures", () => {
    let h = recordSourceRun({}, "youtube", { ok: true }, T0);
    h = recordSourceRun(h, "youtube", { ok: false, error: "first" }, at(1));
    h = recordSourceRun(h, "youtube", { ok: false, error: "second" }, at(5));
    expect(h.youtube).toMatchObject({
      failing_since: at(1).toISOString(),
      last_failure: at(5).toISOString(),
      last_error: "second",
    });
  });

  it("does not mutate the file it is given", () => {
    const before = recordSourceRun({}, "x", { ok: true }, T0);
    const snapshot = structuredClone(before);
    recordSourceRun(before, "x", { ok: false, error: "e" }, at(1));
    expect(before).toEqual(snapshot);
  });
});

describe("failingSources", () => {
  const failedAfterSuccess = (hours: number) => {
    let h = recordSourceRun({}, "youtube", { ok: true }, T0);
    h = recordSourceRun(h, "youtube", { ok: false, error: "e" }, at(hours));
    return h;
  };

  it("lists a source whose last success is more than 24 hours old and whose latest run failed", () => {
    expect(failingSources(failedAfterSuccess(25), at(25))).toEqual(["youtube"]);
  });

  it("does not list one that last succeeded 23 hours ago", () => {
    expect(failingSources(failedAfterSuccess(23), at(23))).toEqual([]);
  });

  it("lists a source that never succeeded once it has been failing for more than 24 hours", () => {
    let h = recordSourceRun({}, "x", { ok: false, error: "e" }, T0);
    expect(failingSources(h, at(23))).toEqual([]);
    h = recordSourceRun(h, "x", { ok: false, error: "e" }, at(25));
    expect(failingSources(h, at(25))).toEqual(["x"]);
  });

  it("honours a different threshold and returns names sorted", () => {
    let h = recordSourceRun({}, "youtube", { ok: false, error: "e" }, T0);
    h = recordSourceRun(h, "x", { ok: false, error: "e" }, T0);
    expect(failingSources(h, at(3), 2)).toEqual(["x", "youtube"]);
  });
});

describe("alertFailing", () => {
  it("sends one message per failing source", async () => {
    const send = vi.fn(async (_message: string) => {});
    const health = recordSourceRun(
      recordSourceRun({}, "x", { ok: true }, T0),
      "youtube",
      { ok: false, error: "youtube:work: invalid_grant; run: npm run youtube:auth -- --account work" },
      T0,
    );
    await alertFailing(["youtube", "x"], health, send);
    expect(send.mock.calls.map((c) => c[0])).toEqual([
      "Source youtube has been failing for over 24h: youtube:work: invalid_grant; run: npm run youtube:auth -- --account work",
      "Source x has been failing for over 24h",
    ]);
  });

  it("never throws even when sending fails", async () => {
    const send = vi.fn(async () => {
      throw new Error("no notifier");
    });
    await expect(alertFailing(["youtube"], {}, send)).resolves.toBeUndefined();
  });
});

describe("loadHealth and saveHealth", () => {
  let dir: string;
  beforeEach(async () => {
    dir = await fs.mkdtemp(path.join(os.tmpdir(), "health-"));
  });
  afterEach(async () => {
    await fs.rm(dir, { recursive: true, force: true });
  });

  it("round-trips and reads a missing or corrupt file as empty", async () => {
    const p = path.join(dir, "source_health.json");
    expect(await loadHealth(p)).toEqual({});
    const h = recordSourceRun({}, "youtube:main", { ok: true }, T0);
    await saveHealth(h, p);
    expect(await loadHealth(p)).toEqual(h);
    await fs.writeFile(p, "[oops", "utf8");
    expect(await loadHealth(p)).toEqual({});
  });
});

describe("per-account health", () => {
  const rec = (error: string | null, success: string | null = null) => ({
    last_success: success,
    last_failure: null,
    last_error: error,
    failing_since: null,
  });

  it("migrates a bare source key to its :main account, idempotently", () => {
    const once = migrateHealthKeys({ youtube: rec("a") });
    expect(once).toEqual({ "youtube:main": rec("a") });
    expect(migrateHealthKeys(once)).toEqual(once);
  });

  it("lets the :main record win over a bare key", () => {
    expect(migrateHealthKeys({ youtube: rec("A"), "youtube:main": rec("B") })).toEqual({ "youtube:main": rec("B") });
  });

  it("names the failing account", () => {
    let h = recordSourceRun({}, "youtube:main", { ok: true }, T0);
    h = recordSourceRun(h, "youtube:work", { ok: false, error: "x" }, T0);
    expect(failingSources(h, at(25))).toEqual(["youtube:work"]);
  });

  describe("on disk", () => {
    let dir: string;
    beforeEach(async () => {
      dir = await fs.mkdtemp(path.join(os.tmpdir(), "health-acct-"));
    });
    afterEach(async () => {
      await fs.rm(dir, { recursive: true, force: true });
    });

    it("loadHealth migrates on read", async () => {
      const f = path.join(dir, "h.json");
      await fs.writeFile(f, JSON.stringify({ x: rec("e") }));
      expect(await loadHealth(f)).toEqual({ "x:main": rec("e") });
    });

    it("loadAllHealth merges both files, tolerates a missing harvest file, newest record wins", async () => {
      const a = path.join(dir, "a.json");
      const b = path.join(dir, "b.json");
      await fs.writeFile(
        a,
        JSON.stringify({ "x:main": rec("old", "2026-01-01T00:00:00Z"), "youtube:main": rec(null) }),
      );
      expect(await loadAllHealth(a, b)).toEqual({
        "x:main": rec("old", "2026-01-01T00:00:00Z"),
        "youtube:main": rec(null),
      });
      await fs.writeFile(b, JSON.stringify({ "x:main": rec("new", "2026-02-01T00:00:00Z"), "x:work": rec(null) }));
      const all = await loadAllHealth(a, b);
      expect(all["x:main"].last_error).toBe("new");
      expect(Object.keys(all).sort()).toEqual(["x:main", "x:work", "youtube:main"]);
    });
  });
});

describe("failedCollectOutcomes", () => {
  it("keeps every account's outcome when a multi-account collector throws", () => {
    const per = new Map<string, SourceOutcome>([
      ["youtube:main", { ok: false, error: "youtube:main: boom" }],
      ["youtube:work", { ok: false, error: "youtube:work: bang" }],
    ]);
    const out = failedCollectOutcomes({ source: "youtube", accountOutcomes: () => per }, "boom");
    expect([...out.keys()]).toEqual(["youtube:main", "youtube:work"]);
    expect([...out.values()].every((o) => !o.ok)).toBe(true);
  });

  it("falls back to a failing main when there are no per-account outcomes", () => {
    expect(failedCollectOutcomes({ source: "x" }, "down")).toEqual(new Map([["x:main", { ok: false, error: "down" }]]));
    expect(failedCollectOutcomes({ source: "x", accountOutcomes: () => new Map() }, "down").size).toBe(1);
  });
});
