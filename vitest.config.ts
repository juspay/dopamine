import { defineConfig } from "vitest/config";

export default defineConfig({
  // One tsconfig for every transformed file. Without it a test that imports web/src/lib would load
  // web/tsconfig.json, which extends `$app/tsconfig`: that exists only after `svelte-kit sync` in web/,
  // which the root CI job never runs.
  tsconfig: "./tsconfig.json",
  test: {
    globals: true,
    // web/src/lib holds the dashboard's pure helpers; web/ has no test runner of its own, and
    // web/tsconfig.json excludes these files so svelte-check does not look for vitest there.
    include: ["src/__tests__/**/*.test.ts", "src/dashboard/**/*.test.ts", "web/src/lib/**/*.test.ts"],
    // No test may touch the real home folder. Forks, not threads: a worker thread gets a copy of process.env, so
    // os.homedir() would not see the change.
    pool: "forks",
    setupFiles: ["src/__tests__/setup/temp-home.ts"],
    // Many tests start real processes, and the sqlite-backed ones wait on fsync. On a busy machine one process
    // start can take seconds, so the limit only has to catch a real hang.
    testTimeout: 60_000,
    hookTimeout: 60_000,
  },
});
