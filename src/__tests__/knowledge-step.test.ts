// The whole knowledge step, with a stand-in for the model and state kept in memory: no real file or network is used.
import { beforeEach, describe, expect, it, vi } from "vitest";

const world = vi.hoisted(() => ({
  state: new Map<string, unknown>(),
  answer: vi.fn(),
  video: "data:video/mp4;base64,AAAA" as string | null,
}));

vi.mock("@juspay/neurolink", () => ({
  NeuroLink: class {
    generate = world.answer;
  },
}));
vi.mock("../pipeline/state.js", () => ({
  loadState: async (file: string, fallback: unknown) => structuredClone(world.state.get(file) ?? fallback),
  saveState: async (file: string, value: unknown) => void world.state.set(file, structuredClone(value)),
}));
vi.mock("../utils/video.js", () => ({
  extractVideoFrames: async () => [Buffer.from("frame")],
  videoForModel: async () => world.video,
  getThumbnailPath: async () => null,
}));
vi.mock("../utils/rate-limit.js", async (original) => {
  const real = await original<typeof import("../utils/rate-limit.js")>();
  return {
    ...real,
    sleep: async () => undefined,
    exponentialBackoff: (call: () => Promise<unknown>) => real.exponentialBackoff(call, 1, 0),
  };
});

import { type KnowledgeEntry, runKnowledgeAgent } from "../agents/knowledge.js";
import { CONFIG } from "../pipeline/config.js";
import type { LaneItem } from "../pipeline/lanes.js";

const ID = "maker_1.mp4";
const take = (...texts: string[]) => texts.map((takeaway) => ({ timestamp: "", takeaway }));
const link = (url: string) => ({ url, description: "", timestamp: "" });
const heard = {
  transcript: "Huginn replaces Zapier and runs your monitoring agents on your own server",
  visual_description: `Huginn dashboard ${"with a list of agents ".repeat(12)}`,
  links_and_resources: [link("https://github.com/huginn/huginn")],
  key_takeaways: take("Huginn is free", "Huginn is self-hosted", "Agents watch websites"),
  topics: ["automation"],
};
const thin = (over: Partial<KnowledgeEntry> = {}): KnowledgeEntry => ({
  filename: ID,
  category: "Tech",
  transcript: "",
  visual_description: "",
  links_and_resources: [],
  key_takeaways: [],
  topics: [],
  ...over,
});

/** Runs the step on one video, next to 50 entries that give common words their low weight. */
async function step(existing?: KnowledgeEntry): Promise<KnowledgeEntry> {
  const others = Array.from({ length: 50 }, (_, i) => [
    `other_${i}.mp4`,
    thin({ transcript: `your server runs with this ${i}`, links_and_resources: [link("https://github.com/a/b")] }),
  ]);
  world.state.set(CONFIG.STATE.CLASSIFICATIONS, { [ID]: { category: "Tech" } });
  world.state.set(CONFIG.STATE.KNOWLEDGE_BASE, {
    ...Object.fromEntries(others),
    ...(existing ? { [ID]: existing } : {}),
  });
  const lane = {
    item: { id: ID },
    assets: { videoPath: "/not/a/real/video.mp4", thumbnailPath: null, transcriptText: null },
  } as unknown as LaneItem;
  await runKnowledgeAgent(undefined as never, [lane]);
  const saved = world.state.get(CONFIG.STATE.KNOWLEDGE_BASE) as Record<string, KnowledgeEntry>;
  expect(Object.keys(saved)).toHaveLength(51);
  return saved[ID];
}

describe("the knowledge step", () => {
  beforeEach(() => {
    world.state.clear();
    world.video = "data:video/mp4;base64,AAAA";
    world.answer.mockReset().mockResolvedValue({ content: JSON.stringify(heard) });
  });

  it("hears a new video and saves what was said", async () => {
    expect(await step()).toMatchObject({ transcript: heard.transcript, category: "Tech", heard: true });
    const [{ input }] = world.answer.mock.calls[0];
    expect(input.images[0]).toBe(world.video);
  });

  it("does not ask the model about an entry that is complete", async () => {
    const full = thin({ ...heard, transcript: "kept" });
    expect(await step(full)).toEqual(full);
    expect(world.answer).not.toHaveBeenCalled();
  });

  it("keeps the links of an entry that is a long list of screen words from the same video", async () => {
    const screen = Array.from({ length: 200 }, (_, i) => `readme${i}`).join(" ");
    const links = Array.from({ length: 12 }, (_, i) => link(`https://example.com/${i}`));
    const old = thin({ transcript: `${screen} Huginn Zapier monitoring dashboard`, links_and_resources: links });
    const saved = await step(old);
    expect(saved.links_and_resources).toEqual(links);
    expect(saved.transcript).toBe(heard.transcript);
  });

  it("replaces an entry about another video, links included", async () => {
    const old = thin({
      transcript: "Snowflake counts distinct warehouse rows quickly",
      links_and_resources: [link("https://snowflake.com/one"), link("https://snowflake.com/two")],
    });
    expect((await step(old)).links_and_resources).toEqual(heard.links_and_resources);
  });

  it("keeps the old text and marks the error when the model fails", async () => {
    world.answer.mockRejectedValue(new Error("model is down"));
    const saved = await step(thin({ transcript: "old words" }));
    expect(saved.transcript).toBe("old words");
    expect(saved.error).toContain("model is down");
  });

  it("does not claim to have heard a video it only saw as pictures", async () => {
    world.video = null;
    expect(await step()).not.toHaveProperty("heard");
  });
});
