import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { ErrorCode } from "@modelcontextprotocol/sdk/types.js";
import { redactSecrets } from "./redact.js";

export interface McpToolClient {
  listTools(): Promise<string[]>;
  call(name: string, args: Record<string, unknown>): Promise<unknown>;
  close(): Promise<void>;
}

export interface McpSpec {
  command: string;
  args: string[];
  env: Record<string, string>;
  startupTimeoutMs?: number;
  callTimeoutMs?: number;
}

const DEFAULT_STARTUP_TIMEOUT_MS = 90_000;
const DEFAULT_CALL_TIMEOUT_MS = 120_000;
const STDERR_BUFFER_CHARS = 100_000;
const MIN_SECRET_LENGTH = 8;
const STDERR_TAIL_CHARS = 2000;

export function redact(text: string, secrets: string[]): string {
  return redactSecrets(text, { secrets });
}

function secretsOf(env: Record<string, string>): string[] {
  return Object.values(env).filter((v) => v.length >= MIN_SECRET_LENGTH);
}

function parseText(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

function errMessage(e: unknown): string {
  return e instanceof Error ? e.message : String(e);
}

function isTimeout(e: unknown): boolean {
  return typeof e === "object" && e !== null && "code" in e && e.code === ErrorCode.RequestTimeout;
}

export async function openMcp(spec: McpSpec): Promise<McpToolClient> {
  const secrets = secretsOf(spec.env);
  const timeoutMs = spec.startupTimeoutMs ?? DEFAULT_STARTUP_TIMEOUT_MS;
  const callTimeoutMs = spec.callTimeoutMs ?? DEFAULT_CALL_TIMEOUT_MS;
  const transport = new StdioClientTransport({
    command: spec.command,
    args: spec.args,
    env: spec.env,
    stderr: "pipe",
  });
  let stderrTail = "";
  transport.stderr?.on("data", (chunk: Buffer) => {
    stderrTail = (stderrTail + chunk.toString("utf8")).slice(-STDERR_BUFFER_CHARS);
  });
  const client = new Client({ name: "dopamine-proposals", version: "1.0.0" });

  try {
    await client.connect(transport, { timeout: timeoutMs });
  } catch (e) {
    await transport.close().catch(() => undefined);
    const reason = isTimeout(e) ? `timed out after ${timeoutMs} ms` : errMessage(e);
    const tail = redact(stderrTail, secrets).slice(-STDERR_TAIL_CHARS);
    const detail = `MCP server "${spec.command}" failed to start or initialize (${reason})\nstderr tail:\n${tail}`;
    throw new Error(redact(detail, secrets));
  }

  let closed = false;
  return {
    async listTools() {
      const res = await client.listTools();
      return res.tools.map((t) => t.name);
    },
    async call(name, args) {
      let res: Awaited<ReturnType<typeof client.callTool>>;
      try {
        res = await client.callTool({ name, arguments: args }, undefined, { timeout: callTimeoutMs });
      } catch (e) {
        const reason = isTimeout(e) ? `timed out after ${callTimeoutMs} ms` : errMessage(e);
        throw new Error(redact(`MCP tool ${name} failed: ${reason}`, secrets));
      }
      const content = Array.isArray(res.content) ? res.content : [];
      const first = content[0];
      const text = first && first.type === "text" && typeof first.text === "string" ? first.text : undefined;
      if (res.isError) {
        throw new Error(redact(`MCP tool ${name} returned an error: ${text ?? "(no text)"}`, secrets));
      }
      return text === undefined ? null : parseText(text);
    },
    async close() {
      if (closed) return;
      closed = true;
      await client.close().catch(() => undefined);
      await transport.close().catch(() => undefined);
    },
  };
}
