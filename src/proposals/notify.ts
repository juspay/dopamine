import fs from "node:fs/promises";
import path from "node:path";
import { z } from "zod";
import { CONFIG } from "../pipeline/config.js";
import { writeJsonAtomic } from "../pipeline/state.js";
import { isHiddenChar } from "./grounding.js";
import type { McpToolClient } from "./mcp-client.js";
import { redactSecrets } from "./redact.js";
import type { Proposal } from "./types.js";
import { firstIssue } from "./zod-issue.js";

const ADD_MESSAGE_TOOL = "conversations_add_message";
const MAX_TEXT_CHARS = 2800;
/** Leaves room for the head, the footer and a "+N more repos" line inside the cap. */
const BODY_BUDGET = 2400;
const TITLES_PER_REPO = 5;
const TITLE_MAX = 80;
const REPO_MAX = 40;
const URL_MAX = 300;
/** Cap applied before the secret scan, so a huge hostile title cannot make the scan slow. */
const RAW_MAX = 4000;

const NoticeStateSchema = z.object({ day: z.string(), result: z.literal("sent"), at: z.string() });

/**
 * Stored model text is untrusted. Drop hidden characters, scrub secrets, cap the length, then defuse
 * everything Slack would act on (mentions, links, domains, markup). The cap comes before escaping so
 * it can never cut an entity such as `&amp;` in half.
 */
function safeText(text: string, max: number): string {
  const visible = Array.from(text.slice(0, RAW_MAX))
    .map((ch) => (isHiddenChar(ch) ? " " : ch))
    .join("");
  const flat = redactSecrets(visible).replace(/\s+/g, " ").trim();
  const chars = Array.from(flat);
  const capped = chars.length > max ? `${chars.slice(0, max - 1).join("")}\u2026` : flat;
  return (
    capped
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/@/g, "(at)")
      .replace(/[`*_~|]/g, "'")
      .replace(/\[/g, "(")
      .replace(/\]/g, ")")
      .replace(/mailto:/gi, "mailto[:]")
      .replace(/:\/\//g, " ://")
      // Slack auto-links bare domains too (evil.com/login, www.evil.com): break every dot between word characters.
      .replace(/([\p{L}\p{N}])\.(?=[\p{L}\p{N}])/gu, "$1[.]")
  );
}

/** The page link is our own configured value: keep it clickable, but strip hidden characters and secrets. */
function safeUrl(url: string): string {
  const flat = Array.from(url)
    .filter((ch) => !isHiddenChar(ch) && !/\s/.test(ch))
    .join("");
  return redactSecrets(flat).slice(0, URL_MAX);
}

export function buildNoticeText(proposals: Proposal[], pageUrl: string): string {
  const byRepo = new Map<string, string[]>();
  for (const p of proposals) {
    const repo = safeText(p.project, REPO_MAX) || "(unknown repo)";
    const list = byRepo.get(repo) ?? [];
    list.push(safeText(p.title, TITLE_MAX) || "(untitled)");
    byRepo.set(repo, list);
  }
  const repos = [...byRepo.entries()].sort(
    (a, b) => b[1].length - a[1].length || (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0),
  );
  const head = `${proposals.length} new proposal${proposals.length === 1 ? "" : "s"} across ${repos.length} repo${repos.length === 1 ? "" : "s"}`;

  const blocks: string[] = [];
  let used = 0;
  let shown = 0;
  for (const [repo, titles] of repos) {
    const lines = [`${repo} (${titles.length})`, ...titles.slice(0, TITLES_PER_REPO).map((t) => `- ${t}`)];
    if (titles.length > TITLES_PER_REPO) lines.push(`  +${titles.length - TITLES_PER_REPO} more`);
    const block = lines.join("\n");
    if (used + block.length + 2 > BODY_BUDGET) break;
    blocks.push(block);
    used += block.length + 2;
    shown++;
  }
  if (shown < repos.length) blocks.push(`+${repos.length - shown} more repos`);
  return [head, ...blocks, `Review them here: ${safeUrl(pageUrl)}`].join("\n\n").slice(0, MAX_TEXT_CHARS - 1);
}

export interface SlackSender {
  readonly channelId: string;
  send(channelId: string, text: string): Promise<void>;
}

export function createSlackSender(mcp: McpToolClient, channelId: string): SlackSender {
  return {
    channelId,
    async send(target, text) {
      if (!channelId || target !== channelId) {
        throw new Error("refusing to post: the channel is not the configured proposals channel");
      }
      const tools = await mcp.listTools();
      if (!tools.includes(ADD_MESSAGE_TOOL)) {
        throw new Error(`the Slack MCP server does not offer ${ADD_MESSAGE_TOOL}; the Slack notice is page-only`);
      }
      await mcp.call(ADD_MESSAGE_TOOL, { channel_id: channelId, text, content_type: "text/plain" });
    },
  };
}

export type NoticeResult = "sent" | "preview-only" | "already-sent-today" | "failed";

export interface NotifyDeps {
  now: Date;
  proposals: Proposal[];
  pageUrl: string;
  enabled: boolean;
  sender: SlackSender | null;
  previewPath: string;
  /** Defaults to STATE.PROPOSAL_NOTICE; tests pass a temp path. */
  noticePath?: string;
}

async function loadNotice(file: string): Promise<z.infer<typeof NoticeStateSchema> | null> {
  let raw: string;
  try {
    raw = await fs.readFile(file, "utf8");
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw new Error(`cannot read ${file}`);
  }
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    throw new Error(`corrupt JSON in ${file}`);
  }
  const parsed = NoticeStateSchema.safeParse(json);
  if (!parsed.success) throw new Error(`invalid data in ${file} ${firstIssue(parsed.error)}`);
  return parsed.data;
}

async function writeTextAtomic(file: string, text: string): Promise<void> {
  const tmp = `${file}.${process.pid}.tmp`;
  try {
    await fs.writeFile(tmp, text, "utf8");
    await fs.rename(tmp, file);
  } catch (err) {
    await fs.rm(tmp, { force: true });
    throw err;
  }
}

/** Never throws: any problem is "failed" so the drain is never blocked. A corrupt notice file fails closed (no send, file untouched). */
export async function notifyOnce(d: NotifyDeps): Promise<NoticeResult> {
  try {
    const text = buildNoticeText(d.proposals, d.pageUrl);
    if (!d.enabled || !d.sender || d.proposals.length === 0) {
      await fs.mkdir(path.dirname(d.previewPath), { recursive: true });
      await writeTextAtomic(d.previewPath, `${text}\n`);
      return "preview-only";
    }
    const noticePath = d.noticePath ?? CONFIG.STATE.PROPOSAL_NOTICE;
    const day = d.now.toISOString().slice(0, 10);
    const prior = await loadNotice(noticePath);
    if (prior?.day === day) return "already-sent-today";
    // A post that succeeded but whose reply failed can repost on the same UTC day; the drain's lock is the only guard against concurrent runs.
    await d.sender.send(d.sender.channelId, text);
    // The message is out; if recording it fails the next run may repeat it, which beats losing it silently.
    await writeJsonAtomic(noticePath, { day, result: "sent", at: d.now.toISOString() }).catch(() => undefined);
    return "sent";
  } catch {
    return "failed";
  }
}
