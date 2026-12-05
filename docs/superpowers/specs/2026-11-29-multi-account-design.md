# Dopamine multi-account plan

Dopamine (repo: /Users/sachinsharma/Developer/temp/dopamine, TypeScript, Node, vitest) will read from any number of the owner's own Instagram, YouTube and X accounts and merge everything into the one knowledge base it has today. Accounts are only inputs: one store, one dashboard, one digest.

## Goal

The owner saves things across several of their own accounts, each used for something different. The goal is one source they can read from anywhere: the dashboard, the digest and the knowledge-base server (`npm run mcp:serve`, the dopamine-kb tools).

Decided with the owner:
- All accounts are theirs. Nothing is shared with other people.
- Everything merges into the one knowledge base that exists today. No per-account or per-purpose knowledge bases.
- Labels on an account are optional. They only tag items so they can be filtered later.

Not in scope: other people's accounts, separate dashboards, new platforms.

## How it works today

Every source is wired to exactly one account through single settings in `.env`. Item ids come from the content, not the account, so the same reel or video saved twice already collapses into one item.

| Source | How it signs in | Scheduled job | Item id |
|---|---|---|---|
| Instagram saves | One signed-in Chrome profile (`IG_PIGGYBACK_PROFILE_DIR`), debug port 9455 | Hourly capture (`com.dopamine.piggyback`, src/pipeline/piggyback/harvester.ts) writes `videos/metadata.incoming.json` | `<poster>_<pk>.mp4` |
| YouTube likes, Watch Later, playlists | One Google login (`YOUTUBE_REFRESH_TOKEN`, src/sources/youtube/auth.ts) and one cookie file (`YT_COOKIES_FILE`) | Read inside each pipeline run (src/sources/youtube/feeds.ts, collector.ts) | `youtube_<videoId>` |
| X bookmarks | One signed-in Chrome profile (`X_PROFILE_DIR`), one port | Daily at 06:00 (`com.dopamine.x-harvest`, src/pipeline/x-harvest/harvester.ts) writes `videos/x_incoming.json` | `x_<tweetId>` |

Health (`videos/source_health.json`, src/sources/health.ts), retries (`videos/source_attempts.json`, src/sources/attempts.ts) and the merged store (`videos/source_items.json`, src/sources/store.ts) are keyed by source or item, never by account. SourceItem is defined in src/types/index.ts.

## Approaches

Chosen: A, one accounts file.

| Approach | How it works | Gains | Costs |
|---|---|---|---|
| A. One accounts file (chosen) | `accounts.json` lists every account per source with an optional label. Each collector loops over its accounts. Logins live in per-account files or suffixed `.env` keys. | One place to see and add accounts. Health, alerts and retries per account. Today's setup becomes the first entry. | Largest change: every collector, both harvesters and the health file learn about accounts. |
| B. Numbered settings | `YOUTUBE_REFRESH_TOKEN_2`, `X_PROFILE_DIR_2`, … | Smallest change. | No labels, no list of accounts, messy past two. |
| C. One pipeline copy per account | Run collection once per account with its own settings file, then merge. | Collectors barely change. | More jobs and locks, harder to see which account failed, slower runs. |

## Design (approach A)

The pipeline after collection does not change. Accounts only widen collection, and each item remembers which accounts saved it.

1. Accounts file. `accounts.json` beside `.env`, ignored by git, holding no secrets. Each entry has a source, a short id such as `main` or `work`, an optional label, and where its login lives (Chrome profile folder and port, or cookie file). Missing file = today's settings read as one account called `main`.
2. Secrets stay in `.env`. The first YouTube account keeps `YOUTUBE_REFRESH_TOKEN`; others use `YOUTUBE_REFRESH_TOKEN__WORK` etc. One Google OAuth app (already in Production) serves every Google account.
3. Collect per account. Each collector loops over its accounts, one at a time, and tags every item it returns with that account.
4. Merge into one store. Items stay keyed by content id. The item gains an `accounts` list, e.g. `[{"account":"instagram:main"},{"account":"instagram:work","label":"work"}]`. A second account only adds to that list; nothing is downloaded or analysed twice.
5. Health per account. `source_health.json` keyed `youtube:work`, not `youtube`. An expired login names its account and the fix (`npm run youtube:auth -- --account work`); the other accounts keep collecting.
6. Adding an account. `npm run accounts:add -- <source> <id> [label]` writes the entry and opens the sign-in: a new Chrome profile for Instagram and X, Google consent for YouTube. `npm run accounts:list` shows each account and its last success.
7. Reading it back. Dashboard and knowledge-base server get `account` and `label` filters. No filter = everything, as today.

The owner confirmed every source has always used the same account, so existing items are backfilled once, automatically and safely re-runnable, with the `main` account of their source.

### Details settled after review (builder calls)

- Where the account list lives. Instagram items stay in `metadata.json` in their legacy `MetadataEntry` shape (`ingestSourceItems` in src/sources/store.ts skips Instagram), so the list goes on each Instagram record there and is mapped onto the item by `igMetadataToSourceItem`. YouTube and X items carry it in `source_items.json`. The backfill touches both files.
- Items store account ids only, e.g. `["instagram:main","instagram:work"]`. Labels are read from `accounts.json` when shown, so renaming a label applies to every old item.
- Merge rule. The account list is a union: a second account adds its id; the same account seeing an item again changes nothing. An unsave never removes an item.
- Ports. `accounts:add` picks them from separate ranges: Instagram keeps 9455 then 9460–9479; X keeps 9456 (`CONFIG.X_HARVEST_PORT`) then 9480–9499. A duplicate port in `accounts.json` is refused at startup.
- Incoming files. One per account: `metadata.incoming.<id>.json`, `x_incoming.<id>.json`. A leftover file without an id is read as `main`.
- Health keys. Every account gets `source:id`, including `youtube:main`. A one-time migration renames today's keys and keeps their timestamps, so no false alert fires.
- Once `accounts.json` exists it is the full list. `accounts:add` creates it with today's account as `main` first. Ids are `[a-z0-9]+`; the `.env` suffix is the id uppercased.
- One account failing: the others carry on; the run reports which account failed, as one failing source is handled today.
- Filters. `account` takes a full id such as `instagram:work`; `label` takes one or more labels. The search index stores account ids so filters work inside search (one reindex).

## Per source

| Source | Per-account login | Job change | Owner does once per new account |
|---|---|---|---|
| Instagram | Own Chrome profile folder and port (9455, 9456, …) | Hourly capture visits each account in turn, one Chrome at a time, one incoming file per account | Sign in to Instagram in the Chrome window it opens |
| YouTube | Own refresh token in `.env` and own Watch Later cookie file | Each run lists likes, Watch Later, playlists per account | `npm run youtube:auth -- --account <id>`, pick the Google account, click through the unverified-app warning, export its cookie file |
| X | Own Chrome profile folder and port | 06:00 harvest visits each account in turn | Sign in to X in the Chrome window it opens |

The hourly capture keeps one deep pass a day and shallow passes otherwise, per account. Accounts are visited one after another so Instagram and X never see two sessions from this Mac at once.

## Build order

Five PRs, each safe to deploy alone. With one account configured, every step behaves exactly as today.
1. Accounts groundwork: accounts.json format and fallback, `accounts` list on items, store merge, one-time backfill, health keyed per account, `accounts:list`.
2. YouTube: loop over accounts, per-account tokens and cookie files, `youtube:auth --account`, per-account login alerts, `youtube:doctor` per account.
3. Instagram: per-account profiles and ports in the hourly capture, one incoming file per account, merged at ingest, `accounts:add` for Instagram.
4. X: same pattern for the daily harvest, `accounts:add` for X.
5. Reading it back: `account` and `label` filters on dashboard and knowledge-base server; status page updated.

## Risks and open questions

| Risk | What could happen | Handling |
|---|---|---|
| Instagram or X flags the activity | Several accounts from one Mac look unusual | One account at a time, same scroll depth per account, real signed-in Chrome profiles |
| Watch Later cookies expire | Watch Later stops for one account | Per-account health names the account and the fix |
| Runs get slower | Each extra Instagram account adds about a minute to the hourly capture | Shallow passes stay shallow; one deep pass a day per account |

Settled as builder calls: a YouTube brand channel counts as its own account (Google's consent asks which channel); the music filter stays one global switch.
Still open (needed only when adding accounts): which accounts first and their labels.
