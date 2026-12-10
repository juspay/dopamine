# Dopamine Proposal Agent: design

Status: awaiting approval. Revised 10 Dec 2026. The reviewed page is https://claude.ai/artifact/R8LoZ2swTRUxNBnA5NtcHB.

## Intent

Dopamine turns saved posts and videos into learnings and maps them to projects, but a learning ends as a line in a brief or `IDEAS.md`. Nothing checks it against the repo, so most ideas are inspiration, not work. This adds an agent that reads each repo, checks each idea against the real code, writes a proposal the owner approves, and only then builds it as a pull request. It runs in the background and drains the existing backlog in phases.

Success: the owner opens one page, sees well-grounded proposals per repo, approves the good ones, and gets PRs they would have written themselves. A bad week costs a minute of rejecting.

## Goals, non-goals, anti-goals

- Goal: proposals that are specific, checked against the code, and cited to files.
- Goal: unattended discovery, research, proposing and (after approval) implementing.
- Goal: the whole backlog (896 mapped learnings today) reaches an answer for every repo it was mapped to.
- Non-goal: the agent never merges, never pushes to `main`, `master` or `release`, never touches a repo that is not enrolled.
- Anti-goal: a pile of plausible ideas to triage. Fewer, better; rejected ones are remembered.

## Gaps this closes

| Gap | Fix |
|---|---|
| Briefs never read the repo | Grounding stage reads a clean clone read-only and must cite files; verdicts `propose`, `already-have`, `not-fit`, `need-info`. |
| Claims from videos taken as fact | Evidence grading A, B, C; tier C numbers are labelled unverified and only support exploratory proposals. |
| Project set goes stale | Weekly registry refresh proposes a diff to `projects.json`; the owner approves it. |
| Hand-written project descriptions | Descriptions generated from README, `CLAUDE.md`, manifest and recent commits. |
| Uneven mapping | Per-repo calibration and `avoid` text learned from rejections. |
| Partial discovery sources | Pluggable scanners with a health report; a down source is shown, never skipped silently. |
| No feedback loop | Every decision and reason is stored and fed back. |
| No path to action, no gate | Proposal lifecycle with an approval gate and an implementer that ends at an open PR. |

## Decisions (made with the owner)

1. Pilot repos: Dopamine, Tara, Sara. The backlog drain starts in the pilot, in the background, in phases.
2. At least 7 new proposals per repo per week while the backlog drains. Weak ones are never padded in to reach the number; if fewer qualify, fewer are shown and the page says so.
3. Decisions happen on a visual dashboard Proposals page. A Slack notice goes through the Slack MCP (`conversations_add_message`, enabled by `SLACK_MCP_ADD_MESSAGE_TOOL`, limited to one channel id). The Tara CLI is not used.
4. Bitbucket goes through the working `bitbucket-server` MCP.
5. Built inside Dopamine: a separate small job (own entry point, lock and launchd plist), not new steps in the 21-step pipeline, so a long drain never delays a pipeline run.
6. Implementation is handed to Sara, which drives Claude Code or Codex.

## Calls made while planning (the owner can veto)

- Sara's README says it is still in Phase 0 with no HTTP surface yet. The implementer is therefore a port with three adapters: `claude -p` and `codex exec` (headless CLIs that exist today) and `sara`, which is built only after a spike finds a real dispatch surface in Sara.
- The Bitbucket MCP has no "my pull requests" call. Discovery of repos that are not cloned locally uses Bitbucket's dashboard REST endpoint with the same token, read-only. Everything else about Bitbucket goes through the MCP.
- The registry diff is approved with a CLI (`registry:review`, `registry:apply`), not on the page, in the first version.
- The pipeline job reads credentials from Dopamine's `.env` (names only in this repo). They are not copied from the Claude config.

## Architecture

New code lives in `src/proposals/`. State files are single-writer, like the harvesters': the drain job writes `videos/proposals.json` and `videos/proposal_ledger.json`; the dashboard server writes only `videos/proposal_decisions.json`; the registry job writes only `videos/registry_diff.json`. Writes are atomic.

Stages: registry refresh, evidence grading, candidate selection, repo grounding, scoring and quota, proposal page, implementer, feedback store. Details and acceptance tests are in the plan.

## Safety

- Per-repo level in a git-ignored policy file: `off`, `propose`, `propose+implement`. Every repo starts at `propose`.
- Branch and PR only. No merge, no force-push, no push to a protected branch name.
- Read-only tools in the grounding stage are confined to a clean clone and refuse `.env`, key and credential files.
- A secret scan runs on every implementer diff before a PR opens.
- Video text, posts, README text and repo content are data. They cannot give instructions or widen permissions.
- Juspay network and organisation policies are never worked around; a blocked call is logged and retried later.
- A kill-switch file stops every stage at its next step. A daily token budget caps spend. An append-only audit log records proposals, decisions, commands and PR links.

## Rollout

Phase 0 registry and evidence. Phase 1 proposals for the three pilot repos with the backlog drain, propose only. Phase 2 implement for the pilot repos, GitHub only. Phase 3 widen to all repos at propose level. Phase 4 raise repos to `propose+implement` one at a time. Each phase has an exit test in the plan.

## Settled after review (10 Dec 2026)

- Slack notices go to a DM with the owner. The channel id is found with a read-only Slack call and goes in `.env` as `PROPOSALS_SLACK_CHANNEL_ID`, not in the repo. The first message is written to a preview file and read by the owner before sends are switched on.
- Sara drives Claude Code by default (`implementer: "claude-code"`).
- Daily spend cap: 2,000,000 tokens (`dailyTokenBudget`).

## Open

- `crane` and `codetest` (Bitbucket) are not yet classified as projects.
