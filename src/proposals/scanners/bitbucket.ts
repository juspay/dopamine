import type { McpToolClient } from "../mcp-client.js";
import {
  DEFAULT_WINDOW_DAYS,
  errorText,
  windowStart,
  laterOf,
  type ActiveRepo,
  type RepoScanner,
  type ScanReport,
} from "./types.js";

const BASE = "/rest/api/1.0/dashboard/pull-requests";
const STATES = ["OPEN", "MERGED", "DECLINED"] as const;
const PAGE_LIMIT = 100;
const MAX_PAGES = 50;

export interface BitbucketOptions {
  /** Opens the bitbucket-server MCP; used only to confirm the server is reachable. */
  mcp: () => Promise<McpToolClient>;
  /** Read-only GET of a REST path; the bearer token lives inside it, never in a report. */
  rest: (path: string) => Promise<unknown>;
  /** Reserved, currently unused: repositories already known from the MCP or clones, as `KEY/slug`. */
  knownRepos: string[];
  /** Host used to build the remote, so it dedupes against a local clone's origin. */
  host?: string;
}

interface Page {
  values: unknown[];
  isLastPage: boolean;
  nextPageStart?: number;
}

function asPage(data: unknown): Page {
  if (typeof data !== "object" || data === null) return { values: [], isLastPage: true };
  const values = "values" in data && Array.isArray(data.values) ? data.values : [];
  const isLastPage = !("isLastPage" in data) || data.isLastPage !== false;
  const next = "nextPageStart" in data && typeof data.nextPageStart === "number" ? data.nextPageStart : undefined;
  return { values, isLastPage: isLastPage || next === undefined, nextPageStart: next };
}

function repoOf(v: unknown): { key: string; slug: string; updated: number } | undefined {
  if (typeof v !== "object" || v === null) return undefined;
  const updated = "updatedDate" in v && typeof v.updatedDate === "number" ? v.updatedDate : undefined;
  const toRef = "toRef" in v ? v.toRef : undefined;
  const repo = typeof toRef === "object" && toRef !== null && "repository" in toRef ? toRef.repository : undefined;
  if (updated === undefined || typeof repo !== "object" || repo === null) return undefined;
  const slug = "slug" in repo && typeof repo.slug === "string" ? repo.slug : undefined;
  const project = "project" in repo ? repo.project : undefined;
  const key =
    typeof project === "object" && project !== null && "key" in project && typeof project.key === "string"
      ? project.key
      : undefined;
  return slug && key ? { key, slug, updated } : undefined;
}

export function createBitbucketScanner(o: BitbucketOptions): RepoScanner {
  const host = o.host ?? "bitbucket.juspay.net";
  return {
    name: "bitbucket",
    async scan(now, windowDays = DEFAULT_WINDOW_DAYS): Promise<ScanReport> {
      let client: McpToolClient | undefined;
      try {
        client = await o.mcp();
        await client.listTools();
        const sinceMs = windowStart(now, windowDays).getTime();
        const acc = new Map<string, ActiveRepo>();
        const warnings: string[] = [];
        for (const state of STATES) {
          let start = 0;
          for (let n = 0; n < MAX_PAGES; n++) {
            const page = asPage(await o.rest(`${BASE}?role=AUTHOR&state=${state}&limit=${PAGE_LIMIT}&start=${start}`));
            for (const v of page.values) {
              const r = repoOf(v);
              if (!r || r.updated < sinceMs) continue;
              const name = `${r.key}/${r.slug}`;
              const iso = new Date(r.updated).toISOString();
              const cur = acc.get(name);
              if (cur) {
                cur.ownCommits60d += 1;
                cur.lastActivity = laterOf(cur.lastActivity, iso);
              } else {
                acc.set(name, {
                  name,
                  remote: `https://${host}/scm/${r.key.toLowerCase()}/${r.slug}.git`,
                  host: "bitbucket",
                  ownCommits60d: 1,
                  countUnit: "pull-requests",
                  windowDays,
                  lastActivity: iso,
                  sources: ["bitbucket"],
                });
              }
            }
            // A start that does not move forward would return the same page again: stop, nothing is left to read.
            if (page.isLastPage || page.nextPageStart === undefined || page.nextPageStart <= start) break;
            if (n === MAX_PAGES - 1) {
              warnings.push(`bitbucket: ${state} pull requests cut after ${MAX_PAGES} pages`);
              break;
            }
            start = page.nextPageStart;
          }
        }
        return {
          source: "bitbucket",
          healthy: true,
          ...(warnings.length > 0 ? { truncated: true, warnings } : {}),
          repos: [...acc.values()],
        };
      } catch (e) {
        return { source: "bitbucket", healthy: false, error: errorText(e), repos: [] };
      } finally {
        await client?.close().catch(() => undefined);
      }
    },
  };
}
