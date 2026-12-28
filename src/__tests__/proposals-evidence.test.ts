import { describe, expect, it, vi } from "vitest";
import { createGithubLinkStatus, type EvidenceInput, gradeEvidence, type LinkStatus } from "../proposals/evidence.js";

const NOW = new Date("2026-12-10T00:00:00Z");
const GOOD: LinkStatus = { exists: true, archived: false, license: "MIT", lastCommit: "2026-09-01T00:00:00Z" };

function input(over: Partial<EvidenceInput> = {}): EvidenceInput {
  return { id: "v1", takeaways: ["plain takeaway"], links: [], ...over };
}

describe("gradeEvidence", () => {
  it("grades a live, licensed, recent, unarchived repo A", async () => {
    const g = await gradeEvidence(input({ links: ["https://github.com/a/b"] }), {
      linkStatus: async () => GOOD,
      now: NOW,
    });
    expect(g.tier).toBe("A");
    expect(g.unverifiedClaims).toEqual([]);
  });

  it("does not grade an archived repo A", async () => {
    const g = await gradeEvidence(input({ links: ["https://github.com/a/b"] }), {
      linkStatus: async () => ({ ...GOOD, archived: true }),
      now: NOW,
    });
    expect(g.tier).toBe("B");
  });

  it("does not grade an unlicensed or stale repo A", async () => {
    const stale = { ...GOOD, lastCommit: "2025-12-01T00:00:00Z" };
    const bad = { ...GOOD, lastCommit: "not a date" };
    const unlicensed = { ...GOOD, license: undefined };
    for (const s of [stale, bad, unlicensed]) {
      const g = await gradeEvidence(input({ links: ["https://github.com/a/b"] }), {
        linkStatus: async () => s,
        now: NOW,
      });
      expect(g.tier).toBe("B");
    }
  });

  it.each([
    ["exactly 365 days old", "B", 365],
    ["364 days old", "A", 364],
    ["10 days in the future", "B", -10],
  ])("treats a last commit %s as tier %s", async (_name, tier, daysAgo) => {
    const lastCommit = new Date(NOW.getTime() - daysAgo * 86_400_000).toISOString();
    const g = await gradeEvidence(input({ links: ["https://github.com/a/b"] }), {
      linkStatus: async () => ({ ...GOOD, lastCommit }),
      now: NOW,
    });
    expect(g.tier).toBe(tier);
  });

  it("grades verified_useful with no link B", async () => {
    const g = await gradeEvidence(input({ verificationScore: "verified_useful" }), {
      linkStatus: async () => ({ exists: false }),
      now: NOW,
    });
    expect(g.tier).toBe("B");
  });

  it("does not treat partially_verified, not_verified or outdated as verified", async () => {
    for (const v of ["partially_verified", "not_verified", "outdated"]) {
      const g = await gradeEvidence(input({ verificationScore: v }), {
        linkStatus: async () => ({ exists: false }),
        now: NOW,
      });
      expect(g.tier).toBe("C");
    }
  });

  it("grades no link and no verification C and lists numeric claims", async () => {
    const g = await gradeEvidence(input({ takeaways: ["cuts build time by 40% and runs 2.7x faster"] }), {
      linkStatus: async () => ({ exists: false }),
      now: NOW,
    });
    expect(g.tier).toBe("C");
    expect(g.unverifiedClaims.some((c) => c.includes("2.7x"))).toBe(true);
    expect(g.unverifiedClaims.some((c) => c.includes("40%"))).toBe(true);
  });

  it("handles units, separators, dedupe, the 10 cap and the 120 char cut", async () => {
    const takeaways = [
      "latency fell to 120ms from 1,200 ms",
      "latency fell to 120ms from 1,200 ms",
      ...Array.from({ length: 20 }, (_, i) => `step ${i + 100}x faster here`),
      `${"w".repeat(200)} 5% ${"z".repeat(200)}`,
    ];
    const g = await gradeEvidence(input({ takeaways }), {
      linkStatus: async () => ({ exists: false }),
      now: NOW,
    });
    expect(g.unverifiedClaims.length).toBeLessThanOrEqual(10);
    expect(new Set(g.unverifiedClaims).size).toBe(g.unverifiedClaims.length);
    expect(g.unverifiedClaims.every((c) => c.length <= 120)).toBe(true);
    expect(g.unverifiedClaims.some((c) => c.includes("120ms"))).toBe(true);
  });

  it("does not match numbers followed by longer words", async () => {
    const g = await gradeEvidence(input({ takeaways: ["version 3 mbox and 5 secure items"] }), {
      linkStatus: async () => ({ exists: false }),
      now: NOW,
    });
    expect(g.unverifiedClaims).toEqual([]);
  });

  it("a throwing linkStatus gives C with a single note and does not throw", async () => {
    const linkStatus = vi.fn(async () => {
      throw new Error("boom");
    });
    const g = await gradeEvidence(
      input({ links: ["https://github.com/a/b", "https://github.com/a/c"], takeaways: ["2x"] }),
      { linkStatus, now: NOW },
    );
    expect(g.tier).toBe("C");
    expect(g.note).toBe("link check failed");
    expect(linkStatus).toHaveBeenCalledTimes(2);
  });

  it("continues past a failed link and grades verified B when every check failed", async () => {
    const calls: string[] = [];
    const g = await gradeEvidence(input({ links: ["https://x.io/1", "https://x.io/2"] }), {
      linkStatus: async (u) => {
        calls.push(u);
        if (u.endsWith("1")) throw new Error("x");
        return GOOD;
      },
      now: NOW,
    });
    expect(g.tier).toBe("A");
    expect(calls).toHaveLength(2);

    const v = await gradeEvidence(input({ links: ["https://x.io/1"], verificationScore: "verified_useful" }), {
      linkStatus: async () => {
        throw new Error("x");
      },
      now: NOW,
    });
    expect(v.tier).toBe("B");
  });

  it("grades a live but unlicensed link B", async () => {
    const g = await gradeEvidence(input({ links: ["https://x.io/1"] }), {
      linkStatus: async () => ({ exists: true }),
      now: NOW,
    });
    expect(g.tier).toBe("B");
  });

  it.each(["MIT", "Apache-2.0", "apache-2.0", "BSD-3-Clause", "BSD-2-Clause", "ISC", "MPL-2.0"])(
    "grades a recent repo under %s A, with no licence note",
    async (license) => {
      const g = await gradeEvidence(input({ links: ["https://github.com/a/b"] }), {
        linkStatus: async () => ({ ...GOOD, license }),
        now: NOW,
      });
      expect(g).toEqual({ tier: "A", unverifiedClaims: [] });
    },
  );

  it.each([
    ["a noncommercial licence", "PolyForm-Noncommercial-1.0.0", "PolyForm-Noncommercial-1.0.0"],
    ["a copyleft licence", "AGPL-3.0", "AGPL-3.0"],
    ["a licence GitHub cannot name", "NOASSERTION", "unknown"],
    ["no licence", undefined, "unknown"],
  ])("grades a recent repo under %s B and names the licence", async (_name, license, shown) => {
    const text = `licence: ${shown}, check before company use`;
    const g = await gradeEvidence(input({ links: ["https://github.com/a/b"], takeaways: ["2x faster"] }), {
      linkStatus: async () => ({ ...GOOD, license }),
      now: NOW,
    });
    expect(g).toEqual({ tier: "B", unverifiedClaims: [text], note: text });
  });

  it("keeps A and drops the licence note when a later link allows company use", async () => {
    const g = await gradeEvidence(input({ links: ["https://github.com/a/nc", "https://github.com/a/ok"] }), {
      linkStatus: async (u) => (u.endsWith("nc") ? { ...GOOD, license: "PolyForm-Noncommercial-1.0.0" } : GOOD),
      now: NOW,
    });
    expect(g).toEqual({ tier: "A", unverifiedClaims: [] });
  });

  it("names each other licence once, next to an earlier note", async () => {
    const g = await gradeEvidence(
      input({
        links: ["https://github.com/a/1", "https://github.com/a/2", "https://github.com/a/3", "https://x.io/4"],
      }),
      {
        linkStatus: async (u) => {
          if (u.endsWith("4")) throw new Error("x");
          return { ...GOOD, license: u.endsWith("3") ? "BUSL-1.1" : "SSPL-1.0" };
        },
        now: NOW,
      },
    );
    expect(g.tier).toBe("B");
    expect(g.note).toBe("link check failed; licence: SSPL-1.0, BUSL-1.1, check before company use");
  });

  it("filters, dedupes and caps links", async () => {
    const calls: string[] = [];
    const links = [
      "javascript:alert(1)",
      "file:///etc/passwd",
      "data:text/plain,hi",
      "/relative/path",
      "ftp://x.io/a",
      `https://x.io/${"a".repeat(2100)}`,
      "https://x.io/dup",
      "https://x.io/dup",
      ...Array.from({ length: 8 }, (_, i) => `https://x.io/${i}`),
    ];
    const g = await gradeEvidence(input({ links }), {
      linkStatus: async (u) => {
        calls.push(u);
        return { exists: false };
      },
      now: NOW,
    });
    expect(calls).toHaveLength(5);
    expect(calls[0]).toBe("https://x.io/dup");
    expect(calls.every((u) => /^https?:/.test(u) && u.length <= 2048)).toBe(true);
    expect(g.note).toMatch(/^checked 5 of \d+ links$/);
  });
});

describe("createGithubLinkStatus", () => {
  it("maps the API JSON to LinkStatus", async () => {
    const gh = vi.fn(async () =>
      JSON.stringify({ archived: false, license: { spdx_id: "MIT" }, pushed_at: "2026-10-01T00:00:00Z" }),
    );
    const s = await createGithubLinkStatus(gh)("https://github.com/own/repo.git/tree/main");
    expect(gh).toHaveBeenCalledWith(["api", "repos/own/repo"]);
    expect(s).toEqual({ exists: true, archived: false, license: "MIT", lastCommit: "2026-10-01T00:00:00Z" });
  });

  it("maps a missing licence to undefined and handles archived", async () => {
    const gh = async () => JSON.stringify({ archived: true, license: null, pushed_at: "2020-01-01T00:00:00Z" });
    const s = await createGithubLinkStatus(gh)("https://github.com/own/repo");
    expect(s.exists).toBe(true);
    expect(s.archived).toBe(true);
    expect(s.license).toBeUndefined();
  });

  it("treats errors, 404 output and bad JSON as not existing", async () => {
    const make = (f: () => Promise<string>) => createGithubLinkStatus(f)("https://github.com/o/r");
    expect(
      await make(async () => {
        throw new Error("gh: Not Found (HTTP 404)");
      }),
    ).toEqual({ exists: false });
    expect(await make(async () => JSON.stringify({ message: "Not Found", status: "404" }))).toEqual({ exists: false });
    expect(await make(async () => "garbage")).toEqual({ exists: false });
  });

  it("never calls gh for non-GitHub or malformed URLs", async () => {
    const gh = vi.fn(async () => "{}");
    const check = createGithubLinkStatus(gh);
    for (const u of [
      "https://gitlab.com/a/b",
      "https://github.com.evil.io/a/b",
      "https://github.com/onlyowner",
      "https://github.com/a;rm/b",
      "https://github.com/a/b$(x)",
      "https://github.com/../b",
      "not a url",
    ]) {
      expect(await check(u)).toEqual({ exists: false });
    }
    expect(gh).not.toHaveBeenCalled();
  });
});
