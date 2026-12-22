/**
 * The implementer's Claude Code PreToolUse hook: `node guard-hook.js <worktree> <ledger> [npx tool...]`,
 * the call as JSON on stdin. Exit 0 lets the call go on; exit 2 blocks it and stderr is the reason the
 * model reads. Anything it does not understand is blocked. A crash exits 1, which Claude Code blocks only
 * because the settings set `onFailure: "block"`.
 *
 * Every call's id is appended to the ledger first, so the adapter can tell that the hook really ran.
 */
import { appendFileSync } from "node:fs";
import { denyCommand, denyPath } from "./guards.js";

const [worktree, ledger, ...npxTools] = process.argv.slice(2);

function text(v: unknown, name: string): string {
  if (typeof v !== "string" || v === "") throw new Error(`${name} is missing`);
  return v;
}

/** A glob is matched under the search folder, so it must not be able to name anything outside it. */
function globReason(glob: string, wt: string): string | null {
  if (glob.startsWith("/") || glob.includes("..")) return "a glob must be relative and may not use ..";
  return denyPath(glob, wt);
}

function judge(call: { tool_name?: unknown; tool_input?: unknown }, wt: string): string | null {
  const input = call.tool_input;
  if (typeof input !== "object" || input === null) throw new Error("tool_input is missing");
  const i = input as Record<string, unknown>;
  switch (call.tool_name) {
    case "Bash":
      return denyCommand(text(i.command, "command"), { worktree: wt, npxTools });
    case "Read":
    case "Edit":
    case "Write":
      return denyPath(text(i.file_path, "file_path"), wt);
    case "Glob":
    case "Grep": {
      const pattern = text(i.pattern, "pattern");
      const where = i.path === undefined ? null : denyPath(text(i.path, "path"), wt);
      if (where) return where;
      if (call.tool_name === "Glob") return globReason(pattern, wt);
      return i.glob === undefined ? null : globReason(text(i.glob, "glob"), wt);
    }
    default:
      return "this tool is not allowed";
  }
}

process.exitCode = 2;
try {
  const chunks: Buffer[] = [];
  for await (const chunk of process.stdin) chunks.push(chunk as Buffer);
  const call = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  appendFileSync(text(ledger, "the ledger argument"), `${String(call.tool_use_id)}\n`);
  const reason = judge(call, text(worktree, "the worktree argument"));
  if (reason === null) process.exitCode = 0;
  else process.stderr.write(`Blocked: ${reason}\n`);
} catch (err) {
  process.stderr.write(`Blocked: the guard could not check this call (${(err as Error).message})\n`);
}
