import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { McpToolClient } from "../proposals/mcp-client.js";
import { buildNoticeText, createSlackSender, type NotifyDeps, notifyOnce } from "../proposals/notify.js";
import type { Proposal } from "../proposals/types.js";

const CHANNEL = "C0123456789";
const NOW = new Date("2026-12-11T10:00:00Z");

function proposal(project: string, title: string, i = 0): Proposal {
  return {
    id: `id${i}`,
    project,
    learningIds: ["l"],
    title,
    summary: "s",
    evidenceTier: "A",
    unverifiedClaims: [],
    grounding: {
      verdict: "propose",
      reason: "r",
      citations: [{ file: "a.ts", line: 1, quote: "q" }],
      files: [],
      newFiles: [],
      effort: "S",
      risk: "low",
      firstPr: "p",
    },
    score: 1,
    createdAt: "2026-12-11T00:00:00Z",
    repoHead: "abc",
    weekKey: "2026-W50",
  };
}

function fakeMcp(tools: string[], call?: () => Promise<unknown>) {
  const calls: string[] = [];
  const mcp: McpToolClient = {
    listTools: vi.fn(async () => {
      calls.push("list");
      return tools;
    }),
    call: vi.fn(async (name: string) => {
      calls.push(name);
      return call ? call() : { ok: true };
    }),
    close: vi.fn(async () => undefined),
  };
  return { mcp, calls };
}

let dir: string;
let previewPath: string;
let noticePath: string;
beforeEach(async () => {
  dir = await fs.mkdtemp(path.join(os.tmpdir(), "proposals-notify-"));
  previewPath = path.join(dir, "preview.txt");
  noticePath = path.join(dir, "notice.json");
});
afterEach(async () => {
  await fs.rm(dir, { recursive: true, force: true });
});

const base = (o: Partial<NotifyDeps> = {}): NotifyDeps => ({
  sender: null,
  now: NOW,
  proposals: [proposal("repo-a", "Add retries")],
  pageUrl: "https://example.test/proposals",
  enabled: true,
  previewPath,
  noticePath,
  ...o,
});

describe("createSlackSender", () => {
  it("refuses a channel other than the configured one before any MCP call", async () => {
    const { mcp, calls } = fakeMcp(["conversations_add_message"]);
    const sender = createSlackSender(mcp, CHANNEL);
    await expect(sender.send("C999OTHER", "hi")).rejects.toThrow(/not the configured/);
    expect(calls).toEqual([]);
  });

  it("throws a page-only error when the add-message tool is not offered", async () => {
    const { mcp, calls } = fakeMcp(["channels_list"]);
    await expect(createSlackSender(mcp, CHANNEL).send(CHANNEL, "hi")).rejects.toThrow(/page-only/);
    expect(calls).toEqual(["list"]);
  });

  it("posts to the configured channel as plain text", async () => {
    const { mcp } = fakeMcp(["conversations_add_message"]);
    await createSlackSender(mcp, CHANNEL).send(CHANNEL, "hello");
    expect(mcp.call).toHaveBeenCalledWith("conversations_add_message", {
      channel_id: CHANNEL,
      text: "hello",
      content_type: "text/plain",
    });
  });
});

describe("notifyOnce", () => {
  it("disabled mode never calls the MCP and writes the preview", async () => {
    const { mcp, calls } = fakeMcp(["conversations_add_message"]);
    const r = await notifyOnce(base({ enabled: false, sender: createSlackSender(mcp, CHANNEL) }));
    expect(r).toBe("preview-only");
    expect(calls).toEqual([]);
    expect(await fs.readFile(previewPath, "utf8")).toContain("Add retries");
  });

  it("without a sender stays preview-only", async () => {
    expect(await notifyOnce(base({ sender: null }))).toBe("preview-only");
  });

  it("sends once per UTC day", async () => {
    const { mcp } = fakeMcp(["conversations_add_message"]);
    const sender = createSlackSender(mcp, CHANNEL);
    expect(await notifyOnce(base({ sender }))).toBe("sent");
    expect(JSON.parse(await fs.readFile(noticePath, "utf8")).day).toBe("2026-12-11");
    expect(await notifyOnce(base({ sender, now: new Date("2026-12-11T23:59:00Z") }))).toBe("already-sent-today");
    expect(mcp.call).toHaveBeenCalledTimes(1);
    expect(await notifyOnce(base({ sender, now: new Date("2026-12-12T00:01:00Z") }))).toBe("sent");
  });

  it("a send failure returns failed, does not throw and does not mark the day sent", async () => {
    const bad = fakeMcp(["conversations_add_message"], async () => {
      throw new Error("boom");
    });
    expect(await notifyOnce(base({ sender: createSlackSender(bad.mcp, CHANNEL) }))).toBe("failed");
    await expect(fs.access(noticePath)).rejects.toThrow();
    const good = fakeMcp(["conversations_add_message"]);
    expect(await notifyOnce(base({ sender: createSlackSender(good.mcp, CHANNEL) }))).toBe("sent");
  });

  it("an MCP error thrown by the client (isError) is failed and not marked sent", async () => {
    const { mcp } = fakeMcp(["conversations_add_message"], async () => {
      throw new Error("MCP tool conversations_add_message returned an error: channel_not_found");
    });
    expect(await notifyOnce(base({ sender: createSlackSender(mcp, CHANNEL) }))).toBe("failed");
    await expect(fs.access(noticePath)).rejects.toThrow();
  });

  it("a page-only server returns failed", async () => {
    const { mcp } = fakeMcp(["channels_list"]);
    expect(await notifyOnce(base({ sender: createSlackSender(mcp, CHANNEL) }))).toBe("failed");
  });

  it("a corrupt notice file does not send and is left untouched", async () => {
    await fs.writeFile(noticePath, "{not json", "utf8");
    const { mcp, calls } = fakeMcp(["conversations_add_message"]);
    expect(await notifyOnce(base({ sender: createSlackSender(mcp, CHANNEL) }))).toBe("failed");
    expect(calls).toEqual([]);
    expect(await fs.readFile(noticePath, "utf8")).toBe("{not json");
  });
});

describe("buildNoticeText", () => {
  it("stays under 2800 characters with 200 proposals, even across many repos", () => {
    const many = Array.from({ length: 200 }, (_, i) => proposal(`repo-${i % 3}`, `Title number ${i} `.repeat(10), i));
    expect(buildNoticeText(many, "https://example.test/p").length).toBeLessThan(2800);
    const spread = Array.from({ length: 200 }, (_, i) => proposal(`r${i}-${"x".repeat(60)}`, "T".repeat(300), i));
    const t = buildNoticeText(spread, "https://example.test/p");
    expect(t.length).toBeLessThan(2800);
    expect(t.endsWith("https://example.test/p")).toBe(true);
    expect(t).toMatch(/\+\d+ more repos/);
  });

  it("groups by repo, shows counts, caps titles at 5 with a +N more count, ends with the page url", () => {
    const ps = Array.from({ length: 8 }, (_, i) => proposal("repo-a", `Idea ${i}`, i));
    ps.push(proposal("repo-b", "Other", 9));
    const t = buildNoticeText(ps, "https://example.test/p");
    expect(t).toContain("9 new proposals across 2 repos");
    expect(t).toContain("repo-a (8)");
    expect(t).toContain("repo-b (1)");
    expect(t).toContain("- Idea 4");
    expect(t).not.toContain("Idea 5");
    expect(t).toContain("+3 more");
    expect(t.endsWith("https://example.test/p")).toBe(true);
  });

  it("is deterministic", () => {
    const ps = [proposal("b", "x", 1), proposal("a", "y", 2)];
    expect(buildNoticeText(ps, "u")).toBe(buildNoticeText(ps, "u"));
  });

  it("neutralises hostile titles", () => {
    const title = `@channel <!here> <@U123> [click](http://evil.test) ‮evil \`code\` ${"z".repeat(5000)}`;
    const t = buildNoticeText([proposal("<!channel>", title)], "https://example.test/p");
    expect(t).not.toContain("@channel");
    expect(t).not.toContain("<!here>");
    expect(t).not.toContain("<!channel>");
    expect(t).not.toContain("<@U123>");
    expect(t).not.toContain("](");
    expect(t).not.toContain("http://evil");
    expect(t).not.toContain("‮");
    expect(t).not.toContain("`");
    expect(t).not.toMatch(/z{100}/);
    expect(t).toContain("evil");
  });

  it("redacts a secret-looking token in a title", () => {
    const t = buildNoticeText([proposal("r", "use xoxp-1234567890-abcdefghij for auth")], "u");
    expect(t).not.toContain("xoxp-1234567890");
    expect(t).toContain("(redacted)");
  });

  const one = (title: string) => buildNoticeText([proposal("r", title)], "https://example.test/p");

  it("escapes angle brackets and ampersands exactly, so an attacker's entity is not decoded", () => {
    expect(one("<!here>")).toContain("- &lt;!here&gt;");
    expect(one("&lt;!here&gt;")).toContain("- &amp;lt;!here&amp;gt;");
  });

  it.each([
    ["*", "bold *x* y"],
    ["_", "ital _x_ y"],
    ["~", "strike ~x~ y"],
    ["|", "a|b"],
    ["`", "code `x` y"],
  ])("removes the markup character %s", (ch, title) => {
    const line =
      one(title)
        .split("\n")
        .find((l) => l.startsWith("- ")) ?? "";
    expect(line).not.toContain(ch);
  });

  it.each([
    ["evil.com/login", "evil.com"],
    ["www.evil.com", "www.evil.com"],
    ["mailto:x@y.com", "mailto:"],
    ["http://x.y", "http://"],
    ["see github.com/a/b/blob/main/x.ts now", "github.com"],
  ])("breaks links and domains in %s", (title, raw) => {
    const t = one(title);
    expect(t.split("\n").find((l) => l.startsWith("- "))).not.toContain(raw);
    expect(t).not.toMatch(/[\p{L}\p{N}]\.[\p{L}\p{N}]+\/login/u);
  });

  it("never cuts an entity in half when truncating", () => {
    for (const run of ["&".repeat(500), "<".repeat(500), "a&".repeat(300), `${"x".repeat(78)}&<>`]) {
      const line =
        one(run)
          .split("\n")
          .find((l) => l.startsWith("- ")) ?? "";
      const body = line.slice(2).replace(/\u2026$/, "");
      expect(body.replace(/&(amp|lt|gt);/g, "")).not.toMatch(/&/);
    }
  });
});

describe("preview file", () => {
  it("is redacted and leaves no temp file behind", async () => {
    const r = await notifyOnce(
      base({ enabled: false, proposals: [proposal("r", "use xoxp-1234567890-abcdefghij here")] }),
    );
    expect(r).toBe("preview-only");
    const text = await fs.readFile(previewPath, "utf8");
    expect(text).not.toContain("xoxp-1234567890");
    expect(text).toContain("(redacted)");
    expect((await fs.readdir(dir)).filter((f) => f.endsWith(".tmp"))).toEqual([]);
  });
});
