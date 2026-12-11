import type { NextFunction, Request, Response } from "express";

/** Fixed-window limiter keyed by client address. Over the limit: 429 with Retry-After. */
export function createRateLimit(o: { windowMs: number; max: number; now?: () => number }) {
  const hits = new Map<string, { count: number; resetAt: number }>();
  const clock = o.now ?? Date.now;
  return function rateLimit(req: Request, res: Response, next: NextFunction): void {
    const key = req.ip ?? "unknown";
    const now = clock();
    const entry = hits.get(key);
    if (!entry || now >= entry.resetAt) {
      hits.set(key, { count: 1, resetAt: now + o.windowMs });
      // Opportunistic sweep: without it the map grows once per distinct client
      // for the lifetime of the process.
      if (hits.size > 1000) for (const [k, v] of hits) if (now >= v.resetAt) hits.delete(k);
      next();
      return;
    }
    if (entry.count >= o.max) {
      res.setHeader("Retry-After", Math.ceil((entry.resetAt - now) / 1000));
      res.status(429).json({ error: "too many requests" });
      return;
    }
    entry.count++;
    next();
  };
}
