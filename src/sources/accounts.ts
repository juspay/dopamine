// src/sources/accounts.ts
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { CONFIG } from "../pipeline/config.js";
import { SOURCE_KINDS, type SourceKind } from "../types/index.js";

export interface AccountEntry {
  source: SourceKind;
  id: string;
  label?: string;
  profileDir?: string;
  port?: number;
  cookiesFile?: string;
}

export class AccountsFileError extends Error {
  constructor(message: string) {
    super(`accounts.json: ${message}`);
    this.name = "AccountsFileError";
  }
}

/** Each source joins when its collector loops over accounts. */
export const MULTI_ACCOUNT_SOURCES: readonly SourceKind[] = ["youtube", "instagram", "x"];

const ID_RE = /^[a-z0-9]+$/;

const PORT_RANGES: Record<"instagram" | "x", { legacy: number; first: number; last: number }> = {
  instagram: { legacy: 9455, first: 9460, last: 9479 },
  x: { legacy: 9456, first: 9480, last: 9499 },
};

export function accountRef(source: SourceKind, id: string): string {
  return `${source}:${id}`;
}

export function legacyAccounts(): AccountEntry[] {
  return [
    {
      source: "instagram",
      id: "main",
      profileDir: process.env.IG_PIGGYBACK_PROFILE_DIR || path.join(os.homedir(), ".dopamine-ig-profile"),
      port: Number.parseInt(process.env.IG_PIGGYBACK_PORT ?? "9455", 10),
    },
    { source: "youtube", id: "main", cookiesFile: CONFIG.YT_COOKIES_FILE },
    { source: "x", id: "main", profileDir: CONFIG.X_PROFILE_DIR, port: CONFIG.X_HARVEST_PORT },
  ];
}

function portAllowed(source: SourceKind, port: number): boolean {
  if (source === "youtube") return false;
  const r = PORT_RANGES[source];
  return port === r.legacy || (port >= r.first && port <= r.last);
}

function parseEntry(item: unknown, i: number): AccountEntry {
  if (typeof item !== "object" || item === null) throw new AccountsFileError(`entry ${i} is not an object`);
  const e = item as Record<string, unknown>;
  if (!SOURCE_KINDS.includes(e.source as SourceKind)) {
    throw new AccountsFileError(`entry ${i} has an unknown source ${JSON.stringify(e.source)}`);
  }
  const source = e.source as SourceKind;
  if (typeof e.id !== "string" || !ID_RE.test(e.id)) {
    throw new AccountsFileError(`entry ${i} id must match ${ID_RE.source}`);
  }
  const ref = accountRef(source, e.id);
  const entry: AccountEntry = { source, id: e.id };
  for (const key of ["label", "profileDir", "cookiesFile"] as const) {
    if (e[key] === undefined) continue;
    if (typeof e[key] !== "string") throw new AccountsFileError(`${ref} ${key} must be a string`);
    entry[key] = e[key] as string;
  }
  if (e.port !== undefined) {
    if (typeof e.port !== "number" || !Number.isInteger(e.port) || !portAllowed(source, e.port)) {
      throw new AccountsFileError(`${ref} has a port that is not allowed for ${source}`);
    }
    entry.port = e.port;
  }
  return entry;
}

export function parseAccounts(raw: unknown): AccountEntry[] {
  if (typeof raw !== "object" || raw === null || !Array.isArray((raw as { accounts?: unknown }).accounts)) {
    throw new AccountsFileError('expected an object like { "accounts": [...] }');
  }
  const out = (raw as { accounts: unknown[] }).accounts.map(parseEntry);
  const refs = new Set<string>();
  const ports = new Set<string>();
  for (const a of out) {
    const ref = accountRef(a.source, a.id);
    if (refs.has(ref)) throw new AccountsFileError(`duplicate account ${ref}`);
    refs.add(ref);
    if (a.port === undefined) continue;
    const key = `${a.source}:${a.port}`;
    if (ports.has(key)) throw new AccountsFileError(`${ref} reuses port ${a.port}`);
    ports.add(key);
  }
  return out;
}

export async function loadAccounts(file: string = CONFIG.ACCOUNTS_FILE): Promise<AccountEntry[]> {
  let text: string;
  try {
    text = await fs.readFile(file, "utf8");
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return legacyAccounts();
    throw new AccountsFileError(`cannot read ${file}: ${(err as Error).message}`);
  }
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch (err) {
    throw new AccountsFileError(`invalid JSON: ${(err as Error).message}`);
  }
  return parseAccounts(raw);
}

export function accountsFor(all: AccountEntry[], source: SourceKind): AccountEntry[] {
  return all.filter((a) => a.source === source);
}

export function envKeyFor(base: string, id: string): string {
  return id === "main" ? base : `${base}__${id.toUpperCase()}`;
}

export function suffixedPath(file: string, id: string): string {
  if (id === "main") return file;
  const ext = path.extname(file);
  return `${file.slice(0, file.length - ext.length)}.${id}${ext}`;
}

export function labelsFor(refs: readonly string[], all: AccountEntry[]): string[] {
  return refs.map((ref) => all.find((a) => accountRef(a.source, a.id) === ref)?.label ?? ref);
}

export function nextFreePort(all: AccountEntry[], source: "instagram" | "x"): number {
  const { first, last } = PORT_RANGES[source];
  const taken = new Set(accountsFor(all, source).map((a) => a.port));
  for (let p = first; p <= last; p++) if (!taken.has(p)) return p;
  throw new Error(`No free ${source} port left in ${first}-${last}`);
}

export function mergeAccounts(a: readonly string[] | undefined, b: readonly string[] | undefined): string[] {
  return [...new Set([...(a ?? []), ...(b ?? [])])].sort();
}

export const LOGIN_URL = {
  instagram: "https://www.instagram.com/accounts/login/",
  x: "https://x.com/i/flow/login",
} as const;

export function signInCommand(entry: AccountEntry): string {
  if (entry.source === "youtube") {
    return entry.id === "main" ? "npm run youtube:auth" : `npm run youtube:auth -- --account ${entry.id}`;
  }
  return `open -na "Google Chrome" --args --user-data-dir=${entry.profileDir} ${LOGIN_URL[entry.source]}`;
}
