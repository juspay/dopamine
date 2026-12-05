// src/__tests__/accounts.test.ts
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { CONFIG } from "../pipeline/config.js";
import {
  AccountsFileError,
  envKeyFor,
  labelsFor,
  legacyAccounts,
  loadAccounts,
  mergeAccounts,
  nextFreePort,
  parseAccounts,
  signInCommand,
  suffixedPath,
} from "../sources/accounts.js";

describe("parseAccounts", () => {
  it("returns every valid entry", () => {
    const raw = {
      accounts: [
        { source: "youtube", id: "main" },
        { source: "youtube", id: "work", label: "work" },
      ],
    };
    expect(parseAccounts(raw)).toEqual(raw.accounts);
  });

  it.each([
    ["not an object", "nope"],
    ["unknown source", { accounts: [{ source: "tiktok", id: "main" }] }],
    ["bad id", { accounts: [{ source: "youtube", id: "Work-1" }] }],
    [
      "duplicate ref",
      {
        accounts: [
          { source: "youtube", id: "main" },
          { source: "youtube", id: "main" },
        ],
      },
    ],
    [
      "duplicate port",
      {
        accounts: [
          { source: "instagram", id: "a", port: 9460 },
          { source: "instagram", id: "b", port: 9460 },
        ],
      },
    ],
    ["port out of range", { accounts: [{ source: "instagram", id: "a", port: 9500 }] }],
  ])("throws AccountsFileError for %s", (_n, raw) => {
    expect(() => parseAccounts(raw)).toThrow(AccountsFileError);
    expect(() => parseAccounts(raw)).toThrow(/accounts\.json/);
  });
});

describe("loadAccounts", () => {
  it("falls back to the legacy accounts when the file is missing", async () => {
    expect(await loadAccounts("/nonexistent/accounts.json")).toEqual(legacyAccounts());
  });

  it("rejects an invalid file", async () => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), "accounts-"));
    const file = path.join(dir, "accounts.json");
    await fs.writeFile(file, "{");
    await expect(loadAccounts(file)).rejects.toBeInstanceOf(AccountsFileError);
  });
});

describe("helpers", () => {
  it("envKeyFor", () => {
    expect(envKeyFor("YOUTUBE_REFRESH_TOKEN", "main")).toBe("YOUTUBE_REFRESH_TOKEN");
    expect(envKeyFor("YOUTUBE_REFRESH_TOKEN", "work")).toBe("YOUTUBE_REFRESH_TOKEN__WORK");
  });

  it("suffixedPath", () => {
    expect(suffixedPath("/v/x_incoming.json", "main")).toBe("/v/x_incoming.json");
    expect(suffixedPath("/v/x_incoming.json", "work")).toBe("/v/x_incoming.work.json");
    expect(suffixedPath("/v/youtube-cookies.txt", "main")).toBe("/v/youtube-cookies.txt");
    expect(suffixedPath("/v/youtube-cookies.txt", "work")).toBe("/v/youtube-cookies.work.txt");
  });

  it("labelsFor", () => {
    expect(labelsFor(["youtube:work", "x:gone"], [{ source: "youtube", id: "work", label: "work" }])).toEqual([
      "work",
      "x:gone",
    ]);
  });

  it("nextFreePort", () => {
    expect(nextFreePort([{ source: "instagram", id: "main", port: 9455 }], "instagram")).toBe(9460);
    expect(nextFreePort([{ source: "x", id: "main", port: 9456 }], "x")).toBe(9480);
    const full = Array.from({ length: 20 }, (_, i) => ({ source: "x" as const, id: `a${i}`, port: 9480 + i }));
    expect(() => nextFreePort(full, "x")).toThrow();
  });

  it("mergeAccounts", () => {
    expect(mergeAccounts(["youtube:main"], ["youtube:work", "youtube:main"])).toEqual(["youtube:main", "youtube:work"]);
    expect(mergeAccounts(undefined, undefined)).toEqual([]);
  });
});

describe("legacyAccounts", () => {
  it("builds one main account per source from the .env settings", () => {
    const accounts = legacyAccounts();
    expect(accounts.map((a) => `${a.source}:${a.id}`)).toEqual(["instagram:main", "youtube:main", "x:main"]);
    expect(accounts[0]).toEqual({
      source: "instagram",
      id: "main",
      profileDir: process.env.IG_PIGGYBACK_PROFILE_DIR || path.join(os.homedir(), ".dopamine-ig-profile"),
      port: Number.parseInt(process.env.IG_PIGGYBACK_PORT ?? "9455", 10),
    });
    expect(accounts[1]).toEqual({ source: "youtube", id: "main", cookiesFile: CONFIG.YT_COOKIES_FILE });
    expect(accounts[2]).toEqual({
      source: "x",
      id: "main",
      profileDir: CONFIG.X_PROFILE_DIR,
      port: CONFIG.X_HARVEST_PORT,
    });
  });
});

describe("signInCommand", () => {
  it("opens chrome for instagram and x", () => {
    const [ig, , x] = legacyAccounts();
    expect(signInCommand({ ...ig, profileDir: "/p/ig" })).toBe(
      'open -na "Google Chrome" --args --user-data-dir=/p/ig https://www.instagram.com/accounts/login/',
    );
    expect(signInCommand({ ...x, profileDir: "/p/x" })).toBe(
      'open -na "Google Chrome" --args --user-data-dir=/p/x https://x.com/i/flow/login',
    );
  });

  it("points youtube at the auth script", () => {
    expect(signInCommand({ source: "youtube", id: "work" })).toBe("npm run youtube:auth -- --account work");
    expect(signInCommand({ source: "youtube", id: "main" })).toBe("npm run youtube:auth");
  });
});
