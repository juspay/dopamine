// src/__tests__/dashboard-accounts.test.ts
import { describe, expect, it } from "vitest";
import { accountFieldsFor } from "../dashboard/data-builder.js";
import type { AccountEntry } from "../sources/accounts.js";
import type { SourceItem } from "../types/index.js";

const all: AccountEntry[] = [
  { source: "instagram", id: "main" },
  { source: "instagram", id: "work", label: "work" },
];

const item = (accounts?: string[]): SourceItem =>
  ({
    id: "x",
    source: "instagram",
    content_type: "short_video",
    title: null,
    author: null,
    caption_text: null,
    url: null,
    thumbnail_url: null,
    published_at: null,
    duration_seconds: null,
    ...(accounts ? { accounts } : {}),
  }) as SourceItem;

describe("accountFieldsFor", () => {
  it("pairs each account ref with its label, falling back to the ref", () => {
    expect(accountFieldsFor(item(["instagram:main", "instagram:work"]), all)).toEqual({
      accounts: ["instagram:main", "instagram:work"],
      labels: ["instagram:main", "work"],
    });
  });

  it("is empty for an item with no accounts, or with no known item", () => {
    expect(accountFieldsFor(item(), all)).toEqual({ accounts: [], labels: [] });
    expect(accountFieldsFor(undefined, all)).toEqual({ accounts: [], labels: [] });
  });

  it("uses the bare ref as the label for a removed account", () => {
    expect(accountFieldsFor(item(["youtube:gone"]), all)).toEqual({
      accounts: ["youtube:gone"],
      labels: ["youtube:gone"],
    });
  });
});
