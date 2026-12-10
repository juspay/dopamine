import { capWarnings, laterOf, normalizeRemote, type ActiveRepo, type ScanReport } from "./types.js";

export interface SourceHealth {
  source: string;
  healthy: boolean;
  error?: string;
  warnings?: string[];
}

function keyOf(r: ActiveRepo): string {
  return r.remote ? normalizeRemote(r.remote) : `path:${r.localPath ?? r.name}`;
}

/**
 * Merges one repo per normalized remote. Sources count different units (commits vs pull requests)
 * over the same work, so the count and unit of the source with the largest count win; they are never summed.
 */
export function mergeReports(reports: ScanReport[]): {
  repos: ActiveRepo[];
  health: SourceHealth[];
} {
  const byKey = new Map<string, ActiveRepo>();
  for (const report of reports) {
    for (const r of report.repos) {
      const key = keyOf(r);
      const cur = byKey.get(key);
      if (!cur) {
        byKey.set(key, { ...r, sources: [...new Set(r.sources)] });
        continue;
      }
      if (r.ownCommits60d > cur.ownCommits60d) {
        cur.ownCommits60d = r.ownCommits60d;
        cur.countUnit = r.countUnit;
        cur.windowDays = r.windowDays;
      }
      cur.lastActivity = laterOf(cur.lastActivity, r.lastActivity);
      cur.localPath ??= r.localPath;
      if (cur.host === "local" && r.host !== "local") {
        cur.host = r.host;
        cur.remote = r.remote;
        cur.name = r.name;
      }
      cur.sources = [...new Set([...cur.sources, ...r.sources])];
    }
  }
  const health = reports.map((r) => {
    const warnings = capWarnings(r.warnings ?? (r.truncated ? ["results truncated"] : []));
    return {
      source: r.source,
      healthy: r.healthy,
      ...(r.error === undefined ? {} : { error: r.error }),
      ...(warnings.length > 0 ? { warnings } : {}),
    };
  });
  return { repos: [...byKey.values()], health };
}
