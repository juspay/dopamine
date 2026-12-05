// src/__tests__/youtube-collector.test.ts
import fsSync from "node:fs";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CONFIG } from "../pipeline/config.js";
import * as state from "../pipeline/state.js";
import type { AccountEntry } from "../sources/accounts.js";
import {
  type YtListFn,
  type YtListPage,
  collectYoutubeItems,
  defaultFeeds,
  makeYoutubeCollector,
  youtubeAuthFor,
} from "../sources/youtube/collector.js";
import * as download from "../sources/youtube/download.js";
import { isMusic } from "../sources/youtube/map.js";

const MAIN: AccountEntry = { source: "youtube", id: "main" };
const WORK: AccountEntry = { source: "youtube", id: "work" };

const raw = (id: string, dur: number) => ({
  id,
  title: `T-${id}`,
  channelId: "UC1",
  channelTitle: "Chan",
  durationSeconds: dur,
  publishedAt: null,
  thumbnailUrl: null,
  description: null,
});

describe("collectYoutubeItems", () => {
  it("paginates and maps every page item", async () => {
    const listFn: YtListFn = vi
      .fn()
      .mockResolvedValueOnce({ items: [raw("a", 58)], nextPageToken: "P2" } as YtListPage)
      .mockResolvedValueOnce({ items: [raw("b", 720)], nextPageToken: null } as YtListPage);
    const items = await collectYoutubeItems(listFn, 60);
    expect(listFn).toHaveBeenNthCalledWith(1, null);
    expect(listFn).toHaveBeenNthCalledWith(2, "P2");
    expect(items.map((i) => i.id)).toEqual(["youtube_a", "youtube_b"]);
    expect(items[0].content_type).toBe("short_video");
    expect(items[1].content_type).toBe("long_video");
  });
});

describe("makeYoutubeCollector().collect", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  const listOf = (...ids: string[]) => ({
    accounts: [MAIN],
    feedsFor: () => [{ name: "liked", list: async () => ids.map((id) => raw(id, 600)) }],
  });

  it("returns every listed item on every call, so an unfinished one is offered again", async () => {
    const collector = makeYoutubeCollector(listOf("a", "b"));
    expect((await collector.collect()).map((i) => i.id)).toEqual(["youtube_a", "youtube_b"]);
    expect((await collector.collect()).map((i) => i.id)).toEqual(["youtube_a", "youtube_b"]);
  });

  it("writes no state, so previewing it cannot hide items from the first live run", async () => {
    const save = vi.spyOn(state, "saveState").mockResolvedValue();
    const atomic = vi.spyOn(state, "writeJsonAtomic").mockResolvedValue();
    await makeYoutubeCollector(listOf("a")).collect();
    expect(save).not.toHaveBeenCalled();
    expect(atomic).not.toHaveBeenCalled();
  });
});

// 2026-11-22: the first YouTube run ingested liked music ("AFROJACK - Topic", "Coke Studio
// Pakistan") into the knowledge pipeline. Music is now left out unless asked for.
describe("isMusic", () => {
  it("is true for YouTube's Music category and for auto-generated Topic channels", () => {
    expect(isMusic({ ...raw("a", 200), categoryId: "10" })).toBe(true);
    expect(isMusic({ ...raw("a", 200), channelTitle: "AFROJACK - Topic" })).toBe(true);
  });
  it("is false for anything else, including a video with no category", () => {
    expect(isMusic({ ...raw("a", 200), categoryId: "28" })).toBe(false);
    expect(isMusic({ ...raw("a", 200), channelTitle: "Music Theory Explained" })).toBe(false);
    expect(isMusic(raw("a", 200))).toBe(false);
  });
});

describe("makeYoutubeCollector().collect and music", () => {
  const feeds = {
    accounts: [MAIN],
    feedsFor: () => [
      {
        name: "liked",
        list: async () => [
          { ...raw("talk", 600), categoryId: "28" },
          { ...raw("song", 200), categoryId: "10" },
          { ...raw("topic", 200), channelTitle: "Someone - Topic" },
        ],
      },
    ],
  };

  it("leaves music out by default", async () => {
    expect((await makeYoutubeCollector(feeds).collect()).map((i) => i.id)).toEqual(["youtube_talk"]);
  });

  it("keeps music when asked to", async () => {
    const items = await makeYoutubeCollector({ ...feeds, includeMusic: true }).collect();
    expect(items.map((i) => i.id)).toEqual(["youtube_talk", "youtube_song", "youtube_topic"]);
  });
});

describe("makeYoutubeCollector with several accounts", () => {
  const listOf = (...ids: string[]) => ({
    accounts: [MAIN],
    feedsFor: () => [{ name: "liked", list: async () => ids.map((id) => raw(id, 600)) }],
  });
  const feedsByAccount = (m: Record<string, string[] | Error>) => (e: AccountEntry) => [
    {
      name: "liked",
      list: async () => {
        const v = m[e.id];
        if (v instanceof Error) throw v;
        return v.map((id) => raw(id, 600));
      },
    },
  ];

  it("lists each account, folds a shared video into one item tagged with both", async () => {
    const c = makeYoutubeCollector({
      accounts: [MAIN, WORK],
      feedsFor: feedsByAccount({ main: ["A", "B"], work: ["B", "C"] }),
    });
    const items = await c.collect();
    expect(items.map((i) => i.id)).toEqual(["youtube_A", "youtube_B", "youtube_C"]);
    expect(items.map((i) => i.accounts)).toEqual([
      ["youtube:main"],
      ["youtube:main", "youtube:work"],
      ["youtube:work"],
    ]);
  });

  it("tags a lone main account's items youtube:main", async () => {
    const items = await makeYoutubeCollector(listOf("a")).collect();
    expect(items[0].accounts).toEqual(["youtube:main"]);
  });

  it("lets one account fail alone and says how to sign it in again", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const c = makeYoutubeCollector({
      accounts: [MAIN, WORK],
      feedsFor: feedsByAccount({ main: ["A"], work: new Error("invalid_grant") }),
    });
    expect((await c.collect()).map((i) => i.id)).toEqual(["youtube_A"]);
    const out = c.accountOutcomes?.();
    expect(out?.get("youtube:main")).toEqual({ ok: true });
    const work = out?.get("youtube:work");
    expect(work?.ok).toBe(false);
    expect((work as { error: string }).error).toMatch(/youtube:work.*npm run youtube:auth -- --account work/);
  });

  it("prefixes a non-login failure with the ref", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const c = makeYoutubeCollector({
      accounts: [MAIN, WORK],
      feedsFor: feedsByAccount({ main: ["A"], work: new Error("quota") }),
    });
    await c.collect();
    expect((c.accountOutcomes?.().get("youtube:work") as { error: string }).error).toMatch(/^youtube:work: /);
  });

  it("throws only when every account failed", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const c = makeYoutubeCollector({
      accounts: [MAIN, WORK],
      feedsFor: feedsByAccount({ main: new Error("boom"), work: new Error("bang") }),
    });
    await expect(c.collect()).rejects.toThrow(/boom|Every YouTube feed failed/);
  });
});

describe("makeYoutubeCollector with no stored token", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.stubEnv("YOUTUBE_REFRESH_TOKEN__WORK", "");
    vi.stubEnv("YOUTUBE_REFRESH_TOKEN", "");
  });
  afterEach(() => vi.unstubAllEnvs());

  it("fails a non-main account alone, naming it and its sign-in command", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const c = makeYoutubeCollector({ accounts: [WORK] });
    await expect(c.collect()).rejects.toThrow(/youtube:work.*npm run youtube:auth -- --account work/);
    expect((c.accountOutcomes?.().get("youtube:work") as { error: string }).error).toMatch(
      /youtube:work.*no refresh token.*npm run youtube:auth -- --account work/,
    );
  });

  it("does not turn main's missing token into a login-rejected failure", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const main: AccountEntry = { ...MAIN, cookiesFile: "/nonexistent/cookies.txt" };
    const c = makeYoutubeCollector({ accounts: [main] });
    await expect(c.collect()).rejects.toThrow(/Every YouTube feed failed/);
    expect((c.accountOutcomes?.().get("youtube:main") as { error: string }).error).not.toMatch(/login rejected/);
  });

  it("leaves main on today's path: its feeds run, so a Watch-Later-only setup still collects", async () => {
    const feedsFor = vi.fn(() => [{ name: "watch-later", list: async () => [raw("w", 600)] }]);
    const c = makeYoutubeCollector({ accounts: [MAIN], feedsFor });
    expect((await c.collect()).map((i) => i.id)).toEqual(["youtube_w"]);
    expect(feedsFor).toHaveBeenCalled();
  });
});

describe("youtubeAuthFor", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("reads the token of the named account from its suffixed env key", () => {
    vi.stubEnv("YOUTUBE_REFRESH_TOKEN__WORK", "work-token");
    vi.stubEnv("YOUTUBE_REFRESH_TOKEN", "main-token");
    expect(youtubeAuthFor(WORK).refreshToken).toBe("work-token");
    expect(youtubeAuthFor(MAIN).refreshToken).toBe("main-token");
  });
});

describe("defaultFeeds playlists", () => {
  const saved = [...CONFIG.YOUTUBE_PLAYLIST_IDS];
  afterEach(() => {
    CONFIG.YOUTUBE_PLAYLIST_IDS.splice(0, CONFIG.YOUTUBE_PLAYLIST_IDS.length, ...saved);
  });

  it("applies YOUTUBE_PLAYLIST_IDS to main only", () => {
    CONFIG.YOUTUBE_PLAYLIST_IDS.splice(0, CONFIG.YOUTUBE_PLAYLIST_IDS.length, "PL1");
    expect(defaultFeeds(MAIN).map((f) => f.name)).toEqual(["liked", "watch-later", "playlist PL1"]);
    expect(defaultFeeds(WORK).map((f) => f.name)).toEqual(["liked", "watch-later"]);
  });
});

describe("makeYoutubeCollector().acquire cookie selection", () => {
  let dir: string;
  let acquireSpy: ReturnType<typeof vi.spyOn>;
  const item = (accounts?: string[]) =>
    ({ id: "youtube_a", source: "youtube", url: "https://youtu.be/a", ...(accounts ? { accounts } : {}) }) as never;
  const cookie = (name: string, mode: number): string => {
    const f = path.join(dir, name);
    fsSync.writeFileSync(f, "# cookies");
    fsSync.chmodSync(f, mode);
    return f;
  };
  const cookiesUsed = (): string | undefined => (acquireSpy.mock.calls[0][1] as { cookiesFile?: string }).cookiesFile;

  beforeEach(() => {
    dir = fsSync.mkdtempSync(path.join(os.tmpdir(), "yt-acquire-"));
    vi.spyOn(fs, "mkdir").mockResolvedValue(undefined);
    acquireSpy = vi.spyOn(download, "acquireYoutube").mockResolvedValue(null);
  });
  afterEach(() => {
    vi.restoreAllMocks();
    fsSync.rmSync(dir, { recursive: true, force: true });
  });

  it("uses main's cookie file for a legacy item with no accounts", async () => {
    const mainFile = cookie("main.txt", 0o600);
    const c = makeYoutubeCollector({
      accounts: [
        { ...MAIN, cookiesFile: mainFile },
        { ...WORK, cookiesFile: cookie("work.txt", 0o600) },
      ],
    });
    await c.acquire(item());
    expect(cookiesUsed()).toBe(mainFile);
  });

  it("uses work's file for an item tagged only youtube:work", async () => {
    const workFile = cookie("work.txt", 0o600);
    const c = makeYoutubeCollector({
      accounts: [
        { ...MAIN, cookiesFile: cookie("main.txt", 0o600) },
        { ...WORK, cookiesFile: workFile },
      ],
    });
    await c.acquire(item(["youtube:work"]));
    expect(cookiesUsed()).toBe(workFile);
  });

  it("uses no cookies when work's file is not usable, and does not borrow main's", async () => {
    const c = makeYoutubeCollector({
      accounts: [
        { ...MAIN, cookiesFile: cookie("main.txt", 0o600) },
        { ...WORK, cookiesFile: cookie("work.txt", 0o644) },
      ],
    });
    await c.acquire(item(["youtube:work"]));
    expect(cookiesUsed()).toBeUndefined();
  });
});
