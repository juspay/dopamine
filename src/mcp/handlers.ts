import type { DatabaseSync } from "node:sqlite";
import {
  type Confidence,
  clampLimit,
  findForProject,
  getVideo,
  hybridSearch,
  listMappedProjects,
  searchTools,
  stats,
} from "../search/query.js";
import { type AccountEntry, accountRef, labelsFor, loadAccounts } from "../sources/accounts.js";
import { type UsageLogger, tallyConfidence } from "./usage-log.js";

/** Everything the tool dispatch needs from the host process — injectable for tests. */
export interface HandlerDeps {
  getDb: () => DatabaseSync;
  getQueryVector: (text: string) => Promise<number[] | null>;
  embeddingModel: string;
  missingDbHelp: string;
  /** Optional so every existing caller and test keeps working untouched. */
  logUsage?: UsageLogger;
  /** Defaults to the accounts file; injectable for tests. */
  loadAccounts?: () => Promise<AccountEntry[]>;
}

export interface ToolContent {
  content: { type: "text"; text: string }[];
  isError?: true;
  /** Structural compatibility with the MCP SDK's CallTool result type. */
  [key: string]: unknown;
}

function jsonContent(value: unknown): ToolContent {
  return { content: [{ type: "text", text: JSON.stringify(value, null, 2) }] };
}

function errorContent(message: string): ToolContent {
  return { content: [{ type: "text", text: message }], isError: true };
}

export const TOOLS = [
  {
    name: "search_corpus",
    description:
      "Hybrid semantic + keyword search over the saved-video knowledge corpus. Returns ranked videos with key takeaways, top tools, verification status, and source URL. Use for questions like 'what did I save about X?'.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "Natural-language search query" },
        category: { type: "string", description: "Optional exact category filter, e.g. 'Tech & Coding'" },
        account: { type: "string", description: "Optional account id such as 'instagram:work'" },
        label: { type: "string", description: "Optional account label, or several separated by commas" },
        limit: { type: "number", description: "Max results (default 10)" },
      },
      required: ["query"],
    },
  },
  {
    name: "get_video",
    description:
      "Full detail for one video by id: transcript, visual description, takeaways, topics, tools with URLs, verification.",
    inputSchema: {
      type: "object",
      properties: { id: { type: "string", description: "Video id from search_corpus results" } },
      required: ["id"],
    },
  },
  {
    name: "search_tools",
    description:
      "Search the extracted tools/techniques catalogue by name or description substring. Returns tool records with live-checked URLs and the source video.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "Substring to match against tool name/description" },
        type: {
          type: "string",
          description: "Optional type filter: tool_install | workflow | technique | api_setup | code_snippet | link",
        },
        limit: { type: "number", description: "Max results (default 15)" },
      },
      required: ["query"],
    },
  },
  {
    name: "corpus_stats",
    description: "Corpus overview: totals, per-category counts, embedding coverage, index freshness.",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "find_for_project",
    description:
      "Learnings from the corpus mapped to one of your projects. Use when working on a project to pull every saved learning that applies to it, with why-it-applies reasons and source links.",
    inputSchema: {
      type: "object",
      properties: {
        project: { type: "string", description: "Project name (case-insensitive)" },
        minConfidence: { type: "string", description: "Optional floor: high | medium | low (default low)" },
      },
      required: ["project"],
    },
  },
];

function asConfidence(v: unknown): Confidence {
  const s = typeof v === "string" ? v.toLowerCase() : "";
  return s === "high" || s === "medium" || s === "low" ? s : "low";
}

type ToolArgs = Record<string, unknown>;
type ToolFn = (deps: HandlerDeps, db: DatabaseSync, args: ToolArgs) => Promise<ToolContent> | ToolContent;

/** Resolve the `account` and `label` args to account refs; `accounts` is undefined when neither is given. */
async function resolveAccountFilter(
  deps: HandlerDeps,
  args: ToolArgs,
): Promise<{ all: AccountEntry[]; accounts: string[] | undefined } | { error: string }> {
  const account = typeof args.account === "string" ? args.account.trim() : "";
  const labels = typeof args.label === "string" ? args.label.split(",").map((l) => l.trim()) : [];
  const wantedLabels = new Set(labels.filter((l) => l !== ""));

  let all: AccountEntry[] = [];
  try {
    all = await (deps.loadAccounts ?? loadAccounts)();
  } catch (err) {
    // Labels are decoration unless the caller filters by one.
    if (wantedLabels.size > 0) return { error: err instanceof Error ? err.message : String(err) };
  }
  if (account === "" && wantedLabels.size === 0) return { all, accounts: undefined };
  const fromLabels = all
    .filter((a) => a.label !== undefined && wantedLabels.has(a.label))
    .map((a) => accountRef(a.source, a.id));
  return { all, accounts: [...new Set([...(account !== "" ? [account] : []), ...fromLabels])] };
}

const toolFns: Record<string, ToolFn> = {
  search_corpus: async (deps, db, args) => {
    const query = String(args.query ?? "");
    if (query === "") return errorContent("query is required");
    const resolved = await resolveAccountFilter(deps, args);
    if ("error" in resolved) return errorContent(resolved.error);
    const { all, accounts } = resolved;

    const vector = await deps.getQueryVector(query);
    const result = hybridSearch(db, query, vector, {
      category: typeof args.category === "string" ? args.category : undefined,
      accounts,
      limit: clampLimit(args.limit, 10),
      queryModel: deps.embeddingModel,
    });
    return jsonContent({
      ...result,
      hits: result.hits.map((h) => ({ ...h, labels: labelsFor(h.accounts, all) })),
    });
  },
  get_video: (_deps, db, args) => {
    const detail = getVideo(db, String(args.id ?? ""));
    return detail === null ? errorContent(`No video with id: ${String(args.id)}`) : jsonContent(detail);
  },
  search_tools: (_deps, db, args) => {
    const query = String(args.query ?? "");
    if (query === "") return errorContent("query is required");
    return jsonContent(
      searchTools(
        db,
        query,
        typeof args.type === "string" && args.type !== "" ? args.type : undefined,
        clampLimit(args.limit, 15),
      ),
    );
  },
  corpus_stats: (_deps, db) => jsonContent(stats(db)),
  find_for_project: (deps, db, args) => {
    const project = String(args.project ?? "");
    if (project === "") return errorContent("project is required");
    const minConfidence = asConfidence(args.minConfidence);
    const hits = findForProject(db, project, minConfidence);
    // Logged before the empty-result early return so an unknown project name is
    // recorded too — "callers keep asking for a project that has no mappings" is
    // itself a finding.
    deps.logUsage?.({
      event: "find_for_project",
      project,
      minConfidence,
      returned: hits.length,
      byConfidence: tallyConfidence(hits),
    });
    if (hits.length === 0) {
      const known = listMappedProjects(db);
      return errorContent(
        known.length > 0
          ? `No mappings for "${project}". Known projects: ${known.join(", ")}`
          : "No project mappings yet — run map:projects with a projects.json.",
      );
    }
    return jsonContent(hits);
  },
};

/** Dispatch one tools/call request. Never throws — every failure is a ToolContent error. */
export async function handleToolCall(deps: HandlerDeps, name: string, args: ToolArgs = {}): Promise<ToolContent> {
  const started = performance.now();
  const record = (ok: boolean) =>
    deps.logUsage?.({ event: "call", tool: name, ms: Math.round(performance.now() - started), ok });

  let db: DatabaseSync;
  try {
    db = deps.getDb();
  } catch {
    // Logged, not skipped: "every call failed because the index was missing" is
    // the single most useful thing this log can tell you.
    record(false);
    return errorContent(deps.missingDbHelp);
  }

  const fn = toolFns[name];
  if (!fn) {
    record(false);
    return errorContent(`Unknown tool: ${name}`);
  }
  try {
    const result = await fn(deps, db, args);
    record(result.isError !== true);
    return result;
  } catch (err) {
    record(false);
    return errorContent(`dopamine-kb error: ${String(err).slice(0, 300)}`);
  }
}
