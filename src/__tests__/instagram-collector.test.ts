// src/__tests__/instagram-collector.test.ts
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { CONFIG } from "../pipeline/config.js";
import {
  batchToSourceItems,
  collectorScriptsFor,
  describeScriptFailure,
  makeInstagramCollector,
} from "../sources/instagram/collector.js";
import type { MetadataEntry } from "../types/index.js";

describe("describeScriptFailure", () => {
  it("flags a timed-out run as an Instagram throttle/soft-block, with the minutes", () => {
    const msg = describeScriptFailure("scripts/collect_metadata.py", { timedOut: true }, 11 * 60 * 1000);
    expect(msg).toContain("scripts/collect_metadata.py");
    expect(msg).toContain("~11 min");
    expect(msg).toMatch(/throttl|soft-block/i);
    expect(msg).toContain("ig_login.py");
  });

  it("rounds the timeout to whole minutes", () => {
    const msg = describeScriptFailure("s.py", { timedOut: true }, 45 * 60 * 1000);
    expect(msg).toContain("~45 min");
  });

  it("reports the exit code for a normal non-zero exit (not a timeout)", () => {
    const msg = describeScriptFailure("scripts/download_videos.py", { exitCode: 1, timedOut: false }, 660_000);
    expect(msg).toContain("exited with code 1");
    expect(msg).not.toMatch(/throttl|soft-block/i);
  });

  it("says 'unknown' when the error carries no exit code", () => {
    expect(describeScriptFailure("s.py", {}, 660_000)).toContain("exited with code unknown");
  });

  it("handles non-object errors without throwing", () => {
    expect(describeScriptFailure("s.py", null, 660_000)).toContain("exited with code unknown");
    expect(describeScriptFailure("s.py", "boom", 660_000)).toContain("exited with code unknown");
  });
});

describe("collectorScriptsFor", () => {
  it("piggyback mode runs no python scripts", () => {
    expect(collectorScriptsFor("piggyback")).toEqual([]);
  });
  it("gallerydl mode runs the gallery-dl script", () => {
    expect(collectorScriptsFor("gallerydl")).toEqual([
      { script: "scripts/collect_saved_gallerydl.py", kind: "download" },
    ]);
  });
  it("default (instagrapi) runs collect then download", () => {
    expect(collectorScriptsFor("instagrapi")).toEqual([
      { script: "scripts/collect_metadata.py", kind: "collector" },
      { script: "scripts/download_videos.py", kind: "download" },
    ]);
  });
});

describe("batchToSourceItems", () => {
  const m = (pk: string, mt: number): MetadataEntry => ({
    pk,
    code: `c${pk}`,
    media_type: mt,
    taken_at: null,
    caption_text: null,
    username: "u",
    full_name: null,
    location: null,
    like_count: 0,
    comment_count: 0,
    video_url: mt === 2 ? "v" : null,
    thumbnail_url: null,
    resources: [],
  });
  it("keeps only video entries (media_type 2) and maps them", () => {
    const out = batchToSourceItems([m("1", 2), m("2", 1), m("3", 2)]);
    expect(out.map((s) => s.id)).toEqual(["u_1.mp4", "u_3.mp4"]);
  });
});

describe("makeInstagramCollector incoming files", () => {
  const rec = (pk: string, accounts?: string[]): MetadataEntry =>
    ({
      pk,
      code: `c${pk}`,
      media_type: 2,
      taken_at: null,
      caption_text: null,
      username: "u",
      ...(accounts ? { accounts } : {}),
    }) as MetadataEntry;

  async function run(files: Record<string, MetadataEntry[]>, ids: string[]) {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), "igc-"));
    const mutable = CONFIG as { IG_COLLECTOR: string };
    const savedMode = mutable.IG_COLLECTOR;
    const savedIncoming = CONFIG.STATE.METADATA_INCOMING;
    const state = CONFIG.STATE as { METADATA_INCOMING: string };
    mutable.IG_COLLECTOR = "piggyback";
    state.METADATA_INCOMING = path.join(dir, "metadata.incoming.json");
    try {
      for (const [name, batch] of Object.entries(files))
        await fs.writeFile(path.join(dir, name), JSON.stringify(batch));
      const ingested: MetadataEntry[][] = [];
      const c = makeInstagramCollector({
        accounts: ids.map((id) => ({ source: "instagram" as const, id })),
        ingest: async (b) => {
          ingested.push(b);
          return { added: b.length, updated: 0, total: b.length };
        },
      });
      return { items: await c.collect(), ingested };
    } finally {
      mutable.IG_COLLECTOR = savedMode;
      state.METADATA_INCOMING = savedIncoming;
      await fs.rm(dir, { recursive: true, force: true });
    }
  }

  it("concatenates every account's file and folds a shared pk into one item with both refs", async () => {
    const { items, ingested } = await run(
      {
        "metadata.incoming.json": [rec("1", ["instagram:main"])],
        "metadata.incoming.work.json": [rec("1", ["instagram:work"]), rec("2", ["instagram:work"])],
      },
      ["main", "work"],
    );
    expect(ingested).toHaveLength(1);
    expect(items.map((i) => i.id).sort()).toHaveLength(2);
    const one = items.find((i) => i.accounts?.length === 2);
    expect(one?.accounts).toEqual(["instagram:main", "instagram:work"]);
  });

  it("treats an untagged entry as tagged with the account of the file it came from", async () => {
    const { items } = await run(
      {
        "metadata.incoming.json": [rec("1")],
        "metadata.incoming.work.json": [rec("1", ["instagram:work"])],
      },
      ["main", "work"],
    );
    expect(items).toHaveLength(1);
    expect(items[0].accounts).toEqual(["instagram:main", "instagram:work"]);
  });

  it("with only the legacy file, behaves as before", async () => {
    const { items, ingested } = await run({ "metadata.incoming.json": [rec("1")] }, ["main", "work"]);
    expect(ingested[0].map((e) => e.pk)).toEqual(["1"]);
    expect(items).toHaveLength(1);
  });
});
