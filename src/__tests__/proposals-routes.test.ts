import fs from "node:fs/promises";
import type { Server } from "node:http";
import http from "node:http";
import type { AddressInfo } from "node:net";
import os from "node:os";
import path from "node:path";
import express, { type RequestHandler } from "express";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { ProgressPaths } from "../proposals/progress.js";
import { saveProposals } from "../proposals/store.js";
import type { Decision, Proposal } from "../proposals/types.js";
import { PROPOSAL_ID_RE, registerProposalRoutes } from "../server/proposals-routes.js";
import { createRateLimit } from "../server/rate-limit.js";

let dir: string;
let paths: ProgressPaths;
let server: Server | undefined;
let base = "";

const proposal = (id: string, over: Partial<Proposal> = {}): Proposal => ({
  id,
  project: "Tara",
  learningIds: ["a"],
  title: `title ${id}`,
  summary: "s",
  evidenceTier: "A",
  unverifiedClaims: [],
  grounding: {
    verdict: "propose",
    reason: "r",
    citations: [{ file: "src/a.ts", line: 1, quote: "x" }],
    files: ["src/a.ts"],
    newFiles: [],
    effort: "S",
    risk: "low",
    firstPr: "do it",
  },
  score: 0.9,
  createdAt: "2026-12-01T00:00:00Z",
  repoHead: "abc",
  weekKey: "2026-W49",
  ...over,
});

const pass: RequestHandler = (_req, _res, next) => next();

async function start(rateLimit: RequestHandler = pass): Promise<void> {
  const app = express();
  registerProposalRoutes(app, { rateLimit, paths });
  const s = await new Promise<Server>((r) => {
    const x = app.listen(0, "127.0.0.1", () => r(x));
  });
  server = s;
  base = `http://127.0.0.1:${(s.address() as AddressInfo).port}`;
}

const put = (id: string, body: unknown, raw = false) =>
  fetch(`${base}/api/proposals/${id}/decision`, {
    method: "PUT",
    headers: { "content-type": "application/json" },
    body: raw ? (body as string) : JSON.stringify(body),
  });
const list = async () => (await (await fetch(`${base}/api/proposals`)).json()) as Array<Proposal & { state: string }>;
const stateOf = async (id: string) => (await list()).find((p) => p.id === id)?.state;
const decisionsOnDisk = async () => JSON.parse(await fs.readFile(paths.decisions, "utf8")) as Decision[];

beforeEach(async () => {
  dir = await fs.mkdtemp(path.join(os.tmpdir(), "proposals-routes-"));
  paths = {
    proposals: path.join(dir, "proposals.json"),
    ledger: path.join(dir, "ledger.json"),
    decisions: path.join(dir, "decisions.json"),
    archive: path.join(dir, "archive.json"),
    usage: path.join(dir, "usage.json"),
    mappings: path.join(dir, "mappings.json"),
    policy: path.join(dir, "policy.json"),
  };
});
afterEach(async () => {
  await new Promise<void>((r) => (server ? server.close(() => r()) : r()));
  server = undefined;
  await fs.rm(dir, { recursive: true, force: true });
});

describe("GET /api/proposals", () => {
  it("is an empty list when no state file exists", async () => {
    await start();
    const res = await fetch(`${base}/api/proposals`);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual([]);
  });

  it("returns each proposal as drafted with its state, and leaks no local path", async () => {
    await saveProposals({ "a::Tara": proposal("p1"), "b::Tara": proposal("p2") }, paths);
    await start();
    const out = await list();
    expect(out.map((p) => [p.id, p.state])).toEqual([
      ["p1", "drafted"],
      ["p2", "drafted"],
    ]);
    expect(JSON.stringify(out)).not.toContain(dir);
  });

  it("fails with 500 and no path or stack when the decisions file is corrupt", async () => {
    await saveProposals({ "a::Tara": proposal("p1") }, paths);
    await fs.writeFile(paths.decisions, "{not json");
    await start();
    const res = await fetch(`${base}/api/proposals`);
    expect(res.status).toBe(500);
    const text = await res.text();
    expect(text).not.toContain(dir);
    expect(text).not.toContain("    at ");
    expect(JSON.parse(text).error.length).toBeLessThanOrEqual(300);
  });
});

describe("PUT /api/proposals/:id/decision", () => {
  beforeEach(async () => {
    await saveProposals({ "a::Tara": proposal("p1"), "b::Tara": proposal("p2") }, paths);
  });

  it("approve then GET shows approved, and the response carries the new state", async () => {
    await start();
    const res = await put("p1", { decision: "approve" });
    expect(res.status).toBe(200);
    expect((await res.json()).state).toBe("approved");
    expect(await stateOf("p1")).toBe("approved");
    expect(await stateOf("p2")).toBe("drafted");
    const [d] = await decisionsOnDisk();
    expect(d).toMatchObject({ proposalId: "p1", decision: "approve" });
    expect(Number.isNaN(Date.parse(d.at))).toBe(false);
  });

  it("the latest decision wins: approve then reject reads rejected", async () => {
    await start();
    await put("p1", { decision: "approve" });
    const res = await put("p1", { decision: "reject", reason: "not for us" });
    expect((await res.json()).state).toBe("rejected");
    expect(await stateOf("p1")).toBe("rejected");
  });

  it("a defer reads deferred", async () => {
    await start();
    expect((await (await put("p1", { decision: "defer" })).json()).state).toBe("deferred");
    expect(await stateOf("p1")).toBe("deferred");
  });

  it("reject needs a reason of at least 3 characters after trimming", async () => {
    await start();
    expect((await put("p1", { decision: "reject" })).status).toBe(400);
    expect((await put("p1", { decision: "reject", reason: "ab" })).status).toBe(400);
    expect((await put("p1", { decision: "reject", reason: "     " })).status).toBe(400);
    expect((await put("p1", { decision: "reject", reason: "  abc  " })).status).toBe(200);
    expect((await decisionsOnDisk())[0].reason).toBe("abc");
  });

  it("caps the reason at 500 characters", async () => {
    await start();
    expect((await put("p1", { decision: "defer", reason: "x".repeat(501) })).status).toBe(400);
    expect((await put("p1", { decision: "defer", reason: "x".repeat(500) })).status).toBe(200);
  });

  it("rejects an id outside the allowed pattern", async () => {
    await start();
    for (const bad of ["a%20b", "a%2Fb", "a%3Bb", "x".repeat(201)]) {
      expect((await put(bad, { decision: "approve" })).status, bad).toBe(400);
    }
    expect(PROPOSAL_ID_RE.test("ok_id.1:2-3")).toBe(true);
  });

  it("answers 400 for an array-valued id param", async () => {
    const handlers: Array<(req: unknown, res: unknown) => unknown> = [];
    const fake = {
      get: () => undefined,
      put: (_p: string, ...h: Array<(req: unknown, res: unknown) => unknown>) => handlers.push(...h),
    };
    registerProposalRoutes(fake as never, { rateLimit: pass, paths });
    let status = 0;
    const res = {
      status(n: number) {
        status = n;
        return this;
      },
      json: () => undefined,
    };
    await handlers[handlers.length - 1]({ params: { id: ["p1", "p2"] }, body: { decision: "approve" } }, res);
    expect(status).toBe(400);
    await expect(fs.access(paths.decisions)).rejects.toThrow();
  });

  it("answers 404 for an unknown id and writes nothing", async () => {
    await start();
    expect((await put("nope", { decision: "approve" })).status).toBe(404);
    await expect(fs.access(paths.decisions)).rejects.toThrow();
  });

  it("rejects unknown body keys and a non-JSON body with 400", async () => {
    await start();
    expect((await put("p1", { decision: "approve", extra: 1 })).status).toBe(400);
    expect((await put("p1", { decision: "approve", proposalId: "p2" })).status).toBe(400);
    expect((await put("p1", { decision: "maybe" })).status).toBe(400);
    const res = await put("p1", "{nope", true);
    expect(res.status).toBe(400);
    const text = await res.text();
    expect(() => JSON.parse(text)).not.toThrow();
    expect(text).not.toContain("    at ");
    await expect(fs.access(paths.decisions)).rejects.toThrow();
  });

  it("stores two concurrent decisions on different proposals", async () => {
    await start();
    const [a, b] = await Promise.all([put("p1", { decision: "approve" }), put("p2", { decision: "defer" })]);
    expect([a.status, b.status]).toEqual([200, 200]);
    expect(await stateOf("p1")).toBe("approved");
    expect(await stateOf("p2")).toBe("deferred");
    expect(await decisionsOnDisk()).toHaveLength(2);
  });

  it("stores two concurrent decisions on the same proposal in order, each response seeing its own state", async () => {
    await start();
    const reqs = Array.from({ length: 30 }, (_, i) =>
      i % 2 === 0
        ? put("p1", { decision: "approve", reason: `why${i}` })
        : put("p1", { decision: "reject", reason: `why${i}` }),
    );
    const results = await Promise.all(reqs.map(async (r) => (await r).json()));
    const disk = await decisionsOnDisk();
    expect(disk).toHaveLength(30);
    const want = (d: Decision) => (d.decision === "approve" ? "approved" : "rejected");
    // Responses line up with the file order: response i reports the state right after decision i.
    const byReason = new Map(results.map((r, i) => [`why${i}`, r.state]));
    for (const d of disk) expect(byReason.get(d.reason ?? "")).toBe(want(d));
    expect(await stateOf("p1")).toBe(want(disk[29]));
  });

  it("never echoes the temp directory", async () => {
    await start();
    const texts = [
      await (await put("p1", { decision: "approve" })).text(),
      await (await put("nope", { decision: "approve" })).text(),
      await (await put("p1", { decision: "reject" })).text(),
    ];
    for (const t of texts) expect(t).not.toContain(dir);
  });
});

describe("rate limit and progress", () => {
  it("passes through the shared limiter: 429 once it says so, on all three routes", async () => {
    let calls = 0;
    const limited: RequestHandler = (_req, res, next) => {
      if (++calls > 3) {
        res.status(429).json({ error: "too many requests" });
        return;
      }
      next();
    };
    await start(limited);
    expect((await fetch(`${base}/api/proposals`)).status).toBe(200);
    expect((await fetch(`${base}/api/proposals/progress`)).status).toBe(200);
    expect((await put("p1", { decision: "approve" })).status).toBe(404);
    for (const res of [
      await fetch(`${base}/api/proposals`),
      await fetch(`${base}/api/proposals/progress`),
      await put("p1", { decision: "approve" }),
    ]) {
      expect(res.status).toBe(429);
      expect((await res.json()).error).toBe("too many requests");
    }
  });

  it("GET /api/proposals/progress returns zeros with no state files", async () => {
    await start();
    const res = await fetch(`${base}/api/proposals/progress`);
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ updatedAt: null, tokensUsedToday: 0, repos: [] });
  });

  it("GET /api/proposals/progress is 500 with no path when a state file is corrupt", async () => {
    await fs.writeFile(paths.usage, "{oops");
    await start();
    const res = await fetch(`${base}/api/proposals/progress`);
    expect(res.status).toBe(500);
    expect(await res.text()).not.toContain(dir);
  });
});

function raw(
  method: string,
  urlPath: string,
  headers: Record<string, string>,
  body?: string,
): Promise<{ status: number; text: string }> {
  return new Promise((resolve, reject) => {
    const u = new URL(base);
    const req = http.request(
      {
        host: u.hostname,
        port: u.port,
        method,
        path: urlPath,
        headers: { ...headers, ...(body ? { "content-length": String(Buffer.byteLength(body)) } : {}) },
      },
      (res) => {
        let text = "";
        res.on("data", (c) => (text += c));
        res.on("end", () => resolve({ status: res.statusCode ?? 0, text }));
      },
    );
    req.on("error", reject);
    req.end(body);
  });
}
const JSON_BODY = JSON.stringify({ decision: "approve" });
const J = { "content-type": "application/json" };

describe("DNS rebinding guard", () => {
  beforeEach(async () => {
    await saveProposals({ "a::Tara": proposal("p1") }, paths);
    await start();
  });
  afterEach(() => {
    delete process.env.DASHBOARD_HOST;
    delete process.env.DASHBOARD_ALLOWED_HOSTS;
  });

  it("answers 403 for a foreign Host on all three routes", async () => {
    for (const [m, u] of [
      ["GET", "/api/proposals"],
      ["GET", "/api/proposals/progress"],
    ] as const) {
      expect((await raw(m, u, { host: "evil.com" })).status).toBe(403);
    }
    expect((await raw("PUT", "/api/proposals/p1/decision", { host: "evil.com", ...J }, JSON_BODY)).status).toBe(403);
    await expect(fs.access(paths.decisions)).rejects.toThrow();
  });

  it("allows localhost, 127.0.0.1 and [::1] with a port", async () => {
    for (const host of ["localhost:3001", "127.0.0.1:3001", "[::1]:3001", "LOCALHOST"]) {
      expect((await raw("GET", "/api/proposals", { host })).status, host).toBe(200);
    }
  });

  it("honours DASHBOARD_HOST and DASHBOARD_ALLOWED_HOSTS", async () => {
    expect((await raw("GET", "/api/proposals", { host: "dash.lan:3001" })).status).toBe(403);
    process.env.DASHBOARD_HOST = "dash.lan";
    expect((await raw("GET", "/api/proposals", { host: "dash.lan:3001" })).status).toBe(200);
    process.env.DASHBOARD_ALLOWED_HOSTS = "a.example, b.example";
    expect((await raw("GET", "/api/proposals", { host: "b.example" })).status).toBe(200);
    expect((await raw("GET", "/api/proposals", { host: "evil.com" })).status).toBe(403);
  });

  it("rejects a PUT whose Origin differs from Host, allows a matching or missing one", async () => {
    const put = (h: Record<string, string>) =>
      raw("PUT", "/api/proposals/p1/decision", { host: "localhost:3001", ...J, ...h }, JSON_BODY);
    expect((await put({ origin: "http://evil.com" })).status).toBe(403);
    expect((await put({ origin: "http://localhost:9999" })).status).toBe(403);
    expect((await put({ origin: "null" })).status).toBe(403);
    expect((await put({ origin: "http://localhost:3001" })).status).toBe(200);
    expect((await put({})).status).toBe(200);
  });

  it("answers 415 for a PUT that is not application/json", async () => {
    const r = await raw(
      "PUT",
      "/api/proposals/p1/decision",
      { host: "localhost", "content-type": "text/plain" },
      JSON_BODY,
    );
    expect(r.status).toBe(415);
    expect((await raw("PUT", "/api/proposals/p1/decision", { host: "localhost" }, JSON_BODY)).status).toBe(415);
  });
});

describe("reason sanitising", () => {
  beforeEach(async () => {
    await saveProposals({ "a::Tara": proposal("p1") }, paths);
    await start();
  });

  it("strips hidden and bidi characters and collapses whitespace before storing", async () => {
    const res = await put("p1", { decision: "reject", reason: "  no\u200B\u202E  fit\n\n here\u0007 " });
    expect(res.status).toBe(200);
    expect((await decisionsOnDisk())[0].reason).toBe("no fit here");
  });

  it("a reject whose reason is only hidden characters is 400", async () => {
    expect((await put("p1", { decision: "reject", reason: "\u200B\u200B\u202E\u2066abc".slice(0, 4) })).status).toBe(
      400,
    );
    expect((await put("p1", { decision: "reject", reason: "\u200Ba\u200Bb\u200B" })).status).toBe(400);
  });

  it("counts code points, not UTF-16 units, for the minimum and the cap", async () => {
    expect((await put("p1", { decision: "reject", reason: "\u{1F600}\u{1F600}" })).status).toBe(400);
    expect((await put("p1", { decision: "reject", reason: "\u{1F600}\u{1F600}\u{1F600}" })).status).toBe(200);
    expect((await put("p1", { decision: "defer", reason: "\u{1F600}".repeat(500) })).status).toBe(200);
    expect((await put("p1", { decision: "defer", reason: "\u{1F600}".repeat(501) })).status).toBe(400);
  });
});

describe("the real limiter", () => {
  it("answers 429 with the neutral message and Retry-After", async () => {
    await start(createRateLimit({ windowMs: 60_000, max: 2 }));
    expect((await fetch(`${base}/api/proposals`)).status).toBe(200);
    expect((await fetch(`${base}/api/proposals`)).status).toBe(200);
    const res = await fetch(`${base}/api/proposals/progress`);
    expect(res.status).toBe(429);
    expect(Number(res.headers.get("retry-after"))).toBeGreaterThan(0);
    expect((await res.json()).error).toBe("too many requests");
  });
});
