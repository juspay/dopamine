import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { KnowledgeEntry } from "../agents/knowledge.js";
import { describesSameVideo, mergeHeardKnowledge, wordWeights } from "../agents/knowledge-merge.js";
import type { Knowledge } from "../schemas/knowledge.js";
import { applyHeard, forget, toRehear } from "../scripts/rehear-videos.js";
import { MAX_INLINE_VIDEO_BYTES, videoForModel } from "../utils/video.js";

const take = (n: number, word: string) =>
  Array.from({ length: n }, (_, i) => ({ timestamp: "", takeaway: `${word} ${i}` }));
const knowledge = (over: Partial<Knowledge> = {}): Knowledge => ({
  transcript: "spoken",
  visual_description: "short",
  links_and_resources: [],
  key_takeaways: take(3, "heard"),
  topics: ["new"],
  ...over,
});
const entry = (over: Partial<KnowledgeEntry> = {}): KnowledgeEntry => ({
  ...knowledge({ transcript: "much longer on-screen text", key_takeaways: take(5, "seen"), topics: ["old", "older"] }),
  filename: "a.mp4",
  category: "Tech",
  ...over,
});

describe("mergeHeardKnowledge", () => {
  const link = { url: "https://example.com", description: "x", timestamp: "" };
  const usual = { ...knowledge({ key_takeaways: take(1, "heard") }), links_and_resources: [link] };
  const weight = wordWeights(Array.from({ length: 50 }, () => usual));
  const spoken = "Vaul is a polished drawer component for React with snap points and nested drawers";
  const seen = "polished drawer component React snap points nested drawers and a longer list of screen words";

  it("same video: the spoken transcript wins, and nothing else gets thinner", () => {
    const old = entry({
      transcript: seen,
      key_takeaways: take(5, "drawer component"),
      visual_description: "a longer description",
      links_and_resources: [link],
    });
    const m = mergeHeardKnowledge(knowledge({ transcript: spoken }), old, weight);
    expect(m.transcript).toBe(spoken);
    expect(m.key_takeaways).toHaveLength(5);
    expect(m.topics).toEqual(["old", "older"]);
    expect(m.visual_description).toBe("a longer description");
    expect(m.links_and_resources).toEqual([link]);
  });

  it("another video: the old entry is replaced whole, links included", () => {
    const old = entry({
      transcript: "Hello and welcome to our series on mobile app development for complete beginners",
      key_takeaways: take(5, "beginners development"),
      visual_description: "a much longer description of a phone and its editor",
      links_and_resources: [link],
    });
    const next = knowledge({ transcript: "Which is the best floor tile for a terrace area?" });
    expect(mergeHeardKnowledge(next, old, weight)).toEqual(next);
  });

  it("keeps the old entry when the new one is blank, and fills an empty or missing one", () => {
    const old = entry({ transcript: seen });
    const blank = knowledge({ transcript: " ", visual_description: "", key_takeaways: [], topics: [] });
    expect(mergeHeardKnowledge(blank, old, weight)).toMatchObject({ transcript: seen, topics: ["old", "older"] });
    expect(mergeHeardKnowledge(knowledge(), undefined, weight)).toEqual(knowledge());
    expect(mergeHeardKnowledge(knowledge(), { transcript: "", key_takeaways: [] }, weight)).toEqual(knowledge());
  });

  it("compares words in any script", () => {
    const hindi = "टाइल छत गर्मी बेहतर";
    expect(describesSameVideo(knowledge({ transcript: hindi }), { transcript: hindi }, weight)).toBe(true);
    expect(
      describesSameVideo(knowledge({ transcript: hindi }), { transcript: "मोबाइल ऐप्लिकेशन बनाना सीखें" }, weight),
    ).toBe(false);
  });
});

describe("describesSameVideo", () => {
  const common = "this video with your from that code open source github";
  const stored = Array.from({ length: 50 }, (_, i) => ({ transcript: `${common} filler${i}` }));
  const weight = wordWeights(stored);

  it("knows a video whose old entry is a long list of screen words", () => {
    const screen = Array.from({ length: 200 }, (_, i) => `readme${i}`).join(" ");
    const heard = knowledge({ transcript: `${common} huginn zapier agents monitoring` });
    expect(describesSameVideo(heard, { transcript: `${screen} huginn zapier monitoring` }, weight)).toBe(true);
  });

  it("is not fooled by words that every entry uses", () => {
    const heard = knowledge({ transcript: `${common} huginn zapier monitoring agents` });
    expect(describesSameVideo(heard, { transcript: `${common} snowflake warehouse distinct query` }, weight)).toBe(
      false,
    );
  });
});

describe("toRehear and applyHeard", () => {
  it("picks videos on disk that were never heard and have no error", () => {
    const entries = {
      "a.mp4": entry(),
      "heard.mp4": entry({ heard: true }),
      "bad.mp4": entry({ error: "x" }),
      "gone.mp4": entry(),
      "b.mp4": entry(),
    };
    const disk = new Set(["a.mp4", "heard.mp4", "bad.mp4", "b.mp4"]);
    expect(toRehear(entries, disk, 10)).toEqual(["a.mp4", "b.mp4"]);
    expect(toRehear(entries, disk, 1)).toEqual(["a.mp4"]);
  });

  it("changes only known entries, keeps their other fields, and is safe to repeat", () => {
    const same = entry({ transcript: "spoken", key_takeaways: [] });
    const entries = { "a.mp4": { ...same, verification_status: "verified" } as KnowledgeEntry };
    const heard = new Map([
      ["a.mp4", knowledge()],
      ["removed.mp4", knowledge()],
    ]);
    expect(applyHeard(entries, heard).applied).toEqual(["a.mp4"]);
    expect(entries["a.mp4"]).toMatchObject({ transcript: "spoken", heard: true, verification_status: "verified" });
    expect(Object.keys(entries)).toEqual(["a.mp4"]);
    expect(applyHeard(entries, heard).applied).toEqual([]);
  });

  it("drops the old verdict only when the old text was about another video", () => {
    const text = "polished drawer component for React with snap points";
    const old = (transcript: string) =>
      ({ ...entry({ transcript, key_takeaways: [] }), verification_status: "verified" }) as KnowledgeEntry;
    const entries = { "same.mp4": old(text), "other.mp4": old("welcome to our mobile development series") };
    const result = applyHeard(entries, new Map(Object.keys(entries).map((k) => [k, knowledge({ transcript: text })])));
    expect(result).toEqual({ applied: ["same.mp4", "other.mp4"], replaced: ["other.mp4"] });
    expect(entries["same.mp4"]).toHaveProperty("verification_status", "verified");
    expect(entries["other.mp4"]).not.toHaveProperty("verification_status");
    expect(entries["other.mp4"]).toMatchObject({ category: "Tech", heard: true });
  });
});

describe("forget", () => {
  let dir: string;
  beforeEach(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), "forget-"));
  });
  afterEach(() => fs.rmSync(dir, { recursive: true, force: true }));

  it("removes the ids, keeps the rest, and keeps the first backup", async () => {
    const file = path.join(dir, "research.json");
    const backup = path.join(dir, "research.before-rehear.json");
    fs.writeFileSync(file, JSON.stringify({ a: 1, b: 2, c: 3 }));
    await forget([file, path.join(dir, "missing.json")], ["a", "unknown"]);
    await forget([file], ["b"]);
    expect(JSON.parse(fs.readFileSync(file, "utf8"))).toEqual({ c: 3 });
    expect(JSON.parse(fs.readFileSync(backup, "utf8"))).toEqual({ a: 1, b: 2, c: 3 });
    expect(fs.readdirSync(dir)).toHaveLength(2);
  });

  it("stops on a file it cannot read instead of replacing it", async () => {
    const file = path.join(dir, "research.json");
    fs.writeFileSync(file, "{ broken");
    await expect(forget([file], ["a"])).rejects.toThrow();
    expect(fs.readFileSync(file, "utf8")).toBe("{ broken");
  });
});

describe("videoForModel", () => {
  let dir: string;
  beforeEach(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), "vfm-"));
  });
  afterEach(() => fs.rmSync(dir, { recursive: true, force: true }));
  const file = (bytes: number) => {
    const p = path.join(dir, "v.mp4");
    fs.writeFileSync(p, "");
    fs.truncateSync(p, bytes);
    return p;
  };
  const writes = (bytes: number) =>
    vi.fn(async (_bin: string, args: string[]) => {
      fs.writeFileSync(args.at(-1) as string, "");
      fs.truncateSync(args.at(-1) as string, bytes);
    });

  it("sends a small file as it is", async () => {
    const run = writes(1);
    expect(await videoForModel(file(3), run)).toBe("data:video/mp4;base64,AAAA");
    expect(run).not.toHaveBeenCalled();
  });

  it("shrinks a large file, leaves the original alone and removes its own copy", async () => {
    const run = writes(3);
    const big = file(MAX_INLINE_VIDEO_BYTES + 1);
    expect(await videoForModel(big, run)).toBe("data:video/mp4;base64,AAAA");
    expect(fs.statSync(big).size).toBe(MAX_INLINE_VIDEO_BYTES + 1);
    expect(fs.existsSync(run.mock.calls[0]?.[1].at(-1) as string)).toBe(false);
  });

  it("returns null when the copy is still too large or ffmpeg fails", async () => {
    const big = file(MAX_INLINE_VIDEO_BYTES + 1);
    expect(await videoForModel(big, writes(MAX_INLINE_VIDEO_BYTES + 1))).toBeNull();
    expect(await videoForModel(big, () => Promise.reject(new Error("no ffmpeg")))).toBeNull();
  });
});
