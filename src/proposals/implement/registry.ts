import { createClaudeCodeImplementer } from "./claude-code.js";
import { createCodexImplementer } from "./codex.js";
import type { ImplementerPort } from "./port.js";

export function getImplementer(name: ImplementerPort["name"], env: NodeJS.ProcessEnv = process.env): ImplementerPort {
  switch (name) {
    case "claude-code":
      return createClaudeCodeImplementer({ env });
    case "codex":
      if (env.PROPOSALS_ALLOW_CODEX !== "1") {
        throw new Error(
          "codex adapter is off: it has no per-command guard, only Codex's own sandbox. Set PROPOSALS_ALLOW_CODEX=1 to accept that, or use claude-code.",
        );
      }
      return createCodexImplementer({ env });
    case "sara":
      throw new Error("sara adapter not available: see docs/proposals-sara-adapter.md");
    default:
      throw new Error("unknown implementer");
  }
}
