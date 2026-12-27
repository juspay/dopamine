import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import type { DatabaseSync } from "node:sqlite";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  buildPushPayload,
  composeDigest,
  type DigestCandidate,
  type DigestState,
  fallbackDigest,
  fitToPushBudget,
  parseDigestState,
  rankScore,
  resolvePushKey,
  runDigestAgent,
  saveDigestState,
  selectCandidates,
} from "../agents/digest.js";
import { loadState } from "../pipeline/state.js";
import { mergeFiles } from "../scripts/merge-rounded-ids.js";
import { openSearchDb } from "../search/db.js";
import { buildSearchRecords, indexRecords, type SearchStates } from "../search/indexer.js";

function kb(takeaway: string) {
  return {
    category: "Tech & Coding",
    transcript: "t",
    visual_description: "",
    key_takeaways: [{ timestamp: "0:01", takeaway }],
    topics: [],
  };
}

const states: SearchStates = {
  knowledge: {
    "a_1.mp4": kb("verified great tool"),
    "b_2.mp4": kb("unverified tool"),
    "c_3.mp4": kb("another verified tool"),
  },
  classifications: {
    "a_1.mp4": { category: "Tech & Coding", tags: [], description: "Tool A", code: "AAA", username: "a" },
    "b_2.mp4": { category: "Tech & Coding", tags: [], description: "Tool B", code: "BBB", username: "b" },
    "c_3.mp4": { category: "Tech & Coding", tags: [], description: "Tool C", code: "CCC", username: "c" },
    // No knowledge/analysis entry — non-target category, nothing extracted
    "d_4.mp4": { category: "Food & Cooking", tags: [], description: "Pasta", code: "DDD", username: "d" },
  },
  catalog: [
    { filename: "a_1.mp4", description: "Tool A video", taken_at: "2026-07-10" },
    { filename: "b_2.mp4", description: "Tool B video", taken_at: "2026-07-12" },
    { filename: "c_3.mp4", description: "Tool C video", taken_at: "2026-07-11" },
    { filename: "d_4.mp4", description: "Pasta video", taken_at: "2026-07-13" },
  ],
  analysis: {
    "a_1.mp4": {
      actionable_items: [{ name: "ToolA", type: "tool_install", description: "d", url: "https://a.example" }],
      implementability_score: 9,
      usefulness_prediction: "highly_useful",
    },
    "b_2.mp4": {
      actionable_items: [{ name: "ToolB", type: "technique", description: "d" }],
      implementability_score: 2,
    },
  },
  research: {},
  verifications: { "a_1.mp4": { overall_score: "verified_useful" } },
  linksV2: {},
};

function candidate(over: Partial<DigestCandidate>): DigestCandidate {
  return {
    id: "x",
    title: "T",
    category: "Tech & Coding",
    takenAt: "2026-07-10",
    sourceUrl: "https://www.instagram.com/reel/X/",
    verification: "unknown",
    implementability: 0,
    usefulness: "unknown",
    takeaways: ["do the thing"],
    toolNames: [],
    ...over,
  };
}

let tmpDir: string;
let db: DatabaseSync;

beforeEach(async () => {
  tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "dopamine-digest-"));
  db = openSearchDb(path.join(tmpDir, "search.db"));
  await indexRecords(db, buildSearchRecords(states), async (texts) => texts.map(() => [1, 0, 0]), "test-model");
});

afterEach(async () => {
  db.close();
  await fs.rm(tmpDir, { recursive: true, force: true });
});

describe("rankScore", () => {
  it("ranks verified + highly useful + implementable above unknowns", () => {
    const strong = candidate({ verification: "verified_useful", usefulness: "highly_useful", implementability: 9 });
    const weak = candidate({ verification: "unknown", usefulness: "unknown", implementability: 2 });
    expect(rankScore(strong)).toBeGreaterThan(rankScore(weak));
  });
});

describe("selectCandidates", () => {
  it("filters digested ids, ranks, limits, and hydrates takeaways + tools", () => {
    // a_1: verified+highly_useful+impl9 → 10.8; b_2: unknown+impl2 → 2.4; c_3: unknown, no analysis → 2.0
    const all = selectCandidates(db, new Set(), 10);
    expect(all.items.map((c) => c.id)).toEqual(["a_1", "b_2", "c_3"]);
    const top = selectCandidates(db, new Set(["a_1"]), 1);
    expect(top.items).toHaveLength(1);
    expect(top.items[0].id).not.toBe("a_1");
    const a = all.items[0];
    expect(a.takeaways[0]).toContain("verified great tool");
    expect(a.toolNames).toContain("ToolA");
  });

  it("routes content-less videos to skippedIds instead of the digest", () => {
    const { items, skippedIds } = selectCandidates(db, new Set(), 10);
    expect(skippedIds).toEqual(["d_4"]);
    expect(items.map((c) => c.id)).not.toContain("d_4");
  });
});

describe("one video saved under two usernames", () => {
  const media = "1".repeat(19);
  const first = `a_${media}`;
  const second = `b_${media}`;

  function add(id: string, takeaways: string[]) {
    db.prepare(
      "INSERT INTO videos (id, title, category, creator, takeaways_json) VALUES (?, 'T', 'Tech & Coding', 'x', ?)",
    ).run(id, JSON.stringify(takeaways));
  }

  const copies = (ids: string[]) => ids.filter((id) => id.endsWith(media));

  async function run(digestedIds: string[], maxMessageBytes?: number): Promise<string[]> {
    const statePath = path.join(tmpDir, "digest_state.json");
    await fs.writeFile(statePath, JSON.stringify({ digestedIds, lastDigestAt: "x" }));
    await runDigestAgent(null, {
      dbPath: path.join(tmpDir, "search.db"),
      statePath,
      pushKey: "k",
      maxMessageBytes,
      fetchFn: async () => new Response("ok", { status: 200 }),
      pushUrl: "http://test/notify",
    });
    return (await loadState<DigestState | null>(statePath, null))?.digestedIds ?? [];
  }

  it("picks one copy", () => {
    add(first, ["say it"]);
    add(second, ["say it"]);
    const { items } = selectCandidates(db, new Set(), 10);
    expect(copies(items.map((c) => c.id))).toHaveLength(1);
  });

  it("treats a video as sent once either copy is digested", () => {
    add(first, ["say it"]);
    add(second, ["say it"]);
    const { items, skippedIds } = selectCandidates(db, new Set([second]), 10);
    expect(copies(items.map((c) => c.id))).toEqual([]);
    expect(copies(skippedIds)).toEqual([]);
  });

  it("leaves both copies undigested when the chosen one does not fit the push", async () => {
    add(first, ["say it"]);
    add(second, ["say it"]);
    const state = await run([], 1);
    expect(state).toContain("a_1");
    expect(copies(state)).toEqual([]);
    expect(copies(await run(["a_1", "b_2", "c_3", "d_4"]))).toHaveLength(1);
  });

  it("does not let a copy with nothing to say hide the other", async () => {
    add(first, []);
    add(second, ["say it"]);
    // Not marked while the other copy is still waiting to be sent.
    expect(copies(await run([], 1))).toEqual([]);
    // Already marked by an earlier run: the other copy is still sent.
    const { items } = selectCandidates(db, new Set([first]), 10);
    expect(copies(items.map((c) => c.id))).toEqual([second]);
  });

  it("does not count a skipped copy as sent after it gains content", async () => {
    add(first, []);
    const statePath = path.join(tmpDir, "digest_state.json");
    await fs.writeFile(statePath, JSON.stringify({ digestedIds: ["a_1", "b_2", "c_3", "d_4"], lastDigestAt: "x" }));
    let status = 200;
    const messages: string[] = [];
    const agent = () =>
      runDigestAgent(null, {
        dbPath: path.join(tmpDir, "search.db"),
        statePath,
        pushKey: "k",
        fetchFn: async (_url, init) => {
          if (status === 200) messages.push(String(init?.body));
          return new Response("ok", { status });
        },
        pushUrl: "http://test/notify",
      });
    await agent(); // the first copy has nothing to say: skipped
    add(second, ["say it"]);
    status = 500;
    await agent(); // the second copy is not delivered
    db.prepare("UPDATE videos SET takeaways_json = ? WHERE id = ?").run(JSON.stringify(["say it now"]), first);
    status = 200;
    await agent();
    await agent();
    expect(messages).toHaveLength(1);
    const state = await loadState<DigestState | null>(statePath, null);
    expect(copies(state?.digestedIds ?? []).sort()).toEqual([first, second]);
  });

  it("records copies with nothing to say when it first seeds the state", async () => {
    add(first, []);
    const statePath = path.join(tmpDir, "digest_state.json");
    await runDigestAgent(null, { dbPath: path.join(tmpDir, "search.db"), statePath, pushKey: "k" });
    const state = await loadState<DigestState | null>(statePath, null);
    expect(state?.skippedIds?.sort()).toEqual([first, "d_4"]);
  });

  it("does not record a merged id as skipped when one of its copies was not", () => {
    const merged = mergeFiles(
      { digest_state: { digestedIds: ["sent", "empty", "alone"], skippedIds: ["empty", "alone"], lastDigestAt: "x" } },
      new Map([
        ["sent", "one"],
        ["empty", "one"],
      ]),
    );
    expect(merged.digest_state).toEqual({ digestedIds: ["one", "alone"], skippedIds: ["alone"], lastDigestAt: "x" });
  });

  it("keeps X posts separate", () => {
    add(`x_${media}`, ["say it"]);
    add(first, ["say it"]);
    const { items } = selectCandidates(db, new Set([`x_${media}`]), 10);
    expect(copies(items.map((c) => c.id))).toEqual([first]);
  });
});

describe("fallbackDigest / composeDigest", () => {
  it("builds mechanical lines with truncation", () => {
    const d = fallbackDigest([candidate({ title: "X".repeat(200) })]);
    expect(d.lines[0].length).toBeLessThanOrEqual(110);
    expect(d.headline).toContain("1 new learning");
  });

  it("uses the LLM digest when line count matches, truncating long lines", async () => {
    const items = [candidate({}), candidate({ id: "y" })];
    const d = await composeDigest(async () => ({ headline: "H".repeat(200), lines: ["a".repeat(150), "b"] }), items);
    expect(d.headline.length).toBeLessThanOrEqual(80);
    expect(d.lines).toHaveLength(2);
    expect(d.lines[0].length).toBeLessThanOrEqual(110);
  });

  it("accepts newline-packed and numbered lines from the model", async () => {
    const items = [candidate({}), candidate({ id: "y" }), candidate({ id: "z" })];
    const d = await composeDigest(
      async () => ({ headline: "h", lines: ["1. first line\n2) second line\n3. third line"] }),
      items,
    );
    expect(d.lines).toEqual(["first line", "second line", "third line"]);
  });

  it("falls back on wrong line count and on LLM errors", async () => {
    const items = [candidate({})];
    const wrongCount = await composeDigest(async () => ({ headline: "h", lines: ["a", "b"] }), items);
    expect(wrongCount.lines[0]).toContain("do the thing");
    const thrown = await composeDigest(async () => {
      throw new Error("boom");
    }, items);
    expect(thrown.lines).toHaveLength(1);
  });
});

describe("buildPushPayload", () => {
  it("numbers lines and attaches URLs by index", () => {
    const items = [candidate({ sourceUrl: "https://one" }), candidate({ id: "y", sourceUrl: "https://two" })];
    const p = buildPushPayload({ headline: "hl", lines: ["first", "second"] }, items, "2026-07-19T00:00:00Z", "req1");
    expect(p.title).toBe("Dopamine — 2 new learnings");
    expect(p.subtitle).toBe("hl");
    expect(p.message).toBe("1. first\nhttps://one\n2. second\nhttps://two");
    expect(p.data).toMatchObject({ category: "digest", project: "dopamine", requestId: "req1" });
  });
});

describe("fitToPushBudget", () => {
  const fifteen = Array.from({ length: 15 }, (_, i) => candidate({ id: `v_${i}`, sourceUrl: `https://reel/${i}` }));
  const linesOf = (text: string) => fifteen.map(() => text);

  it("keeps all fifteen ordinary items", () => {
    const fit = fitToPushBudget({ headline: "h", lines: linesOf("a".repeat(110)) }, fifteen);
    expect(fit.items).toHaveLength(15);
    expect(fit.digest.lines).toHaveLength(15);
  });

  it("drops the tail, in order, when the text is too many bytes", () => {
    const fit = fitToPushBudget({ headline: "h", lines: linesOf("語".repeat(110)) }, fifteen);
    expect(fit.items.length).toBeGreaterThan(0);
    expect(fit.items.length).toBeLessThan(15);
    expect(fit.items).toEqual(fifteen.slice(0, fit.items.length));
    expect(fit.digest.lines).toHaveLength(fit.items.length);
    const message = buildPushPayload(fit.digest, fit.items, "now", "r").message;
    expect(Buffer.byteLength(message, "utf8")).toBeLessThanOrEqual(3000);
  });

  it("always sends one item, however small the budget", () => {
    const fit = fitToPushBudget({ headline: "h", lines: linesOf("long line") }, fifteen, 1);
    expect(fit.items).toEqual([fifteen[0]]);
    expect(fit.digest.lines).toEqual(["long line"]);
  });
});

describe("resolvePushKey", () => {
  it("prefers the env var, falls back to the shooter env file, else empty", () => {
    expect(resolvePushKey({ DIGEST_PUSH_KEY: "envkey" })).toBe("envkey");
    expect(resolvePushKey({}, () => 'API_KEY="filekey"\nOTHER=x')).toBe("filekey");
    expect(
      resolvePushKey({}, () => {
        throw new Error("absent");
      }),
    ).toBe("");
  });

  it("never captures trailing inline comments or whitespace into the token", () => {
    expect(resolvePushKey({}, () => "API_KEY=abc123 # deployment key")).toBe("abc123");
    expect(resolvePushKey({}, () => "API_KEY=abc123\ttrailing")).toBe("abc123");
    expect(resolvePushKey({}, () => 'API_KEY="spaced value # not comment"')).toBe("spaced value # not comment");
  });
});

describe("digest state handling", () => {
  it("parseDigestState rejects invalid JSON and malformed-but-parseable shapes", () => {
    expect(parseDigestState("{truncated")).toBeNull();
    expect(parseDigestState("{}")).toBeNull();
    expect(parseDigestState('{"digestedIds": "not-an-array", "lastDigestAt": "x"}')).toBeNull();
    expect(parseDigestState('{"digestedIds": [1, 2], "lastDigestAt": "x"}')).toBeNull();
    expect(parseDigestState('{"digestedIds": ["a"], "lastDigestAt": "x"}')).toEqual({
      digestedIds: ["a"],
      lastDigestAt: "x",
    });
  });

  it("saveDigestState writes atomically (no .tmp remnant, parseable result)", async () => {
    const p = path.join(tmpDir, "digest_state.json");
    await saveDigestState(p, { digestedIds: ["a"], lastDigestAt: "x" });
    expect(parseDigestState(await fs.readFile(p, "utf8"))).not.toBeNull();
    await expect(fs.access(`${p}.tmp`)).rejects.toThrow();
  });
});

describe("runDigestAgent", () => {
  const dbPath = () => path.join(tmpDir, "search.db");
  const statePath = () => path.join(tmpDir, "digest_state.json");

  it("bootstraps by seeding all ids without pushing", async () => {
    let pushed = 0;
    await runDigestAgent(null, {
      dbPath: dbPath(),
      statePath: statePath(),
      pushKey: "k",
      fetchFn: async () => {
        pushed++;
        return new Response("ok", { status: 200 });
      },
    });
    expect(pushed).toBe(0);
    const state = await loadState<DigestState | null>(statePath(), null);
    expect(state?.digestedIds.sort()).toEqual(["a_1", "b_2", "c_3", "d_4"]);
  });

  it("pushes new items and marks them digested only on 2xx", async () => {
    await fs.writeFile(statePath(), JSON.stringify({ digestedIds: ["b_2", "c_3"], lastDigestAt: "x" }));
    const calls: string[] = [];
    await runDigestAgent(null, {
      dbPath: dbPath(),
      statePath: statePath(),
      pushKey: "k",
      generate: async () => ({ headline: "h", lines: ["one line"] }),
      fetchFn: async (url) => {
        calls.push(String(url));
        return new Response("ok", { status: 200 });
      },
      pushUrl: "http://test/notify",
    });
    expect(calls).toEqual(["http://test/notify"]);
    const state = await loadState<DigestState | null>(statePath(), null);
    expect(state?.digestedIds).toContain("a_1");
    // content-less d_4 marked alongside, without being sent
    expect(state?.digestedIds).toContain("d_4");
  });

  it("leaves items that did not fit the push undigested", async () => {
    await fs.writeFile(statePath(), JSON.stringify({ digestedIds: [], lastDigestAt: "x" }));
    const titles: string[] = [];
    await runDigestAgent(null, {
      dbPath: dbPath(),
      statePath: statePath(),
      pushKey: "k",
      maxMessageBytes: 1,
      fetchFn: async (_url, init) => {
        titles.push(JSON.parse(String(init?.body)).title);
        return new Response("ok", { status: 200 });
      },
      pushUrl: "http://test/notify",
    });
    expect(titles).toEqual(["Dopamine — 1 new learning"]);
    const state = await loadState<DigestState | null>(statePath(), null);
    expect(state?.digestedIds.sort()).toEqual(["a_1", "d_4"]);
  });

  it("rolls forward (state untouched) when delivery fails", async () => {
    await fs.writeFile(statePath(), JSON.stringify({ digestedIds: ["b_2", "c_3"], lastDigestAt: "x" }));
    await runDigestAgent(null, {
      dbPath: dbPath(),
      statePath: statePath(),
      pushKey: "k",
      fetchFn: async () => new Response("nope", { status: 500 }),
    });
    const state = await loadState<DigestState | null>(statePath(), null);
    expect(state?.digestedIds).not.toContain("a_1");
  });

  it.each([
    ["dropped", { dropped: true, success: true }, "dropped"],
    ["coalesced", { coalesced: true, project: "dopamine", success: true }, "coalesced"],
    ["filtered", { success: true, message: "Notification filtered (not sent)", reason: "Duplicate" }, "Duplicate"],
    ["sent to no device", { success: false, sent: 0, failed: 0 }, "no device"],
  ])("keeps items queued when a 200 response says the push was %s", async (_label, body, why) => {
    const before = JSON.stringify({ digestedIds: ["b_2", "c_3"], lastDigestAt: "x" });
    await fs.writeFile(statePath(), before);
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const log = vi.spyOn(console, "log").mockImplementation(() => {});
    await runDigestAgent(null, {
      dbPath: dbPath(),
      statePath: statePath(),
      pushKey: "k",
      fetchFn: async () => Response.json(body),
    });
    const warned = warn.mock.calls.flat().join("\n");
    const logged = log.mock.calls.flat().join("\n");
    vi.restoreAllMocks();
    expect(await fs.readFile(statePath(), "utf8")).toBe(before);
    expect(warned).toContain("not delivered");
    expect(warned).toContain(why);
    expect(logged).not.toContain("Digest pushed");
  });

  it("marks items digested when the response reports a device received the push", async () => {
    await fs.writeFile(statePath(), JSON.stringify({ digestedIds: ["b_2", "c_3"], lastDigestAt: "x" }));
    await runDigestAgent(null, {
      dbPath: dbPath(),
      statePath: statePath(),
      pushKey: "k",
      fetchFn: async () => Response.json({ success: true, sent: 1, failed: 0 }),
    });
    const state = await loadState<DigestState | null>(statePath(), null);
    expect(state?.digestedIds).toContain("a_1");
  });

  it("sends nothing when there are no new items or no key", async () => {
    let pushed = 0;
    const fetchFn = async () => {
      pushed++;
      return new Response("ok", { status: 200 });
    };
    await fs.writeFile(statePath(), JSON.stringify({ digestedIds: ["a_1", "b_2", "c_3"], lastDigestAt: "x" }));
    await runDigestAgent(null, { dbPath: dbPath(), statePath: statePath(), pushKey: "k", fetchFn });
    // content-less d_4 was the only new item: skipped AND persisted as digested
    const afterSkip = await loadState<DigestState | null>(statePath(), null);
    expect(afterSkip?.digestedIds).toContain("d_4");
    await fs.writeFile(statePath(), JSON.stringify({ digestedIds: [], lastDigestAt: "x" }));
    await runDigestAgent(null, { dbPath: dbPath(), statePath: statePath(), pushKey: "", fetchFn });
    expect(pushed).toBe(0);
  });

  it("refuses to run (and never re-bootstraps) over a corrupt state file", async () => {
    for (const corrupt of ["{truncated", "{}"]) {
      await fs.writeFile(statePath(), corrupt);
      let pushed = 0;
      await runDigestAgent(null, {
        dbPath: dbPath(),
        statePath: statePath(),
        pushKey: "k",
        fetchFn: async () => {
          pushed++;
          return new Response("ok", { status: 200 });
        },
      });
      expect(pushed).toBe(0);
      // file untouched — no silent re-bootstrap over the corrupt content
      expect(await fs.readFile(statePath(), "utf8")).toBe(corrupt);
    }
  });

  it("skips when another run holds the lock, proceeds when the lock is stale", async () => {
    const lockPath = path.join(tmpDir, "digest.lock");
    await fs.mkdir(lockPath);
    let pushed = 0;
    const opts = {
      dbPath: dbPath(),
      statePath: statePath(),
      lockPath,
      pushKey: "k",
      generate: async () => ({ headline: "h", lines: ["one"] }),
      fetchFn: async () => {
        pushed++;
        return new Response("ok", { status: 200 });
      },
    };
    await fs.writeFile(statePath(), JSON.stringify({ digestedIds: ["b_2", "c_3", "d_4"], lastDigestAt: "x" }));
    await runDigestAgent(null, opts);
    expect(pushed).toBe(0); // fresh lock → skipped

    const stale = new Date(Date.now() - 11 * 60 * 1000);
    await fs.utimes(lockPath, stale, stale);
    await runDigestAgent(null, opts);
    expect(pushed).toBe(1); // stale lock reclaimed → ran, and lock released after
    await expect(fs.access(lockPath)).rejects.toThrow();
  });

  it("skips gracefully when search.db exists but has no schema", async () => {
    const emptyDb = path.join(tmpDir, "empty.db");
    await fs.writeFile(emptyDb, "");
    let pushed = 0;
    await runDigestAgent(null, {
      dbPath: emptyDb,
      statePath: statePath(),
      pushKey: "k",
      fetchFn: async () => {
        pushed++;
        return new Response("ok", { status: 200 });
      },
    });
    expect(pushed).toBe(0); // no throw, no push
  });
});
