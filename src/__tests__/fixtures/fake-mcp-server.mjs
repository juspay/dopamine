const mode = process.env.FAKE_MCP_MODE;
const secret = process.env.FAKE_MCP_SECRET ?? "";

if (mode === "silent" || mode === "noisy") {
  if (mode === "noisy") {
    // Exit right after the write so the client fails fast instead of waiting out its timeout.
    process.stderr.write(`${"x".repeat(50)}${secret}${"y".repeat(1990)}\n`, () => process.exit(1));
  } else {
    process.stderr.write(`silent mode token=${secret}\n`);
  }
  process.stdin.on("end", () => process.exit(0));
  process.stdin.resume();
} else {
  const { McpServer } = await import("@modelcontextprotocol/sdk/server/mcp.js");
  const { StdioServerTransport } = await import("@modelcontextprotocol/sdk/server/stdio.js");
  const { z } = await import("zod");
  const server = new McpServer({ name: "fake", version: "0.0.1" });
  server.registerTool(
    "echo",
    { description: "echo args", inputSchema: { x: z.number().optional() } },
    async (args) => ({ content: [{ type: "text", text: JSON.stringify(args) }] }),
  );
  server.registerTool("env", { description: "read env", inputSchema: { name: z.string() } }, async ({ name }) => ({
    content: [{ type: "text", text: process.env[name] ?? "" }],
  }));
  server.registerTool("plain", { description: "plain text" }, async () => ({
    content: [{ type: "text", text: "a,b\n1,2" }],
  }));
  server.registerTool("fail", { description: "always fails" }, async () => ({
    isError: true,
    content: [{ type: "text", text: `boom ${secret}` }],
  }));
  server.registerTool("hang", { description: "never answers" }, () => new Promise(() => {}));
  server.registerTool("die", { description: "exits when called" }, async () => {
    if (mode === "exit-on-call") process.exit(1);
    return { content: [{ type: "text", text: "alive" }] };
  });
  await server.connect(new StdioServerTransport());
}
