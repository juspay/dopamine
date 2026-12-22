import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { KnowledgeEntry } from "../agents/knowledge.js";
import { mergeHeardKnowledge } from "../agents/knowledge-merge.js";
import type { Knowledge } from "../schemas/knowledge.js";
import { applyHeard, toRehear } from "../scripts/rehear-videos.js";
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
  it("prefers the spoken transcript and its takeaways, and keeps the richer pictures and links", () => {
    const link = { url: "https://example.com", description: "x", timestamp: "" };
    const m = mergeHeardKnowledge(
      knowledge(),
      entry({ visual_description: "a longer description", links_and_resources: [link] }),
    );
    expect(m.transcript).toBe("spoken");
    expect(m.key_takeaways).toEqual(take(3, "heard"));
    expect(m.topics).toEqual(["new"]);
    expect(m.visual_description).toBe("a longer description");
    expect(m.links_and_resources).toEqual([link]);
  });

  it("keeps the old text and takeaways when the new ones are thin", () => {
    const m = mergeHeardKnowledge(knowledge({ transcript: " ", key_takeaways: take(1, "heard") }), entry());
    expect(m.transcript).toBe("much longer on-screen text");
    expect(m.key_takeaways).toEqual(take(5, "seen"));
    expect(m.topics).toEqual(["old", "older"]);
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
    const entries = { "a.mp4": { ...entry(), verification_status: "verified" } as KnowledgeEntry };
    const heard = new Map([
      ["a.mp4", knowledge()],
      ["removed.mp4", knowledge()],
    ]);
    expect(applyHeard(entries, heard)).toBe(1);
    expect(entries["a.mp4"]).toMatchObject({ transcript: "spoken", heard: true, verification_status: "verified" });
    expect(Object.keys(entries)).toEqual(["a.mp4"]);
    expect(applyHeard(entries, heard)).toBe(0);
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
