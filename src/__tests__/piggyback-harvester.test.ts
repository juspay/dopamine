import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { harvest } from "../pipeline/piggyback/harvester.js";
import { type AccountEntry, signInCommand } from "../sources/accounts.js";
import type { MetadataEntry } from "../types/index.js";

const main: AccountEntry = { source: "instagram", id: "main", profileDir: "/p/main", port: 9455 };
const work: AccountEntry = { source: "instagram", id: "work", profileDir: "/p/work", port: 9460 };

const entry = (pk: string, ref: string): MetadataEntry =>
  ({
    pk,
    code: `c${pk}`,
    media_type: 2,
    taken_at: null,
    caption_text: null,
    username: "u",
    accounts: [ref],
  }) as MetadataEntry;

describe("harvest", () => {
  let dir: string;
  let health: string;
  let savedExit: typeof process.exitCode;
  beforeEach(async () => {
    dir = await fs.mkdtemp(path.join(os.tmpdir(), "harvest-"));
    health = path.join(dir, "harvest_health.json");
    savedExit = process.exitCode;
    process.exitCode = undefined;
  });
  afterEach(async () => {
    process.exitCode = savedExit;
    await fs.rm(dir, { recursive: true, force: true });
  });

  function deps(capture: (e: AccountEntry, s: number) => ReturnType<typeof Object>) {
    const ingested: string[][] = [];
    const scrolls: Record<string, number> = {};
    return {
      ingested,
      scrolls,
      d: {
        accounts: [main, work],
        scrolls: 6,
        healthFile: health,
        capture: async (e: AccountEntry, s: number) => {
          scrolls[e.id] = s;
          return capture(e, s);
        },
        ingest: async (b: MetadataEntry[]) => {
          ingested.push(b.map((x) => x.pk));
          return { added: b.length, updated: 0, total: b.length };
        },
        download: async () => 0,
      } as Parameters<typeof harvest>[0],
    };
  }

  it("ingests main when work is signed out, records both, exits 0", async () => {
    const { d, ingested, scrolls } = deps((e) =>
      e.id === "main"
        ? { ok: true, batch: [entry("1", "instagram:main")] }
        : { ok: false, error: `instagram:work: not logged in; run: ${signInCommand(e)}` },
    );
    await harvest(d);
    expect(ingested).toEqual([["1"]]);
    expect(scrolls).toEqual({ main: 6, work: 6 });
    const h = JSON.parse(await fs.readFile(health, "utf8"));
    expect(h["instagram:main"].failing_since).toBeNull();
    expect(h["instagram:work"].failing_since).not.toBeNull();
    expect(h["instagram:work"].last_error).toMatch(/instagram:work.*user-data-dir/);
    expect(process.exitCode ?? 0).toBe(0);
  });

  it("refuses to launch real Chrome under test when no capture is injected", async () => {
    await expect(harvest({ accounts: [main], healthFile: health })).rejects.toThrow(/no capture injected/);
  });

  it("exits non-zero when every account fails", async () => {
    const { d } = deps((e) => ({ ok: false, error: `instagram:${e.id}: down` }));
    await harvest(d);
    expect(process.exitCode).toBeTruthy();
  });

  it("counts a capture that throws as a failed account", async () => {
    const { d } = deps(() => {
      throw new Error("chrome died");
    });
    await harvest(d);
    expect(process.exitCode).toBeTruthy();
    expect(JSON.parse(await fs.readFile(health, "utf8"))["instagram:work"].last_error).toContain("chrome died");
  });
});
