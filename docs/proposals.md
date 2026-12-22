# Proposal Agent

The Proposal Agent reads what Dopamine has learned and asks, for each of your repos, "is there a change worth
making here?". It reads a clean copy of the repo, cites the files it looked at, and lists the ideas on the
dashboard. You approve, reject or defer each one. Approving does not change any code by itself.

It has these parts:

| Part | Command | What it does |
| --- | --- | --- |
| Registry | `npm run registry:refresh`, `registry:review`, `registry:apply` | Keeps `projects.json` in step with the repos you work in. |
| Drain | `npm run proposals:drain` | Answers learning and project pairs, a few at a time, and writes proposals. |
| Page | `npm run serve` | The Proposals page, where you decide. |
| Report | `npm run proposals:report` | Prints one week's numbers. |
| Implementer | `npm run proposals:implement` | Builds approved proposals as draft pull requests. |

## Before the first run

1. `npm run build`. Every command above runs the built files in `dist/`.
2. Run the pipeline, then `npm run map:projects`. The drain needs the search index and the project mappings.
3. Copy `proposals.policy.example.json` to `proposals.policy.json` and edit it. Git ignores the real file.
4. Set the `.env` names below.

The drain calls Gemini on Vertex AI, with the model named by `BRIEF_MODEL`.

## Policy file

`proposals.policy.json` says which repos the agent may look at. A missing file means every repo is off. A file
that is not valid stops the run with a message.

| Field | Meaning | Default |
| --- | --- | --- |
| `repos` | One entry per project. The key must be the project's name in `projects.json`. | none |
| `repos.<name>.level` | `off`, `propose`, or `propose+implement`. | `propose` |
| `repos.<name>.remote` | `github` or `bitbucket`. Required. | |
| `repos.<name>.source` | `path` (a local checkout), `cloneUrl`, or both. Set both to build proposals: the drain then reads the current code from `cloneUrl`, and the implementer works from `path`. With `path` alone, the drain reads that checkout's own copy of the branch, which can be old. | |
| `repos.<name>.defaultBranch` | The branch to read. Required. | |
| `implementer` | `claude-code`, `codex` or `sara`. | `claude-code` |
| `dailyTokenBudget` | Most model tokens the drain spends in one UTC day. At least 50000. | 2000000 |
| `authorPatterns` | Git author patterns that mark your commits. The registry scan needs at least one. | empty |
| `githubLogins` | GitHub logins whose pull requests count as yours. Empty means the `gh` login. | empty |
| `ignoreRepos` | Repos the registry never proposes. | empty |
| `protectedBranches` | Branches the implementer must never push to. | `main`, `master`, `release` |

A repo that is not listed is `off`.

## `.env` names

Names only. Keep the values out of Git.

| Name | Used for |
| --- | --- |
| `VERTEX_PROJECT`, `VERTEX_LOCATION`, `GOOGLE_APPLICATION_CREDENTIALS` | Model calls. |
| `BRIEF_MODEL` | The model the drain and the registry use. |
| `BITBUCKET_BASE_URL`, `BITBUCKET_USERNAME`, `BITBUCKET_TOKEN` | The Bitbucket part of the registry scan. Without them that source reports itself as down. |
| `PROPOSALS_CLONE_DIR` | Where clean clones live. An absolute path. The default is under your user cache folder. |
| `PROPOSALS_SLACK_ENABLED`, `PROPOSALS_SLACK_CHANNEL_ID` | The Slack notice. See below. |
| `PROPOSALS_ALLOW_CODEX` | `1` allows the Codex implementer. |
| `DASHBOARD_HOST`, `DASHBOARD_PORT`, `DASHBOARD_ALLOWED_HOSTS` | Where the dashboard listens and which host names it accepts. |
| `PIGGYBACK_ALERT_WEBHOOK` | Optional alert when a scheduled run fails. |

## Draining the backlog

```bash
npm run proposals:drain -- --dry-run           # list the candidates: no model calls, no writes
npm run proposals:drain -- --repos Dopamine --max 5
```

Options: `--hours N` (default 4, at most 24), `--repos A,B`, `--max N` (default 40), `--dry-run`, `--help`.

Exit code 0 means it finished or stopped for a normal reason (deadline, kill switch, budget, or another run is
busy). Exit code 3 means the model provider refused on organisation policy. Exit code 4 means too many errors.

Each repo gets at most 15 proposals a week. The target is 7. Ideas that score below the minimum are kept in an
archive file and are not shown.

## Deciding

Run `npm run dashboard:build` once, then `npm run serve`, and open the Proposals page (by default on
`http://localhost:3001`). A reject needs a short reason. A deferred proposal comes back after 30 days.

The page has no sign-in. Keep it on your own machine.

## Weekly report

```bash
npm run proposals:report                    # this week
npm run proposals:report -- --week 2026-W50
```

It only reads files and prints. Weeks are ISO weeks in UTC.

- **Proposed, approved, rejected**: the proposals shown for that week, and what you decided, whenever you did.
- **Acceptance rate**: approved, out of approved plus rejected.
- **Already-have rate**: `already-have` answers, out of all answers given that week.
- **Backlog answered so far**: the whole backlog, not one week.

A rate is 0% when there is nothing to divide by.

## Slack notice

**Nothing sends this notice yet.** The code that builds and sends it is in `src/proposals/notify.ts`, but the
drain does not call it. Setting the names below has no effect until it is connected.

How it is designed to work:

- It posts at most one message a day, to one channel.
- It sends only when `PROPOSALS_SLACK_ENABLED` is `1` and `PROPOSALS_SLACK_CHANNEL_ID` is set.
- Otherwise it writes the text to `videos/proposal_slack_preview.txt` and sends nothing.

To set it up once it is connected:

1. Find the channel id. In Slack, open the channel, open its details, and copy the channel ID shown at the bottom.
2. In the settings of your Slack MCP server, set `SLACK_MCP_ADD_MESSAGE_TOOL` to that single id. This lets the
   server post to that channel and no other. Do not set it to allow every channel.
3. Leave sending off. Read the first preview file. Check the repo names, the titles and the link.
4. Only then turn sending on.

## Kill switch

Create the file `.locks/proposals.stop` in the project folder to stop the agent.

```bash
mkdir -p .locks && touch .locks/proposals.stop
```

The drain stops after the candidate it is working on. Registry refresh and apply refuse to run. The implementer
stops before the next job, and does not push a job already in progress. Delete the file to resume. If the file
cannot be checked, the agent treats it as present.

## Nightly schedule (macOS)

1. Copy `deploy/launchd/com.dopamine.proposals.plist` to `~/Library/LaunchAgents/`.
2. Replace every `REPLACE_WITH_PROJECT_DIR` and `REPLACE_WITH_HOME`. Check that the Node path in `PATH` exists.
3. Load it:

```bash
launchctl bootstrap gui/$(id -u) ~/Library/LaunchAgents/com.dopamine.proposals.plist
```

It starts at 02:00 and runs `scripts/run-proposals.sh`, which drains for up to 4 hours. It skips the night when
the pipeline is running. A watchdog stops a hung run after 5 hours. Logs go to `logs/proposals-<date>.log`.
The job does not build: run `npm run build` after you change code.

The schedule runs the drain only. It never runs the implementer.

## Deploy scripts: take the proposals lock too

A script that updates a running checkout (pull, install, build) must not swap files under a running job. Besides
the locks it already takes, such as `.locks/pipeline`, it must take `.locks/proposals`:

```bash
. scripts/lock.sh
acquire_lock ".locks/pipeline"  || { echo "pipeline is running"; exit 1; }
acquire_lock ".locks/proposals" || { echo "a proposals job is running"; exit 1; }
# pull, install, build
```

The locks are released when the script exits. The other scheduled jobs have their own locks in `.locks/`
(`piggyback`, `xharvest`); take those too if the script changes what they run.

## Implementer

`npm run proposals:implement` turns decisions into code. Its rules:

- It runs only proposals you have approved.
- It works only on a repo whose level is `propose+implement`.
- It opens a **draft** pull request. It never merges. You review and merge.
- It stops at the kill switch.
- GitHub repos only for now. Bitbucket pull requests are switched off.
- It works on its own branch in its own worktree, so the repo needs a local checkout (`source.path` in the policy).
- It runs on macOS only. The agent and the tests run inside the macOS sandbox: they can change files only in the
  worktree and a few working folders, and they cannot read `.env` files, SSH keys or git and cloud logins
  anywhere. A repo whose tests need a `.env` file will fail. Codex uses its own sandbox instead.
- It runs the repo's tests itself. If they fail, nothing is pushed.
- It publishes only the commit the tests ran on. If the agent leaves uncommitted work, or the tests change tracked
  files, nothing is pushed.
- One approval gets one attempt. A failed attempt keeps its worktree and writes a report. To retry, close that worktree
  with `workforge close` and approve the proposal again.

Which agent does the work is the policy field `implementer`:

- **Claude Code** is the default. A command check refuses anything outside a list of ordinary developer commands.
  Its known gaps are listed at the top of `src/proposals/implement/guards.ts`; the macOS sandbox is what enforces
  the file limits.
- **Codex** needs `PROPOSALS_ALLOW_CODEX=1`. Its command controls are weaker.
- **Sara** is not available. See [proposals-sara-adapter.md](proposals-sara-adapter.md).
