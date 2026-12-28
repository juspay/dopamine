import type { EvidenceTier } from "./types.js";

export interface EvidenceInput {
  id: string;
  takeaways: string[];
  links: string[];
  /** Verifier overall_score: verified_useful, partially_verified, not_verified or outdated. */
  verificationScore?: string;
}

export interface LinkStatus {
  exists: boolean;
  archived?: boolean;
  lastCommit?: string;
  license?: string;
}

export interface EvidenceGrade {
  tier: EvidenceTier;
  unverifiedClaims: string[];
  note?: string;
}

export interface EvidenceDeps {
  linkStatus: (url: string) => Promise<LinkStatus>;
  now: Date;
}

const MAX_LINKS = 5;
const MAX_URL_LENGTH = 2048;
const MAX_CLAIMS = 10;
const MAX_CLAIM_LENGTH = 120;
const DAY_MS = 24 * 60 * 60 * 1000;
const RECENT_MS = 365 * DAY_MS;
const VERIFIED = "verified_useful";
const NO_LICENSE_NAME = "unknown";
// SPDX ids of licences that allow company use without further terms. Anything else, such as a
// noncommercial or source-available licence, needs a person to read it first.
const COMPANY_USE_LICENSES = new Set(["mit", "apache-2.0", "bsd-2-clause", "bsd-3-clause", "isc", "mpl-2.0"]);

const CLAIM_RE =
  /(?<![\w,.])(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?\s?(?:seconds|sec|times|ms|mb|gb|x|×|%|s|k|m)(?![A-Za-z0-9_])/gi;

function usableLinks(links: string[]): string[] {
  const seen = new Set<string>();
  for (const raw of links) {
    if (raw.length > MAX_URL_LENGTH) continue;
    let url: URL;
    try {
      url = new URL(raw);
    } catch {
      continue;
    }
    if (url.protocol !== "http:" && url.protocol !== "https:") continue;
    seen.add(raw);
  }
  return [...seen];
}

function extractClaims(takeaways: string[]): string[] {
  const claims = new Set<string>();
  for (const text of takeaways) {
    for (const m of text.matchAll(CLAIM_RE)) {
      const start = m.index ?? 0;
      const before = text.slice(0, start).split(/\s+/).filter(Boolean).slice(-3);
      const after = text
        .slice(start + m[0].length)
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 3);
      claims.add([...before, m[0], ...after].join(" ").slice(0, MAX_CLAIM_LENGTH));
      if (claims.size >= MAX_CLAIMS) return [...claims];
    }
  }
  return [...claims];
}

function allowsCompanyUse(license: string | undefined): boolean {
  return license !== undefined && COMPANY_USE_LICENSES.has(license.trim().toLowerCase());
}

/** The licence as shown in a note. GitHub reports NOASSERTION for a licence file it cannot name. */
function licenseName(license: string | undefined): string {
  const name = license?.trim() ?? "";
  return name === "" || name.toUpperCase() === "NOASSERTION" ? NO_LICENSE_NAME : name;
}

function isTierA(s: LinkStatus, now: Date): boolean {
  if (!s.exists || s.archived === true || !allowsCompanyUse(s.license) || !s.lastCommit) return false;
  const t = Date.parse(s.lastCommit);
  if (Number.isNaN(t)) return false;
  // A date in the future is bad data, not activity; one day of slack allows for clock and time zone skew.
  return now.getTime() - t < RECENT_MS && t <= now.getTime() + DAY_MS;
}

/**
 * Grade the evidence behind a learning. A: a live, unarchived repo with a commit in the
 * last 365 days and a licence that allows company use. B: verified by the verifier, or a
 * live link; a live repo under any other or no known licence stays here, with a note that
 * names the licence, repeated as an unverified claim. C: neither, and only then are numeric
 * claims listed as unverified.
 */
export async function gradeEvidence(input: EvidenceInput, deps: EvidenceDeps): Promise<EvidenceGrade> {
  const links = usableLinks(input.links);
  const notes: string[] = [];
  if (links.length > MAX_LINKS) notes.push(`checked ${MAX_LINKS} of ${links.length} links`);

  let anyLive = false;
  let failed = false;
  let tierA = false;
  const otherLicenses = new Set<string>();
  for (const url of links.slice(0, MAX_LINKS)) {
    let status: LinkStatus;
    try {
      status = await deps.linkStatus(url);
    } catch {
      failed = true;
      continue;
    }
    if (status.exists) anyLive = true;
    if (isTierA(status, deps.now)) {
      tierA = true;
      break;
    }
    if (status.exists && !allowsCompanyUse(status.license)) otherLicenses.add(licenseName(status.license));
  }
  if (failed) notes.push("link check failed");
  const licenceNote =
    !tierA && otherLicenses.size > 0
      ? `licence: ${[...otherLicenses].join(", ")}, check before company use`
      : undefined;
  if (licenceNote) notes.push(licenceNote);
  const note = notes.length ? notes.join("; ") : undefined;
  const withNote = (g: EvidenceGrade): EvidenceGrade => (note ? { ...g, note } : g);

  if (tierA) return withNote({ tier: "A", unverifiedClaims: [] });
  if (input.verificationScore === VERIFIED || anyLive) {
    // The note is not stored with a proposal; the claims are, and they reach the reader and the implementer.
    return withNote({ tier: "B", unverifiedClaims: licenceNote ? [licenceNote] : [] });
  }
  return withNote({ tier: "C", unverifiedClaims: extractClaims(input.takeaways) });
}

const NAME_RE = /^[A-Za-z0-9_.-]+$/;

function parseRepo(url: string): { owner: string; repo: string } | undefined {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return undefined;
  }
  if (u.protocol !== "https:" || u.hostname !== "github.com") return undefined;
  const [owner, rawRepo] = u.pathname.split("/").filter(Boolean);
  if (!owner || !rawRepo) return undefined;
  const repo = rawRepo.replace(/\.git$/, "");
  if (!NAME_RE.test(owner) || !NAME_RE.test(repo)) return undefined;
  if (/^\.+$/.test(owner) || /^\.+$/.test(repo)) return undefined;
  return { owner, repo };
}

/**
 * Production link checker for GitHub repository URLs. Non-GitHub live checks are out
 * of scope for now: those URLs report `exists: false` without any call.
 */
export function createGithubLinkStatus(gh: (args: string[]) => Promise<string>): (url: string) => Promise<LinkStatus> {
  return async (url) => {
    const parsed = parseRepo(url);
    if (!parsed) return { exists: false };
    try {
      const out = await gh(["api", `repos/${parsed.owner}/${parsed.repo}`]);
      const json: unknown = JSON.parse(out);
      if (typeof json !== "object" || json === null) return { exists: false };
      const r = json as Record<string, unknown>;
      if (typeof r["pushed_at"] !== "string" && typeof r["archived"] !== "boolean") return { exists: false };
      const lic = r["license"];
      const spdx = typeof lic === "object" && lic !== null ? (lic as Record<string, unknown>)["spdx_id"] : undefined;
      return {
        exists: true,
        archived: r["archived"] === true,
        license: typeof spdx === "string" ? spdx : undefined,
        lastCommit: typeof r["pushed_at"] === "string" ? r["pushed_at"] : undefined,
      };
    } catch {
      return { exists: false };
    }
  };
}
