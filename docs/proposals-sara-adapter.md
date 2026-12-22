# Sara as an implementer

The [Proposal Agent](proposals.md) can hand an approved proposal to a coding agent. Sara is a separate project
that can start Claude Code or Codex on a machine. This page records whether Dopamine can use it.

**Answer: Sara has a way to do it, but Dopamine does not use it yet.** Choosing `sara` as the implementer does
not work. There is no Sara adapter in Dopamine.

This was read from the Sara source at commit `9b211e41`. Nothing was run against a Sara daemon. Paths below are
in the Sara repository, so line numbers will move as Sara changes.

## What exists today

The Sara daemon serves HTTP routes under `/api/agents` (`apps/node/src/app.ts:140`,
`apps/node/src/features/agents/routes.ts:14`).

To start a session:

```http
POST /api/agents/dispatches
Authorization: Bearer <access token of a signed-in owner session>
Content-Type: application/json

{
  "task": "<the prompt>",
  "cwd": "<absolute directory to work in>",
  "provider": "claude",
  "mode": "accept-edits"
}
```

`provider` is `claude` or `codex`. Other accepted fields are `repo`, `worktree`, `model`, `effort`, `nodeId`,
`sessionId` and `confirm` (`apps/node/src/features/agents/controllers.ts:24`). `mode` is `plan`, `normal`,
`accept-edits` or `bypass`.

To read the result and to stop it:

```http
GET  /api/agents/dispatches/:id
POST /api/agents/dispatches/:id/stop
```

A successful start answers with `ok`, a `dispatch` object and, when one was used, a `worktree`. The result
fields are on `AgentDispatch` (`packages/shared-types/src/agent.ts:83`): `status` (`running`, `done`, `failed`,
`stopped`, `unknown`), `outcome` (`done`, `blocked`, `failed`), `outcomeReason`, `report` (the agent's last
message) and `exitCode`.

## Why Dopamine does not use it

1. **The launched agent cannot be restricted.** Claude Code gets only a permission mode. Codex gets only a
   sandbox flag (`apps/node/src/features/agents/services/dispatchActions.ts:72`). No tool allowlist, settings
   file or hook is passed. So Dopamine could not limit the agent's tools or check its shell commands.
2. **Leaving out `mode` can mean no permission checks.** The machine's autonomy setting then decides, and
   `full-auto` means `bypass` (`dispatchActions.ts:170`).
3. **An unattended job cannot start one.** Starting a session needs the owner to have confirmed who they are
   within the last few minutes (`requireStepUp`, `apps/node/src/core/http.ts:185`; the window is at most 10
   minutes, `apps/node/src/core/auth.ts:28`). No service token for an automated local caller was found. Sara's
   permission policy can also ask for a confirmation before a dispatch.
4. **There is no time limit on a session.** No per-dispatch timeout was found.

Sara's README still says "Phase 0" (`README.md:13`). The code is ahead of it.

## What Sara needs first

1. Pass a tool allowlist and a settings file (with hooks) through to the launched CLI. Refuse `bypass` for a
   caller that asks for a restricted run.
2. A service token with a narrow scope, so an unattended local caller can dispatch without step-up.
3. A per-dispatch timeout, and a stop that kills the whole process group.

## The adapter Dopamine would add then

```ts
createSaraImplementer(o: { baseUrl: string; token: string }): ImplementerPort
```

It would always send `mode: "accept-edits"` with the proposal's worktree as `cwd` (and no `repo`, so Sara does
not make a second worktree). It would poll `GET /api/agents/dispatches/:id` until the session ends, and call
stop when the job's `timeoutMs` passes. The rules around it stay the same: the Proposal Agent runs the tests
itself and opens a draft pull request.
