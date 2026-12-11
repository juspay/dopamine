import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import { z } from "zod";
import { CONFIG } from "../pipeline/config.js";
import { redactSecrets } from "./redact.js";
import { type ProposalLevel, ProposalLevelSchema } from "./types.js";
import { firstIssue } from "./zod-issue.js";

const POLICY_NAME = path.basename(CONFIG.PROPOSALS.POLICY_FILE);

const RepoPolicySchema = z.object({
  level: ProposalLevelSchema.default("propose"),
  remote: z.enum(["github", "bitbucket"]),
  source: z
    .object({ path: z.string().optional(), cloneUrl: z.string().optional() })
    .refine((s) => Boolean(s.path || s.cloneUrl), { message: "source needs a path or a cloneUrl" }),
  defaultBranch: z.string().min(1),
});

export const PolicySchema = z.object({
  repos: z.record(z.string(), RepoPolicySchema).default({}),
  implementer: z.enum(["claude-code", "codex", "sara"]).default("claude-code"),
  dailyTokenBudget: z
    .number()
    .int()
    .min(50_000, "dailyTokenBudget must be at least 50000: a single grounding call can use that much")
    .default(2_000_000),
  authorPatterns: z.array(z.string()).default([]),
  /** GitHub logins whose pull requests count as the owner's; empty means the `gh` login. */
  githubLogins: z.array(z.string().regex(/^[A-Za-z0-9-]{1,39}$/)).default([]),
  /** Repos never proposed for the registry: basename, `owner/name` or full name, case-insensitive. */
  ignoreRepos: z.array(z.string()).default([]),
  protectedBranches: z.array(z.string()).default(["main", "master", "release"]),
});
export type Policy = z.infer<typeof PolicySchema>;

/**
 * Load and validate proposals.policy.json through an injected reader. A missing
 * file yields the empty policy (every repo off); any other problem throws a
 * message naming the file so a bad policy never silently widens what the agent may touch.
 */
export function loadPolicy(readFile: () => string): Policy {
  let raw: string;
  try {
    raw = readFile();
  } catch (err) {
    if (err instanceof Error && (err as NodeJS.ErrnoException).code === "ENOENT") return PolicySchema.parse({});
    throw new Error(`cannot read ${POLICY_NAME}: ${err instanceof Error ? err.message : String(err)}`);
  }
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch (err) {
    throw new Error(`${POLICY_NAME} is not valid JSON: ${err instanceof Error ? err.message : String(err)}`);
  }
  const parsed = PolicySchema.safeParse(json);
  if (!parsed.success) {
    throw new Error(`${POLICY_NAME} is invalid ${firstIssue(parsed.error)}`);
  }
  return parsed.data;
}

export function levelFor(policy: Policy, project: string): ProposalLevel {
  return Object.hasOwn(policy.repos, project) ? policy.repos[project].level : "off";
}

/**
 * True when the owner has created the stop file. Fails closed: only a definite
 * "does not exist" turns the switch off; any other error counts as on.
 */
export function killSwitchOn(stopFile: string = CONFIG.PROPOSALS.KILL_SWITCH): boolean {
  try {
    fs.statSync(stopFile);
    return true;
  } catch (err) {
    return !(err instanceof Error && (err as NodeJS.ErrnoException).code === "ENOENT");
  }
}

/** Only these fields are ever written; there is no env field. */
export interface AuditEvent {
  at: string;
  kind: string;
  project?: string;
  proposalId?: string;
  detail?: string;
}

const DETAIL_MAX = 500;
/**
 * Best-effort scrub: caps length, replaces values of secret-looking env vars
 * (at least 8 chars) and common token shapes with [redacted]. It cannot catch
 * a secret in an unknown shape, so callers should still not log secrets.
 */
export function sanitizeDetail(detail: string, env: NodeJS.ProcessEnv = process.env): string {
  const out = redactSecrets(detail, { env });
  return out.length > DETAIL_MAX ? `${out.slice(0, DETAIL_MAX)}...[truncated]` : out;
}

/** Append one JSON line with only the known fields, detail scrubbed. The single writer is the proposal job. */
export async function audit(event: AuditEvent, file: string = CONFIG.STATE.PROPOSAL_AUDIT): Promise<void> {
  await fsp.mkdir(path.dirname(file), { recursive: true });
  const line: AuditEvent = {
    at: event.at,
    kind: event.kind,
    project: event.project,
    proposalId: event.proposalId,
    detail: event.detail === undefined ? undefined : sanitizeDetail(event.detail),
  };
  await fsp.appendFile(file, `${JSON.stringify(line)}\n`);
}
