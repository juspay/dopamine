import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { CONFIG } from "../pipeline/config.js";
import { addAccount, formatAccountList } from "../sources/accounts-cli.js";
import { AccountsFileError, legacyAccounts } from "../sources/accounts.js";
import type { SourceKind } from "../types/index.js";

const home = os.homedir();
const ALL: SourceKind[] = ["instagram", "youtube", "x"];

describe("addAccount", () => {
  const saved = CONFIG.YT_COOKIES_FILE;
  beforeEach(() => {
    (CONFIG as { YT_COOKIES_FILE?: string }).YT_COOKIES_FILE = undefined;
  });
  afterEach(() => {
    (CONFIG as { YT_COOKIES_FILE?: string }).YT_COOKIES_FILE = saved;
  });

  it("seeds from legacy and appends a youtube account with the default cookie path", () => {
    const out = addAccount(legacyAccounts(), "youtube", "work", "work", ALL);
    expect(out.slice(0, 3)).toEqual(legacyAccounts());
    expect(out[3]).toEqual({
      source: "youtube",
      id: "work",
      label: "work",
      cookiesFile: path.join(home, ".dopamine", "yt-cookies-work.txt"),
    });
  });

  describe("with YT_COOKIES_FILE set", () => {
    it("puts the new account's cookie file beside it, suffixed with the id", () => {
      (CONFIG as { YT_COOKIES_FILE?: string }).YT_COOKIES_FILE = "/c/youtube-cookies.txt";
      const out = addAccount(legacyAccounts(), "youtube", "work", undefined, ALL);
      expect(out[3].cookiesFile).toBe("/c/youtube-cookies.work.txt");
    });
  });

  it("gives instagram a profile dir and the next free port", () => {
    const out = addAccount(legacyAccounts(), "instagram", "alt", undefined, ALL);
    expect(out[3]).toEqual({
      source: "instagram",
      id: "alt",
      profileDir: path.join(home, ".dopamine-ig-profile-alt"),
      port: 9460,
    });
  });

  it("gives x a profile dir and the next free port", () => {
    const out = addAccount(legacyAccounts(), "x", "alt", undefined, ALL);
    expect(out[3]).toMatchObject({ profileDir: path.join(home, ".dopamine-x-profile-alt"), port: 9480 });
  });

  it("accepts instagram by default", () => {
    expect(addAccount(legacyAccounts(), "instagram", "work")[3]).toMatchObject({ port: 9460 });
  });

  it("accepts x by default", () => {
    expect(addAccount(legacyAccounts(), "x", "work")[3]).toMatchObject({ port: 9480 });
  });

  it("refuses a source whose collector does not loop over accounts yet", () => {
    expect(() => addAccount(legacyAccounts(), "x", "work", undefined, ["youtube"])).toThrow(
      "x accounts can't be added yet: Dopamine doesn't collect from a second x account until its multi-account change ships",
    );
  });

  it("refuses a duplicate or bad id", () => {
    expect(() => addAccount(legacyAccounts(), "youtube", "main", undefined, ALL)).toThrow(AccountsFileError);
    expect(() => addAccount(legacyAccounts(), "youtube", "Bad_Id", undefined, ALL)).toThrow(AccountsFileError);
  });
});

describe("formatAccountList", () => {
  it("shows failing and never-run accounts", () => {
    const out = formatAccountList(
      [
        { source: "youtube", id: "main", label: "Me" },
        { source: "x", id: "main" },
        { source: "instagram", id: "main" },
      ],
      {
        "youtube:main": {
          last_success: "2026-01-01T00:00:00.000Z",
          last_failure: null,
          last_error: null,
          failing_since: null,
        },
        "x:main": {
          last_success: null,
          last_failure: "2026-01-02T00:00:00.000Z",
          last_error: "boom",
          failing_since: "2026-01-02T00:00:00.000Z",
        },
      },
    ).split("\n");
    expect(out[0]).toContain("youtube:main");
    expect(out[0]).toContain("Me");
    expect(out[0]).toContain("last ok 2026-01-01T00:00:00.000Z");
    expect(out[1]).toContain("never");
    expect(out[1]).toContain("FAILING since 2026-01-02T00:00:00.000Z");
    expect(out[2]).toMatch(/instagram:main\s+-\s+never$/);
  });
});
