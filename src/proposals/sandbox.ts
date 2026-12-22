import { randomBytes } from "node:crypto";
import { constants as fsConstants } from "node:fs";
import fs from "node:fs/promises";
import path from "node:path";
import { CONFIG } from "../pipeline/config.js";
import { defaultRunGit, type RunGitOptions } from "./git.js";
import { redactSecrets } from "./redact.js";

type Run = (cwd: string, args: string[], opts?: RunGitOptions) => Promise<string>;

const PER_FILE_MAX = 50;
const SEARCH_MAX_BUFFER = 8 * 1024 * 1024;
const MAX_BUFFER_CODE = "ERR_CHILD_PROCESS_STDIO_MAXBUFFER";

/** Pins git to one directory by argv flags (the env is stripped, and discovery must never walk up to a parent repo). */
function pinGit(dir: string): string[] {
  return ["--git-dir", path.join(dir, ".git"), "--work-tree", dir];
}

export class ToolDenied extends Error {
  readonly code = "denied" as const;
  constructor(message: string) {
    super(message);
    this.name = "ToolDenied";
  }
}

export interface ReadOnlyTools {
  readFile(rel: string, startLine?: number, endLine?: number): Promise<string>;
  listDir(rel: string): Promise<string[]>;
  search(pattern: string, glob?: string): Promise<{ file: string; line: number; text: string }[]>;
  /** The real repo-relative path `rel` names, every symlink resolved; confined exactly like readFile. */
  canonicalPath(rel: string): Promise<string>;
}

const MAX_READ_BYTES = 200 * 1024;
const MAX_RANGE_FILE_BYTES = 20 * 1024 * 1024;
const BINARY_SNIFF_BYTES = 8 * 1024;
const MAX_LIST = 500;
const MAX_HITS = 100;
const MAX_HIT_TEXT = 300;
const MAX_PATTERN = 200;
const GLOB_RE = /^[A-Za-z0-9_./*?-]+$/;

const DENIED_DIRS = [".git", ".ssh", ".aws", ".gnupg", ".kube", "secrets", ".secrets"];
const DENIED_FILES = [
  ".npmrc",
  ".netrc",
  ".pgpass",
  ".git-credentials",
  ".pypirc",
  ".dockercfg",
  ".htpasswd",
  ".terraformrc",
];
const DENIED_NAMES: ReadonlySet<string> = new Set([...DENIED_DIRS, ...DENIED_FILES]);
const DENIED_PREFIXES = [
  ".env",
  ".yarnrc",
  "id_rsa",
  "id_ed25519",
  "id_ecdsa",
  "id_dsa",
  "credentials",
  "secrets.",
  "kubeconfig",
];
const DENIED_SUFFIXES = [
  ".pem",
  ".key",
  ".p12",
  ".pfx",
  ".p8",
  ".ppk",
  ".keystore",
  ".jks",
  ".tfvars",
  ".kdbx",
  ".secret",
];

/**
 * True when a single path segment names something the model must never read. Case-insensitive.
 * Deliberately NOT denied (too many false positives on ordinary docs and code): `*.asc`, `*.gpg`,
 * `*.sops.*`, `token*`, `vault*`.
 */
function isDeniedSegment(segment: string): boolean {
  const s = segment.toLowerCase();
  return (
    DENIED_NAMES.has(s) ||
    s.includes(".tfstate") ||
    DENIED_PREFIXES.some((x) => s.startsWith(x)) ||
    DENIED_SUFFIXES.some((x) => s.endsWith(x)) ||
    (s.startsWith("service-account") && s.endsWith(".json"))
  );
}

/** The denylist as git pathspec excludes, so denied files cannot fill the search output. The post-filter stays. */
const DENY_EXCLUDES: readonly string[] = [
  ...DENIED_DIRS.map((d) => `**/${d}/**`),
  ...DENIED_FILES.map((f) => `**/${f}`),
  ...DENIED_PREFIXES.map((x) => `**/${x}*`),
  ...DENIED_PREFIXES.map((x) => `**/${x}*/**`),
  ...DENIED_SUFFIXES.map((x) => `**/*${x}`),
  "**/*.tfstate*",
  "**/service-account*.json",
  "**/.docker/config.json",
].map((g) => `:(exclude,icase,glob)${g}`);

function isDeniedPath(rel: string): boolean {
  const segs = rel.split(/[\\/]/);
  return segs.some(
    (seg, i) =>
      isDeniedSegment(seg) || (seg.toLowerCase() === "config.json" && segs[i - 1]?.toLowerCase() === ".docker"),
  );
}

const BIDI = new Set([0x200e, 0x200f, 0x202a, 0x202b, 0x202c, 0x202d, 0x202e, 0x2066, 0x2067, 0x2068, 0x2069]);

/** Names go back to a model: control characters (C0, DEL, C1) and bidi overrides become `?`. */
function printable(name: string): string {
  let out = "";
  for (const ch of name) {
    const c = ch.codePointAt(0) ?? 0;
    out += c < 0x20 || (c >= 0x7f && c <= 0x9f) || BIDI.has(c) ? "?" : ch;
  }
  return out;
}

function isInside(root: string, p: string): boolean {
  return p === root || p.startsWith(root.endsWith(path.sep) ? root : root + path.sep);
}

function checkLineArg(name: string, v: number | undefined): void {
  if (v !== undefined && (!Number.isInteger(v) || v < 1)) throw new Error(`${name} must be an integer >= 1`);
}

/** Raw fs errors can carry absolute paths; the model only ever sees the repo-relative one. */
async function fsSafe<T>(rel: string, fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch {
    throw new Error(`cannot read: ${rel || "."}`);
  }
}

function validateSearchArgs(pattern: string, glob: string | undefined): void {
  if (typeof pattern !== "string" || pattern.length === 0) throw new Error("pattern must not be empty");
  if (pattern.length > MAX_PATTERN) throw new Error(`pattern is longer than ${MAX_PATTERN} characters`);
  if (/[\0\r\n]/.test(pattern)) throw new Error("pattern must be a single line without NUL bytes");
  if (glob !== undefined && (!GLOB_RE.test(glob) || glob.startsWith("-") || glob.includes(".."))) {
    throw new Error("glob may only contain letters, digits and _ . / * ? -, and must not start with - or contain ..");
  }
}

/** Parses `git grep -z -n` output: records are "<file>\0<line>\0<text>\n"; an incomplete last record is dropped. */
function parseGrep(stdout: string): { file: string; line: number; text: string }[] {
  const hits: { file: string; line: number; text: string }[] = [];
  let pos = 0;
  while (pos < stdout.length) {
    const f = stdout.indexOf("\0", pos);
    const l = f < 0 ? -1 : stdout.indexOf("\0", f + 1);
    const nl = l < 0 ? -1 : stdout.indexOf("\n", l + 1);
    if (nl < 0) break;
    const file = stdout.slice(pos, f);
    const line = Number(stdout.slice(f + 1, l));
    pos = nl + 1;
    if (!file || !Number.isInteger(line) || isDeniedPath(file)) continue;
    hits.push({ file, line, text: stdout.slice(l + 1, nl).slice(0, MAX_HIT_TEXT) });
  }
  return hits;
}

const TRUNCATED_HIT = { file: "", line: 0, text: "[truncated: more matches exist]" };

/**
 * realpath failed. "not found" is reported only when the path is plainly absent: the first missing component is ENOENT
 * (or ENOTDIR) and nothing on the way is a symlink. A dangling symlink, a symlink loop, or a path under any symlink is
 * a different, clearly named error, so callers that treat "not found" as safe-to-create fail closed.
 */
async function unresolvedError(base: string, clean: string): Promise<Error> {
  let cur = base;
  for (const seg of clean.split("/").filter(Boolean)) {
    cur = path.join(cur, seg);
    try {
      if ((await fs.lstat(cur)).isSymbolicLink()) return new Error("blocked: symlink does not resolve");
    } catch (e) {
      const code = (e as NodeJS.ErrnoException).code;
      if (code === "ENOENT" || code === "ENOTDIR") return new Error(`not found: ${clean || "."}`);
      return new Error("blocked: path cannot be resolved");
    }
  }
  return new Error("blocked: path cannot be resolved");
}

export function createReadOnlyTools(root: string, run: Run = defaultRunGit): ReadOnlyTools {
  let realRootP: Promise<string> | undefined;
  const realRoot = () => {
    realRootP ??= fs.realpath(root).catch(() => {
      throw new Error("repository root is unavailable");
    });
    return realRootP;
  };

  /** Validates `rel` lexically, resolves symlinks, and returns the real path plus the clean relative path. */
  async function resolveSafe(rel: string): Promise<{ real: string; rel: string }> {
    if (typeof rel !== "string") throw new ToolDenied("path must be a string");
    if (rel.includes("\0")) throw new ToolDenied("path contains a NUL byte");
    if (rel.includes("\\")) throw new ToolDenied("backslashes are not allowed in paths");
    if (rel.startsWith("/") || path.isAbsolute(rel)) throw new ToolDenied("absolute paths are not allowed");
    const segments = rel.split("/").filter((s) => s !== "" && s !== ".");
    if (segments.includes("..")) throw new ToolDenied(`path escapes the repository: ${rel}`);
    const clean = segments.join("/");
    if (isDeniedPath(clean)) throw new ToolDenied(`access denied: ${clean}`);
    const base = await realRoot();
    let real: string;
    try {
      real = await fs.realpath(path.join(base, clean));
    } catch {
      throw await unresolvedError(base, clean);
    }
    if (!isInside(base, real)) throw new ToolDenied(`access denied: ${clean || "."} resolves outside the repository`);
    if (isDeniedPath(path.relative(base, real))) throw new ToolDenied(`access denied: ${clean || "."}`);
    return { real, rel: clean };
  }

  function sliceLines(text: string, startLine: number | undefined, endLine: number | undefined): string {
    const lines = text.split("\n");
    if (lines.at(-1) === "") lines.pop();
    const from = startLine ?? 1;
    const to = Math.min(endLine ?? lines.length, lines.length);
    const out = from > lines.length ? `[file has ${lines.length} lines]` : lines.slice(from - 1, to).join("\n");
    if (Buffer.byteLength(out) <= MAX_READ_BYTES) return out;
    return `${Buffer.from(out).subarray(0, MAX_READ_BYTES).toString("utf8")}\n[truncated: range exceeds ${MAX_READ_BYTES} bytes]`;
  }

  async function readFile(rel: string, startLine?: number, endLine?: number): Promise<string> {
    checkLineArg("startLine", startLine);
    checkLineArg("endLine", endLine);
    if (startLine !== undefined && endLine !== undefined && endLine < startLine) {
      throw new Error("endLine must be >= startLine");
    }
    const { real, rel: clean } = await resolveSafe(rel);
    const fh = await fsSafe(clean, () =>
      fs.open(real, fsConstants.O_RDONLY | fsConstants.O_NOFOLLOW | fsConstants.O_NONBLOCK),
    );
    try {
      const st = await fsSafe(clean, () => fh.stat());
      if (!st.isFile()) throw new Error(`not a file: ${clean || "."}`);
      const ranged = startLine !== undefined || endLine !== undefined;
      if (ranged && st.size > MAX_RANGE_FILE_BYTES) {
        throw new Error(`file too large for a line range (${st.size} bytes): ${clean}`);
      }
      const want = ranged ? st.size : Math.min(st.size, MAX_READ_BYTES);
      const buf = Buffer.alloc(want);
      const { bytesRead } = await fsSafe(clean, () => fh.read(buf, 0, want, 0));
      const data = buf.subarray(0, bytesRead);
      if (data.subarray(0, BINARY_SNIFF_BYTES).includes(0)) throw new Error(`refusing to read binary file: ${clean}`);
      const text = data.toString("utf8");
      if (ranged) return sliceLines(text, startLine, endLine);
      return st.size > MAX_READ_BYTES ? `${text}\n[truncated: file is ${st.size} bytes]` : text;
    } finally {
      await fh.close();
    }
  }

  async function listDir(rel: string): Promise<string[]> {
    const { real, rel: clean } = await resolveSafe(rel);
    const base = await realRoot();
    const names = await fsSafe(clean, async () => {
      if (!(await fs.stat(real)).isDirectory()) throw new Error("not a directory");
      return fs.readdir(real);
    }).catch(() => {
      throw new Error(`not a directory: ${clean || "."}`);
    });
    const out: string[] = [];
    for (const name of names) {
      if (isDeniedSegment(name)) continue;
      try {
        const target = await fs.realpath(path.join(real, name));
        if (!isInside(base, target) || isDeniedPath(path.relative(base, target))) continue;
        const shown = printable(name);
        out.push((await fs.stat(target)).isDirectory() ? `${shown}/` : shown);
      } catch {}
    }
    out.sort();
    if (out.length > MAX_LIST) return [...out.slice(0, MAX_LIST - 1), "[truncated: more entries exist]"];
    return out;
  }

  async function search(pattern: string, glob?: string): Promise<{ file: string; line: number; text: string }[]> {
    validateSearchArgs(pattern, glob);
    const pathspecs = [":(exclude,glob)**/node_modules/**", ":(exclude,glob)node_modules/**", ...DENY_EXCLUDES];
    if (glob !== undefined) pathspecs.unshift(`:(glob)${glob}`);
    const args = [
      ...pinGit(path.resolve(root)),
      "-c",
      "core.fsmonitor=false",
      "grep",
      "-z",
      "-n",
      "-I",
      "-i",
      "-F",
      "--no-color",
      "-m",
      String(PER_FILE_MAX),
      "-e",
      pattern,
      "--",
      ...pathspecs,
    ];
    let stdout: string;
    let overflow = false;
    try {
      stdout = await run(root, args, { maxBuffer: SEARCH_MAX_BUFFER });
    } catch (e) {
      const err = e as { code?: unknown; stdout?: unknown };
      if (err.code === 1) return [];
      if (err.code !== MAX_BUFFER_CODE || typeof err.stdout !== "string") throw new Error("search failed");
      stdout = err.stdout;
      overflow = true;
    }
    const hits = parseGrep(stdout);
    // -m caps each file at PER_FILE_MAX lines, so a file that reached it may hold more matches.
    const perFile = new Map<string, number>();
    for (const h of hits) perFile.set(h.file, (perFile.get(h.file) ?? 0) + 1);
    const fileCapped = [...perFile.values()].some((n) => n >= PER_FILE_MAX);
    if (overflow || fileCapped || hits.length > MAX_HITS) return [...hits.slice(0, MAX_HITS), TRUNCATED_HIT];
    return hits;
  }

  async function canonicalPath(rel: string): Promise<string> {
    const { real } = await resolveSafe(rel);
    return path
      .relative(await realRoot(), real)
      .split(path.sep)
      .join("/");
  }

  return { readFile, listDir, search, canonicalPath };
}

/** A plain branch name: no option-looking start, no `..`, no empty or dot-led segments, no `.lock` ending. */
function checkBranch(branch: unknown): string {
  const b = typeof branch === "string" ? branch : "";
  const ok =
    /^[A-Za-z0-9._/-]{1,200}$/.test(b) &&
    !b.startsWith("-") &&
    !b.includes("..") &&
    !b.endsWith(".lock") &&
    b.split("/").every((seg) => seg !== "" && !seg.startsWith("."));
  if (!ok) throw new Error("invalid default branch name");
  return b;
}

/** git's own words for a branch the source does not have (clone and fetch say it differently). */
const MISSING_BRANCH_RE = /Remote branch .* not found in upstream|couldn't find remote ref/;

/** The URL wins when both are set: a local checkout's own copy of the branch can be months old. */
function sourceArg(source: { path?: string; cloneUrl?: string }): { arg: string; localPath?: string } {
  if (source.cloneUrl === undefined && source.path !== undefined) {
    const p = source.path;
    if (p.includes("\0") || !path.isAbsolute(p)) throw new Error("clone source path must be absolute");
    // git percent-decodes file:// paths, and # and ? would end the path: escape them.
    const escaped = path.resolve(p).replace(/%/g, "%25").replace(/#/g, "%23").replace(/\?/g, "%3F");
    return { arg: `file://${escaped}`, localPath: path.resolve(p) };
  }
  const u = source.cloneUrl;
  if (u === undefined) throw new Error("clone source needs a path or a cloneUrl");
  if (u.startsWith("-") || /[\0\s]/.test(u)) throw new Error("invalid clone url");
  if (!/^(https:\/\/|ssh:\/\/|git@[A-Za-z0-9._-]+:)/.test(u))
    throw new Error("clone url must be https://, ssh:// or git@host:");
  return { arg: u };
}

async function nearestRealpath(dir: string): Promise<string> {
  let cur = dir;
  for (;;) {
    try {
      return await fs.realpath(cur);
    } catch {
      const up = path.dirname(cur);
      if (up === cur) throw new Error("clone directory has no existing ancestor");
      cur = up;
    }
  }
}

const CLONE_HARDENING = ["-c", "core.hooksPath=/dev/null", "-c", "core.fsmonitor=false"];
/** Network clone and fetch of a big repo can take minutes; the 2 minute default would SIGKILL them forever. */
export const CLONE_TIMEOUT_MS = 15 * 60_000;

async function lstatOrNull(p: string) {
  return fs.lstat(p).catch(() => null);
}

/**
 * A clone is reusable only if it is a plain, self-contained repository: `.git` is a real directory (not a
 * symlink, and it resolves to itself), has a HEAD file and an objects directory, has no `commondir`/`gitdir`
 * redirect, and git, pinned to it, reports exactly that directory.
 */
async function isValidClone(dir: string, run: Run): Promise<boolean> {
  const gitDir = path.join(dir, ".git");
  const st = await lstatOrNull(gitDir);
  if (!st?.isDirectory()) return false;
  try {
    if ((await fs.realpath(gitDir)) !== path.join(await fs.realpath(dir), ".git")) return false;
    if (!(await lstatOrNull(path.join(gitDir, "HEAD")))?.isFile()) return false;
    if (!(await lstatOrNull(path.join(gitDir, "objects")))?.isDirectory()) return false;
    if ((await lstatOrNull(path.join(gitDir, "commondir"))) || (await lstatOrNull(path.join(gitDir, "gitdir")))) {
      return false;
    }
    const reported = (await run(dir, [...pinGit(dir), "rev-parse", "--git-dir"])).trim();
    return (await fs.realpath(path.resolve(dir, reported))) === (await fs.realpath(gitDir));
  } catch {
    return false;
  }
}

const TMP_PREFIX = ".tmp-";
const TMP_NAME = /^\.tmp-[0-9a-f]{12}$/;
const BASE_MARKER = ".dopamine-clone-base";

/**
 * First line of an error plus git's actual cause from the rest (stderr): its first `fatal:`/`error:` line, else
 * its last non-empty line. Absolute paths are replaced and secrets redacted.
 */
function reasonOf(e: unknown): string {
  const lines = (e instanceof Error ? e.message : String(e)).split("\n").map((l) => l.trim());
  const first = lines[0] ?? "";
  const rest = lines.slice(1).filter(Boolean);
  const cause = rest.find((l) => /^(fatal|error):/i.test(l)) ?? rest.at(-1);
  const text = cause && cause !== first ? `${first} | ${cause}` : first;
  return redactSecrets(text.replace(/\/[^\s:'"]*/g, "<path>"));
}

/** Removes `.tmp-<12 hex>` siblings older than the clone timeout (a crash between clone and swap leaves one). */
async function removeStaleTmp(realParent: string): Promise<void> {
  const cutoff = Date.now() - CLONE_TIMEOUT_MS;
  for (const entry of await fs.readdir(realParent).catch(() => [] as string[])) {
    if (!TMP_NAME.test(entry)) continue;
    const full = path.join(realParent, entry);
    const st = await lstatOrNull(full);
    if (st && st.mtimeMs < cutoff) await fs.rm(full, { recursive: true, force: true });
  }
}

/**
 * A clone base must carry a marker file: a missing or empty directory is created or adopted, a directory with
 * other contents and no marker (for example a folder of real repositories) is refused before anything touches it.
 */
async function ensureCloneBase(base: string): Promise<string> {
  if (!(await lstatOrNull(base))) await fs.mkdir(base, { recursive: true, mode: 0o700 });
  const realBase = await fs.realpath(base);
  const entries = await fs.readdir(realBase);
  if (!entries.includes(BASE_MARKER)) {
    if (entries.length > 0) {
      throw new Error(
        `${path.basename(realBase)} is not a Dopamine clone base: it has contents but no ${BASE_MARKER} marker`,
      );
    }
    await fs.writeFile(path.join(realBase, BASE_MARKER), "", { mode: 0o600 });
  }
  await fs.chmod(realBase, 0o700).catch(() => console.warn("could not restrict the clone base directory to its owner"));
  return realBase;
}

/**
 * Prepares a shallow clone of the repo's COMMITTED code at the tip of `source.branch` (the policy's default
 * branch, never the source's checked-out HEAD), under `baseDir`. A branch the source lacks is a clear refusal.
 * It is never the owner's working tree: uncommitted changes are not visible to the agent.
 * Every git call inside the clone is pinned with --git-dir/--work-tree so git never discovers a parent
 * repository; fetch/reset/rm only ever run inside `dir`, after it is proven to be inside `baseDir`.
 */
export async function prepareClone(
  source: { path?: string; cloneUrl?: string; branch: string },
  dir: string,
  run: Run,
  baseDir: string = CONFIG.PROPOSALS.CLONE_DIR,
): Promise<{ root: string; head: string }> {
  const base = path.resolve(baseDir);
  const target = path.resolve(dir);
  const name = path.basename(target);
  if (target === base || !target.startsWith(base + path.sep))
    throw new Error("clone directory is outside the clone base");
  if (name.startsWith(TMP_PREFIX)) throw new Error("clone directory name is reserved");
  const branch = checkBranch(source.branch);
  const src = sourceArg(source);
  const missingBranch = () =>
    new Error(
      `default branch "${branch}" was not found in the source repository (the branch is missing or the repository has no commits)`,
    );

  const realBase = await ensureCloneBase(base);
  const parent = path.dirname(target);
  if (!isInside(realBase, await nearestRealpath(parent))) throw new Error("clone directory is outside the clone base");
  await fs.mkdir(parent, { recursive: true, mode: 0o700 });
  const realParent = await fs.realpath(parent);
  if (!isInside(realBase, realParent)) throw new Error("clone directory is outside the clone base");
  const realTarget = path.join(realParent, name);
  if (src.localPath) {
    const realSrc = await fs.realpath(src.localPath).catch(() => src.localPath as string);
    if (isInside(realSrc, realTarget) || isInside(realTarget, realSrc)) {
      throw new Error("clone directory overlaps the source repository");
    }
  }
  const network = { timeoutMs: CLONE_TIMEOUT_MS };

  /** Re-checked right before every destructive call: the target is still a real directory inside the base. */
  const assertStillSafe = async () => {
    const st = await lstatOrNull(target);
    const rp = st?.isDirectory() ? await fs.realpath(target).catch(() => "") : "";
    if (rp !== realTarget || !rp.startsWith(realBase + path.sep))
      throw new Error(`clone directory changed unexpectedly: ${name}`);
  };

  const reuse = async (): Promise<string> => {
    const pin = [...pinGit(realTarget), ...CLONE_HARDENING];
    // Fetch from the configured source, not the stored origin, so a dir reused for another source never serves the old repo.
    await assertStillSafe();
    try {
      await run(realTarget, [...pin, "fetch", "--depth", "1", "--", src.arg, `refs/heads/${branch}`], network);
    } catch (cause) {
      if (MISSING_BRANCH_RE.test(String((cause as Error)?.message ?? cause))) throw missingBranch();
      throw cause;
    }
    await assertStillSafe();
    await run(realTarget, [...pin, "reset", "--hard", "FETCH_HEAD"]);
    await assertStillSafe();
    await run(realTarget, [...pin, "clean", "-ffdx"]);
    return (await run(realTarget, [...pinGit(realTarget), "rev-parse", "HEAD"])).trim();
  };

  /** Clone into a temp sibling inside the base, validate, then swap it in; a failure leaves the old target alone. */
  const freshClone = async (): Promise<string> => {
    await removeStaleTmp(realParent);
    const tmpDir = path.join(realParent, `${TMP_PREFIX}${randomBytes(6).toString("hex")}`);
    try {
      try {
        await run(
          realBase,
          [
            ...CLONE_HARDENING,
            "clone",
            "--depth",
            "1",
            "--no-tags",
            "--single-branch",
            "--branch",
            branch,
            "--",
            src.arg,
            tmpDir,
          ],
          network,
        );
      } catch (cause) {
        if (MISSING_BRANCH_RE.test(String((cause as Error)?.message ?? cause))) throw missingBranch();
        throw new Error(`clone failed for ${name}: ${reasonOf(cause)}`, { cause });
      }
      let head: string;
      try {
        head = (await run(tmpDir, [...pinGit(tmpDir), "rev-parse", "HEAD"])).trim();
      } catch (cause) {
        throw new Error("source repository has no commits", { cause });
      }
      if (!(await isValidClone(tmpDir, run))) throw new Error(`clone of ${name} is not a valid repository`);
      // The parent could have been swapped for a symlink while we cloned.
      const rp = await fs.realpath(parent).catch(() => "");
      if (rp !== realParent || !isInside(realBase, rp))
        throw new Error(`clone directory changed unexpectedly: ${name}`);
      // rm of the target never follows a symlink: a link at the target is removed, not what it points at.
      await fs.rm(realTarget, { recursive: true, force: true });
      await fs.rename(tmpDir, realTarget);
      return head;
    } finally {
      await fs.rm(tmpDir, { recursive: true, force: true });
    }
  };

  // lstat reports a symlink as NOT a directory, so a symlinked target always takes the fresh path.
  const reusable = (await lstatOrNull(target))?.isDirectory() === true && (await isValidClone(realTarget, run));
  let refreshError: unknown;
  if (reusable) {
    try {
      return { root: target, head: await reuse() };
    } catch (e) {
      // A killed git leaves stale lock files; fall through to a fresh clone, which keeps the old clone if it fails too.
      refreshError = e;
    }
  }
  try {
    return { root: target, head: await freshClone() };
  } catch (freshError) {
    if (refreshError === undefined) throw freshError;
    // Name a missing branch as is: path scrubbing would mangle a branch such as release/x.
    if (freshError instanceof Error && freshError.message === missingBranch().message) {
      throw new Error(`${freshError.message}; the previous clone was kept`);
    }
    throw new Error(
      `could not refresh the clone of ${name}; the previous clone was kept (refresh: ${reasonOf(refreshError)}; fresh clone: ${reasonOf(freshError)})`,
    );
  }
}
