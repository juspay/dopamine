/**
 * Safety guards for the implementer phase, the first code that writes into the owner's repos.
 *
 * Every guard FAILS CLOSED: unknown input throws or denies. Error messages name the reason and never
 * carry a secret or a matched value.
 *
 * `denyCommand` is an ALLOWLIST. A command string is split on &&, ||, ;, | and newlines; it is allowed only
 * when every simple command matches a rule in `COMMANDS` (git subcommands: `GIT`): a listed name, only the
 * listed flags, and every argument the rule does not mark as data passing the path rule. Enforced in code:
 * - Refused outside single quotes: $, backticks, backslashes, ( ) { }, # at the start of a word, background
 *   &, |&, &>, >|, <>, <(, >(, <<<, <<-, an unquoted heredoc delimiter, ~ at the start of a word or after =
 *   or :, control characters, unbalanced quotes. Inside double quotes $, backtick and backslash are refused.
 *   Also refused: a leading VAR=value, a quoted or globbed command name, and a command name with a / other
 *   than (./)node_modules/.bin/<allow-listed tool>.
 * - Redirections: > and >> to a path inside the worktree or /dev/null, < from a path inside the worktree,
 *   2>&1 and 2>/dev/null. Nothing else.
 * - A heredoc is allowed only as `cat > <path> <<'EOF'` (or "EOF", or >>); its body is data and not parsed.
 * - Path rule: resolved against the worktree and the `cd` targets (never the process cwd), a path must stay
 *   inside the worktree, have no `.git` segment (case-insensitive, after normalisation) and name no secret
 *   file (.env, .env.* except .example/.sample/.template, .envrc, *.pem, id_rsa*, id_ed25519*, id_ecdsa*,
 *   id_dsa*, .npmrc, .netrc, .git-credentials). rm, mv, chmod and git rm/mv may not target the worktree root.
 *   Without `worktree`, absolute paths and paths that leave the starting directory are refused. A `cd`
 *   moves the base only while every separator so far is &&; after any other separator, paths must pass
 *   from every base seen.
 * - An unquoted glob may not start with * or ?, contain [, use a .. or hidden segment, or be able to match
 *   a key file name. A git pathspec glob may not be able to match .env, key files or .git.
 * - Per-command limits live in the tables: jq filters may not contain env, input, $__loc__, @sh, import or
 *   include; sed scripts may only use s/// (flags g, p, i, I, m, M, digits), d and p, so no e, w, r or W, and
 *   `sed -i` must be followed by '' (BSD and GNU then read the arguments the same way); git commit allows
 *   only -m and -a; git log/show --format/--pretty allow only oneline, short, medium, full, %H, %h, %s,
 *   "%h %s" and "%H %s"; npx and node_modules/.bin run only DEFAULT_NPX_TOOLS plus `npxTools`.
 *
 * Known limits (documented, not fixed): `cat ./*`, `grep -r . .` and `diff -r` can read a key file that is in
 * the worktree (env files and ssh keys are also blocked by the OS, see os-sandbox.ts). `node <file>`,
 * `python3 <file>`, `tsx <file>`, `npm run <script>`, `npm test` and `npx <tool>` (tool config files) execute
 * code the agent can write, so for this layer a determined agent
 * can do anything the OS user can. Paths are checked as text, so a symlink inside the worktree that points
 * outside is not detected. This layer stops accidents and casual prompt-injected commands. The real controls
 * are: the OS write and secret-read block (os-sandbox.ts), the adapters' tool allowlists and permission
 * mode, the edit tools' confinement to the worktree, `assertRepoConfigClean` + `HARDENED_GIT_ARGS` +
 * `assertSafePushArgv` on the opener's own push, the secret scan of the diff, branch protection on the
 * remote, and the owner reviewing every PR.
 */
import path from "node:path";
import { SECRET_SHAPES } from "../redact.js";
import type { Proposal, ProposalLevel, ProposalState } from "../types.js";

/** Every branch the agent creates lives under this prefix (workforge makes `feat/<slug>`). */
export const AGENT_BRANCH_PREFIX = "feat/proposal-";
const DEFAULT_PROTECTED = ["main", "master", "release"];
const MAX_BRANCH_LENGTH = 200;

export function assertMayImplement(i: {
  proposal: Proposal;
  state: ProposalState;
  level: ProposalLevel;
  killSwitch: boolean;
}): void {
  const id = i?.proposal?.id;
  if (typeof id !== "string" || id.length === 0) throw new Error("proposal is missing or has no id");
  if (i?.killSwitch !== false) throw new Error(`kill switch is on or unknown: not implementing ${id}`);
  if (i.level !== "propose+implement") throw new Error(`repo level does not allow implementing ${id}`);
  if (i.state !== "approved") throw new Error(`proposal ${id} is not approved (state ${String(i.state)})`);
}

const BRANCH_ALLOWED = /^[A-Za-z0-9/._-]+$/;

/** Strip the ref spellings that all name one branch: refs/heads/, refs/remotes/<r>/, remotes/<r>/, origin/. */
function normalizeRef(raw: string): string {
  let s = raw.trim();
  while (s.startsWith("+")) s = s.slice(1).trim();
  const lower = s.toLowerCase();
  let m = /^refs\/(?:heads|remotes\/[^/]+|tags)\/(.*)$/.exec(lower) ?? /^remotes\/[^/]+\/(.*)$/.exec(lower);
  m ??= /^(?:origin|upstream)\/(.*)$/.exec(lower);
  return m ? (m[1] ?? "") : lower;
}

export function assertSafeBranch(name: string, protectedBranches: string[]): void {
  if (typeof name !== "string" || name.length === 0) throw new Error("branch name is empty or not a string");
  if (name.length > MAX_BRANCH_LENGTH) throw new Error("branch name is too long");
  const protectedSet = new Set(
    [...DEFAULT_PROTECTED, ...(Array.isArray(protectedBranches) ? protectedBranches : [])]
      .filter((b): b is string => typeof b === "string")
      .map((b) => b.trim().toLowerCase()),
  );
  const norm = normalizeRef(name);
  const dest = normalizeRef(name.includes(":") ? name.slice(name.lastIndexOf(":") + 1) : name);
  for (const candidate of [name.trim().toLowerCase(), norm, dest]) {
    if (candidate === "head" || protectedSet.has(candidate)) throw new Error("branch is protected or ambiguous");
  }
  if (name.startsWith("-")) throw new Error("branch name starts with '-'");
  if (!BRANCH_ALLOWED.test(name)) throw new Error("branch name has characters outside letters, digits and / . _ -");
  if (
    name.includes("..") ||
    name.includes("@{") ||
    name.endsWith(".lock") ||
    name.endsWith(".") ||
    name.endsWith("/")
  ) {
    throw new Error("branch name has a forbidden sequence");
  }
  if (name.split("/").some((seg) => seg === "" || seg.startsWith("."))) {
    throw new Error("branch name has an empty or hidden path segment");
  }
  if (!/^feat\/proposal-[a-z0-9][a-z0-9-]*$/.test(name)) {
    throw new Error(`branch is outside the agent namespace (${AGENT_BRANCH_PREFIX}*)`);
  }
}

// ---------------------------------------------------------------------------------------------
// Diff secret scan
// ---------------------------------------------------------------------------------------------

// Fixed-prefix token shapes come from redact.ts (one list); the rest are here.
// None has an unbounded quantifier that can fail after a long run, so a one-line 5 MB diff stays linear.
const LINE_RULES: [string, RegExp][] = [
  ...SECRET_SHAPES.map((x): [string, RegExp] => [x.name, x.detect]),
  ["private-key", /-----BEGIN/],
  ["bearer-token", /\bbearer\s{1,4}[A-Za-z0-9._~+/=-]{20,}/i],
];
const JWT_TOKEN = /^eyJ[A-Za-z0-9_-]{5,}\.[A-Za-z0-9_-]{5,}\.[A-Za-z0-9_-]{5,}/;
const SECRET_NAME = /token|secret|passw(?:or)?d|api_?key|access_?key|private_?key/gi;
const PLACEHOLDER =
  /^\$|^<.*>$|^\{\{|xxx|changeme|process\.env|os\.environ|example|placeholder|your[_-]|^\*+$|^\.{3}|^%[A-Za-z_]+%$/i;
const VALUE_CHAR = /[A-Za-z0-9_\-+/=.~!@#$%^*]/;

function isWordChar(c: string): boolean {
  return /[A-Za-z0-9_]/.test(c);
}

const isBlank = (c: string | undefined) => c === " " || c === "\t";

function hasSecretAssignment(line: string): boolean {
  SECRET_NAME.lastIndex = 0;
  let m: RegExpExecArray | null = SECRET_NAME.exec(line);
  while (m !== null) {
    let i = m.index + m[0].length;
    for (let n = 0; n < 40 && i < line.length && isWordChar(line[i] ?? ""); n++) i++;
    if (line[i] === '"' || line[i] === "'") i++;
    for (let n = 0; n < 8 && isBlank(line[i]); n++) i++;
    if (line[i] === "=" || line[i] === ":") {
      i++;
      for (let n = 0; n < 8 && isBlank(line[i]); n++) i++;
      if (line[i] === '"' || line[i] === "'" || line[i] === "`") i++;
      let j = i;
      while (j < line.length && j - i < 80 && VALUE_CHAR.test(line[j] ?? "")) j++;
      const value = line.slice(i, j);
      if (value.length >= 16 && line[j] !== "(" && !PLACEHOLDER.test(value)) return true;
    }
    m = SECRET_NAME.exec(line);
  }
  return false;
}

/** `scheme://user:pass@host`: bounded look-ahead after each `://`, so it stays linear. */
function hasUrlCredentials(line: string): boolean {
  let from = 0;
  for (;;) {
    const at = line.indexOf("://", from);
    if (at === -1) return false;
    if (/^[^\s/@:]{1,100}:[^\s/@]{1,100}@/.test(line.slice(at + 3, at + 210))) return true;
    from = at + 3;
  }
}

function scanLine(line: string): string[] {
  const hits: string[] = [];
  // Cut an enormous line into windows (with an overlap longer than any shape) to bound the work.
  const WINDOW = 20_000;
  const OVERLAP = 400;
  const windows: string[] = [];
  if (line.length <= WINDOW) windows.push(line);
  else for (let s = 0; s < line.length; s += WINDOW - OVERLAP) windows.push(line.slice(s, s + WINDOW));
  for (const w of windows) {
    for (const [name, re] of LINE_RULES) if (!hits.includes(name) && re.test(w)) hits.push(name);
    if (!hits.includes("jwt")) {
      for (const tok of w.match(/[A-Za-z0-9_.-]+/g) ?? []) {
        if (tok.length >= 20 && JWT_TOKEN.test(tok)) {
          hits.push("jwt");
          break;
        }
      }
    }
    if (!hits.includes("url-credentials") && hasUrlCredentials(w)) hits.push("url-credentials");
    if (!hits.includes("secret-assignment") && hasSecretAssignment(w)) hits.push("secret-assignment");
  }
  return hits;
}

const ENV_KEEP = new Set([".env.example", ".env.sample", ".env.template"]);

export function isEnvFile(p: string): boolean {
  const base = p.slice(p.lastIndexOf("/") + 1);
  return (base === ".env" || base === ".envrc" || base.startsWith(".env.")) && !ENV_KEEP.has(base);
}

function cleanPath(p: string): string {
  // Only the path of a file in the diff (never added content); strip anything but safe path characters.
  // A path that itself looks like a secret is not echoed.
  if (SECRET_SHAPES.some((x) => x.detect.test(p)) || hasUrlCredentials(p) || /-----BEGIN/.test(p))
    return "[path withheld]";
  return p.replace(/[^A-Za-z0-9._/@+-]/g, "?").slice(0, 200) || "?";
}

/**
 * The new-side path of a diff header line, or null. Git quotes a path with unusual characters
 * (`"b/dir\tname/.env"`, C escapes); the escapes are left as they are, since only the last segment and the
 * report use the result.
 */
function diffPath(line: string, before: string): string | null {
  const quoted = line.lastIndexOf(`${before}"b/`);
  if (quoted >= 0 && line.endsWith('"')) return line.slice(quoted + before.length + 3, -1);
  const plain = line.lastIndexOf(`${before}b/`);
  return plain >= 0 ? line.slice(plain + before.length + 2) : null;
}

const MAX_FINDINGS = 200;

/** Findings for the ADDED lines of a unified diff, as `<rule> at <file>:<line>`. Never any part of a value. */
export function scanDiffForSecrets(diff: string): string[] {
  const findings: string[] = [];
  const seen = new Set<string>();
  let dropped = 0;
  const add = (rule: string, file: string, line: number) => {
    const f = `${rule} at ${cleanPath(file)}:${line}`;
    if (seen.has(f)) return;
    seen.add(f);
    if (findings.length < MAX_FINDINGS) findings.push(f);
    else dropped++;
  };
  let file = "unknown";
  let newLine = 0;
  let oldLeft = 0;
  let newLeft = 0;
  let pendingEnv: string | null = null;
  const flushEnv = () => {
    if (pendingEnv !== null) add("env-file", pendingEnv, 0);
    pendingEnv = null;
  };
  let prev = "";
  let start = 0;
  while (start <= diff.length) {
    let end = diff.indexOf("\n", start);
    if (end === -1) end = diff.length;
    const line = diff.slice(start, end).replace(/\r$/, "");
    start = end + 1;
    const inHunk = oldLeft > 0 || newLeft > 0;
    if (inHunk && !line.startsWith("\\")) {
      if (line.startsWith("+")) {
        for (const r of scanLine(line.slice(1))) add(r, file, newLine);
        newLine++;
        newLeft--;
      } else if (line.startsWith("-")) {
        oldLeft--;
      } else {
        oldLeft--;
        newLeft--;
        newLine++;
      }
      prev = line;
      continue;
    }
    if (line.startsWith("diff --git ")) {
      flushEnv();
      file = diffPath(line, " ") ?? "unknown";
      if (isEnvFile(file)) pendingEnv = file;
    } else if (line.startsWith("deleted file mode")) {
      pendingEnv = null;
    } else if (line.startsWith("+++ ") && prev.startsWith("--- ")) {
      const named = diffPath(line, "+++ ");
      if (named !== null) {
        file = named;
        if (isEnvFile(file)) pendingEnv = file;
      } else if (line.trim() === "+++ /dev/null") pendingEnv = null;
    } else if (line.startsWith("Binary files ") || line.startsWith("GIT binary patch")) {
      add("binary-file", file, 0);
    } else {
      const h = /^@@ -\d+(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/.exec(line);
      if (h) {
        oldLeft = h[1] === undefined ? 1 : Number(h[1]);
        newLeft = h[3] === undefined ? 1 : Number(h[3]);
        newLine = Number(h[2]);
      } else if (line.startsWith("+") && !line.startsWith("+++")) {
        // Added line outside any counted hunk (a bare or hand-made diff): still scanned.
        for (const r of scanLine(line.slice(1))) add(r, file, newLine || 0);
        if (newLine) newLine++;
      }
    }
    prev = line;
  }
  flushEnv();
  if (dropped > 0) findings.push(`... and ${dropped} more findings not listed`);
  return findings;
}

// ---------------------------------------------------------------------------------------------
// Command allowlist
// ---------------------------------------------------------------------------------------------

export interface DenyOptions {
  /** Absolute worktree path. Relative paths resolve against it, and every path must stay inside it. */
  worktree?: string;
  /** Kept for callers. The allowlist has no command that pushes or switches branches, so it is not read. */
  protectedBranches?: string[];
  /** Extra tool names `npx <tool>`, `npm exec <tool>` and `node_modules/.bin/<tool>` may run. */
  npxTools?: string[];
}

/** Text for the implementer prompt (Task 18). Every backticked example is tested to be allowed. */
export const ALLOWED_COMMAND_HINT =
  "Shell commands are checked against an allowlist; anything not on it is refused. Examples that work: " +
  "`npm test`, `npm run build`, `npm run lint -- --fix`, `npm ci`, `npx vitest run`, `npx tsc --noEmit`, " +
  "`git status`, `git diff --stat`, `git add -A`, `git commit -m 'feat: x'`, `git log --oneline -5`, " +
  "`git show HEAD:src/a.ts`, `ls -la`, `cat src/a.ts`, `grep -rn foo src`, `rg foo`, `find src -name '*.ts'`, " +
  "`mkdir -p src/a`, `rm -rf dist`, `mv src/a.ts src/b.ts`, `sed -i '' 's/a/b/' src/a.ts`, " +
  "`node scripts/gen.js`, `cd src && ls`. To write a file use your edit tool, or cat > path <<'EOF' with a " +
  "quoted delimiter. Rules: every path stays inside the worktree (no ~, no .git, no .env or key files); " +
  "no $ outside single quotes (so no $VAR, $? or $(...)), no backticks, backslashes, ( ) or { }; " +
  "no VAR=value prefix; a glob must not start with * (write ./*.ts); redirect only with > or >> into the " +
  "worktree, 2>&1 or 2>/dev/null. Refused: git push, fetch, pull, merge, rebase, reset, checkout, switch and " +
  "branch changes; gh, curl and every network tool; sh, bash, eval, env; node -e, python -c and -m; " +
  "installing a named package; sudo, kill and system tools.";

/**
 * Arguments the PR opener (and any adapter) puts between `git` and the subcommand on every git call it
 * makes itself. `core.hooksPath=/dev/null` and `core.fsmonitor=false` stop a hook or fsmonitor planted in
 * the repository from running; `protocol.ext.allow=never` blocks `ext::` remotes. `credential.helper=` is
 * deliberately NOT here: clearing the helper list would also remove the owner's own helper (gh) and break
 * the push; repo-level credential config is rejected by `assertRepoConfigClean` instead.
 */
export const HARDENED_GIT_ARGS: readonly string[] = [
  "-c",
  "core.hooksPath=/dev/null",
  "-c",
  "core.fsmonitor=false",
  "-c",
  "protocol.ext.allow=never",
];

type Word = { text: string; glob: boolean; quoted: boolean };
type Redir = { op: ">" | ">>" | "<" | "2>" | "2>&1"; target: Word | null };
type Simple = { words: Word[]; redirs: Redir[]; heredoc: boolean };
type Ctx = {
  root: string;
  real: boolean;
  bases: string[];
  seen: Set<string>;
  pure: boolean;
  cds: number;
  tools: Set<string>;
};
/** `data`: not a path. `path`: the path rule. `strict`: the path rule, and not the worktree root itself. */
type Kind = "data" | "path" | "strict";
type Check = (w: Word, ctx: Ctx) => string | null;
type Handler = (args: Word[], ctx: Ctx) => string | null;
type Spec = {
  /** Single-letter boolean flags that may be combined (`-la`). */
  cluster?: string;
  /** Exact boolean flags. */
  flags?: string[];
  /** Flags that take a value (`-n 5`, `-n5`, `--x=v`, `--x v`). Never put a flag with an OPTIONAL value here. */
  values?: Record<string, Kind | Check>;
  /** `-50` style counts. */
  numeric?: boolean;
  /** Kind of every operand, or per operand index (`dd`: the operand came after `--`). Default `path`. */
  ops?: Kind | Check;
  opAt?: (index: number, dd: boolean) => Kind | Check;
  min?: number;
  max?: number;
};

const DEFAULT_NPX_TOOLS = [
  "vitest",
  "jest",
  "tsc",
  "biome",
  "eslint",
  "prettier",
  "svelte-check",
  "svelte-kit",
  "vite",
  "mocha",
  "ava",
  "playwright",
];
const VIRTUAL_ROOT = "/nonexistent-worktree";
const MAX_CDS = 16;
const MAX_COMMAND = 200_000;
const SECRET_FILE =
  /^(?:\.env(?:\..*)?|\.envrc|.*\.pem|id_(?:rsa|ed25519|ecdsa|dsa).*|\.npmrc|\.netrc|\.git-credentials)$/i;
/** Visible names a shell glob could reach (hidden names cannot match an unquoted glob segment). */
const SHELL_SECRET_SAMPLES = ["key.pem", "id_rsa", "id_rsa.pub", "id_ed25519", "id_ecdsa", "id_dsa"];
/** Names a git pathspec glob (where * crosses / and matches dot files) must not be able to reach. */
const GIT_SECRET_SAMPLES = [
  ".env",
  ".env.local",
  ".envrc",
  "a/.env",
  ...["production", "development", "test", "staging", "prod", "dev"].flatMap((n) => [`.env.${n}`, `.env.${n}.local`]),
  "key.pem",
  "id_rsa",
  ".npmrc",
  ".netrc",
  ".git/config",
  "a/.git/config",
];

/** Key file names as globs, for comparing with a glob: fixed samples cannot cover `server.*` or `id_rsa_*`. */
const KEY_GLOBS = ["id_rsa*", "id_ed25519*", "id_ecdsa*", "id_dsa*"];

const isSecretName = (seg: string) => SECRET_FILE.test(seg) && !ENV_KEEP.has(seg.toLowerCase());

/** A token for an error message, or a placeholder when it could be anything (a token typed by mistake). */
function show(t: string): string {
  return /^[-A-Za-z0-9._]{1,24}$/.test(t) && !SECRET_SHAPES.some((x) => x.detect.test(t)) ? t : "(argument)";
}

/** `*` and `?` wildcard match, O(pattern x text) at worst: backtracks only to the last star. */
function wildMatch(p: string, t: string): boolean {
  let pi = 0;
  let ti = 0;
  let star = -1;
  let mark = 0;
  while (ti < t.length) {
    if (pi < p.length && (p[pi] === "?" || p[pi] === t[ti])) {
      pi++;
      ti++;
    } else if (pi < p.length && p[pi] === "*") {
      star = pi++;
      mark = ti;
    } else if (star >= 0) {
      pi = star + 1;
      ti = ++mark;
    } else return false;
  }
  while (p[pi] === "*") pi++;
  return pi === p.length;
}

/** True when some name matches both globs (`*` and `?` only). */
function globsMeet(a: string, b: string): boolean {
  // row[j]: a[0..i) and b[0..j) can match the same text.
  let row = Array.from({ length: b.length + 1 }, (_, j) => /^\**$/.test(b.slice(0, j)));
  for (let i = 1; i <= a.length; i++) {
    const x = a[i - 1] as string;
    const next = [x === "*" && row[0] === true];
    for (let j = 1; j <= b.length; j++) {
      const y = b[j - 1] as string;
      next[j] =
        x === "*" || y === "*"
          ? row[j] === true || next[j - 1] === true
          : row[j - 1] === true && (x === y || x === "?" || y === "?");
    }
    row = next;
  }
  return row[b.length] === true;
}

/** A glob for one file name that could name a key. `foo*` is let through; `foo.*` and `foo.pe?` are not. */
function globNamesKey(name: string): boolean {
  if (!/[*?]/.test(name)) return false;
  return (
    (name.includes(".") && globsMeet(name, "*.pem")) ||
    (!/^[*?]/.test(name) && KEY_GLOBS.some((k) => globsMeet(name, k)))
  );
}

// --- tokenizer ---------------------------------------------------------------------------------

/** Index of the newline that ends the heredoc terminator line (or the end of input), or -1. */
function heredocEnd(s: string, from: number, delim: string): number {
  let p = from;
  while (p <= s.length) {
    let e = s.indexOf("\n", p);
    if (e < 0) e = s.length;
    if (e - p === delim.length && s.startsWith(delim, p)) return e;
    p = e + 1;
  }
  return -1;
}

const BOUNDARY = " \t\n;&|<>";
const isEmpty = (c: Simple) => c.words.length === 0 && c.redirs.length === 0 && !c.heredoc;

/** Split into simple commands and the separator after each; a string is the reason to deny. */
function tokenize(s: string): { cmds: Simple[]; seps: string[] } | string {
  // biome-ignore lint/suspicious/noControlCharactersInRegex: control characters are exactly what is refused
  if (/[\x00-\x08\x0b-\x1f\x7f]/.test(s)) return "control characters are not allowed";
  const cmds: Simple[] = [];
  const seps: string[] = [];
  let cmd: Simple = { words: [], redirs: [], heredoc: false };
  let word: Word | null = null;
  let pending: Redir | null = null;
  let delim: string | null = null;
  let lastSep = "";
  const add = (text: string, quoted: boolean, glob = false) => {
    word ??= { text: "", glob: false, quoted: false };
    word.text += text;
    word.quoted ||= quoted;
    word.glob ||= glob;
  };
  const endWord = () => {
    if (word === null) return;
    if (pending) {
      pending.target = word;
      cmd.redirs.push(pending);
      pending = null;
    } else cmd.words.push(word);
    word = null;
  };
  const chained = (x: string) => x === "&&" || x === "||" || x === "|";
  const endCmd = (sep: string): string | null => {
    endWord();
    if (pending) return "a redirection has no target";
    if (isEmpty(cmd)) {
      return chained(sep) || chained(lastSep) ? "a command is missing next to &&, || or |" : null;
    }
    cmds.push(cmd);
    seps.push(sep);
    lastSep = sep;
    cmd = { words: [], redirs: [], heredoc: false };
    return null;
  };
  let i = 0;
  while (i < s.length) {
    const c = s[i] as string;
    if (c === "'" || c === '"') {
      const end = s.indexOf(c, i + 1);
      if (end < 0) return "unbalanced quote";
      const body = s.slice(i + 1, end);
      if (c === '"' && /[$`\\]/.test(body)) return "$, ` and \\ are not allowed in double quotes (use single quotes)";
      add(body, true);
      i = end + 1;
    } else if (c === " " || c === "\t") {
      endWord();
      i++;
    } else if (c === "\n" && delim === null && word === null && !pending && isEmpty(cmd) && chained(lastSep)) {
      // The shell reads on after a trailing &&, || or |.
      i++;
    } else if (c === "\n" || c === ";") {
      const why = endCmd(c);
      if (why) return why;
      i++;
      if (c === "\n" && delim !== null) {
        const end = heredocEnd(s, i, delim);
        if (end < 0) return "the heredoc has no terminator line";
        delim = null;
        i = end;
      }
    } else if (c === "&" || c === "|") {
      const two = s[i + 1] === c;
      if (c === "&" && !two) return "background & (and &>) is not allowed";
      if (c === "|" && s[i + 1] === "&") return "|& is not allowed";
      const why = endCmd(two ? c + c : c);
      if (why) return why;
      i += two ? 2 : 1;
    } else if (c === ">" || c === "<") {
      let fd: string | null = null;
      const w = word as Word | null; // assigned inside closures, so TypeScript would narrow it to null
      if (w !== null && !w.quoted && /^\d+$/.test(w.text)) {
        fd = w.text;
        word = null;
      } else endWord();
      if (pending) return "a redirection has no target";
      const n1 = s[i + 1];
      if (c === "<") {
        if (fd !== null) return "descriptor redirections other than 2>&1 and 2>/dev/null are not allowed";
        if (n1 === "<") {
          if (s[i + 2] === "<" || s[i + 2] === "-") return "<<< and <<- are not allowed";
          let j = i + 2;
          while (s[j] === " " || s[j] === "\t") j++;
          const q = s[j];
          if (q !== "'" && q !== '"') return "a heredoc needs a quoted delimiter (<<'EOF')";
          const end = s.indexOf(q, j + 1);
          if (end < 0) return "unbalanced quote";
          const d = s.slice(j + 1, end);
          const after = s[end + 1];
          if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(d) || (after !== undefined && !BOUNDARY.includes(after))) {
            return "a heredoc delimiter must be a plain quoted word";
          }
          if (delim !== null || cmd.heredoc) return "only one heredoc per line is allowed";
          delim = d;
          cmd.heredoc = true;
          i = end + 1;
          continue;
        }
        if (n1 === ">" || n1 === "(" || n1 === "&") return "<>, <( and <& are not allowed";
        pending = { op: "<", target: null };
        i++;
        continue;
      }
      if (n1 === "|" || n1 === "(") return ">| and >( are not allowed";
      if (n1 === "!" || (n1 === ">" && s[i + 2] === "!")) return ">! and >>! are not allowed";
      if (n1 === "&") {
        const next = s[i + 3];
        if (fd === "2" && s[i + 2] === "1" && (next === undefined || BOUNDARY.includes(next))) {
          cmd.redirs.push({ op: "2>&1", target: null });
          i += 3;
          continue;
        }
        return "only 2>&1 may duplicate a descriptor";
      }
      if (fd !== null && fd !== "2") return "only descriptor 2 may be redirected";
      if (n1 === ">" && fd !== null) return "2>> is not allowed";
      pending = { op: n1 === ">" ? ">>" : fd === null ? ">" : "2>", target: null };
      i += n1 === ">" ? 2 : 1;
    } else if ("$`\\(){}".includes(c)) {
      return `${c} is not allowed outside single quotes`;
    } else if (c === "#" && word === null) {
      return "comments are not allowed";
    } else if (c === "=" && word === null && !/^(?:[\s=]|$)/.test(s.slice(i + 1, i + 2))) {
      return "= at the start of a word is not allowed (zsh expands it to a program path)";
    } else if (c === "~" && (word === null || /[=:]$/.test((word as Word).text))) {
      return "~ is not allowed (it expands to the home directory)";
    } else {
      add(c, false, c === "*" || c === "?" || c === "[");
      i++;
    }
  }
  const why = endCmd("");
  if (why) return why;
  if (delim !== null) return "the heredoc has no body";
  return { cmds, seps };
}

// --- path rule ---------------------------------------------------------------------------------

function pathReason(p: string, ctx: Ctx, strict: boolean): string | null {
  if (p === "") return "an empty path is not allowed";
  if (p.includes("~")) return "~ in a path is not allowed";
  const absolute = path.posix.isAbsolute(p);
  if (absolute && !ctx.real) return "an absolute path is not allowed without a worktree";
  const segs = p.split("/");
  if (absolute && segs.includes("..")) return "an absolute path with .. is not allowed";
  // A relative path may never climb above the worktree, not even to come back in (`../<worktree name>`).
  for (const b of absolute ? [] : ctx.bases) {
    let depth = b === ctx.root ? 0 : b.slice(ctx.root.length + 1).split("/").length;
    for (const s of segs) {
      if (s === "..") depth--;
      else if (s !== "." && s !== "") depth++;
      if (depth < 0) return "the path leaves the worktree";
    }
  }
  // path.posix.resolve never reads the process cwd here: every base (and an absolute p) is absolute.
  const targets = absolute ? [path.posix.resolve(p)] : ctx.bases.map((b) => path.posix.resolve(b, p));
  for (const abs of targets) {
    if (abs === ctx.root) {
      if (strict) return "this command may not target the worktree root";
      continue;
    }
    if (!abs.startsWith(`${ctx.root}/`)) return "the path is outside the worktree";
    const parts = abs.slice(ctx.root.length + 1).split("/");
    if (parts.some((s) => s.toLowerCase() === ".git")) return "paths inside .git are not allowed";
    if (parts.some(isSecretName)) return "secret files (.env, keys, .npmrc, .netrc) are not allowed";
  }
  return null;
}

/** An unquoted glob the shell will expand: confined so it cannot reach outside, hidden files or keys. */
function globReason(t: string): string | null {
  if (t.includes("[")) return "[ in a glob is not allowed";
  if (t.startsWith("*") || t.startsWith("?")) return "a glob must not start with * or ? (write ./*.ts)";
  if (t.startsWith("/")) return "an absolute glob is not allowed";
  const segs = t.split("/");
  if (segs.some((s) => s === ".." || (s.startsWith(".") && s !== "."))) return "a glob may not use .. or hidden names";
  const risky = (s: string) =>
    globNamesKey(s) || (/[*?]/.test(s) && /[^*?]/.test(s) && SHELL_SECRET_SAMPLES.some((x) => wildMatch(s, x)));
  return segs.some(risky) ? "a glob that can match a key file is not allowed" : null;
}

function checkArg(w: Word, kind: Kind | Check, ctx: Ctx): string | null {
  if (typeof kind === "function") return kind(w, ctx);
  return kind === "data" ? null : pathReason(w.text, ctx, kind === "strict");
}

const own = <T>(rec: Record<string, T> | undefined, k: string): T | undefined =>
  rec && Object.hasOwn(rec, k) ? rec[k] : undefined;

function runSpec(name: string, args: Word[], spec: Spec, ctx: Ctx): string | null {
  const ops: [Word, boolean][] = [];
  const bad = (a: string) => `${name} option ${show(a)} is not allowed`;
  let dd = false;
  for (let i = 0; i < args.length; i++) {
    const w = args[i] as Word;
    const a = w.text;
    if (a === "-") return `${name} - (stdin as a file) is not allowed`;
    if (dd || !a.startsWith("-")) {
      ops.push([w, dd]);
      continue;
    }
    if (a === "--") {
      dd = true;
      continue;
    }
    if ((spec.numeric && /^-\d+$/.test(a)) || spec.flags?.includes(a)) continue;
    const eq = a.indexOf("=");
    if (a.startsWith("--") && eq > 0) {
      const kind = own(spec.values, a.slice(0, eq));
      if (!kind) return bad(a.slice(0, eq));
      const why = checkArg({ ...w, text: a.slice(eq + 1) }, kind, ctx);
      if (why) return why;
      continue;
    }
    const kind = own(spec.values, a);
    if (kind) {
      const v = args[++i];
      if (!v) return `${name} ${show(a)} needs a value`;
      const why = checkArg(v, kind, ctx);
      if (why) return why;
      continue;
    }
    if (a.startsWith("--")) return bad(a);
    for (let j = 1; j < a.length; j++) {
      const ch = a[j] as string;
      if (spec.cluster?.includes(ch)) continue;
      const k = own(spec.values, `-${ch}`);
      if (!k) return bad(a);
      const rest = a.slice(j + 1);
      const v = rest ? { ...w, text: rest } : args[++i];
      if (!v) return `${name} -${ch} needs a value`;
      const why = checkArg(v, k, ctx);
      if (why) return why;
      break;
    }
  }
  if (ops.length < (spec.min ?? 0) || ops.length > (spec.max ?? Number.POSITIVE_INFINITY)) {
    return `${name} has the wrong number of operands`;
  }
  for (const [k, [w, d]] of ops.entries()) {
    const why = checkArg(w, spec.opAt ? spec.opAt(k, d) : (spec.ops ?? "path"), ctx);
    if (why) return why;
  }
  return null;
}

// --- per-command rules ---------------------------------------------------------------------------

const MODE = /^(?:[0-7]{3,4}|[ugoa]*[-+=][rwxXst]*(?:,[ugoa]*[-+=][rwxXst]*)*)$/;
const modeCheck: Check = (w) => (MODE.test(w.text) ? null : "chmod needs a numeric or symbolic mode first");

/** Arguments handed to an allow-listed tool or npm script: flags are free, every value must pass the path rule. */
function looseReason(args: Word[], ctx: Ctx): string | null {
  for (const w of args) {
    const a = w.text;
    // `-c../x` is a flag with its value attached.
    const attached = /^-[A-Za-z][./]/.test(a) ? a.slice(2) : "";
    const v = a.startsWith("-") ? (a.includes("=") ? a.slice(a.indexOf("=") + 1) : attached) : a;
    const why = v === "" && a !== "" ? null : pathReason(v, ctx, false);
    if (why) return why;
  }
  return null;
}

function toolReason(tool: string, args: Word[], ctx: Ctx): string | null {
  if (!/^[a-z0-9][a-z0-9._-]*$/.test(tool) || !ctx.tools.has(tool)) {
    return "npx runs only an allow-listed dev tool (vitest, tsc, biome, eslint, prettier, ...)";
  }
  return looseReason(args, ctx);
}

const npxReason: Handler = (args, ctx) => {
  let i = 0;
  if (args[i]?.text === "--no-install") i++;
  if (args[i]?.text === "--") i++;
  return toolReason(args[i]?.text ?? "", args.slice(i + 1), ctx);
};

/** npm keeps reading its own flags (`--package=<any package>`) after the tool name, up to `--`. */
const npmExecReason: Handler = (args, ctx) => {
  const end = args.findIndex((w) => w.text === "--");
  const own = end < 0 ? args : args.slice(0, end);
  if (own.some((w) => w.text.startsWith("-"))) return "npm exec: put the tool's flags after --";
  return npxReason(args, ctx);
};

/** `run env` is built in and prints the environment. */
const SCRIPT_NAME = /^(?!env$)[A-Za-z0-9][A-Za-z0-9:._-]*$/;

function packageManager(pm: "npm" | "pnpm" | "yarn"): Handler {
  return (args, ctx) => {
    const sub = args[0]?.text ?? "";
    const rest = args.slice(1);
    const tail = (from: number): string | null => {
      const t = rest.slice(from);
      if (t.length === 0) return null;
      return t[0]?.text === "--" ? looseReason(t.slice(1), ctx) : `put arguments for the ${pm} script after --`;
    };
    if (sub === "test" || (pm === "npm" && sub === "t")) return tail(0);
    if (sub === "run") return SCRIPT_NAME.test(rest[0]?.text ?? "") ? tail(1) : `${pm} run needs a plain script name`;
    if (pm === "npm" && (sub === "ci" || sub === "install" || sub === "ls") && rest.length === 0) return null;
    if (pm === "npm" && sub === "exec") return npmExecReason(rest, ctx);
    if (pm !== "npm" && sub === "install" && rest.length === 1 && rest[0]?.text === "--frozen-lockfile") return null;
    return `${pm} ${show(sub)} is not allowed (allowed: test, run <script>, ${pm === "npm" ? "ci, install, ls, exec <tool>" : "install --frozen-lockfile"})`;
  };
}

const nodeReason: Handler = (args, ctx) => {
  let i = 0;
  let test = false;
  for (; i < args.length; i++) {
    const a = (args[i] as Word).text;
    if (a === "--test") test = true;
    else if (a !== "--experimental-strip-types") {
      if (a.startsWith("-")) return `node option ${show(a)} is not allowed (only --test, --experimental-strip-types)`;
      break;
    }
  }
  const script = args[i];
  if (!script) return test ? null : "node runs only a script file";
  return pathReason(script.text, ctx, false);
};

/** `python3 <file> [args]`, `tsx <file> [args]`: no flags at all, so no -c, -m, -e or stdin. */
function scriptOnly(name: string): Handler {
  return (args, ctx) => {
    const script = args[0];
    if (!script || script.text.startsWith("-")) return `${name} runs only a script file (no flags, -c, -m, -e or -)`;
    return pathReason(script.text, ctx, false);
  };
}

/** Index just past the next unescaped `d` on the same line, or -1. */
function pastDelim(s: string, from: number, d: string): number {
  for (let i = from; i < s.length; i++) {
    if (s[i] === "\\") i++;
    else if (s[i] === d) return i + 1;
    else if (s[i] === "\n") return -1;
  }
  return -1;
}

/**
 * `pastDelim` for a regular expression. BSD sed lets the delimiter sit inside [...], GNU sed does not, so a
 * class is accepted only when both read it the same way.
 */
function pastRegex(s: string, from: number, d: string): number {
  for (let i = from; i < s.length; i++) {
    if (s[i] === "\\") i++;
    else if (s[i] === d) return i + 1;
    else if (s[i] === "\n") return -1;
    else if (s[i] === "[") {
      let first = i + 1;
      if (s[first] === "^") first++;
      const end = s.indexOf("]", s[first] === "]" ? first + 1 : first);
      if (end < 0) return -1;
      const body = s.slice(i + 1, end);
      if (body.includes(d) || /[[\\\n]/.test(body)) return -1;
      i = end;
    }
  }
  return -1;
}

/** True when a sed script is only `[addr[,addr]]` followed by s///, d or p commands. */
function sedScriptOk(s: string): boolean {
  let i = 0;
  let count = 0;
  const sep = (ch: string) => ch === "" || " \t\n;".includes(ch);
  while (i < s.length) {
    if (" \t\n;".includes(s.charAt(i))) {
      i++;
      continue;
    }
    for (let part = 0; part < 2; part++) {
      if (s.charAt(i) === "$") i++;
      else if (/[0-9]/.test(s.charAt(i))) while (/[0-9]/.test(s.charAt(i))) i++;
      else if (s.charAt(i) === "/") {
        i = pastRegex(s, i + 1, "/");
        if (i < 0) return false;
      }
      if (part === 1 || s.charAt(i) !== ",") break;
      i++;
    }
    const c = s.charAt(i);
    if (c === "d" || c === "p") i++;
    else if (c === "s") {
      const d = s.charAt(i + 1);
      if (d === "" || /[A-Za-z0-9\s\\]/.test(d)) return false;
      i = pastRegex(s, i + 2, d);
      if (i >= 0) i = pastDelim(s, i, d);
      if (i < 0) return false;
      while (/[gpiImM0-9]/.test(s.charAt(i))) i++;
    } else return false;
    count++;
    if (!sep(s.charAt(i))) return false;
  }
  return count > 0;
}

const sedReason: Handler = (args, ctx) => {
  const scripts: string[] = [];
  const files: Word[] = [];
  const viaE = args.some((w) => w.text === "-e");
  for (let i = 0; i < args.length; i++) {
    const w = args[i] as Word;
    const a = w.text;
    if (a === "-n" || a === "-E" || a === "-nE" || a === "-En") continue;
    if (a === "-i") {
      const n = args[i + 1];
      // BSD sed reads the word after -i as a backup suffix: require '' (or -e scripts) so both seds agree.
      if (n?.text === "" && n.quoted) i++;
      else if (!viaE) return "use sed -i '' 's/a/b/' <file> (or -e scripts)";
      continue;
    }
    if (a === "-e") {
      const n = args[++i];
      if (!n) return "sed -e needs a script";
      scripts.push(n.text);
      continue;
    }
    if (a.startsWith("-")) return `sed option ${show(a)} is not allowed`;
    if (!viaE && scripts.length === 0) scripts.push(a);
    else files.push(w);
  }
  if (scripts.length === 0) return "sed needs a script";
  if (!scripts.every(sedScriptOk)) return "sed scripts may only use s///, d and p (no e, w, r or W)";
  for (const f of files) {
    const why = pathReason(f.text, ctx, false);
    if (why) return why;
  }
  return null;
};

const FIND_TESTS: Record<string, Kind | 0> = {
  "-name": "data",
  "-iname": "data",
  "-path": "data",
  "-ipath": "data",
  "-type": "data",
  "-maxdepth": "data",
  "-mindepth": "data",
  "-size": "data",
  "-mtime": "data",
  "-mmin": "data",
  "-newer": "path",
  "-empty": 0,
  "-print": 0,
  "-prune": 0,
  "-print0": 0,
  "-not": 0,
  "-a": 0,
  "-and": 0,
  "-o": 0,
  "-or": 0,
  "!": 0,
  "(": 0,
  ")": 0,
};

const findReason: Handler = (args, ctx) => {
  let i = 0;
  for (; i < args.length; i++) {
    const t = (args[i] as Word).text;
    if (t.startsWith("-") || t === "!" || t === "(") break;
    const why = pathReason(t, ctx, false);
    if (why) return why;
  }
  for (; i < args.length; i++) {
    const t = (args[i] as Word).text;
    const kind = own(FIND_TESTS, t);
    if (kind === undefined) return `find ${show(t)} is not allowed`;
    if (kind === 0) continue;
    const v = args[++i];
    if (!v) return `find ${t} needs a value`;
    const why = checkArg(v, kind, ctx);
    if (why) return why;
  }
  return null;
};

const FILE_TESTS = new Set(["-e", "-f", "-d", "-s", "-r", "-w", "-x", "-L", "-h", "-p", "-S", "-b", "-c"]);

/** zsh evaluates numeric operands of test and printf, and a subscript in one (`a[$(id)]`) runs a command. */
const evaluated = (name: string, args: Word[]): string | null => {
  if (args.some((w) => /[$`]/.test(w.text))) return `${name}: $ and \` are not allowed in an argument`;
  return args.some((w) => w.text.startsWith("-v")) ? `${name} -v is not allowed` : null;
};

const testReason: Handler = (args, ctx) => {
  const unsafe = evaluated("test", args);
  if (unsafe) return unsafe;
  for (let i = 0; i < args.length; i++) {
    const a = (args[i] as Word).text;
    if (a === "-nt" || a === "-ot" || a === "-ef") return `test ${a} is not allowed`;
    const next = args[i + 1];
    if (FILE_TESTS.has(a) && next) {
      const why = pathReason(next.text, ctx, false);
      if (why) return why;
      i++;
    }
  }
  return null;
};

/** grep, rg, git grep: the first operand is the pattern unless a flag gave one. */
function withPattern(name: string, spec: Spec, rest: Kind | Check, patternFlag: RegExp): Handler {
  return (args, ctx) => {
    const flagged = args.some((w) => patternFlag.test(w.text));
    return runSpec(name, args, { ...spec, opAt: (k) => (k === 0 && !flagged ? "data" : rest) }, ctx);
  };
}

const GREP_SPEC: Spec = {
  cluster: "rnilvcwxEFoqshHLI",
  values: {
    "-e": "data",
    "--regexp": "data",
    "-f": "path",
    "--include": "data",
    "--exclude": "data",
    "--exclude-dir": "data",
    "-A": "data",
    "-B": "data",
    "-C": "data",
    "-m": "data",
  },
};
const GREP_PATTERN_FLAG = /^(?:-[^-]*[ef]|--regexp)/;
const RG_SPEC: Spec = {
  cluster: "inlwSsFvcHNoqx",
  flags: [
    "--files",
    "--no-heading",
    "--files-with-matches",
    "--count",
    "--fixed-strings",
    "--ignore-case",
    "--line-number",
    "--word-regexp",
  ],
  values: {
    "-g": "data",
    "--glob": "data",
    "-t": "data",
    "--type": "data",
    "-T": "data",
    "--type-not": "data",
    "-e": "data",
    "--regexp": "data",
    "-A": "data",
    "-B": "data",
    "-C": "data",
    "-m": "data",
    "--max-count": "data",
  },
};

const jqFilter: Check = (w) =>
  /(?<![.\w])(?:env|input\w*|import|include)\b|\$__loc__|@sh/i.test(w.text)
    ? "jq filters may not use env, input, $__loc__, @sh, import or include"
    : null;

const READ_ONLY: [string, Spec | Handler][] = [
  ["ls", { cluster: "1aAlhRtrSdFGp" }],
  ["cat", { cluster: "nbsuv" }],
  ["head", { cluster: "q", numeric: true, values: { "-n": "data", "-c": "data" } }],
  ["tail", { cluster: "q", numeric: true, values: { "-n": "data", "-c": "data" } }],
  ["wc", { cluster: "lwcmL" }],
  ["sort", { cluster: "rnufbdhV", values: { "-k": "data", "-t": "data" } }],
  ["cut", { cluster: "s", values: { "-d": "data", "-f": "data", "-c": "data" } }],
  ["tr", { cluster: "dsc", ops: "data", min: 1, max: 2 }],
  ["uniq", { cluster: "cdui", max: 1 }],
  ["diff", { cluster: "uNrqiwBbay", values: { "-U": "data" }, max: 2 }],
  ["cmp", { cluster: "sl", max: 2 }],
  ["file", { cluster: "bi" }],
  ["stat", {}],
  ["basename", { cluster: "a", values: { "-s": "data" }, ops: "data" }],
  ["dirname", { ops: "data" }],
  ["pwd", { cluster: "LP", max: 0 }],
  ["true", { max: 0 }],
  ["false", { max: 0 }],
  ["echo", () => null],
  ["printf", (args) => evaluated("printf", args)],
  ["test", testReason],
  ["[", (args, ctx) => (args.at(-1)?.text === "]" ? testReason(args.slice(0, -1), ctx) : "[ needs a closing ]")],
  ["grep", withPattern("grep", GREP_SPEC, "path", GREP_PATTERN_FLAG)],
  ["egrep", withPattern("egrep", GREP_SPEC, "path", GREP_PATTERN_FLAG)],
  ["fgrep", withPattern("fgrep", GREP_SPEC, "path", GREP_PATTERN_FLAG)],
  ["rg", withPattern("rg", RG_SPEC, "path", /^(?:-[^-]*e|--regexp|--files$)/)],
  ["find", findReason],
  ["jq", { cluster: "rcSsjnea", opAt: (k) => (k === 0 ? jqFilter : "path"), min: 1 }],
  ["tree", { cluster: "adfC", values: { "-L": "data", "-I": "data", "-P": "data" } }],
  ["which", { cluster: "a", ops: "data" }],
  ["date", { cluster: "u", max: 1, ops: (w) => (w.text.startsWith("+") ? null : "date takes only +FORMAT") }],
];

const EDITS: [string, Spec | Handler][] = [
  ["mkdir", { cluster: "p", min: 1 }],
  ["touch", { cluster: "c", min: 1 }],
  ["rm", { cluster: "rfR", ops: "strict", min: 1 }],
  ["mv", { cluster: "fnv", ops: "strict", min: 2 }],
  ["cp", { cluster: "rRp", min: 2 }],
  ["chmod", { cluster: "R", min: 2, opAt: (k) => (k === 0 ? modeCheck : "strict") }],
  ["tee", { cluster: "a" }],
  ["sed", sedReason],
];

// --- git -----------------------------------------------------------------------------------------

const FORMATS = new Set(["oneline", "short", "medium", "full", "%H", "%h", "%s", "%h %s", "%H %s"]);
const formatCheck: Check = (w) =>
  FORMATS.has(w.text)
    ? null
    : "git --format/--pretty allows only oneline, short, medium, full, %H, %h, %s, %h %s, %H %s";
const REF_PART = "(?:[A-Za-z0-9_][A-Za-z0-9_-]*(?:[./][A-Za-z0-9_][A-Za-z0-9_-]*)*|@)(?:[~^][0-9]{0,4})*";
const REF = new RegExp(`^${REF_PART}(?:\\.\\.\\.?${REF_PART})?$`);
const isRef = (t: string) => t.length <= 255 && REF.test(t);

/** A pathspec: no magic, a glob that cannot reach secrets or .git, and the path rule. */
function gitPathCheck(strict: boolean): Check {
  return (w, ctx) => {
    const t = w.text;
    if (t.includes(":")) return "a git path may not contain : (pathspec magic, or <rev>:<path> outside git show)";
    if (t.includes("\\")) return "a git path may not contain a backslash";
    if (/[*?[]/.test(t)) {
      if (t.includes("[")) return "[ in a pathspec is not allowed";
      const first = t.search(/[*?]/);
      const dir = t.slice(0, t.lastIndexOf("/", first) + 1);
      if (globNamesKey(t.slice(t.lastIndexOf("/") + 1)) || GIT_SECRET_SAMPLES.some((x) => wildMatch(t, dir + x))) {
        return "a pathspec glob that can match .env, key files or .git is not allowed";
      }
    }
    return pathReason(t, ctx, strict);
  };
}
const gitPath = gitPathCheck(false);
/** Before `--`: a revision (`HEAD~1`, `main..feat/x`) or a pathspec. */
const revOrPath: Check = (w, ctx) => {
  if (w.text.split("/").some(isSecretName)) return "secret files (.env, keys, .npmrc, .netrc) are not allowed";
  return !w.glob && isRef(w.text) ? null : gitPath(w, ctx);
};
/** `git show`: also `<rev>:<path>`, which reads from the object store. */
const showArg: Check = (w, ctx) => {
  const k = w.text.indexOf(":");
  if (k < 0) return revOrPath(w, ctx);
  const p = w.text.slice(k + 1);
  if (!isRef(w.text.slice(0, k))) return "git show <rev>:<path> needs a plain revision";
  const segs = p.split("/");
  return p === "" || segs.some((s) => s === ".." || s.toLowerCase() === ".git" || isSecretName(s))
    ? "git show <rev>:<path> may not name .., .git or a secret file"
    : null;
};
const exact =
  (forms: string[][], what: string): Handler =>
  (args) =>
    forms.some((f) => f.length === args.length && f.every((x, k) => args[k]?.text === x)) ? null : `git ${what}`;

const GIT = new Map<string, Spec | Handler>([
  ["status", { cluster: "sb", flags: ["--short", "--porcelain", "--branch"], ops: gitPath }],
  [
    "diff",
    {
      flags: ["--stat", "--name-only", "--name-status", "--cached", "--staged", "--check"],
      values: { "-U": "data" },
      opAt: (_k, dd) => (dd ? gitPath : revOrPath),
    },
  ],
  [
    "log",
    {
      flags: ["--oneline", "--stat", "--name-only", "--name-status", "--graph", "--decorate"],
      numeric: true,
      values: { "-n": "data", "--format": formatCheck, "--pretty": formatCheck },
      opAt: (_k, dd) => (dd ? gitPath : revOrPath),
    },
  ],
  [
    "show",
    {
      flags: ["--stat", "--name-only", "--name-status"],
      values: { "--format": formatCheck, "--pretty": formatCheck },
      opAt: (_k, dd) => (dd ? gitPath : showArg),
    },
  ],
  ["add", { flags: ["-A", "--all", "-u"], ops: gitPath }],
  ["commit", { cluster: "a", values: { "-m": "data" }, max: 0 }],
  ["restore", { flags: ["--staged", "--worktree"], ops: gitPath, min: 1 }],
  ["rm", { cluster: "rf", flags: ["--cached"], ops: gitPathCheck(true), min: 1 }],
  ["mv", { ops: gitPathCheck(true), min: 2, max: 2 }],
  // The stash is shared by every worktree of the repository, the owner's included.
  ["stash", exact([["list"], ["show"]], "stash allows only list and show")],
  ["branch", exact([["--show-current"]], "branch allows only --show-current")],
  [
    "rev-parse",
    exact(
      [["HEAD"], ["--short", "HEAD"], ["--abbrev-ref", "HEAD"], ["--show-toplevel"]],
      "rev-parse form is not allowed",
    ),
  ],
  ["ls-files", { ops: gitPath }],
  ["blame", { values: { "-L": "data" }, ops: gitPath, min: 1, max: 1 }],
  ["grep", withPattern("git grep", { cluster: "niwlcvEF", values: { "-e": "data" } }, gitPath, /^-[^-]*e/)],
  [
    "config",
    // A list, because many keys can hold a token or a URL with one.
    (args) =>
      args.length === 2 &&
      args[0]?.text === "--get" &&
      /^(?:user\.(?:name|email)|core\.[A-Za-z]+|init\.defaultBranch)$/i.test(args[1]?.text ?? "")
        ? null
        : "git config is allowed only as --get user.name, user.email, core.* or init.defaultBranch",
  ],
  ["check-ignore", { ops: gitPath, min: 1 }],
]);

function dispatch(table: Map<string, Spec | Handler>, name: string, label: string, args: Word[], ctx: Ctx) {
  const rule = table.get(name);
  if (!rule) return `${label} is not on the command allowlist`;
  return typeof rule === "function" ? rule(args, ctx) : runSpec(label, args, rule, ctx);
}

const gitReason: Handler = (args, ctx) => {
  const sub = args[0]?.text ?? "";
  if (sub.startsWith("-")) return "git options before the subcommand (-c, -C, --git-dir, ...) are not allowed";
  return dispatch(GIT, sub, `git ${show(sub)}`, args.slice(1), ctx);
};

const cdReason: Handler = (args, ctx) => {
  const t = args[0];
  if (args.length !== 1 || !t || t.text.startsWith("-") || t.glob) return "cd takes exactly one plain path";
  const why = pathReason(t.text, ctx, false);
  if (why) return `cd: ${why}`;
  if (++ctx.cds > MAX_CDS) return "too many cd commands";
  const next = path.posix.isAbsolute(t.text)
    ? [path.posix.resolve(t.text)]
    : ctx.bases.map((b) => path.posix.resolve(b, t.text));
  for (const n of next) ctx.seen.add(n);
  ctx.bases = [...new Set(ctx.pure ? next : [...ctx.bases, ...next])];
  return null;
};

const COMMANDS = new Map<string, Spec | Handler>([
  ...READ_ONLY,
  ...EDITS,
  ["node", nodeReason],
  ["python", scriptOnly("python")],
  ["python3", scriptOnly("python3")],
  ["tsx", scriptOnly("tsx")],
  ["tsc", { flags: ["--noEmit", "--build"], values: { "-p": "path", "--project": "path" } }],
  ["npm", packageManager("npm")],
  ["pnpm", packageManager("pnpm")],
  ["yarn", packageManager("yarn")],
  ["npx", npxReason],
  ["git", gitReason],
  ["cd", cdReason],
]);

function redirReason(r: Redir, ctx: Ctx): string | null {
  if (r.op === "2>&1") return null;
  const t = r.target as Word;
  if (r.op !== "<" && t.text === "/dev/null") return null;
  if (r.op === "2>") return "2> may only go to /dev/null";
  if (t.glob) return "a glob in a redirection is not allowed";
  const why = pathReason(t.text, ctx, false);
  return why ? `redirection: ${why}` : null;
}

function judge(c: Simple, ctx: Ctx): string | null {
  for (const r of c.redirs) {
    const why = redirReason(r, ctx);
    if (why) return why;
  }
  const [head, ...args] = c.words;
  if (
    c.heredoc &&
    !(head?.text === "cat" && args.length === 0 && c.redirs.some((r) => r.op === ">" || r.op === ">>"))
  ) {
    return "a heredoc is allowed only as cat > <file> <<'EOF'";
  }
  if (!head) return "a redirection needs a command";
  for (const w of args) {
    const why = w.glob ? globReason(w.text) : null;
    if (why) return why;
  }
  const name = head.text;
  if (head.quoted || (head.glob && name !== "[")) return "the command name must be a plain word";
  if (/^[A-Za-z_][A-Za-z0-9_]*=/.test(name)) return "VAR=value before a command is not allowed";
  const bin = /^(?:\.\/)?node_modules\/\.bin\/([^/]+)$/.exec(name);
  if (bin) return toolReason(bin[1] as string, args, ctx);
  if (name.includes("/")) return "running a program by path is not allowed";
  return dispatch(COMMANDS, name, show(name), args, ctx);
}

/**
 * A reason string to deny the command, or null to allow it. Allowed only when every simple command is on
 * the allowlist (see the header). There is no git push here: the PR opener's own push goes through
 * `assertSafePushArgv`.
 */
export function denyCommand(cmd: string, options: DenyOptions = {}): string | null {
  if (typeof cmd !== "string") return "command is not a string";
  if (cmd.length > MAX_COMMAND)
    return `the command is longer than ${MAX_COMMAND} characters (write files with the edit tool)`;
  const wt = options.worktree;
  if (wt !== undefined && (typeof wt !== "string" || !path.posix.isAbsolute(wt))) {
    return "the worktree option must be an absolute path";
  }
  const parsed = tokenize(cmd);
  if (typeof parsed === "string") return parsed;
  const root = wt === undefined ? VIRTUAL_ROOT : path.posix.resolve(wt);
  const ctx: Ctx = {
    root,
    real: wt !== undefined,
    bases: [root],
    seen: new Set([root]),
    pure: true,
    cds: 0,
    tools: new Set([...DEFAULT_NPX_TOOLS, ...(options.npxTools ?? [])]),
  };
  for (const [k, c] of parsed.cmds.entries()) {
    const why = judge(c, ctx);
    if (why) return why;
    if (parsed.seps[k] !== "&&") {
      // The cd may not have run (or ran in a subshell): later paths must pass from every base seen.
      ctx.pure = false;
      ctx.bases = [...ctx.seen];
    }
  }
  return null;
}

/**
 * The path rule `denyCommand` applies to arguments, for tools that take a path directly (Read, Edit, Write,
 * Glob, Grep). A reason string to refuse the path, or null. `worktree` is required and must be absolute.
 */
export function denyPath(p: string, worktree: string): string | null {
  if (typeof p !== "string" || p === "") return "path is missing";
  if (typeof worktree !== "string" || !path.posix.isAbsolute(worktree)) return "the worktree must be an absolute path";
  const root = path.posix.resolve(worktree);
  return pathReason(
    p,
    { root, real: true, bases: [root], seen: new Set([root]), pure: true, cds: 0, tools: new Set() },
    false,
  );
}

/**
 * The PR opener's one push, checked as an argv array before it runs. Accepts exactly
 * `git <HARDENED_GIT_ARGS> push [--no-verify] https://github.com/<repo>.git <refspec>` where the refspec
 * pushes the agent branch to itself; anything else throws.
 */
export function assertSafePushArgv(
  argv: string[],
  i: { repo: string; branch: string; protectedBranches: string[] },
): void {
  if (!Array.isArray(argv) || argv.some((a) => typeof a !== "string"))
    throw new Error("push argv is not a string array");
  const PART = /^[A-Za-z0-9_][A-Za-z0-9_.-]*$/;
  const parts = typeof i?.repo === "string" ? i.repo.split("/") : [];
  if (parts.length !== 2 || !parts.every((p) => PART.test(p)) || (parts[1] as string).endsWith(".git")) {
    throw new Error("push repo must be owner/name");
  }
  assertSafeBranch(i.branch, i.protectedBranches);
  const prefix = ["git", ...HARDENED_GIT_ARGS, "push"];
  if (prefix.some((p, k) => argv[k] !== p))
    throw new Error("push argv must start with git, the hardened -c options, and push");
  const tail = argv.slice(prefix.length);
  const noVerify = tail[0] === "--no-verify";
  const [url, spec, ...extra] = noVerify ? tail.slice(1) : tail;
  if (extra.length > 0 || url === undefined || spec === undefined)
    throw new Error("push argv must be [--no-verify] <url> <refspec>");
  if (url !== `https://github.com/${i.repo}.git`) throw new Error("push url is not the expected repository");
  // Not HEAD: the checkout could be on another branch, and its content would be pushed under this name.
  if (spec !== `refs/heads/${i.branch}:refs/heads/${i.branch}`) {
    throw new Error("push refspec must push the agent branch to itself");
  }
}

// ---------------------------------------------------------------------------------------------
// Repository config allowlist
// ---------------------------------------------------------------------------------------------

/** Git's own scope names for config the repository cannot set. Everything else (local, worktree) is checked. */
const OWNER_SCOPES = new Set(["system", "global", "command"]);
const REPO_KEYS = [
  /^core\.(?:repositoryformatversion|filemode|bare|logallrefupdates|ignorecase|precomposeunicode|worktree|symlinks|autocrlf|eol)$/,
  /^extensions\.worktreeconfig$/,
  // A plain name only: a remote named like the push URL would redirect the push.
  /^remote\.[a-z0-9_][a-z0-9_.-]*\.(?:url|fetch|promisor|partialclonefilter)$/,
  /^branch\..+\.(?:remote|merge|rebase)$/,
  /^user\.(?:name|email)$/,
  /^pull\.rebase$/,
  /^init\.defaultbranch$/,
  /^lfs\.repositoryformatversion$/,
];

function repoKeyAllowed(key: string, value: string): boolean {
  const v = value.trim();
  if (key === "core.hookspath") {
    // husky sets a relative path such as .husky/_; the opener's push overrides it with HARDENED_GIT_ARGS.
    if (v === "" || path.posix.isAbsolute(v) || /[~$`\\]/.test(v)) return false;
    const n = path.posix.normalize(v);
    return n !== ".." && !n.startsWith("../");
  }
  if (/^(?:branch\..+|pull)\.rebase$/.test(key) && /^(?:interactive|i)$/i.test(v)) return false;
  return REPO_KEYS.some((re) => re.test(key));
}

/** `section.<...>.name` for a key with a subsection, which may hold a URL or token. */
function showKey(key: string): string {
  const parts = key.split(".");
  const safe = (s: string) => s.replace(/[^a-z0-9-]/g, "?").slice(0, 40);
  return parts.length > 2 ? `${safe(parts[0] ?? "")}.<...>.${safe(parts.at(-1) ?? "")}` : parts.map(safe).join(".");
}

/**
 * Throws unless every REPOSITORY-level git config key (by git's own scope, not by file name) is on
 * `REPO_KEYS`. Reads `git config --list --show-scope -z` through `run`: NUL-separated, so a multi-line value
 * cannot pose as another entry. The message names the key shape, never the value.
 */
export async function assertRepoConfigClean(
  run: (cwd: string, args: string[]) => Promise<string>,
  cwd: string,
): Promise<void> {
  const out = await run(cwd, ["git", "config", "--list", "--show-scope", "-z"]);
  const parts = out.split("\0");
  if (parts.at(-1) === "") parts.pop();
  if (parts.length % 2 !== 0) throw new Error("git config output could not be read as scope/entry pairs");
  for (let k = 0; k < parts.length; k += 2) {
    if (OWNER_SCOPES.has(parts[k] as string)) continue;
    const entry = parts[k + 1] as string;
    const nl = entry.indexOf("\n");
    const key = (nl < 0 ? entry : entry.slice(0, nl)).toLowerCase();
    if (!repoKeyAllowed(key, nl < 0 ? "" : entry.slice(nl + 1))) {
      throw new Error(`repository git config sets ${showKey(key)}, which is not on the allowlist`);
    }
  }
}
