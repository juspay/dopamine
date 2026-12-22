/**
 * The Claude Code implementer (the default).
 *
 * What the agent may do is decided by the PreToolUse hook (`guard-hook.ts`), not by `--allowedTools`:
 * the six tools are allowed by name because prefix patterns such as `Bash(npm test:*)` cannot express the
 * path rule, and every call of them goes through the hook, which runs `denyCommand` or `denyPath`. Because
 * the allowlist is that wide, a hook that silently did not load would leave Bash open (`-p` ignores a bad
 * settings file without saying so). So the hook records every call, and a tool that succeeds without a
 * record stops the run. `--bare`, bypass modes and `--add-dir` are never passed.
 *
 * The whole CLI also runs under the macOS write sandbox (`claude-sandbox.ts` says which folders), so what
 * the hook cannot see, such as a test the agent wrote, still cannot write elsewhere. It does not run off
 * macOS.
 *
 * Limits: code the agent writes and then runs (tests, scripts) is not seen by the hook, and it inherits
 * the CLI's own credential variables. The token budget counts input, cache writes and output, not cache
 * reads.
 */
import { existsSync, readFileSync } from "node:fs";
import { mkdir, realpath, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { claudeWriteLimits } from "./claude-sandbox.js";
import { confineWrites } from "./os-sandbox.js";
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

const TOOLS = ["Read", "Edit", "Write", "Glob", "Grep", "Bash"];
const DENIED_TOOLS = ["WebFetch", "WebSearch", "Agent", "Task", "NotebookEdit", "Skill", "mcp__*"];
const CREDENTIALS = ["ANTHROPIC_API_KEY", "ANTHROPIC_AUTH_TOKEN", "CLAUDE_CODE_OAUTH_TOKEN"];
const AUTH_ENV = [...CREDENTIALS, "ANTHROPIC_BASE_URL", "CLAUDE_CONFIG_DIR"];
const HOOK_TIMEOUT_S = 30;

/** Tool names a repo's own test and lint commands run through npx or node_modules/.bin. */
function repoTools(job: ImplementJob): string[] {
  return [job.profile.commands.test, job.profile.commands.lint].flatMap((c) => {
    const m = /^(?:npx\s+(?:--no-install\s+)?|(?:\.\/)?node_modules\/\.bin\/)([a-z0-9][a-z0-9._-]*)/.exec(c ?? "");
    return m?.[1] ? [m[1]] : [];
  });
}

function settings(hookArgs: string[]): string {
  const hook = {
    type: "command",
    // Exec form (command plus args): no shell reads the paths.
    command: process.execPath,
    args: hookArgs,
    timeout: HOOK_TIMEOUT_S,
    // Without this a hook that is missing, crashes or times out lets the call through.
    onFailure: "block",
  };
  return JSON.stringify({ hooks: { PreToolUse: [{ matcher: "*", hooks: [hook] }] } });
}

function usageTokens(usage: unknown): number {
  const u = (usage ?? {}) as Record<string, unknown>;
  return count(u.input_tokens) + count(u.cache_creation_input_tokens) + count(u.output_tokens);
}

type Block = Record<string, unknown>;
interface Message {
  id?: unknown;
  usage?: unknown;
  content?: unknown;
}

const blocksOf = (message: Message | undefined): Block[] =>
  Array.isArray(message?.content) ? message.content.filter((b) => typeof b === "object" && b !== null) : [];

/** Follows the stream-json events: the token budget, the guard tripwire and the final result. */
function readStream(budgetTokens: number, ledger: string) {
  const spent = new Map<string, number>();
  const guarded = new Set<string>();
  let result: Record<string, unknown> | undefined;

  const overBudget = (tokens: number) => tokens > budgetTokens;

  function assistant(message: Message | undefined): boolean {
    // One message is streamed as several events that repeat its id and usage.
    const id = String(message?.id);
    spent.set(id, Math.max(spent.get(id) ?? 0, usageTokens(message?.usage)));
    for (const b of blocksOf(message)) {
      if (b.type === "tool_use" && TOOLS.includes(String(b.name))) guarded.add(String(b.id));
    }
    return overBudget([...spent.values()].reduce((a, b) => a + b, 0));
  }

  /** True when a guarded tool succeeded without the hook having recorded the call. */
  function unguarded(message: Message | undefined): boolean {
    const ran = blocksOf(message)
      .filter((b) => b.type === "tool_result" && b.is_error !== true && guarded.has(String(b.tool_use_id)))
      .map((b) => String(b.tool_use_id));
    if (ran.length === 0) return false;
    const seen = new Set(readFileSync(ledger, "utf8").split("\n"));
    return ran.some((id) => !seen.has(id));
  }

  return {
    result: () => result,
    onLine(line: string, stop: (reason: string) => void): void {
      const event = parseEvent(line);
      if (!event) return;
      const message = event.message as Message | undefined;
      const budgetReason = `budget exceeded (${budgetTokens} tokens)`;
      if (event.type === "result") {
        result = event;
        if (overBudget(usageTokens(event.usage))) stop(budgetReason);
      } else if (event.type === "assistant") {
        if (assistant(message)) stop(budgetReason);
      } else if (event.type === "user" && unguarded(message)) {
        stop("a tool ran without the guard hook");
      }
    },
  };
}

export function createClaudeCodeImplementer(deps: ImplementerDeps = {}): ImplementerPort {
  async function start(job: ImplementJob, made: string, hookScript: string): Promise<ImplementResult> {
    const dir = await realpath(made);
    const ledger = path.join(dir, "guard-ledger");
    const settingsFile = path.join(dir, "settings.json");
    await writeFile(ledger, "", { mode: 0o600 });
    await writeFile(settingsFile, settings([hookScript, job.worktree, ledger, ...repoTools(job)]), { mode: 0o600 });
    const args = [
      "-p",
      buildImplementPrompt(job),
      "--permission-mode",
      "acceptEdits",
      "--permission-prompts",
      "none",
      "--tools",
      TOOLS.join(","),
      "--allowedTools",
      TOOLS.join(","),
      "--disallowedTools",
      DENIED_TOOLS.join(","),
      "--output-format",
      "stream-json",
      "--verbose",
      "--strict-mcp-config",
      "--setting-sources",
      "",
      "--settings",
      settingsFile,
      "--no-session-persistence",
      "--disable-slash-commands",
    ];

    const stream = readStream(job.budgetTokens, ledger);

    const source = deps.env ?? process.env;
    const tmp = path.join(dir, "tmp");
    await mkdir(tmp);
    // The sandbox refuses the system temp folders and the home npm cache.
    const env: NodeJS.ProcessEnv = {
      ...childEnv(source, AUTH_ENV),
      TMPDIR: tmp,
      CLAUDE_CODE_TMPDIR: tmp,
      npm_config_cache: path.join(dir, "npm-cache"),
      // Without a terminal npx would install a missing tool without asking.
      npm_config_yes: "false",
      // The owner's own ~/.npmrc holds a publish token and is unreadable in the sandbox.
      npm_config_userconfig: path.join(dir, "npmrc"),
      // A commit may start git's clean-up in the background; stopped with the run, it leaves a lock in the shared repo.
      GIT_CONFIG_COUNT: "1",
      GIT_CONFIG_KEY_0: "maintenance.auto",
      GIT_CONFIG_VALUE_0: "false",
    };
    const confine = deps.confine ?? ((a, l) => confineWrites(a, l, deps.platform));
    let argv: string[];
    try {
      const limits = claudeWriteLimits({ worktree: job.worktree, branch: job.branch, runDir: dir, settingsFile });
      argv = confine(["claude", ...args], limits);
    } catch (err) {
      return failedResult(`could not confine claude: ${(err as Error).message}`);
    }

    const run = await runAgent({
      bin: argv[0] as string,
      args: argv.slice(1),
      cwd: job.worktree,
      env,
      timeoutMs: job.timeoutMs,
      killGraceMs: deps.killGraceMs,
      onLine: stream.onLine,
    });

    const result = stream.result();
    const outcome = !result
      ? { error: `no result from claude (exit ${run.code})` }
      : result.subtype !== "success" || result.is_error === true
        ? { error: `claude reported ${String(result.subtype)}: ${String(result.result ?? "")}` }
        : { final: String(result.result ?? "") };
    return toResult("claude", run, outcome, { env: source, values: CREDENTIALS.map((n) => env[n] ?? "") });
  }

  return {
    name: "claude-code",
    async run(job) {
      const problem = jobProblem(job);
      if (problem) return failedResult(problem);
      const hookScript = deps.hookScript ?? fileURLToPath(new URL("./guard-hook.js", import.meta.url));
      if (!existsSync(hookScript)) return failedResult("the guard hook is not built (run npm run build)");
      return withTempDir(deps, job.worktree, (dir) => start(job, dir, hookScript));
    },
  };
}
