import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { PageDriver } from "../pipeline/x-harvest/capture.js";
import { type XBrowser, harvest, harvestXAccount } from "../pipeline/x-harvest/harvester.js";
import { type AccountEntry, signInCommand } from "../sources/accounts.js";

const main: AccountEntry = { source: "x", id: "main", profileDir: "/p/main", port: 9456 };
const work: AccountEntry = { source: "x", id: "work", profileDir: "/p/work", port: 9480 };

const timeline = (ids: string[]) => ({
  data: {
    bookmark_timeline_v2: {
      timeline: {
        instructions: [
          {
            type: "TimelineAddEntries",
            entries: ids.map((id) => ({
              entryId: `tweet-${id}`,
              content: {
                entryType: "TimelineTimelineItem",
                itemContent: {
                  itemType: "TimelineTweet",
                  tweet_results: {
                    result: {
                      __typename: "Tweet",
                      rest_id: id,
                      core: { user_results: { result: { core: { screen_name: "h", name: "H" } } } },
                      legacy: { full_text: `post ${id}`, created_at: "Wed Nov 18 10:00:00 +0000 2026", entities: {} },
                    },
                  },
                },
              },
            })),
          },
        ],
      },
    },
  },
});

/** A driver that serves one bookmarks page, or sits on the login page. */
function fakeDriver(opts: { ids?: string[]; loggedOut?: boolean }): PageDriver {
  let served = false;
  return {
    async open() {},
    async scroll() {},
    async state() {
      return { path: opts.loggedOut ? "/i/flow/login" : "/i/bookmarks", text: "" };
    },
    async drain() {
      if (opts.loggedOut || served) return [];
      served = true;
      return [{ status: 200, body: timeline(opts.ids ?? []) }];
    },
    rateLimited: () => false,
    async wait() {},
  };
}

describe("X harvest per account", () => {
  let dir: string;
  let files: { incomingFile: string; statusFile: string; healthFile: string };
  const launched: string[] = [];
  const launcher =
    (by: Record<string, Parameters<typeof fakeDriver>[0]>) =>
    async (e: AccountEntry): Promise<XBrowser> => {
      launched.push(e.id);
      return { driver: fakeDriver(by[e.id] ?? {}), close: async () => {} };
    };
  const read = async (f: string) => JSON.parse(await fs.readFile(path.join(dir, f), "utf8"));

  beforeEach(async () => {
    dir = await fs.mkdtemp(path.join(os.tmpdir(), "xharvest-"));
    files = {
      incomingFile: path.join(dir, "x_incoming.json"),
      statusFile: path.join(dir, "x_harvest_status.json"),
      healthFile: path.join(dir, "harvest_health.json"),
    };
    launched.length = 0;
  });
  afterEach(async () => {
    await fs.rm(dir, { recursive: true, force: true });
  });

  const base = () => ({ ...files, scrolls: 0, pauseMs: () => 0, initialMs: 0 });

  it("writes each account's own incoming and status files, main keeping today's names", async () => {
    const code = await harvest({
      ...base(),
      accounts: [main, work],
      launch: launcher({ main: { ids: ["1"] }, work: { ids: ["2", "3"] } }),
    });
    expect(code).toBe(0);
    expect((await read("x_incoming.json")).map((p: { id: string }) => p.id)).toEqual(["1"]);
    expect((await read("x_incoming.work.json")).map((p: { id: string }) => p.id)).toEqual(["2", "3"]);
    expect((await read("x_harvest_status.work.json")).last_stop).toBe("done");
    const health = await read("harvest_health.json");
    expect(Object.keys(health).sort()).toEqual(["x:main", "x:work"]);
  });

  it("leaves a cooling-off account untouched while the others still run", async () => {
    const cooling = JSON.stringify({
      last_stop: "refused",
      cooloff_until: new Date(Date.now() + 3_600_000).toISOString(),
    });
    await fs.writeFile(path.join(dir, "x_harvest_status.work.json"), cooling);
    const code = await harvest({
      ...base(),
      accounts: [main, work],
      launch: launcher({ main: { ids: ["1"] }, work: { ids: ["2"] } }),
    });
    expect(code).toBe(0);
    expect(launched).toEqual(["main"]);
    expect((await read("x_incoming.json")).length).toBe(1);
    expect(await fs.readFile(path.join(dir, "x_harvest_status.work.json"), "utf8")).toBe(cooling);
    await expect(fs.access(path.join(dir, "x_incoming.work.json"))).rejects.toThrow();
    expect(Object.keys(await read("harvest_health.json"))).toEqual(["x:main"]);
  });

  it("fails a signed-out account with its ref and sign-in command while the others run", async () => {
    const code = await harvest({
      ...base(),
      accounts: [main, work],
      launch: launcher({ main: { ids: ["1"] }, work: { loggedOut: true } }),
    });
    expect(code).toBe(0);
    const health = await read("harvest_health.json");
    expect(health["x:main"].last_error ?? null).toBeNull();
    expect(JSON.stringify(health["x:work"])).toContain("x:work");
    expect(JSON.stringify(health["x:work"])).toContain(signInCommand(work).replaceAll('"', '\\"'));
    expect((await read("x_incoming.json")).length).toBe(1);
  });

  it("exits non-zero only when every account failed", async () => {
    const code = await harvest({
      ...base(),
      accounts: [main, work],
      launch: launcher({ main: { loggedOut: true }, work: { loggedOut: true } }),
    });
    expect(code).toBe(3);
  });

  it("harvestXAccount returns the exit code for one account", async () => {
    const code = await harvestXAccount(work, new Date(), {
      ...base(),
      launch: launcher({ work: { loggedOut: true } }),
    });
    expect(code).toBe(3);
  });

  it("refuses to start real Chrome under test", async () => {
    await expect(harvest({ accounts: [main] })).rejects.toThrow(/refuses to launch real Chrome/);
  });
});
