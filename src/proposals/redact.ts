/**
 * The one secret scrubber for the proposal agent: audit details, MCP errors, scanner errors and
 * registry health all go through it. Best effort: it cannot catch a secret in an unknown shape,
 * so callers should still never put secrets into messages.
 */

const MIN_SECRET_LENGTH = 8;
const NAMED_SECRET_VARS = ["BITBUCKET_TOKEN", "SLACK_MCP_XOXP_TOKEN", "GITHUB_TOKEN", "GH_TOKEN"];
const SECRET_NAME_SUFFIX = /(_TOKEN|_SECRET|_PASSWORD|_API_KEY)$/i;

/**
 * Token shapes with a fixed prefix. One list for redaction here and for the implementer's diff scan,
 * so the two cannot drift. `re` is the redaction pattern (broad: it must never narrow); `detect` is the
 * stricter pattern the diff scan uses so short look-alikes are not reported as secrets.
 * Every pattern is linear: a literal prefix and one character class.
 */
export const SECRET_SHAPES: { name: string; re: RegExp; detect: RegExp }[] = [
  { name: "api-key-sk", re: /\bsk-[A-Za-z0-9_-]{16,}/, detect: /\bsk-[A-Za-z0-9_-]{20,}/ },
  { name: "stripe-live-key", re: /\b[sr]k_live_[A-Za-z0-9]+/, detect: /\b[sr]k_live_[A-Za-z0-9]{8,}/ },
  { name: "slack-token", re: /xox[abpsr]-[A-Za-z0-9-]+/, detect: /xox[abpsr]-[A-Za-z0-9-]{10,}/ },
  { name: "github-token", re: /gh[pousr]_[A-Za-z0-9]+/, detect: /gh[pousr]_[A-Za-z0-9]{20,}/ },
  { name: "github-token", re: /github_pat_[A-Za-z0-9_]+/, detect: /github_pat_[A-Za-z0-9_]{20,}/ },
  { name: "google-api-key", re: /AIza[A-Za-z0-9_-]+/, detect: /AIza[A-Za-z0-9_-]{30,}/ },
  { name: "aws-access-key", re: /(?:AKIA|ASIA)[A-Z0-9]+/, detect: /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/ },
];

const REPLACEMENTS: [RegExp, string][] = [
  // URL credentials: keep the scheme, drop user:password.
  // The scheme is bounded: an open-ended run made a long "a.a.a." text quadratic.
  [/\b([a-z][a-z0-9+.-]{0,31}:\/\/)[^\s/@:]+:[^\s/@]+@/gi, "$1[redacted]@"],
  [/\beyJ[A-Za-z0-9_-]+\.eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/g, "[redacted]"],
  // A Bearer token is at least 16 token characters, or at least 8 with a digit or an inner separator;
  // plain prose ("bearer token missing") is neither.
  [
    /\bbearer\s+(?:[A-Za-z0-9._~+/=-]{16,}|(?=[A-Za-z0-9._~+/=-]{8,})[A-Za-z0-9]*(?:[0-9]|[._~+/=-][A-Za-z0-9])[A-Za-z0-9._~+/=-]*)/gi,
    "[redacted]",
  ],
  // Basic credentials are base64: at least 8 characters with a digit, "+", "/" or "=", or a lower-to-upper
  // case step; a plain word ("Basic Authentication") has none. No /i: the case step is the point.
  [
    /\b(?:[Bb]asic|BASIC)\s+(?=[A-Za-z0-9+/]*(?:[0-9+/]|[a-z][A-Z])|[A-Za-z0-9+/]{8,}=)[A-Za-z0-9+/]{8,}={0,2}/g,
    "[redacted]",
  ],
  ...SECRET_SHAPES.map(({ re }): [RegExp, string] => [new RegExp(re.source, "g"), "[redacted]"]),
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
