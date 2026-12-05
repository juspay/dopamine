// src/sources/accounts-cli.ts
//
// `npm run accounts:add -- <source> <id> [label]` and `npm run accounts:list`.
// Side-effect import so .env loads before config.js evaluates (see runner.ts).
import "dotenv/config";

import { execFile } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import { CONFIG } from "../pipeline/config.js";
import { writeJsonAtomic } from "../pipeline/state.js";
import { SOURCE_KINDS, type SourceKind } from "../types/index.js";
import {
  type AccountEntry,
  AccountsFileError,
  MULTI_ACCOUNT_SOURCES,
  accountRef,
  loadAccounts,
  nextFreePort,
  parseAccounts,
} from "./accounts.js";
import { type HealthFile, loadAllHealth } from "./health.js";

const execFileAsync = promisify(execFile);

const LOGIN_URL = {
  instagram: "https://www.instagram.com/accounts/login/",
  x: "https://x.com/i/flow/login",
} as const;

export function addAccount(
  all: AccountEntry[],
  source: SourceKind,
  id: string,
  label?: string,
  ready: readonly SourceKind[] = MULTI_ACCOUNT_SOURCES,
): AccountEntry[] {
  if (!ready.includes(source)) {
    throw new Error(
      `${source} accounts can't be added yet: Dopamine doesn't collect from a second ${source} account until its multi-account change ships`,
    );
  }
  const entry: AccountEntry = { source, id };
  if (label) entry.label = label;
  if (source === "instagram") {
    entry.profileDir = path.join(os.homedir(), `.dopamine-ig-profile-${id}`);
    entry.port = nextFreePort(all, "instagram");
  } else if (source === "x") {
    entry.profileDir = path.join(os.homedir(), `.dopamine-x-profile-${id}`);
    entry.port = nextFreePort(all, "x");
  } else {
    entry.cookiesFile = path.join(os.homedir(), ".dopamine", `yt-cookies-${id}.txt`);
  }
  const result = [...all, entry];
  parseAccounts({ accounts: result });
  return result;
}

export function signInCommand(entry: AccountEntry): string {
  if (entry.source === "youtube") {
    return entry.id === "main" ? "npm run youtube:auth" : `npm run youtube:auth -- --account ${entry.id}`;
  }
  return `open -na "Google Chrome" --args --user-data-dir=${entry.profileDir} ${LOGIN_URL[entry.source]}`;
}

export function formatAccountList(all: AccountEntry[], health: HealthFile): string {
  const rows = all.map((a) => {
    const ref = accountRef(a.source, a.id);
    const h = health[ref];
    let status = h?.last_success ? `last ok ${h.last_success}` : "never";
    if (h?.failing_since) status += `  FAILING since ${h.failing_since}`;
    return [ref, a.label ?? "-", status];
  });
  const w0 = Math.max(0, ...rows.map((r) => r[0].length));
  const w1 = Math.max(0, ...rows.map((r) => r[1].length));
  return rows.map((r) => `${r[0].padEnd(w0)}  ${r[1].padEnd(w1)}  ${r[2]}`).join("\n");
}

const USAGE = `Usage: accounts-cli add <${SOURCE_KINDS.join("|")}> <id> [label] | list`;

async function main(argv: string[]): Promise<void> {
  const [cmd, ...rest] = argv;
  if (cmd === "list" && rest.length === 0) {
    console.log(formatAccountList(await loadAccounts(), await loadAllHealth()));
    return;
  }
  if (cmd === "add" && rest.length >= 2 && rest.length <= 3 && SOURCE_KINDS.includes(rest[0] as SourceKind)) {
    const [source, id, label] = rest as [SourceKind, string, string | undefined];
    let next: AccountEntry[];
    try {
      next = addAccount(await loadAccounts(), source, id, label);
    } catch (err) {
      console.error(err instanceof Error ? err.message : String(err));
      process.exitCode = 1;
      return;
    }
    await writeJsonAtomic(CONFIG.ACCOUNTS_FILE, { accounts: next });
    await fs.chmod(CONFIG.ACCOUNTS_FILE, 0o600);
    console.log(`Added ${accountRef(source, id)} to ${CONFIG.ACCOUNTS_FILE}`);
    const entry = next[next.length - 1];
    if (source === "youtube") {
      console.log(`Sign in with: ${signInCommand(entry)}`);
    } else {
      await execFileAsync("open", [
        "-na",
        "Google Chrome",
        "--args",
        `--user-data-dir=${entry.profileDir}`,
        LOGIN_URL[source],
      ]);
      console.log("Chrome opened; sign in there, then close it.");
    }
    return;
  }
  console.error(USAGE);
  process.exitCode = 1;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main(process.argv.slice(2)).catch((err: unknown) => {
    if (err instanceof AccountsFileError) console.error(err.message);
    else console.error("accounts-cli failed:", err);
    process.exit(1);
  });
}
