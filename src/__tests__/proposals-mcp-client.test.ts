import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { openMcp, redact, type McpToolClient } from "../proposals/mcp-client.js";

const FIXTURE = path.resolve(import.meta.dirname, "fixtures/fake-mcp-server.mjs");
// Each test boots a child node process; under full-suite load that can exceed the 5 s default.
vi.setConfig({ testTimeout: 40000, hookTimeout: 40000 });

const open: McpToolClient[] = [];

async function start(env: Record<string, string> = {}): Promise<McpToolClient> {
  const c = await openMcp({ command: process.execPath, args: [FIXTURE], env, startupTimeoutMs: 30000 });
  open.push(c);
  return c;
}

afterEach(async () => {
  await Promise.all(open.splice(0).map((c) => c.close()));
});

describe("openMcp", () => {
  it("lists the tools", async () => {
    const c = await start();
    expect(await c.listTools()).toEqual(expect.arrayContaining(["echo", "fail"]));
  });

  it("returns parsed JSON text, else the raw string", async () => {
    const c = await start();
    expect(await c.call("echo", { x: 1 })).toEqual({ x: 1 });
    expect(await c.call("plain", {})).toBe("a,b\n1,2");
  });

  it("passes spec.env to the server", async () => {
    const c = await start({ FAKE_VAR: "hello-env" });
    expect(await c.call("env", { name: "FAKE_VAR" })).toBe("hello-env");
  });

  it("throws on an error result, with the secret redacted", async () => {
    const c = await start({ FAKE_MCP_SECRET: "SECRETVALUE123" });
    const err = await c.call("fail", {}).catch((e: unknown) => e as Error);
    expect(err).toBeInstanceOf(Error);
    expect((err as Error).message).toContain("boom");
    expect((err as Error).message).not.toContain("SECRETVALUE123");
  });

  it("times out naming the command, without leaking the secret", async () => {
    const err = await openMcp({
      command: process.execPath,
      args: [FIXTURE],
      env: { FAKE_MCP_MODE: "silent", FAKE_MCP_SECRET: "SECRETVALUE123" },
      startupTimeoutMs: 6000,
    }).catch((e: unknown) => e as Error);
    expect(err).toBeInstanceOf(Error);
    const msg = (err as Error).message;
    expect(msg).toContain(process.execPath);
    expect(msg).toContain("6000");
    expect(msg).not.toContain("SECRETVALUE123");
  }, 20000);
});

describe("openMcp failure modes", () => {
  it("times out a call that never answers, naming the tool", async () => {
    const c = await openMcp({
      command: process.execPath,
      args: [FIXTURE],
      env: {},
      startupTimeoutMs: 30000,
      callTimeoutMs: 500,
    });
    open.push(c);
    const err = await c.call("hang", {}).catch((e: unknown) => e as Error);
    expect(err).toBeInstanceOf(Error);
    expect((err as Error).message).toContain("hang");
    expect((err as Error).message).toContain("500");
  });

  it("words a spawn failure as such, not as a timeout, and redacts the command", async () => {
    const err = await openMcp({
      command: "/nonexistent/SECRETVALUE123",
      args: [],
      env: { FAKE_MCP_SECRET: "SECRETVALUE123" },
      startupTimeoutMs: 30000,
    }).catch((e: unknown) => e as Error);
    const msg = (err as Error).message;
    expect(msg).toContain("failed to start or initialize");
    expect(msg).toContain("ENOENT");
    expect(msg).not.toContain("timed out");
    expect(msg).not.toContain("SECRETVALUE123");
  });

  it("redacts a secret that straddles the stderr tail cut", async () => {
    const secret = "QWZXPLMKJHGFDS";
    const err = await openMcp({
      command: process.execPath,
      args: [FIXTURE],
      env: { FAKE_MCP_MODE: "noisy", FAKE_MCP_SECRET: secret },
      startupTimeoutMs: 30000,
    }).catch((e: unknown) => e as Error);
    const msg = (err as Error).message;
    expect(msg).toContain("yyyyyyyy");
    for (let i = 0; i + 4 <= secret.length; i++) {
      expect(msg).not.toContain(secret.slice(i, i + 4));
    }
  }, 20000);

  it("close() twice is a no-op", async () => {
    const c = await start();
    await c.close();
    await expect(c.close()).resolves.toBeUndefined();
  });

  it("rejects a call when the server exits mid-call", async () => {
    const c = await start({ FAKE_MCP_MODE: "exit-on-call" });
    await expect(c.call("die", {})).rejects.toThrow();
  });

  it("close() while a call is pending rejects that call", async () => {
    const c = await start();
    const pending = c.call("hang", {}).catch((e: unknown) => e as Error);
    await new Promise((r) => setTimeout(r, 300));
    await c.close();
    expect(await pending).toBeInstanceOf(Error);
  });
});

describe("redact", () => {
  it("removes secrets", () => {
    expect(redact("a SECRETVAL b", ["SECRETVAL"])).not.toContain("SECRETVAL");
    expect(redact("a SECRETVAL b", ["SECRETVAL"])).toContain("[redacted]");
  });
  it("ignores empty and short secrets", () => {
    expect(redact("true x", ["", "true"])).toBe("true x");
  });
});
