# Multi-account sources Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Collect from any number of the owner's Instagram, YouTube and X accounts and merge everything into the one existing knowledge base, with optional labels and per-account health.

**Architecture:** A new `accounts.json` (no secrets) lists accounts per source; with no file, today's `.env` settings are one account `main` per source. Collectors and harvesters loop over their accounts one at a time and tag what they return with account ids such as `youtube:work`. Stores stay keyed by content id; an item's `accounts` list is a union, so nothing is downloaded or analysed twice.

**Tech Stack:** TypeScript (ESM, `tsc`), Node 24, vitest, Biome, SQLite (`node:sqlite`), SvelteKit (`web/`), Chrome DevTools Protocol, googleapis.

**Spec:** `docs/superpowers/specs/2026-11-29-multi-account-design.md`

## Global Constraints

- `accounts.json` lives at the repo root, is git-ignored, and never holds a secret (no tokens, no cookie contents).
- Account ids match `^[a-z0-9]+$`. The account ref is `<source>:<id>`, e.g. `instagram:work`.
- Account `main` always keeps today's names: `YOUTUBE_REFRESH_TOKEN`, `YT_COOKIES_FILE`, `IG_PIGGYBACK_PROFILE_DIR`, port 9455, `X_PROFILE_DIR`, port 9456 (`CONFIG.X_HARVEST_PORT`), `videos/metadata.incoming.json`, `videos/x_incoming.json`, `videos/x_harvest_status.json`.
- Other accounts: env key `<BASE>__<ID uppercased>` (e.g. `YOUTUBE_REFRESH_TOKEN__WORK`); file `<name>.<id>.json` (e.g. `metadata.incoming.work.json`).
- Ports: Instagram 9455 then 9460–9479; X 9456 then 9480–9499. A duplicate port is refused.
- Once `accounts.json` exists it is the full list; `accounts:add` seeds it with today's `main` accounts first.
- Items store account refs only; labels are looked up from `accounts.json` when shown. The `accounts` list is a sorted union and never shrinks; an unsave removes nothing.
- Health keys are `<source>:<id>` for every account, including `main`.
- With one account per source, every behaviour and every file is exactly as today.
- Repo rules: work in a `workforge` worktree, never commit to `main`, conventional commits, one commit per PR (squash a PR's task commits before pushing), no Claude co-author trailer, merge only with the owner's approval via `gh pr merge <n> -R juspay/dopamine --rebase --delete-branch --admin`, push over HTTPS.
- Checks before every commit: `npx tsc --noEmit -p .` clean and `npx vitest run` all passing. Biome's existing repo-wide findings are not ours to fix; new code must add none (`npx biome check <changed files>`).

## Review Focus

1. A broken `accounts.json` (bad JSON, unknown source, bad id, duplicate id or port) → the run stops at startup with one message naming the file and the problem; it never silently falls back to `.env`. Test: Task 1.
2. A newly added account whose Chrome profile was never signed in → that account fails with a message naming it and the sign-in command; the other accounts still collect. Tests: Tasks 6 and 7.
3. The same item from two accounts in the same run → one item carrying both refs, downloaded once. Tests: Tasks 2, 4, 6, 7.
4. An account removed from `accounts.json` while its items remain → items keep their refs, labels fall back to the bare ref, nothing throws. Test: Task 1 (`labelsFor`).
5. Health and backfill migrations running twice, or over a file that is half migrated → same result as running once. Tests: Tasks 3 and 2.

---

## PR 1 — Accounts groundwork (branch `feat/multi-account-groundwork`, this worktree)

### Task 1: Accounts file and helpers

**Files:**
- Create: `src/sources/accounts.ts`
- Modify: `src/pipeline/config.ts` (add `ACCOUNTS_FILE: path.resolve("accounts.json")` beside `STATE`), `.gitignore` (add `accounts.json`)
- Test: `src/__tests__/accounts.test.ts`

**Interfaces:**
- Produces:
  - `interface AccountEntry { source: SourceKind; id: string; label?: string; profileDir?: string; port?: number; cookiesFile?: string }`
  - `class AccountsFileError extends Error`
  - `accountRef(source: SourceKind, id: string): string`
  - `legacyAccounts(): AccountEntry[]` — one `main` per source from CONFIG (`IG_PIGGYBACK_PROFILE_DIR` or `~/.dopamine-ig-profile`, port `IG_PIGGYBACK_PORT` or 9455; `CONFIG.YT_COOKIES_FILE`; `CONFIG.X_PROFILE_DIR`, `CONFIG.X_HARVEST_PORT`)
  - `parseAccounts(raw: unknown): AccountEntry[]` — throws `AccountsFileError`
  - `loadAccounts(file: string = CONFIG.ACCOUNTS_FILE): Promise<AccountEntry[]>` — missing file → `legacyAccounts()`; present but invalid → throws
  - `accountsFor(all: AccountEntry[], source: SourceKind): AccountEntry[]`
  - `envKeyFor(base: string, id: string): string` — `main` → `base`, else `${base}__${id.toUpperCase()}`
  - `suffixedPath(file: string, id: string): string` — `main` → `file`, else `x.json` → `x.<id>.json`
  - `labelsFor(refs: readonly string[], all: AccountEntry[]): string[]` — the label when set, else the ref; unknown refs → the ref
  - `nextFreePort(all: AccountEntry[], source: "instagram" | "x"): number`
  - `mergeAccounts(a: readonly string[] | undefined, b: readonly string[] | undefined): string[]` — sorted, unique union

- [ ] **Step 1: Write the failing tests** in `src/__tests__/accounts.test.ts`:
  - `parseAccounts({accounts:[{source:"youtube",id:"main"},{source:"youtube",id:"work",label:"work"}]})` returns both entries.
  - `parseAccounts` throws `AccountsFileError` matching `/accounts\.json/` for each of: not an object; `source:"tiktok"`; `id:"Work-1"`; two `youtube:main`; two Instagram entries both `port:9460`; an Instagram `port:9500` (outside its range).
  - `loadAccounts("/nonexistent/accounts.json")` deep-equals `legacyAccounts()`; `loadAccounts(<tmp file with "{">)` rejects with `AccountsFileError`.
  - `envKeyFor("YOUTUBE_REFRESH_TOKEN","main")` → `"YOUTUBE_REFRESH_TOKEN"`; with `"work"` → `"YOUTUBE_REFRESH_TOKEN__WORK"`.
  - `suffixedPath("/v/x_incoming.json","main")` → same; `"work"` → `"/v/x_incoming.work.json"`.
  - `labelsFor(["youtube:work","x:gone"], [{source:"youtube",id:"work",label:"work"}])` → `["work","x:gone"]`.
  - `nextFreePort([{source:"instagram",id:"main",port:9455}],"instagram")` → 9460; X with 9456 taken → 9480; all 20 taken → throws.
  - `mergeAccounts(["youtube:main"],["youtube:work","youtube:main"])` → `["youtube:main","youtube:work"]`; `mergeAccounts(undefined, undefined)` → `[]`.
- [ ] **Step 2:** Run `npx vitest run src/__tests__/accounts.test.ts` — expect FAIL (module not found).
- [ ] **Step 3:** Implement `src/sources/accounts.ts`. Read the file with `fs.readFile` (ENOENT → legacy), `JSON.parse` inside try/catch rethrown as `AccountsFileError("accounts.json: <reason>")`.
- [ ] **Step 4:** Run the test file — expect PASS. Run `npx tsc --noEmit -p .`.
- [ ] **Step 5:** Commit `feat(sources): accounts file and helpers`.

### Task 2: Account refs on items, merged on ingest, backfilled once

**Files:**
- Modify: `src/types/index.ts` (`accounts?: string[]` on `MetadataEntry` and `SourceItem`), `src/sources/instagram/map.ts` (copy `m.accounts ?? []`), `src/sources/store.ts` (`ingestSourceItems`), `src/pipeline/ingest.ts` (`ingestMetadata`)
- Create: `src/sources/backfill-accounts.ts`
- Modify: `src/pipeline/runner.ts` (call the backfill before collection)
- Test: `src/__tests__/source-store.test.ts`, `src/__tests__/ingest.test.ts`, new `src/__tests__/backfill-accounts.test.ts`

**Interfaces:**
- Consumes: `mergeAccounts`, `accountRef` (Task 1).
- Produces: `backfillAccounts(paths?: { metadata?: string; store?: string }): Promise<{ metadata: number; store: number }>` — counts of records it tagged.

- [ ] **Step 1: Write the failing tests:**
  - store: ingesting `{id:"youtube_a",accounts:["youtube:work"]}` over a stored `{id:"youtube_a",accounts:["youtube:main"]}` stores `accounts:["youtube:main","youtube:work"]`; re-ingesting the same batch changes nothing; ingesting an item with no `accounts` keeps the stored list.
  - store: a batch holding `youtube_a` twice (`main` then `work`) stores one item with both refs.
  - ingest: same three cases for `ingestMetadata` by `pk`.
  - map: `igMetadataToSourceItem({...entry, accounts:["instagram:main"]}).accounts` → `["instagram:main"]`.
  - backfill: entries without `accounts` get `["instagram:main"]`, store items get `["<source>:main"]`, items that already have a list are untouched; a second call returns `{metadata:0, store:0}` and leaves both files byte-identical.
- [ ] **Step 2:** Run the three test files — expect FAIL.
- [ ] **Step 3:** In both ingest functions, merge with `mergeAccounts(existing?.accounts, incoming.accounts)` (the rest of the record still "new wins"); within one batch, fold duplicates the same way. Implement `backfillAccounts` with `loadState` / `writeJsonAtomic`, writing a file only when it tagged something. Call it in `runner.ts` right before step 1 and log `[accounts] tagged N existing item(s) with their main account` only when N > 0.
- [ ] **Step 4:** Run the test files — expect PASS; full `npx vitest run`.
- [ ] **Step 5:** Commit `feat(sources): remember which accounts saved each item`.

### Task 3: Health per account

**Files:**
- Modify: `src/sources/health.ts`, `src/sources/types.ts`, `src/pipeline/source-policy.ts`, `src/pipeline/runner.ts`
- Test: `src/__tests__/source-health.test.ts`, `src/__tests__/source-policy.test.ts`

**Interfaces:**
- Produces:
  - `migrateHealthKeys(h: HealthFile): HealthFile` — a key without `:` becomes `<key>:main`, keeping its record; if both exist, the `:main` record wins.
  - `loadHealth` applies `migrateHealthKeys`.
  - `HARVEST_HEALTH: path.resolve("videos","harvest_health.json")` in `CONFIG.STATE` — written only by the harvesters (Tasks 6, 7), so the pipeline and a harvester never write the same file.
  - `loadAllHealth(): Promise<HealthFile>` — `SOURCE_HEALTH` and `HARVEST_HEALTH` merged, used only for alerts and `accounts:list`.
  - `SourceCollector.accountOutcomes?(): Map<string, SourceOutcome>` — per-account results of the last `collect()`.
  - In `runner.ts`, `sourceOutcomes` is keyed by account ref: from `accountOutcomes()` when the collector has it, else `<source>:main`. Alerts read `loadAllHealth()`.
  - Alert text: `Source youtube:work has been failing for over 24h`.

- [ ] **Step 1: Write the failing tests:**
  - `migrateHealthKeys({youtube:R})` → `{"youtube:main":R}`; running it again → the same; `{youtube:A,"youtube:main":B}` → `{"youtube:main":B}`.
  - `failingSources` over `{"youtube:main":ok,"youtube:work":failing 25h}` → `["youtube:work"]`.
  - `finishSourceRun` with outcomes `{"youtube:main":ok,"youtube:work":fail}` records both keys.
- [ ] **Step 2:** Run — expect FAIL.
- [ ] **Step 3:** Implement as specified.
- [ ] **Step 4:** Run — expect PASS; full suite.
- [ ] **Step 5:** Commit `feat(sources): keep health per account`.

### Task 4: `accounts:add` and `accounts:list`

**Files:**
- Create: `src/sources/accounts-cli.ts`
- Modify: `package.json` (`"accounts:add": "node dist/sources/accounts-cli.js add"`, `"accounts:list": "node dist/sources/accounts-cli.js list"`)
- Test: `src/__tests__/accounts-cli.test.ts`

**Interfaces:**
- Consumes: Task 1 helpers, `loadAllHealth` (Task 3).
- Produces:
  - `addAccount(all: AccountEntry[], source: SourceKind, id: string, label?: string): AccountEntry[]` — pure; seeds `legacyAccounts()` when `all` came from the fallback; Instagram gets `profileDir: ~/.dopamine-ig-profile-<id>` and `nextFreePort`; X gets `~/.dopamine-x-profile-<id>` and a port; YouTube gets `cookiesFile: ~/.dopamine/yt-cookies-<id>.txt`. Throws on a duplicate id or bad id.
  - `signInCommand(entry: AccountEntry): string` — Instagram/X: the `open -na "Google Chrome" --args --user-data-dir=<dir> <login URL>` line; YouTube: `npm run youtube:auth -- --account <id>` (`main`: `npm run youtube:auth`).
  - `formatAccountList(all: AccountEntry[], health: HealthFile): string` — one line per account: ref, label or `-`, last success or `never`, `FAILING since …` when failing.
  - CLI `add`: writes `accounts.json` atomically (mode 600), then for Instagram/X runs the sign-in command; for YouTube prints it. CLI `list`: prints `formatAccountList`.

- [ ] **Step 1: Write the failing tests** for `addAccount` (seeding from legacy, port allocation, duplicate refused), `signInCommand` per source, and `formatAccountList` with a failing and a never-run account.
- [ ] **Step 2:** Run — expect FAIL.
- [ ] **Step 3:** Implement; the CLI entry guard matches `auth.ts` (`import.meta.url === \`file://${process.argv[1]}\``).
- [ ] **Step 4:** Run — expect PASS; full suite.
- [ ] **Step 5:** Commit `feat(sources): add and list accounts`.
- [ ] **Step 6: Ship PR 1.** Squash Tasks 1–4 into one commit `feat(sources): accounts groundwork for multi-account collection`, push to `refs/heads/feat/multi-account-groundwork`, open the PR with the spec link, and wait for the owner's approval before merging. After merge: deploy with a `deploy-prNN.sh` copied from the last one (build tree `/Users/sachinsharma/Developer/temp/chore/x-deploy-build`, both locks), and confirm the next run logs the backfill count once and the health file shows `:main` keys.

## PR 2 — YouTube (branch `feat/multi-account-youtube`, new worktree from `main` after PR 1 merges)

### Task 5: YouTube per account

**Files:**
- Modify: `src/sources/youtube/collector.ts`, `src/sources/youtube/feeds.ts` (login error text), `src/sources/youtube/auth.ts`, `src/sources/youtube/doctor.ts`
- Test: `src/__tests__/youtube-feeds.test.ts`, `src/__tests__/youtube-auth.test.ts`, the YouTube collector test file

**Interfaces:**
- Consumes: `loadAccounts`, `accountsFor`, `envKeyFor`, `accountRef`, `mergeAccounts` (Task 1); `accountOutcomes` (Task 3).
- Produces:
  - `youtubeAuthFor(entry: AccountEntry): YoutubeAuthEnv` — client id and secret from CONFIG, token from `process.env[envKeyFor("YOUTUBE_REFRESH_TOKEN", entry.id)]`.
  - `makeRealListFn(auth: YoutubeAuthEnv)`, `youtubeApi(auth)`, `defaultFeeds(entry: AccountEntry)` — each built for one account (cookie file: `entry.cookiesFile`, `main` falls back to `CONFIG.YT_COOKIES_FILE`).
  - `makeYoutubeCollector(deps: { accounts?: AccountEntry[]; feedsFor?: (e: AccountEntry) => FeedSource[]; includeMusic?: boolean })`. `collect()` runs each account in turn, tags items `accounts:[ref]`, folds duplicates across accounts with `mergeAccounts`, records each account in `accountOutcomes()`, and throws the first error only when every account failed.
  - Login failure text: `YouTube login rejected for youtube:<id> (<reason>); run: <signInCommand>`.
  - `acquire()` uses the cookie file of the first account in `item.accounts` that has a usable one.
  - `youtube:auth --account <id>`: refuses an id not in `accounts.json` (except `main`) with `add it first: npm run accounts:add -- youtube <id>`; adds `prompt: "consent select_account"`; writes `envKeyFor(...)` to `.env`.
  - `youtube:doctor` prints its token and cookie checks once per account, headed by the ref.

- [ ] **Step 1: Write the failing tests:**
  - two accounts with fake feeds returning `[A,B]` and `[B,C]` → `collect()` returns A, B, C once each; B has `["youtube:main","youtube:work"]`.
  - `work` feeds throw `invalid_grant` → items from `main` still returned; `accountOutcomes()` has `youtube:main` ok and `youtube:work` failing with text matching `/youtube:work.*npm run youtube:auth -- --account work/`.
  - both accounts throw → `collect()` rejects.
  - `youtubeAuthFor({source:"youtube",id:"work"})` reads `YOUTUBE_REFRESH_TOKEN__WORK` (set in the test's env).
  - auth CLI argument parser: `["--account","work"]` → `"work"`; none → `"main"`; `"Work"` → error.
- [ ] **Step 2:** Run — expect FAIL.
- [ ] **Step 3:** Implement as specified.
- [ ] **Step 4:** Run — expect PASS; full suite; `npm run build` then `npm run youtube:doctor` shows the `youtube:main` block reporting "Ready".
- [ ] **Step 5:** Commit, squash to one commit `feat(youtube): collect from several YouTube accounts`, push, open the PR, wait for approval, then deploy and confirm the next run's log line reads `[sources] youtube: …` with no `login rejected`.

## PR 3 — Instagram (branch `feat/multi-account-instagram`, after PR 2 merges)

### Task 6: Instagram capture per account

**Files:**
- Modify: `src/pipeline/piggyback/harvester.ts`, `src/sources/instagram/collector.ts`
- Test: the piggyback harvester and Instagram collector test files

**Interfaces:**
- Consumes: Task 1 helpers; `recordSourceRun` and `HARVEST_HEALTH` (Task 3); `signInCommand` (Task 4).
- Produces:
  - `harvestAccount(entry: AccountEntry, scrolls: number): Promise<{ ok: true; batch: MetadataEntry[] } | { ok: false; error: string }>` — today's body, with `PORT`/`PROFILE` from `entry` and the batch written to `suffixedPath(CONFIG.STATE.METADATA_INCOMING, entry.id)`. Each entry is tagged `accounts:[ref]`. Not logged in / zero responses → `{ok:false}` with an error naming the ref and `signInCommand(entry)`.
  - `harvest()` runs every Instagram account in turn, ingests and downloads per account, records `instagram:<id>` in `HARVEST_HEALTH`, and sets a non-zero exit code only when every account failed.
  - The collector reads every account's incoming file (missing file → `[]`), concatenates, folds duplicate pks with `mergeAccounts`, then calls `ingestMetadata` once.

- [ ] **Step 1: Write the failing tests:**
  - collector: `metadata.incoming.json` with pk 1 and `metadata.incoming.work.json` with pks 1 and 2 → items for 1 and 2, with pk 1 carrying both refs.
  - collector: only the legacy file present → today's result, tagged `instagram:main` by ingest's backfill.
  - harvester with fake per-account capture: `work` not logged in → `main` still ingested, health has `instagram:work` failing with text matching `/instagram:work.*user-data-dir/`, exit code 0.
  - both accounts fail → exit code non-zero.
- [ ] **Step 2:** Run — expect FAIL.
- [ ] **Step 3:** Implement. Inject the CDP capture as a parameter so the test needs no Chrome; keep the deep and shallow scroll counts from `run-piggyback.sh` unchanged per account.
- [ ] **Step 4:** Run — expect PASS; full suite; `npm run build`, then run the harvester once by hand while holding the piggyback lock and check `logs/piggyback.log` shows the `main` capture as before.
- [ ] **Step 5:** Commit, squash to `feat(instagram): capture saves from several Instagram accounts`, push, PR, approval, deploy.

## PR 4 — X (branch `feat/multi-account-x`, after PR 3 merges)

### Task 7: X harvest per account

**Files:**
- Modify: `src/pipeline/x-harvest/harvester.ts`, `src/sources/x/collector.ts`
- Test: the X harvester and X collector test files

**Interfaces:**
- Consumes: as Task 6.
- Produces:
  - `harvestXAccount(entry: AccountEntry, now: Date): Promise<number>` — today's `harvest()` body with port, profile, `X_INCOMING` and `X_HARVEST_STATUS` all taken per account through `entry` and `suffixedPath`; cooling off is per account.
  - `harvest()` runs each X account in turn, records `x:<id>` in `HARVEST_HEALTH`, exit non-zero only when every account failed.
  - The collector reads each account's incoming file, tags items with that file's ref, and folds duplicates with `mergeAccounts`.

- [ ] **Step 1: Write the failing tests:**
  - collector: `x_incoming.json` with post 10 and `x_incoming.work.json` with posts 10 and 11 → items `x_10` with both refs and `x_11` with `x:work`.
  - harvester: `work` is cooling off → `main` still harvested; `work` untouched; its status file unchanged.
  - harvester: `work` not signed in → health `x:work` failing with its sign-in command; exit 0.
- [ ] **Step 2:** Run — expect FAIL.
- [ ] **Step 3:** Implement with the browser driver injected, as in Task 6.
- [ ] **Step 4:** Run — expect PASS; full suite; build.
- [ ] **Step 5:** Commit, squash to `feat(x): harvest bookmarks from several X accounts`, push, PR, approval, deploy; confirm the next 06:00 harvest log shows `x:main` as before.

## PR 5 — Reading it back (branch `feat/multi-account-filters`, after PR 4 merges)

### Task 8: Account and label filters in search and the knowledge-base server

**Files:**
- Modify: `src/search/db.ts` (`ADDED_COLUMNS` gains `{ table: "videos", column: "accounts", decl: "TEXT NOT NULL DEFAULT '[]'" }`), `src/search/indexer.ts`, `src/search/query.ts`, `src/mcp/handlers.ts`
- Test: `src/__tests__/search-query.test.ts`, `src/__tests__/mcp-handlers.test.ts`, the indexer test file

**Interfaces:**
- Consumes: `loadAccounts`, `labelsFor` (Task 1).
- Produces:
  - The indexer writes `JSON.stringify(item.accounts ?? [])` into `videos.accounts` for every row on every run, including rows whose document hash is unchanged, so no full reindex is needed.
  - `searchCorpus` opts gain `accounts?: string[]` — keep a hit when its accounts intersect the list.
  - `search_corpus` tool gains `account` (`"Optional account id such as 'instagram:work'"`) and `label` (`"Optional account label, or several separated by commas"`); the handler resolves labels to refs with `loadAccounts`, unions them with `account`, and passes `accounts`. Each hit gains `accounts` and `labels`.

- [ ] **Step 1: Write the failing tests:** a DB with rows tagged `["youtube:main"]` and `["youtube:work"]` → `accounts:["youtube:work"]` returns only the second; no filter returns both; the handler with `label:"work"` and an accounts list labelling `youtube:work` as `work` returns only that row; an unknown label returns no rows and no error; an old DB without the column gains it on open.
- [ ] **Step 2:** Run — expect FAIL.
- [ ] **Step 3:** Implement as specified.
- [ ] **Step 4:** Run — expect PASS; full suite.
- [ ] **Step 5:** Commit `feat(search): filter by account and label`.

### Task 9: Accounts on the dashboard

**Files:**
- Modify: `src/dashboard/data-builder.ts`, `web/src/lib/types.ts`, `web/src/routes/+page.svelte`
- Test: the data-builder test file

**Interfaces:**
- Consumes: Task 1 helpers.
- Produces: `IndexRecord` gains `accounts: string[]` and `labels: string[]`; the home page shows an "Account" select listing each distinct label, only when the data holds more than one account, and filters the grid by it.

- [ ] **Step 1: Write the failing test:** a built record for an item with `["instagram:main","instagram:work"]` and a `work` label has `labels:["instagram:main","work"]`.
- [ ] **Step 2:** Run — expect FAIL.
- [ ] **Step 3:** Implement the data fields, then the select in `+page.svelte` using the page's existing filter style.
- [ ] **Step 4:** Run the test — PASS; full suite; `npm run dashboard:build`; open the local dashboard and check the select is hidden with one account.
- [ ] **Step 5:** Commit, squash Tasks 8–9 to `feat: filter the knowledge base by account and label`, push, PR, approval, deploy; update the status page (https://claude.ai/artifact/BNSqs2acbMQaQzcdX2bBmg) with the multi-account state.
