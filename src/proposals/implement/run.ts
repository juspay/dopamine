import type { AuditEvent, Policy } from "../policy.js";
import { levelFor } from "../policy.js";
import type { RepoProfile } from "../profile.js";
import { redactSecrets } from "../redact.js";
import { currentState } from "../store.js";
import type { Decision, Proposal } from "../types.js";
import { assertMayImplement } from "./guards.js";
import type { ImplementerPort, ImplementResult } from "./port.js";
import type { CheckoutState } from "./worktree.js";

/** What the job did with a proposal, so an approval is acted on once and never again without a new approval. */
export interface ImplementationRecord {
  state: "implementing" | "pr-open" | "failed";
  at: string;
  /** `at` of the approval this run acted on. */
  approvedAt: string;
  url?: string;
  reason?: string;
}

export interface TestEvidence {
  command: string;
  passed: boolean;
  log: string;
}

export interface RepoTarget {
  /** The owner's local checkout, from the policy file. */
  repoPath: string;
  profile: RepoProfile;
}

export interface ImplementDeps {
  now: () => Date;
  policy: Policy;
  proposals: Record<string, Proposal>;
  /** Read again before every job, so a rejection given while the job runs is honoured. */
  loadDecisions: () => Promise<Decision[]>;
  records: {
    load: () => Promise<Record<string, ImplementationRecord>>;
    save: (r: Record<string, ImplementationRecord>) => Promise<void>;
  };
  implementer: ImplementerPort;
  /** Throws when the repo cannot be built here (no local checkout, no test command, unsupported host). */
  target: (project: string) => Promise<RepoTarget>;
  worktree: {
    create: (i: {
      repoPath: string;
      proposalId: string;
      baseBranch: string;
    }) => Promise<{ path: string; branch: string }>;
    close: (path: string) => Promise<void>;
    /** The worktree an earlier attempt left behind, or null. */
    leftover: (i: { repoPath: string; proposalId: string }) => string | null;
    state: (path: string) => Promise<CheckoutState>;
  };
  /** Runs the repo's own test command. The agent's claim that tests pass is never enough. */
  runTests: (worktree: string, profile: RepoProfile) => Promise<TestEvidence>;
  openPr: (i: {
    proposal: Proposal;
    branch: string;
    worktree: string;
    tests: { command: string; passed: boolean };
    /** The commit the tests ran on. Nothing else may be published. */
    testedHead: string;
  }) => Promise<{ url: string }>;
  writeReport: (proposalId: string, markdown: string) => Promise<void>;
  killSwitch: () => boolean;
  audit: (e: AuditEvent) => Promise<void>;
  log: (line: string) => void;
  maxJobs: number;
  budgetTokens: number;
  timeoutMs: number;
}

export interface ImplementSummary {
  ran: number;
  opened: string[];
  failed: string[];
  skipped: { id: string; reason: string }[];
  stoppedBy: "done" | "kill-switch" | "max-jobs";
}

const REASON_MAX = 500;
const LOG_TAIL = 20_000;

function message(err: unknown): string {
  return redactSecrets(err instanceof Error ? err.message : String(err)).slice(0, REASON_MAX);
}

function approvedAt(p: Proposal, decisions: Decision[]): string {
  const mine = decisions.filter((d) => d.proposalId === p.id && d.decision === "approve").map((d) => d.at);
  return mine.reduce((a, b) => (Date.parse(b) >= Date.parse(a) ? b : a), mine[0] ?? "");
}

/** Why this proposal must not be built now, or null. Pure, so the dry run and the real run cannot disagree. */
export function skipReason(
  p: Proposal,
  i: { policy: Policy; decisions: Decision[]; record: ImplementationRecord | undefined; now: Date },
): string | null {
  try {
    assertMayImplement({
      proposal: p,
      state: currentState(p, i.decisions, i.now),
      level: levelFor(i.policy, p.project),
      killSwitch: false,
    });
  } catch (err) {
    return message(err);
  }
  const r = i.record;
  if (!r) return null;
  if (r.state === "pr-open") return "a pull request was already opened for it";
  // A record still "implementing" is a run that died. Its worktree is kept, so it needs the owner as well.
  if (Date.parse(approvedAt(p, i.decisions)) > Date.parse(r.at)) return null;
  return r.state === "failed"
    ? "an earlier attempt failed: approve it again to retry"
    : "an earlier attempt was interrupted: approve it again to retry";
}

/** Proposals the owner approved, oldest first. Everything else is not a candidate and is not reported. */
export function approvedProposals(proposals: Record<string, Proposal>, decisions: Decision[], now: Date): Proposal[] {
  return Object.values(proposals)
    .filter((p) => currentState(p, decisions, now) === "approved")
    .sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt) || a.id.localeCompare(b.id));
}

/** A fence longer than any run of backticks inside, so untrusted text cannot close it. */
function fenced(text: string): string {
  const longest = Math.max(2, ...(text.match(/`+/g) ?? []).map((m) => m.length));
  const fence = "`".repeat(longest + 1);
  return `${fence}text\n${text}\n${fence}`;
}

export function reportMarkdown(i: {
  proposal: Proposal;
  at: string;
  reason: string;
  worktree?: string;
  result?: ImplementResult;
  tests?: TestEvidence;
}): string {
  const tail = (s: string) => redactSecrets(s).slice(-LOG_TAIL);
  const oneLine = (s: string) => redactSecrets(s).replace(/\s+/g, " ").trim();
  return [
    `# Not built: ${oneLine(i.proposal.title)}`,
    "",
    `- Proposal: ${oneLine(i.proposal.id)}`,
    `- Project: ${oneLine(i.proposal.project)}`,
    `- When: ${i.at}`,
    `- Why it stopped: ${oneLine(i.reason)}`,
    `- Worktree kept for inspection: ${i.worktree ?? "none was made"}`,
    `- Tests: ${i.tests ? `${oneLine(i.tests.command)} ${i.tests.passed ? "passed" : "failed"}` : "not run"}`,
    ...(i.result ? ["", "## What the agent said", "", fenced(tail(i.result.summary))] : []),
    ...(i.tests ? ["", "## Test output (end)", "", fenced(tail(i.tests.log))] : []),
    ...(i.result ? ["", "## Agent log (end)", "", fenced(tail(i.result.log))] : []),
    "",
  ].join("\n");
}

/** Build approved proposals one at a time, each ending as one pull request or one report. Never merges. */
export async function runImplementations(d: ImplementDeps): Promise<ImplementSummary> {
  const out: ImplementSummary = { ran: 0, opened: [], failed: [], skipped: [], stoppedBy: "done" };
  const queue = approvedProposals(d.proposals, await d.loadDecisions(), d.now());

  for (const p of queue) {
    if (d.killSwitch()) return { ...out, stoppedBy: "kill-switch" };
    const decisions = await d.loadDecisions();
    const records = await d.records.load();
    const reason = skipReason(p, {
      policy: d.policy,
      decisions,
      record: Object.hasOwn(records, p.id) ? records[p.id] : undefined,
      now: d.now(),
    });
    if (reason) {
      out.skipped.push({ id: p.id, reason });
      continue;
    }
    if (out.ran >= d.maxJobs) return { ...out, stoppedBy: "max-jobs" };

    let target: RepoTarget;
    try {
      target = await d.target(p.project);
      const kept = d.worktree.leftover({ repoPath: target.repoPath, proposalId: p.id });
      // Checked before anything is recorded, so the approval and the first report are not used up.
      if (kept)
        throw new Error(`an earlier attempt is still in ${kept}: close it with workforge close, then run again`);
    } catch (err) {
      out.skipped.push({ id: p.id, reason: message(err) });
      continue;
    }
    out.ran++;
    const url = await buildOne(d, p, target, approvedAt(p, decisions));
    if (url) out.opened.push(url);
    else out.failed.push(p.id);
  }
  return out;
}

/** One proposal, start to end. Returns the pull request URL, or null after recording the failure. */
async function buildOne(d: ImplementDeps, p: Proposal, target: RepoTarget, approved: string): Promise<string | null> {
  const record = async (r: Omit<ImplementationRecord, "at" | "approvedAt">): Promise<void> => {
    const all = await d.records.load();
    await d.records.save({ ...all, [p.id]: { ...r, at: d.now().toISOString(), approvedAt: approved } });
  };
  const note = (kind: string, detail: string) =>
    d.audit({ at: d.now().toISOString(), kind, project: p.project, proposalId: p.id, detail });

  let worktree: { path: string; branch: string } | undefined;
  let result: ImplementResult | undefined;
  let tests: TestEvidence | undefined;
  let url: string;
  try {
    // Written before any work, so a crash leaves a mark and the same approval is not run twice.
    await record({ state: "implementing" });
    await note("implement-start", d.implementer.name);
    d.log(`building ${p.id} for ${p.project}`);
    worktree = await d.worktree.create({
      repoPath: target.repoPath,
      proposalId: p.id,
      baseBranch: target.profile.defaultBranch,
    });
    result = await d.implementer.run({
      proposal: p,
      profile: target.profile,
      worktree: worktree.path,
      branch: worktree.branch,
      budgetTokens: d.budgetTokens,
      timeoutMs: d.timeoutMs,
    });
    if (result.status !== "done") throw new Error(`the agent ended as ${result.status}: ${result.summary}`);
    if (d.killSwitch()) throw new Error("the kill switch was turned on: nothing was pushed");
    const before = await d.worktree.state(worktree.path);
    const loose = [...before.changed, ...before.untracked];
    if (loose.length > 0) throw new Error(`the agent left changes it did not commit: ${loose.slice(0, 10).join(", ")}`);
    tests = await d.runTests(worktree.path, target.profile);
    if (!tests.passed) throw new Error("the repo's tests do not pass on the agent's change");
    const after = await d.worktree.state(worktree.path);
    if (after.head !== before.head || after.changed.length > 0) {
      throw new Error("the test run changed the commit or its files: what was tested is not what would be published");
    }
    // Tests can take long: look at the switch once more, just before the only step that leaves this machine.
    if (d.killSwitch()) throw new Error("the kill switch was turned on: nothing was pushed");
    ({ url } = await d.openPr({
      proposal: p,
      branch: worktree.branch,
      worktree: worktree.path,
      tests: { command: tests.command, passed: tests.passed },
      testedHead: before.head,
    }));
  } catch (err) {
    const reason = message(err);
    d.log(`failed ${p.id}: ${reason}`);
    const at = d.now().toISOString();
    const saved = await Promise.allSettled([
      record({ state: "failed", reason }),
      note("implement-failed", reason),
      d.writeReport(p.id, reportMarkdown({ proposal: p, at, reason, worktree: worktree?.path, result, tests })),
    ]);
    for (const s of saved) if (s.status === "rejected") d.log(`could not record the failure: ${message(s.reason)}`);
    return null;
  }

  // The pull request exists from here on: nothing below may turn it into a failure.
  d.log(`opened ${url} for ${p.id}`);
  const after = await Promise.allSettled([
    record({ state: "pr-open", url }),
    note("implement-pr-open", url),
    d.worktree.close(worktree.path),
  ]);
  for (const s of after) if (s.status === "rejected") d.log(`after opening the pull request: ${message(s.reason)}`);
  return url;
}
