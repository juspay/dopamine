// src/sources/backfill-accounts.ts
import { CONFIG } from "../pipeline/config.js";
import { loadState, writeJsonAtomic } from "../pipeline/state.js";
import type { MetadataEntry, SourceItem } from "../types/index.js";
import { accountRef } from "./accounts.js";

const isUntagged = (r: unknown): r is { accounts?: string[] } =>
  r !== null &&
  typeof r === "object" &&
  !(Array.isArray((r as { accounts?: unknown }).accounts) && (r as { accounts: unknown[] }).accounts.length > 0);

/** Tag each untagged record with `refOf(record)`; write the file only if any was tagged. */
async function tagFile<R extends { accounts?: string[] }>(
  file: string,
  fallback: unknown,
  records: (data: unknown) => R[] | null,
  refOf: (r: R) => string,
): Promise<number> {
  const data = await loadState<unknown>(file, fallback);
  let tagged = 0;
  for (const r of records(data) ?? []) {
    if (!isUntagged(r)) continue;
    r.accounts = [refOf(r)];
    tagged++;
  }
  if (tagged > 0) await writeJsonAtomic(file, data);
  return tagged;
}

/**
 * One-time migration: tag every record that has no account list with its source's
 * `main` account. Records that already have a list are untouched, and a file is
 * written only when something in it was tagged, so a second run changes nothing.
 */
export async function backfillAccounts(
  paths: { metadata?: string; store?: string } = {},
): Promise<{ metadata: number; store: number }> {
  const metadata = await tagFile<MetadataEntry>(
    paths.metadata ?? CONFIG.STATE.METADATA,
    [],
    (d) => (Array.isArray(d) ? (d as MetadataEntry[]) : null),
    () => accountRef("instagram", "main"),
  );
  const store = await tagFile<SourceItem>(
    paths.store ?? CONFIG.STATE.SOURCE_ITEMS,
    {},
    (d) =>
      d !== null && typeof d === "object" && !Array.isArray(d) ? Object.values(d as Record<string, SourceItem>) : null,
    (item) => accountRef(item.source, "main"),
  );
  return { metadata, store };
}
