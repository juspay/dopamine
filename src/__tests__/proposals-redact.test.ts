import { describe, expect, it } from "vitest";
import { redact } from "../proposals/mcp-client.js";
import { sanitizeDetail } from "../proposals/policy.js";
import { redactSecrets } from "../proposals/redact.js";
import { errorText } from "../proposals/scanners/types.js";

// Built from pieces so no token-shaped literal sits in the source.
const jwt = ["eyJhbGciOiJIUzI1NiJ9", "eyJzdWIiOiIxMjM0NTY3ODkwIn0", "dozjgNryP4J3jVmNHl0w5N_XgL0n3I9PlFUP0THsR8U"].join(
  ".",
);

describe("redactSecrets", () => {
  it.each([
    ["bearer, any case", "auth: bearer abc.def-ghi rest", "abc.def-ghi"],
    ["Bearer", "Authorization: Bearer AbC123xyz", "AbC123xyz"],
    ["Basic base64", "Authorization: Basic dXNlcjpwYXNz", "dXNlcjpwYXNz"],
    ["URL credentials", "fetch https://user:hunter2pass@bb.example.com/x failed", "hunter2pass"],
    ["sk- key", `key ${"sk-"}${"a1B2c3D4e5F6g7H8i9J0"} used`, "a1B2c3D4e5F6g7H8i9J0"],
    ["JWT", `token ${jwt} here`, jwt],
    ["Slack token", `x ${"xoxb-"}1234567890-abcdef y`, "1234567890-abcdef"],
    ["GitHub classic token", `x ${"ghp_"}AbCdEf0123456789 y`, "AbCdEf0123456789"],
    ["GitHub fine-grained token", `x ${"github_pat_"}11ABC_def456 y`, "11ABC_def456"],
    ["Google API key", `x ${"AIza"}SyD-abc_123 y`, "SyD-abc_123"],
    ["AWS key id", `x ${"AKIA"}ABCDEFGHIJ123456 y`, "ABCDEFGHIJ123456"],
  ])("removes %s", (_name, text, secret) => {
    const out = redactSecrets(text, { env: {} });
    expect(out).not.toContain(secret);
    expect(out).toContain("[redacted]");
  });

  it("removes the values of secret-looking env vars, any case, at least 8 characters", () => {
    const env = {
      MY_API_KEY: "value-of-api-key",
      db_password: "lower-case-pass",
      SHORT_TOKEN: "short",
      PLAIN: "not-a-secret-name",
    };
    const out = redactSecrets("a value-of-api-key b lower-case-pass c short d not-a-secret-name", { env });
    expect(out).toBe("a [redacted] b [redacted] c short d not-a-secret-name");
  });

  it("removes explicitly given secrets of at least 8 characters", () => {
    expect(redactSecrets("x SECRETVAL y true", { secrets: ["SECRETVAL", "true"], env: {} })).toBe(
      "x [redacted] y true",
    );
  });

  it("leaves ordinary prose alone", () => {
    const text = "basic information about sk-learn";
    expect(redactSecrets(text, { env: {} })).toBe(text);
  });

  it("is what errorText, redact and sanitizeDetail use", () => {
    const text = `x ${"ghp_"}AbCdEf0123456789 https://u:p4ssw0rd!@h.example/x`;
    for (const out of [errorText(new Error(text)), redact(text, []), sanitizeDetail(text, {})]) {
      expect(out).not.toContain("AbCdEf0123456789");
      expect(out).not.toContain("p4ssw0rd");
    }
  });

  it("keeps redacting the older token shapes exactly as before the shared list", () => {
    for (const t of [
      "_AKIAIOSFODNN7EXAMPLE",
      "AKIA1234",
      "xAKIAZZZZ",
      "xoxb-12-ab",
      "ghp_a",
      "github_pat_ab",
      "AIzaX",
      "sk-0123456789abcdefg",
    ]) {
      expect(redactSecrets(`v=${t}`, { env: {} }), t).toMatch(/^v=[_x]?\[redacted\]$/);
    }
    expect(redactSecrets("sk-short", { env: {} })).toBe("sk-short");
  });
});
