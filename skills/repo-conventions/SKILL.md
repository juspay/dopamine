---
name: repo-conventions
description: The rules for reviewing dopamine pull requests: what to focus on, what CI already covers, and the criteria that block a merge. Load before judging any change.
---

# Reviewing dopamine

CLAUDE.md and CONTRIBUTING.md at the repository root are the authoritative ruleset. Read them first.

## What CI already checks (do not repeat it)

- TypeScript compilation (`tsc --noEmit`), lint and the test suite.
- Spend your effort on what static analysis cannot catch: logic and correctness bugs, security, broken pipeline contracts, missing error handling, missing tests for new behaviour, and risky data handling.

Be specific. Every comment names the file and line, the concrete risk, and a fix where useful. Anything that is not a blocking criterion is an advisory comment.

## Focus areas, most important first

1. **Security (CRITICAL)**: hardcoded keys, tokens, credentials or service-account JSON; secrets in logs or pipeline output; path traversal or unsafe file writes (videos, thumbnails, knowledge base); `exec`/`eval` and shell injection (`execa`); personal data from video metadata or knowledge-base content.
2. **Pipeline correctness (MAJOR)**: items silently dropped in collection or acquisition; wrong source routing; frame or thumbnail logic that corrupts knowledge-base entries; Zod schema changes that break existing data; runner wiring that leaves a lane disconnected; account tagging (`source:id`) lost when items merge.
3. **Type safety and errors (MAJOR)**: no `any`, `as any` or `@ts-ignore` hiding a real problem; unhandled rejections and races in async steps; null edge cases in external API responses; errors must propagate or be logged, never swallowed.
4. **Performance (MINOR)**: re-downloading or re-processing acquired content; unbounded concurrency or missing rate limits for Vertex/Gemini; whole videos held in memory instead of streamed.
5. **Testing (MINOR)**: new steps and agents have vitest tests; schema changes are covered.

Ignore generated or data paths: lockfiles, `dist/`, `dashboard/_app/`, `knowledge_base/`, `videos/`, `logs/`, `sandbox/`, `*.min.js`, `*.map`, `*.svg`.

## Blocking criteria

The verdict is BLOCKED only when one of these holds:

- A hardcoded secret, API key, token, credential or service-account JSON is committed.
- A CRITICAL security vulnerability (injection, credential leak, path traversal, personal-data exposure).
- A change silently drops pipeline items with no explicit skip or error log.
- Three or more MAJOR issues in the same pull request.

Otherwise the verdict is OK, even when you leave comments.
