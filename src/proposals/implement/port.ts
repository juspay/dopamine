import type { RepoProfile } from "../profile.js";
import type { Proposal } from "../types.js";

export interface ImplementJob {
  proposal: Proposal;
  profile: RepoProfile;
  worktree: string;
  branch: string;
  budgetTokens: number;
  timeoutMs: number;
}

export interface ImplementResult {
  status: "done" | "failed" | "blocked";
  summary: string;
  /** The agent's own claim, not evidence: re-run the repo's test command before opening a PR. */
  testsRan: boolean;
  testsPassed: boolean;
  log: string;
}

export interface ImplementerPort {
  name: "claude-code" | "codex" | "sara";
  run(job: ImplementJob): Promise<ImplementResult>;
}
