import { describe, expect, it, vi } from "vitest";

const loaded = vi.hoisted(() => ({ dotenv: 0 }));
vi.mock("dotenv/config", () => {
  loaded.dotenv++;
  return {};
});

describe("registry CLI library", () => {
  it("can be imported without loading .env", async () => {
    await import("../proposals/cli-registry-lib.js");
    expect(loaded.dotenv).toBe(0);
  });

  it("control: the CLI entry point does load .env, so the check above can fail", async () => {
    await import("../proposals/cli-registry.js");
    expect(loaded.dotenv).toBe(1);
  });
});
