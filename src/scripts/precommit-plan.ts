/** Which tests a commit needs. Anything not listed here runs the full suite. */
export type TestPlan = { mode: "full"; reason: string } | { mode: "related"; files: string[] };

const SOURCE = /^(src|web\/src\/lib)\/.+\.ts$/;
const DOCS = /^([^/]+|(docs|\.github)\/.+)\.md$/;

const UNSEEN_BY_IMPORTS = [
  // Setup files and fixtures are loaded by path, not imported.
  /^src\/__tests__\/(setup|fixtures)\//,
  // proposals-implementers.test.ts runs this file as a child process and no test imports it.
  /^src\/proposals\/implement\/guard-hook\.ts$/,
  // The rule that picks the tests.
  /^src\/scripts\/precommit-(plan|tests)\.ts$/,
];

/** `nameStatus` is the output of `git diff --cached --name-status --no-renames -z`. */
export function planTests(nameStatus: string, forceFull?: string): TestPlan {
  if (forceFull && forceFull !== "0") return { mode: "full", reason: "PRECOMMIT_FULL_TESTS is set" };
  const fields = nameStatus.split("\0").filter(Boolean);
  if (fields.length === 0) return { mode: "full", reason: "no staged files" };

  const files: string[] = [];
  for (let i = 0; i < fields.length; i += 2) {
    const status = fields[i];
    const file = fields[i + 1] ?? "";
    // A removed file is gone from the import graph, so its importers would not be selected.
    if (status !== "A" && status !== "M") return { mode: "full", reason: `${file} has git status ${status}` };
    if (DOCS.test(file)) continue;
    if (!SOURCE.test(file) || UNSEEN_BY_IMPORTS.some((p) => p.test(file))) {
      return { mode: "full", reason: `the import graph cannot show what ${file} affects` };
    }
    files.push(file);
  }
  return { mode: "related", files };
}
