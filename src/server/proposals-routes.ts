import path from "node:path";
import express, { type Express, type NextFunction, type Request, type RequestHandler, type Response } from "express";
import { z } from "zod";
import { isHiddenChar } from "../proposals/grounding.js";
import { drainProgress, type ProgressPaths } from "../proposals/progress.js";
import { redactSecrets } from "../proposals/redact.js";
import { appendDecision, currentState, loadDecisions, loadProposals, type StorePaths } from "../proposals/store.js";

export const PROPOSAL_ID_RE = /^[A-Za-z0-9_.:-]{1,200}$/;
const MAX_REASON = 500;
const MIN_REJECT_REASON = 3;

const codePoints = (s: string): number => Array.from(s).length;

/** Hidden, control and bidi characters out (tab and newline survive to become spaces), whitespace collapsed, then trimmed. */
function cleanReason(s: string): string {
  return Array.from(s)
    .filter((ch) => !isHiddenChar(ch, "\t\n\r"))
    .join("")
    .replace(/\s+/g, " ")
    .trim();
}

const DecisionBodySchema = z
  .object({
    decision: z.enum(["approve", "reject", "defer"]),
    reason: z
      .string()
      .transform(cleanReason)
      .refine((r) => codePoints(r) <= MAX_REASON, { message: `reason is longer than ${MAX_REASON} characters` })
      .optional(),
  })
  .strict()
  .superRefine((b, ctx) => {
    if (b.decision === "reject" && codePoints(b.reason ?? "") < MIN_REJECT_REASON) {
      ctx.addIssue({
        code: "custom",
        path: ["reason"],
        message: `a reject needs a reason of at least ${MIN_REJECT_REASON} characters`,
      });
    }
  });

function hostnameOf(host: string): string {
  const h = host.trim().toLowerCase();
  if (h.startsWith("[")) return h.slice(0, h.indexOf("]") + 1);
  const i = h.indexOf(":");
  return i < 0 ? h : h.slice(0, i);
}

/** Hostnames the server may be reached by: loopback, DASHBOARD_HOST and DASHBOARD_ALLOWED_HOSTS. Read per request. */
function allowedHosts(): Set<string> {
  const extra = [process.env.DASHBOARD_HOST ?? "", ...(process.env.DASHBOARD_ALLOWED_HOSTS ?? "").split(",")];
  return new Set(["localhost", "127.0.0.1", "[::1]", ...extra.map(hostnameOf).filter(Boolean)]);
}

/**
 * Guards every proposals route against DNS rebinding (a foreign page that re-resolves to this machine): the Host
 * header must be an allowed name, and a PUT must be same-origin when it names an Origin. There is no auth.
 */
export function proposalsGuard(req: Request, res: Response, next: NextFunction): void {
  const host = req.headers.host;
  if (typeof host !== "string" || !allowedHosts().has(hostnameOf(host))) {
    res.status(403).json({ error: "forbidden host" });
    return;
  }
  if (req.method === "PUT") {
    const origin = req.headers.origin;
    if (origin !== undefined) {
      let originHost = "";
      try {
        originHost = new URL(origin).host.toLowerCase();
      } catch {
        // an unparseable Origin (including "null") never matches
      }
      if (originHost !== host.trim().toLowerCase()) {
        res.status(403).json({ error: "forbidden origin" });
        return;
      }
    }
    if (!req.is("application/json")) {
      res.status(415).json({ error: "content type must be application/json" });
      return;
    }
  }
  next();
}

export interface ProposalRouteDeps {
  rateLimit: RequestHandler;
  /** State files; production uses CONFIG, tests pass a temp directory's paths. */
  paths?: ProgressPaths;
  now?: () => Date;
}

/** Secret-redacted, absolute paths cut to their file name, capped at 300 characters. Never a stack. */
function safeMessage(err: unknown): string {
  const text = err instanceof Error ? err.message : String(err);
  return redactSecrets(text)
    .replace(/(?:\/[\w.@+~-]+){2,}/g, (p) => path.basename(p))
    .slice(0, 300);
}

function fail(res: Response, status: number, err: unknown): void {
  res.status(status).json({ error: safeMessage(err) });
}

// One in-process queue for every decision: it makes the state read-back atomic with its own append, so each
// response reports the state right after its own decision. (appendDecision already serialises the file write.)
let decisionQueue: Promise<unknown> = Promise.resolve();
function enqueue<T>(fn: () => Promise<T>): Promise<T> {
  const run = decisionQueue.then(fn, fn);
  decisionQueue = run.catch(() => {});
  return run;
}

export function registerProposalRoutes(app: Express, deps: ProposalRouteDeps): void {
  const { rateLimit } = deps;
  const now = deps.now ?? (() => new Date());
  const store: StorePaths | undefined = deps.paths;

  app.get("/api/proposals", proposalsGuard, rateLimit, async (_req, res) => {
    try {
      const [proposals, decisions] = await Promise.all([loadProposals(store), loadDecisions(store)]);
      const at = now();
      res.json(Object.values(proposals).map((p) => ({ ...p, state: currentState(p, decisions, at) })));
    } catch (err) {
      fail(res, 500, err);
    }
  });

  app.get("/api/proposals/progress", proposalsGuard, rateLimit, async (_req, res) => {
    try {
      res.json(await drainProgress(deps.paths, now()));
    } catch (err) {
      fail(res, 500, err);
    }
  });

  app.put(
    "/api/proposals/:id/decision",
    proposalsGuard,
    rateLimit,
    express.json({ limit: "16kb" }),
    // A malformed or oversized body is the client's mistake: answer JSON, never the default HTML error page.
    (err: unknown, _req: Request, res: Response, next: NextFunction) => {
      if (!err) return next();
      const status = (err as { status?: number }).status;
      fail(res, typeof status === "number" && status >= 400 && status < 500 ? status : 400, "invalid request body");
    },
    async (req: Request, res: Response) => {
      const id = req.params.id;
      if (typeof id !== "string" || !PROPOSAL_ID_RE.test(id)) {
        res.status(400).json({ error: "invalid proposal id" });
        return;
      }
      const body = DecisionBodySchema.safeParse(req.body);
      if (!body.success) {
        fail(res, 400, body.error.issues[0]?.message ?? "invalid body");
        return;
      }
      try {
        const result = await enqueue(async () => {
          const proposal = Object.values(await loadProposals(store)).find((p) => p.id === id);
          if (!proposal) return null;
          const at = now();
          await appendDecision(
            {
              proposalId: id,
              decision: body.data.decision,
              ...(body.data.reason ? { reason: body.data.reason } : {}),
              at: at.toISOString(),
            },
            store,
          );
          return currentState(proposal, await loadDecisions(store), at);
        });
        if (result === null) {
          res.status(404).json({ error: "unknown proposal" });
          return;
        }
        res.json({ id, decision: body.data.decision, state: result });
      } catch (err) {
        fail(res, 500, err);
      }
    },
  );
}
