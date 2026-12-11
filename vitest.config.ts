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
    // CI runners have slow fsync; the sqlite-backed search tests need headroom
    // over vitest's 5s default even with synchronous=NORMAL.
    testTimeout: 20_000,
    hookTimeout: 20_000,
  },
});
