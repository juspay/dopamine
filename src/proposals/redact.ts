/**
 * The one secret scrubber for the proposal agent: audit details, MCP errors, scanner errors and
 * registry health all go through it. Best effort: it cannot catch a secret in an unknown shape,
 * so callers should still never put secrets into messages.
 */

const MIN_SECRET_LENGTH = 8;
const NAMED_SECRET_VARS = ["BITBUCKET_TOKEN", "SLACK_MCP_XOXP_TOKEN", "GITHUB_TOKEN", "GH_TOKEN"];
const SECRET_NAME_SUFFIX = /(_TOKEN|_SECRET|_PASSWORD|_API_KEY)$/i;

const REPLACEMENTS: [RegExp, string][] = [
  // URL credentials: keep the scheme, drop user:password.
  [/\b([a-z][a-z0-9+.-]*:\/\/)[^\s/@:]+:[^\s/@]+@/gi, "$1[redacted]@"],
  [/\beyJ[A-Za-z0-9_-]+\.eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/g, "[redacted]"],
  [/\bbearer\s+[A-Za-z0-9._~+/=-]+/gi, "[redacted]"],
  // Basic credentials are base64, so mixed case or a digit; plain prose ("basic information") is not.
  // No /i here: the case test is the point. "Basic", "basic" and "BASIC" are all accepted.
  [/\b(?:[Bb]asic|BASIC)\s+(?=[A-Za-z0-9+/]*(?:[0-9+/]|[A-Z][a-z]|[a-z][A-Z]))[A-Za-z0-9+/]{8,}={0,2}/g, "[redacted]"],
  [/\bsk-[A-Za-z0-9_-]{16,}/g, "[redacted]"],
  [/xox[abpr]-[A-Za-z0-9-]+/g, "[redacted]"],
  [/ghp_[A-Za-z0-9]+/g, "[redacted]"],
  [/github_pat_[A-Za-z0-9_]+/g, "[redacted]"],
  [/AIza[A-Za-z0-9_-]+/g, "[redacted]"],
  [/AKIA[A-Z0-9]+/g, "[redacted]"],
];

export interface RedactOptions {
  /** Exact values to remove (for example a child process's env values); shorter than 8 are ignored. */
  secrets?: string[];
  /** Env whose secret-looking variables' values are removed. Defaults to process.env. */
  env?: NodeJS.ProcessEnv;
}

export function redactSecrets(text: string, o: RedactOptions = {}): string {
  const env = o.env ?? process.env;
  const names = new Set([...NAMED_SECRET_VARS, ...Object.keys(env).filter((k) => SECRET_NAME_SUFFIX.test(k))]);
  const values = [...(o.secrets ?? []), ...[...names].map((n) => env[n] ?? "")]
    .filter((v) => v.length >= MIN_SECRET_LENGTH)
    // Longest first, so a secret that contains another is removed whole.
    .sort((a, b) => b.length - a.length);
  let out = text;
  for (const v of values) out = out.split(v).join("[redacted]");
  for (const [re, by] of REPLACEMENTS) out = out.replace(re, by);
  return out;
}
