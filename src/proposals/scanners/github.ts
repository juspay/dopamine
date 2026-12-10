import {
  DEFAULT_WINDOW_DAYS,
  errorText,
  windowStart,
  laterOf,
  type ActiveRepo,
  type RepoScanner,
  type ScanReport,
} from "./types.js";

const PAGE_SIZE = 100;
const MAX_PAGES = 10;

export interface GithubOptions {
  gh: (args: string[]) => Promise<string>;
  /** GitHub logins to search PRs for; may differ from the commit author name. */
  logins: string[];
}

interface SearchItem {
  repository_url?: unknown;
  updated_at?: unknown;
}

function parsePage(text: string): { items: SearchItem[]; total: number | undefined } {
  const data: unknown = JSON.parse(text);
  if (typeof data !== "object" || data === null) return { items: [], total: undefined };
  const items = "items" in data && Array.isArray(data.items) ? data.items : [];
  const total = "total_count" in data && typeof data.total_count === "number" ? data.total_count : undefined;
  return { items: items.filter((i): i is SearchItem => typeof i === "object" && i !== null), total };
}

export function createGithubScanner(o: GithubOptions): RepoScanner {
  return {
    name: "github",
    async scan(now, windowDays = DEFAULT_WINDOW_DAYS): Promise<ScanReport> {
      try {
        const date = windowStart(now, windowDays).toISOString().slice(0, 10);
        const acc = new Map<string, ActiveRepo>();
        const warnings: string[] = [];
        for (const login of o.logins) {
          for (let page = 1; page <= MAX_PAGES; page++) {
            const q = `search/issues?q=author:${login}+type:pr+updated:>${date}&per_page=${PAGE_SIZE}&page=${page}`;
            const { items, total } = parsePage(await o.gh(["api", q]));
            for (const it of items) {
              if (typeof it.repository_url !== "string") continue;
              const m = /\/repos\/([^/]+\/[^/]+)$/.exec(it.repository_url);
              if (!m) continue;
              const name = m[1]!;
              const updated = typeof it.updated_at === "string" ? it.updated_at : "";
              const cur = acc.get(name);
              if (cur) {
                cur.ownCommits60d += 1;
                cur.lastActivity = laterOf(cur.lastActivity, updated);
              } else {
                acc.set(name, {
                  name,
                  remote: `https://github.com/${name}`,
                  host: "github",
                  ownCommits60d: 1,
                  countUnit: "pull-requests",
                  windowDays,
                  lastActivity: updated,
                  sources: ["github"],
                });
              }
            }
            if (items.length < PAGE_SIZE) break;
            if (page === MAX_PAGES || (total !== undefined && page * PAGE_SIZE >= total)) {
              if (total === undefined || total > page * PAGE_SIZE) {
                warnings.push(`github: results for ${login} cut at ${page * PAGE_SIZE} (search cap or page cap)`);
              }
              break;
            }
          }
        }
        return {
          source: "github",
          healthy: true,
          ...(warnings.length > 0 ? { truncated: true, warnings } : {}),
          repos: [...acc.values()],
        };
      } catch (e) {
        return { source: "github", healthy: false, error: errorText(e), repos: [] };
      }
    },
  };
}
