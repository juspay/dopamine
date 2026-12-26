import { execFileSync, spawnSync } from "node:child_process";
import { planTests } from "./precommit-plan.js";

const staged = execFileSync("git", ["diff", "--cached", "--name-status", "--no-renames", "-z"], {
  encoding: "utf8",
  maxBuffer: 64 * 1024 * 1024,
});
const plan = planTests(staged, process.env.PRECOMMIT_FULL_TESTS);

// git exports GIT_DIR and GIT_INDEX_FILE to hooks; a test that runs git in a temp folder would act on this repository.
const env = Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.startsWith("GIT_")));

function vitest(args: string[]): number {
  const run = spawnSync(process.execPath, ["node_modules/vitest/vitest.mjs", ...args], { stdio: "inherit", env });
  return run.status ?? 1;
}

if (plan.mode === "full") {
  console.log(`pre-commit: running the full test suite (${plan.reason})`);
  process.exitCode = vitest(["run"]);
} else if (plan.files.length === 0) {
  console.log("pre-commit: only documentation is staged, no tests to run");
} else {
  console.log(`pre-commit: running the tests related to ${plan.files.length} staged file(s)`);
  process.exitCode = vitest(["related", "--run", "--passWithNoTests", ...plan.files]);
}
