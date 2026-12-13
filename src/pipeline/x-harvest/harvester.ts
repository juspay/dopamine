// src/pipeline/x-harvest/harvester.ts
//
// Scheduled X bookmark capture. Opens the bookmarks page in a Chrome profile that is already
// logged in and reads the responses X's own page fetches (via CDP). Nothing is requested on
// our behalf and nothing is clicked. The pipeline never runs this; it reads the file it leaves.
//
// Exit codes (see exitCodeFor): 0 captured or cooling off; 3 X refused, a cool-off is
// recorded; 4 X's page did not behave as expected; 5 the browser never started. Only 5 is
// safe to retry, because only then was nothing sent to X.
import "dotenv/config";
import { type ChildProcess, spawn } from "node:child_process";
import CDP from "chrome-remote-interface";
import { egressAddressOrDefault, startEgressProxy } from "../../net/egress.js";
import {
  type AccountEntry,
  accountRef,
  accountsFor,
  loadAccounts,
  signInCommand,
  suffixedPath,
} from "../../sources/accounts.js";
import { type SourceOutcome, loadHealth, recordSourceRun, saveHealth } from "../../sources/health.js";
import { type XPost, extractEmbeddedBookmarks } from "../../sources/x/parse.js";
import { CONFIG } from "../config.js";
import { chromeArgs, waitForPort } from "../piggyback/chrome.js";
import { loadState, writeJsonAtomic } from "../state.js";
import {
  BrowserStartError,
  type CaptureResult,
  type HarvestStatus,
  type PageDriver,
  type StopReason,
  browserArgs,
  capture,
  clampScrolls,
  coolingOffUntil,
  describePage,
  exitCodeFor,
  isBookmarksRequest,
  isXApi,
  isXPage,
  mergeIncoming,
  statusAfter,
  xRequestName,
} from "./capture.js";

const CHROME = process.env.IG_PIGGYBACK_CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const INITIAL_MS = 7000;
const KNOWN_RUN_STOP = 20;
const COOLOFF_NOTE = "about a day";
const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
/** 2 to 4.5 seconds, so scrolling is not machine-regular. */
const pauseMs = () => 2000 + Math.floor(Math.random() * 2500);

function makeDriver(client: CDP.Client): PageDriver {
  const { Network, Page, Runtime } = client;
  const wanted = new Map<string, number>();
  const documents = new Set<string>();
  const requests: string[] = [];
  const ready: Array<{ status: number; body: unknown }> = [];
  const pending = new Set<Promise<void>>();
  let limited = false;
  Network.on("responseReceived", (p) => {
    // X's newer page sends the first bookmarks inside its own HTML, so that is read as well.
    if (p.type === "Document" && p.response.status === 200 && isXPage(p.response.url)) documents.add(p.requestId);
    if (!isXApi(p.response.url)) return;
    requests.push(xRequestName(p.response.url));
    if (p.response.status === 429) limited = true;
    if (isBookmarksRequest(p.response.url)) wanted.set(p.requestId, p.response.status);
  });
  const settle = (status: number, body: unknown): void => {
    ready.push({ status, body });
  };
  const text = ({ body, base64Encoded }: { body: string; base64Encoded: boolean }): string =>
    base64Encoded ? Buffer.from(body, "base64").toString("utf8") : body;
  Network.on("loadingFinished", (p) => {
    if (documents.delete(p.requestId)) {
      const job = Network.getResponseBody({ requestId: p.requestId })
        .then((r) => {
          const embedded = extractEmbeddedBookmarks(text(r));
          // No timeline in the page is normal (the older page fetches it separately). One that
          // is there but unreadable is passed on as unreadable, so the capture fails loudly.
          if (embedded.found) settle(200, embedded.body);
        })
        // A page whose HTML cannot be fetched is the older behaviour: wait for the request.
        .catch(() => {})
        .finally(() => pending.delete(job));
      pending.add(job);
      return;
    }
    const status = wanted.get(p.requestId);
    if (status === undefined) return;
    wanted.delete(p.requestId);
    // A refusal needs no body: its status is the whole message.
    if (status !== 200) return settle(status, null);
    const job = Network.getResponseBody({ requestId: p.requestId })
      .then((r) => settle(200, JSON.parse(text(r))))
      // A body that cannot be fetched or parsed is passed on as unreadable, never dropped:
      // the capture then fails as a format change instead of quietly missing a page.
      .catch(() => settle(200, null))
      .finally(() => pending.delete(job));
    pending.add(job);
  });
  return {
    async open(url) {
      await Network.enable({});
      await Page.enable();
      await Page.navigate({ url });
    },
    async scroll() {
      await Runtime.evaluate({ expression: "window.scrollBy(0, Math.round(window.innerHeight * 0.9))" });
    },
    async state() {
      const r = await Runtime.evaluate({
        expression:
          "JSON.stringify({path: location.pathname, text: (document.body ? document.body.innerText : '').slice(0, 4000)})",
      });
      return JSON.parse(String(r.result?.value ?? '{"path":"","text":""}')) as { path: string; text: string };
    },
    async drain() {
      // Wait, briefly, for bodies still on their way, so the last page is not lost.
      await Promise.race([Promise.allSettled([...pending]), sleep(5000)]);
      return ready.splice(0, ready.length);
    },
    rateLimited: () => limited,
    wait: sleep,
    async diagnostics() {
      const r = await Runtime.evaluate({
        expression: "JSON.stringify({path: location.pathname, title: document.title})",
      });
      const page = JSON.parse(String(r.result?.value ?? "{}")) as { path?: string; title?: string };
      return describePage({ path: page.path ?? "", title: page.title ?? "", requests });
    },
  };
}

export interface XBrowser {
  driver: PageDriver;
  close(): Promise<void>;
}

export interface XHarvestDeps {
  accounts?: AccountEntry[];
  /** Opens the account's browser. Tests inject a fake; the default starts Chrome. */
  launch?: (entry: AccountEntry) => Promise<XBrowser>;
  incomingFile?: string;
  statusFile?: string;
  healthFile?: string;
  scrolls?: number;
  pauseMs?: () => number;
  initialMs?: number;
}

type AccountRun = { code: number; error?: string; coolingOff?: boolean };

/** The status the account's lines are logged under: main keeps today's exact prefix. */
const tag = (entry: AccountEntry): string =>
  entry.id === "main" ? "[x-harvest]" : `[x-harvest] ${accountRef(entry.source, entry.id)}:`;

async function launchChrome(entry: AccountEntry): Promise<XBrowser> {
  const port = entry.port ?? CONFIG.X_HARVEST_PORT;
  const profile = entry.profileDir ?? CONFIG.X_PROFILE_DIR;
  const egress = egressAddressOrDefault(CONFIG.EGRESS_INTERFACE);
  const proxy = egress
    ? await startEgressProxy({
        localAddress: () => egressAddressOrDefault(CONFIG.EGRESS_INTERFACE),
        routeAllTraffic: true,
      })
    : undefined;
  const args = browserArgs(chromeArgs(port, profile, { proxyUrl: proxy?.url }), CONFIG.X_HARVEST_HEADLESS);
  const chrome: ChildProcess = spawn(CHROME, args, { stdio: "ignore" });
  let client: CDP.Client | undefined;
  const close = async (): Promise<void> => {
    if (client) await client.close().catch(() => {});
    chrome.kill();
    await proxy?.close();
  };
  try {
    await waitForPort(port, undefined, chrome);
    client = await CDP({ port });
  } catch (err) {
    await close();
    throw new BrowserStartError(String(err instanceof Error ? err.message : err).split("\n")[0]);
  }
  return { driver: makeDriver(client), close };
}

function refuseRealChromeUnderTest(deps: XHarvestDeps): void {
  if (!deps.launch && (process.env.NODE_ENV === "test" || process.env.VITEST)) {
    throw new Error("harvest() refuses to launch real Chrome under test: no launch injected");
  }
}

function logCaptured(
  log: string,
  result: CaptureResult,
  merged: { posts: XPost[]; added: number },
  scrolls: number,
  previous: HarvestStatus | null,
): void {
  console.log(
    `${log} captured ${result.posts.length} bookmark(s) from ${result.responses} response(s); ` +
      `${merged.added} new, ${merged.posts.length} stored${result.unparsed > 0 ? `; ${result.unparsed} entr(ies) could not be read` : ""}`,
  );
  if (!result.reachedEnd && !previous?.reached_end) {
    console.warn(
      `${log} stopped at the scroll limit (${scrolls}) before the end of the feed. Older bookmarks are not captured yet; ` +
        "each run continues until one reaches the end. Raise X_HARVEST_SCROLLS (up to 100) to go faster.",
    );
  }
}

function stopMessage(entry: AccountEntry, stop: StopReason): string {
  const ref = accountRef(entry.source, entry.id);
  return stop === "login-wall"
    ? `${ref}: NOT SIGNED IN. Sign in once in its profile, close Chrome, then re-run: ${signInCommand(entry)}`
    : `${ref}: X stopped the capture (${stop}); no capture will run for ${COOLOFF_NOTE}`;
}

/** Today's single-account body, with its files and browser taken from the account. Throws on a browser or format failure. */
async function runXAccount(entry: AccountEntry, now: Date, deps: XHarvestDeps): Promise<AccountRun> {
  const log = tag(entry);
  const incomingFile = suffixedPath(deps.incomingFile ?? CONFIG.STATE.X_INCOMING, entry.id);
  const statusFile = suffixedPath(deps.statusFile ?? CONFIG.STATE.X_HARVEST_STATUS, entry.id);
  const previous = await loadState<HarvestStatus | null>(statusFile, null);
  const until = coolingOffUntil(previous, now);
  if (until) {
    console.log(`${log} cooling off until ${until} after "${previous?.last_stop}". Not running.`);
    return { code: 0, coolingOff: true };
  }

  const stored = await loadState<XPost[]>(incomingFile, []);
  const known = new Set((Array.isArray(stored) ? stored : []).map((p) => p?.id).filter((id) => typeof id === "string"));

  const browser = await (deps.launch ?? launchChrome)(entry);
  try {
    const scrolls = clampScrolls(deps.scrolls ?? CONFIG.X_HARVEST_SCROLLS);
    const result = await capture(browser.driver, {
      scrolls,
      known,
      // Stopping early on known posts is only safe once a run has walked the whole feed.
      knownRunStop: previous?.reached_end ? KNOWN_RUN_STOP : null,
      pauseMs: deps.pauseMs ?? pauseMs,
      initialMs: deps.initialMs ?? INITIAL_MS,
    });

    // Whatever was read is kept, even when X then refused: the next run need not repeat it.
    const merged = mergeIncoming(stored, result.posts);
    if (result.posts.length > 0) await writeJsonAtomic(incomingFile, merged.posts);

    const status = statusAfter(
      { stop: result.stop, captured: result.posts.length, added: merged.added, reachedEnd: result.reachedEnd },
      now,
      previous,
    );
    try {
      await writeJsonAtomic(statusFile, status);
    } catch (err) {
      // The exit code still tells the wrapper to cool off, which keeps its own marker.
      console.error(`${log} could not write the status file: ${String(err).split("\n")[0]}`);
    }

    if (result.stop !== "done") {
      console.error(
        `${log} STOPPED: ${result.stop}. Nothing was retried and no capture will run for ${COOLOFF_NOTE}. ` +
          `Kept ${result.posts.length} bookmark(s) read before the stop. Open the profile by hand to see what X is asking for (docs/x-harvest-setup.md).`,
      );
      const error = stopMessage(entry, result.stop);
      return { code: exitCodeFor(result.stop), error };
    }
    logCaptured(log, result, merged, scrolls, previous);
    return { code: 0 };
  } finally {
    await browser.close();
  }
}

/** Capture one account's bookmarks. Returns the exit code; a browser or format failure throws. */
export async function harvestXAccount(entry: AccountEntry, now: Date, deps: XHarvestDeps = {}): Promise<number> {
  refuseRealChromeUnderTest(deps);
  return (await runXAccount(entry, now, deps)).code;
}

async function recordHealth(ref: string, outcome: SourceOutcome, file: string): Promise<void> {
  try {
    await saveHealth(recordSourceRun(await loadHealth(file), ref, outcome, new Date()), file);
  } catch (err) {
    console.error(`[x-harvest] could not record health for ${ref}: ${String(err).split("\n")[0]}`);
  }
}

/** An account's run as the health file records it. */
function outcomeOf(ref: string, run: AccountRun): SourceOutcome {
  return run.code === 0 ? { ok: true } : { ok: false, error: run.error ?? `${ref}: exited with code ${run.code}` };
}

/** Runs one account without throwing: a browser or format failure becomes a failed run. */
async function safeRun(entry: AccountEntry, now: Date, deps: XHarvestDeps): Promise<AccountRun> {
  try {
    return await runXAccount(entry, now, deps);
  } catch (err) {
    const message = String(err instanceof Error ? err.message : err).split("\n")[0];
    console.error(`${tag(entry)} failed: ${message}`);
    const ref = accountRef(entry.source, entry.id);
    return { code: exitCodeFor(err instanceof Error ? err : new Error(String(err))), error: `${ref}: ${message}` };
  }
}

/** Runs every X account in turn. Resolves to the exit code: non-zero only when every account failed. */
export async function harvest(deps: XHarvestDeps = {}): Promise<number> {
  refuseRealChromeUnderTest(deps);
  const accounts = deps.accounts ?? accountsFor(await loadAccounts(), "x");
  const now = new Date();
  const failures: number[] = [];
  // One account at a time, so X never sees two sessions from this machine at once.
  for (const entry of accounts) {
    const run = await safeRun(entry, now, deps);
    // A cool-off ran nothing, so it says nothing about the account's health.
    if (!run.coolingOff) {
      const ref = accountRef(entry.source, entry.id);
      await recordHealth(ref, outcomeOf(ref, run), deps.healthFile ?? CONFIG.STATE.HARVEST_HEALTH);
    }
    if (run.code !== 0) failures.push(run.code);
  }
  if (accounts.length === 0 || failures.length < accounts.length) return 0;
  // Only code 5 is safe to retry (nothing was sent to X), so a mix reports the first other code.
  return failures.find((c) => c !== 5) ?? 5;
}

if (process.argv[1]?.endsWith("x-harvest/harvester.js")) {
  harvest().then(
    (code) => process.exit(code),
    (err: unknown) => {
      console.error("[x-harvest] failed:", String(err instanceof Error ? err.message : err).split("\n")[0]);
      process.exit(exitCodeFor(err instanceof Error ? err : new Error(String(err))));
    },
  );
}
