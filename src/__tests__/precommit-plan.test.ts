import { describe, expect, it } from "vitest";
import { planTests } from "../scripts/precommit-plan.js";

const staged = (...entries: [string, string][]) => entries.map(([status, file]) => `${status}\0${file}\0`).join("");

describe("planTests", () => {
  it("selects related tests for added and modified source and test files", () => {
    const changes = staged(["M", "src/made/up.ts"], ["A", "src/__tests__/made-up.test.ts"], ["M", "web/src/lib/x.ts"]);
    expect(planTests(changes)).toEqual({
      mode: "related",
      files: ["src/made/up.ts", "src/__tests__/made-up.test.ts", "web/src/lib/x.ts"],
    });
  });

  it.each(["README.md", "docs/a/b.md", ".github/x.md"])("needs no tests for %s", (file) => {
    expect(planTests(staged(["M", file]))).toEqual({ mode: "related", files: [] });
  });

  it("leaves documentation out of a mixed commit", () => {
    expect(planTests(staged(["M", "README.md"], ["M", "src/made/up.ts"]))).toEqual({
      mode: "related",
      files: ["src/made/up.ts"],
    });
  });

  it.each([
    "package.json",
    "package-lock.json",
    "vitest.config.ts",
    "tsconfig.json",
    "biome.json",
    ".husky/pre-commit",
    "scripts/made-up.ts",
    "scripts/made-up.sh",
    "src/made-up.sh",
    "src/made-up.json",
    "src/made/up.md",
    "skills/made-up/SKILL.md",
    "web/src/lib/components/MadeUp.svelte",
    "src/__tests__/setup/made-up.ts",
    "src/__tests__/fixtures/made-up.ts",
    "src/proposals/implement/guard-hook.ts",
    "src/scripts/precommit-plan.ts",
    "src/scripts/precommit-tests.ts",
  ])("runs the full suite for %s, even beside a source file", (file) => {
    expect(planTests(staged(["M", "src/made/up.ts"], ["M", file])).mode).toBe("full");
  });

  it.each(["D", "T", "U"])("runs the full suite for git status %s", (status) => {
    expect(planTests(staged([status, "src/made/up.ts"])).mode).toBe("full");
  });

  it("runs the full suite when nothing is staged", () => {
    expect(planTests("").mode).toBe("full");
  });

  it("runs the full suite when forced, and not for 0 or an empty value", () => {
    const changes = staged(["M", "README.md"]);
    expect(planTests(changes, "1").mode).toBe("full");
    expect(planTests(changes, "0").mode).toBe("related");
    expect(planTests(changes, "").mode).toBe("related");
  });
});
