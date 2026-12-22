/**
 * The Codex implementer. Weaker than Claude Code, and refused unless the owner opts in (see registry.ts):
 * Codex has no per-command hook here, so `denyCommand` is NOT enforced. Its only control is Codex's own
 * OS sandbox (`workspace-write`: writes confined to the workspace and temp folders, no network). That
 * does not stop reads outside the worktree, or `git push`-like commands from being attempted. The token
 * budget is checked only when Codex reports usage, which is at the end of a turn.
 */
import { readFile } from "node:fs/promises";
import path from "node:path";
import type { ImplementerPort, ImplementJob, ImplementResult } from "./port.js";
import {
  buildImplementPrompt,
  childEnv,
  count,
  failedResult,
  type ImplementerDeps,
  jobProblem,
  parseEvent,
  runAgent,
  toResult,
  withTempDir,
} from "./spawn-agent.js";

const AUTH_ENV = ["OPENAI_API_KEY", "CODEX_HOME"];

/** Follows the JSONL events: the last message, the token budget and whether the turn finished. */
function readStream(budgetTokens: number) {
  const state = { message: "", completed: false, error: "" };

  function item(v: unknown): void {
    const i = v as { type?: unknown; text?: unknown } | undefined;
    if (i?.type === "agent_message" && typeof i.text === "string") state.message = i.text;
  }

  function failed(event: Record<string, unknown>): void {
    const e = (event.error ?? event) as { message?: unknown };
    state.error = `codex reported ${String(event.type)}: ${String(e.message ?? "")}`;
    if (event.type === "turn.failed") state.completed = false;
  }

  return {
    state,
    onLine(line: string, stop: (reason: string) => void): void {
      const event = parseEvent(line);
      if (!event) return;
      if (event.type === "item.completed") item(event.item);
      else if (event.type === "turn.failed" || event.type === "error") failed(event);
      else if (event.type === "turn.completed") {
        state.completed = true;
        const u = (event.usage ?? {}) as Record<string, unknown>;
        const used = count(u.input_tokens) - count(u.cached_input_tokens) + count(u.output_tokens);
        if (used > budgetTokens) stop(`budget exceeded (${budgetTokens} tokens)`);
      }
    },
  };
}

export function createCodexImplementer(deps: ImplementerDeps = {}): ImplementerPort {
  async function start(job: ImplementJob, dir: string): Promise<ImplementResult> {
    const lastFile = path.join(dir, "last-message.txt");
    const args = [
      "exec",
      "--sandbox",
      "workspace-write",
      "--cd",
      job.worktree,
      "--json",
      "--ephemeral",
      "--ignore-user-config",
      // Execpolicy rules can let a command run outside the sandbox.
      "--ignore-rules",
      "-o",
      lastFile,
      buildImplementPrompt(job),
    ];

    const stream = readStream(job.budgetTokens);
    const source = deps.env ?? process.env;
    const env = childEnv(source, AUTH_ENV);
    const run = await runAgent({
      bin: "codex",
      args,
      cwd: job.worktree,
      env,
      timeoutMs: job.timeoutMs,
      killGraceMs: deps.killGraceMs,
      onLine: stream.onLine,
    });

    const { message, completed, error } = stream.state;
    const last = (await readFile(lastFile, "utf8").catch(() => "")) || message;
    const outcome = completed ? { final: last } : { error: error || `no result from codex (exit ${run.code})` };
    return toResult("codex", run, outcome, { env: source, values: [env.OPENAI_API_KEY ?? ""] });
  }

  return {
    name: "codex",
    async run(job) {
      const problem = jobProblem(job);
      if (problem) return failedResult(problem);
      return withTempDir(deps, job.worktree, (dir) => start(job, dir));
    },
  };
}
