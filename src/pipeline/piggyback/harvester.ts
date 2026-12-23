// src/pipeline/piggyback/harvester.ts
//
// Scheduled-Chrome piggyback: open the logged-in saved page in a headless
// Chrome and read the saved-feed responses Instagram's OWN web client fetches
// (via CDP). Zero API calls originate from us — we only observe. Captured
// items are unioned through ingestMetadata and their videos downloaded from the
// CDN video_url. This is the block-resistant primary capture path.
import "dotenv/config"; // load .env before CONFIG evaluates (mirrors runner.ts / the py scripts)
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import CDP from "chrome-remote-interface";
import { egressAddressOrDefault, egressGet, startEgressProxy } from "../../net/egress.js";
import {
  type AccountEntry,
  accountRef,
  accountsFor,
  envKeyFor,
  loadAccounts,
  signInCommand,
  suffixedPath,
} from "../../sources/accounts.js";
import { loadHealth, recordSourceRun, type SourceOutcome, saveHealth } from "../../sources/health.js";
import type { MetadataEntry } from "../../types/index.js";
import { keepStoredIds, parseKeepingLongIds } from "../../utils/instagram-id.js";
import { CONFIG } from "../config.js";
import { ingestMetadata } from "../ingest.js";
import { launchChrome, stopChrome, waitForPort } from "./chrome.js";
import { isSavedFeedUrl, webResponseToEntries } from "./map-web-media.js";

// 4 scrolls reached only ~63 of the 462 saved items — the top ~14% of the feed.
// Saves outside that window were never captured at all, and because the harvest
// still exited 0 the gap was invisible: a 2026-08-18 deep run recovered 43 items
// the daily job had never seen, two of them saved within the previous 48 hours.
// Scrolling is self-limiting — once the feed is exhausted the extra iterations
// return nothing — so this is bounded by the feed size, not by the number here.
const SCROLLS = Number.parseInt(process.env.IG_PIGGYBACK_SCROLLS ?? "40", 10);
// Timing knobs — defaults are generous enough for the slower headless Chrome that
// launchd spawns: a 3.5s initial wait let the scrolls fire before the feed had
// rendered, so scheduled runs captured nothing while interactive runs (faster
// Chrome) worked. ~6s is reliable in both. All overridable for tuning.
const INITIAL_MS = Number.parseInt(process.env.IG_PIGGYBACK_INITIAL_MS ?? "6000", 10);
const SCROLL_MS = Number.parseInt(process.env.IG_PIGGYBACK_SCROLL_MS ?? "2200", 10);
const SETTLE_MS = Number.parseInt(process.env.IG_PIGGYBACK_SETTLE_MS ?? "3000", 10);
const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** Download new videos straight from their (fresh, signed) CDN url — no IG API. */
async function downloadNew(entries: MetadataEntry[], egressAddress: string | null): Promise<number> {
  let n = 0;
  for (const e of entries) {
    if (e.media_type !== 2 || !e.video_url) continue;
    // username/pk come from the untrusted IG response — strip anything that
    // isn't a safe basename char so a crafted value can't escape VIDEOS_DIR via
    // path separators or "..".
    const safeBase = `${e.username ?? ""}_${e.pk}`.replace(/[^A-Za-z0-9._-]/g, "_");
    const dest = path.join(CONFIG.VIDEOS_DIR, `${safeBase}.mp4`);
    try {
      await fs.access(dest);
      continue; // already have it
    } catch {
      /* missing → download */
    }
    try {
      const bytes = await egressGet(e.video_url, egressAddress);
      if (bytes === null) continue;
      await fs.mkdir(CONFIG.VIDEOS_DIR, { recursive: true });
      // Persisting a saved reel's bytes to disk IS the harvester's purpose, and
      // `dest` is sanitized above — the http-to-file flow is intentional here.
      await fs.writeFile(dest, bytes); // codeql[js/http-to-file-access]
      n++;
    } catch (err) {
      console.error(`[piggyback] download failed ${e.pk}: ${String(err).split("\n")[0]}`);
    }
  }
  return n;
}

/** The saved items in Instagram's responses, each once, under the id the video is stored by. */
export function bodiesToBatch(bodies: string[], onDisk: ReadonlySet<string>, ref: string): MetadataEntry[] {
  const byPk = new Map<string, MetadataEntry>();
  for (const body of bodies) {
    try {
      const response = parseKeepingLongIds(body) as Parameters<typeof webResponseToEntries>[0];
      for (const e of webResponseToEntries(response)) byPk.set(e.pk, e);
    } catch {
      /* not JSON — skip */
    }
  }
  return keepStoredIds([...byPk.values()], onDisk).map((e) => ({ ...e, accounts: [ref] }));
}

export type HarvestResult = { ok: true; batch: MetadataEntry[] } | { ok: false; error: string; code?: number };

/** Capture one account's saved feed in its own Chrome profile and write its incoming file. */
export async function harvestAccount(
  entry: AccountEntry,
  scrolls: number,
  opts: { proxyUrl?: string } = {},
): Promise<HarvestResult> {
  const ref = accountRef(entry.source, entry.id);
  const user = process.env[envKeyFor("INSTAGRAM_USERNAME", entry.id)] ?? "";
  if (!user) {
    return {
      ok: false,
      error: `${ref}: ${envKeyFor("INSTAGRAM_USERNAME", entry.id)} must be set to build the saved-page URL`,
    };
  }
  const port = entry.port ?? 9455;
  const profile = entry.profileDir ?? path.join(os.homedir(), ".dopamine-ig-profile");
  const savedUrl = `https://www.instagram.com/${user}/saved/all-posts/`;
  const chrome = launchChrome(port, profile, { proxyUrl: opts.proxyUrl });
  let client: CDP.Client | undefined;
  try {
    // Passing `chrome` lets the wait abort the moment the browser dies instead
    // of blaming the port after the full timeout.
    await waitForPort(port, undefined, chrome);
    client = await CDP({ port });
    const { Network, Page, Runtime } = client;
    await Network.enable({});
    await Page.enable();

    const savedRequestIds: string[] = [];
    Network.on("responseReceived", (params) => {
      if (isSavedFeedUrl(params.response.url)) savedRequestIds.push(params.requestId);
    });

    await Page.navigate({ url: savedUrl });
    await sleep(INITIAL_MS); // initial load + first saved-feed fetch
    for (let i = 0; i < scrolls; i++) {
      await Runtime.evaluate({ expression: "window.scrollTo(0, document.body.scrollHeight)" });
      await sleep(SCROLL_MS);
    }
    await sleep(SETTLE_MS); // let in-flight responses settle

    const loc = await Runtime.evaluate({ expression: "location.pathname" });
    if (String(loc.result?.value ?? "").includes("/accounts/login")) {
      const error = `${ref}: NOT LOGGED IN. Re-seed the profile, log in once, then close Chrome and re-run: ${signInCommand(entry)}`;
      console.error(`[piggyback] ${error}`);
      return { ok: false, error, code: 2 };
    }

    // 0 saved-feed responses = the feed never loaded (wrong INSTAGRAM_USERNAME,
    // expired session, or too-slow render). For an account with saves this is a
    // failure, not a normal empty result — exit non-zero so the wrapper retries
    // and the failure is visible in `launchctl list` instead of silently passing.
    if (savedRequestIds.length === 0) {
      const error =
        `${ref}: captured 0 saved-feed responses — the saved page never loaded its feed. ` +
        `Check ${envKeyFor("INSTAGRAM_USERNAME", entry.id)} (must be the saved-scraping account) and the session ` +
        `(sign in again with: ${signInCommand(entry)}), or raise IG_PIGGYBACK_INITIAL_MS.`;
      console.error(`[piggyback] ${error}`);
      return { ok: false, error, code: 3 };
    }

    const bodies: string[] = [];
    for (const requestId of savedRequestIds) {
      try {
        const { body, base64Encoded } = await Network.getResponseBody({ requestId });
        bodies.push(base64Encoded ? Buffer.from(body, "base64").toString("utf8") : body);
      } catch {
        /* body evicted — skip */
      }
    }

    const onDisk = new Set(await fs.readdir(CONFIG.VIDEOS_DIR).catch(() => []));
    const batch = bodiesToBatch(bodies, onDisk, ref);
    console.log(
      `[piggyback] ${ref}: captured ${batch.length} saved item(s) from ${savedRequestIds.length} response(s)`,
    );

    const incoming = suffixedPath(CONFIG.STATE.METADATA_INCOMING, entry.id);
    await fs.mkdir(path.dirname(incoming), { recursive: true });
    await fs.writeFile(incoming, JSON.stringify(batch, null, 2), "utf8");
    return { ok: true, batch };
  } finally {
    if (client) await client.close().catch(() => {});
    stopChrome(chrome);
  }
}

export interface HarvestDeps {
  accounts?: AccountEntry[];
  scrolls?: number;
  healthFile?: string;
  capture?: (entry: AccountEntry, scrolls: number, opts: { proxyUrl?: string }) => Promise<HarvestResult>;
  ingest?: (batch: MetadataEntry[]) => Promise<{ added: number; updated: number; total: number }>;
  download?: (batch: MetadataEntry[], egressAddress: string | null) => Promise<number>;
}

type AccountRun = { outcome: SourceOutcome; code?: number };

/** Capture one account, then ingest and download its batch. Never throws. */
async function runAccount(
  entry: AccountEntry,
  d: Required<Pick<HarvestDeps, "capture" | "ingest" | "download">>,
  scrolls: number,
  proxyUrl: string | undefined,
  egressAddress: string | null,
): Promise<AccountRun> {
  const ref = accountRef(entry.source, entry.id);
  try {
    const res = await d.capture(entry, scrolls, { proxyUrl });
    if (!res.ok) return { outcome: { ok: false, error: res.error }, code: res.code };
    const { added, updated, total } = await d.ingest(res.batch);
    const dl = await d.download(res.batch, egressAddress);
    console.log(
      `[piggyback] ${ref}: ingest +${added} new, ~${updated} refreshed, ${total} total; downloaded ${dl} mp4(s)`,
    );
    return { outcome: { ok: true } };
  } catch (err) {
    const message = String(err instanceof Error ? err.message : err).split("\n")[0];
    console.error(`[piggyback] ${ref} failed: ${message}`);
    return { outcome: { ok: false, error: `${ref}: ${message}` } };
  }
}

async function recordHealth(ref: string, outcome: SourceOutcome, file: string): Promise<void> {
  try {
    await saveHealth(recordSourceRun(await loadHealth(file), ref, outcome, new Date()), file);
  } catch (err) {
    console.error(`[piggyback] could not record health for ${ref}: ${String(err).split("\n")[0]}`);
  }
}

function refuseRealChromeUnderTest(deps: HarvestDeps): void {
  if (!deps.capture && (process.env.NODE_ENV === "test" || process.env.VITEST)) {
    throw new Error("harvest() refuses to launch real Chrome under test: no capture injected");
  }
}

export async function harvest(deps: HarvestDeps = {}): Promise<void> {
  refuseRealChromeUnderTest(deps);
  const accounts = deps.accounts ?? accountsFor(await loadAccounts(), "instagram");
  const run = {
    capture: deps.capture ?? harvestAccount,
    ingest: deps.ingest ?? ((b: MetadataEntry[]) => ingestMetadata(b)),
    download: deps.download ?? downloadNew,
  };
  // With DOPAMINE_EGRESS_INTERFACE set, the browser and the downloads leave through that
  // interface, so a VPN that blocks Instagram on the default route does not stop the harvest.
  const egressAddress = egressAddressOrDefault(CONFIG.EGRESS_INTERFACE);
  const proxy = egressAddress
    ? await startEgressProxy({
        localAddress: () => egressAddressOrDefault(CONFIG.EGRESS_INTERFACE),
        routeAllTraffic: true,
      })
    : undefined;
  if (proxy) console.log(`[piggyback] sending traffic out through ${CONFIG.EGRESS_INTERFACE}`);
  const failures: AccountRun[] = [];
  try {
    // One account at a time, so Instagram never sees two sessions from this machine at once.
    for (const entry of accounts) {
      const result = await runAccount(entry, run, deps.scrolls ?? SCROLLS, proxy?.url, egressAddress);
      if (!result.outcome.ok) failures.push(result);
      await recordHealth(
        accountRef(entry.source, entry.id),
        result.outcome,
        deps.healthFile ?? CONFIG.STATE.HARVEST_HEALTH,
      );
    }
  } finally {
    await proxy?.close();
  }
  if (accounts.length > 0 && failures.length === accounts.length) process.exitCode = failures[0].code ?? 1;
}

if (process.argv[1]?.endsWith("harvester.js")) {
  harvest().catch((err) => {
    console.error("[piggyback] harvest failed:", err);
    process.exit(1);
  });
}
