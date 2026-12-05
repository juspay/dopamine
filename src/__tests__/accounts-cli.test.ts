import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { addAccount, formatAccountList, signInCommand } from "../sources/accounts-cli.js";
import { AccountsFileError, legacyAccounts } from "../sources/accounts.js";
import type { SourceKind } from "../types/index.js";

const home = os.homedir();
const ALL: SourceKind[] = ["instagram", "youtube", "x"];

describe("addAccount", () => {
  it("seeds from legacy and appends a youtube account", () => {
    const out = addAccount(legacyAccounts(), "youtube", "work", "work", ALL);
    expect(out.slice(0, 3)).toEqual(legacyAccounts());
    expect(out[3]).toEqual({
      source: "youtube",
      id: "work",
      label: "work",
      cookiesFile: path.join(home, ".dopamine", "yt-cookies-work.txt"),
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

  it("refuses a source whose collector does not loop over accounts yet", () => {
    for (const source of ["instagram", "youtube", "x"] as const) {
      expect(() => addAccount(legacyAccounts(), source, "work")).toThrow(
        `${source} accounts can't be added yet: Dopamine doesn't collect from a second ${source} account until its multi-account change ships`,
      );
    }
  });

  it("refuses a duplicate or bad id", () => {
    expect(() => addAccount(legacyAccounts(), "youtube", "main", undefined, ALL)).toThrow(AccountsFileError);
    expect(() => addAccount(legacyAccounts(), "youtube", "Bad_Id", undefined, ALL)).toThrow(AccountsFileError);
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
