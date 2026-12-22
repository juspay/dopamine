import path from "node:path";

/**
 * Runs a command so that macOS itself refuses every file write outside the listed folders, and every read of
 * a secret file (env files, git and cloud credentials, ssh keys) anywhere.
 *
 * Why: the implementer runs code an agent just wrote (its tests, mostly) as the owner's user. `denyCommand`
 * reads command text, so it cannot see what `npm test` will do. On 2026-12-11 a test run of file-deleting
 * code removed env files across the owner's home directory; under this profile those deletes are refused.
 *
 * workforge copies the owner's env files into each worktree. They are left where they are and made unreadable
 * here, instead of being deleted: no code in this folder deletes files it did not create.
 *
 * Other reads and the network stay open: the agent CLI needs both.
 */
export interface WriteLimits {
  /** Folders (or files) the command may change. Absolute, already canonical: the kernel sees real paths. */
  writable: string[];
  /** Folders that only gain files: nothing already there can be changed or removed, except git's own temporary files. */
  addOnly?: string[];
  /** Exceptions inside `writable` that stay read-only, such as a repository's hooks. */
  readOnly?: string[];
}

const SANDBOX_EXEC = "/usr/bin/sandbox-exec";
const DEVICES = ["/dev/null", "/dev/zero", "/dev/tty", "/dev/dtracehelper", "/dev/stdout", "/dev/stderr"];

/** Also refused for writing: renaming or linking a secret file would give it a readable name. */
const SECRETS = [
  "/\\.env$",
  "/\\.env\\.[^/]*$",
  "/\\.envrc$",
  "/\\.(netrc|git-credentials)$",
  "/\\.(ssh|aws|kube)/",
  "/\\.docker/config\\.json$",
  "/id_(rsa|dsa|ecdsa|ed25519)[^/]*$",
  "^/Users/[^/]+/\\.npmrc$",
  "/\\.config/gcloud/",
  "/\\.config/gh/",
];
/** Certificates and keys, refused outside the writable folders: a repository may carry harmless test ones. */
const PEM = "^/Users/.*\\.pem$";
/** Public certificate lists that tools need to make a TLS connection. */
const CA_LIST = "/cacert\\.pem$";
/** Git renames or removes these itself; a maintenance lock left behind would stop later clean-ups. */
const GIT_TEMPORARY = "/(tmp_[^/]*|maintenance\\.lock)$";
const NOT_SECRET = "/\\.env\\.(example|sample|template)$";
const regexes = (list: string[]) => list.map((r) => `(regex #"${r}")`).join(" ");

function checked(p: string): string {
  if (typeof p !== "string" || !path.posix.isAbsolute(p) || path.posix.normalize(p) !== p || p.endsWith("/")) {
    throw new Error("a sandbox path must be absolute and normalised");
  }
  // Two segments is still a whole user's home or a system folder.
  if (p.split("/").filter(Boolean).length < 3) throw new Error("a sandbox path is too broad");
  return p;
}

/** The argv that runs `argv` confined. Paths travel as parameters, never as profile text. Throws off macOS. */
export function confineWrites(
  argv: string[],
  limits: WriteLimits,
  platform: NodeJS.Platform = process.platform,
): string[] {
  if (platform !== "darwin") throw new Error("writes can only be confined on macOS: refusing to run");
  if (argv.length === 0 || !argv[0]) throw new Error("no command to confine");
  if (limits.writable.length === 0) throw new Error("no writable folder given");
  const writable = limits.writable.map(checked);
  const readOnly = (limits.readOnly ?? []).map(checked);
  const addOnly = (limits.addOnly ?? []).map(checked);
  const rule = (name: string, k: number) => `(subpath (param "${name}${k}"))`;
  // The last matching rule wins, so the read-only exceptions come last.
  const profile = [
    "(version 1)",
    "(allow default)",
    "(deny file-write*)",
    `(allow file-write* ${DEVICES.map((d) => `(literal "${d}")`).join(" ")})`,
    `(allow file-write* ${writable.map((_, k) => rule("W", k)).join(" ")})`,
    ...addOnly.flatMap((_, k) => [
      `(allow file-write-create ${rule("A", k)})`,
      `(allow file-write* (require-all ${rule("A", k)} ${regexes([GIT_TEMPORARY])}))`,
    ]),
    ...(readOnly.length > 0 ? [`(deny file-write* ${readOnly.map((_, k) => rule("R", k)).join(" ")})`] : []),
    `(deny file-read* file-write* file-link ${regexes(SECRETS)})`,
    `(deny file-read* (require-all ${regexes([PEM])} ${writable.map((_, k) => `(require-not ${rule("W", k)})`).join(" ")}))`,
    `(allow file-read* ${regexes([NOT_SECRET, CA_LIST])})`,
    // Templates are ordinary files, but only inside the writable folders.
    `(allow file-write* ${writable.map((_, k) => `(require-all ${rule("W", k)} ${regexes([NOT_SECRET])})`).join(" ")})`,
  ].join("");
  return [
    SANDBOX_EXEC,
    ...writable.flatMap((p, k) => ["-D", `W${k}=${p}`]),
    ...addOnly.flatMap((p, k) => ["-D", `A${k}=${p}`]),
    ...readOnly.flatMap((p, k) => ["-D", `R${k}=${p}`]),
    "-p",
    profile,
    ...argv,
  ];
}
