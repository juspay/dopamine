import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { backfillAccounts } from "../sources/backfill-accounts.js";

let dir: string;
let metadata: string;
let store: string;

beforeEach(async () => {
  dir = await fs.mkdtemp(path.join(os.tmpdir(), "backfill-accounts-"));
  metadata = path.join(dir, "metadata.json");
  store = path.join(dir, "source_items.json");
});
afterEach(async () => {
  await fs.rm(dir, { recursive: true, force: true });
});

type Rec = { accounts?: string[] };
const read = async <T>(file: string): Promise<T> => JSON.parse(await fs.readFile(file, "utf8")) as T;

describe("backfillAccounts", () => {
  it("tags untagged records with their main account and leaves tagged ones alone", async () => {
    await fs.writeFile(
      metadata,
      JSON.stringify([{ pk: "1" }, { pk: "2", accounts: ["instagram:work"] }, { pk: "3", accounts: [] }]),
    );
    await fs.writeFile(
      store,
      JSON.stringify({
        youtube_a: { id: "youtube_a", source: "youtube" },
        x_b: { id: "x_b", source: "x" },
        x_c: { id: "x_c", source: "x", accounts: ["x:work"] },
      }),
    );
    expect(await backfillAccounts({ metadata, store })).toEqual({ metadata: 2, store: 2 });
    const m = await read<Rec[]>(metadata);
    expect(m.map((e) => e.accounts)).toEqual([["instagram:main"], ["instagram:work"], ["instagram:main"]]);
    const s = await read<Record<string, Rec>>(store);
    expect(s.youtube_a.accounts).toEqual(["youtube:main"]);
    expect(s.x_b.accounts).toEqual(["x:main"]);
    expect(s.x_c.accounts).toEqual(["x:work"]);
  });

  it("is idempotent: a second run tags nothing and leaves both files byte-identical", async () => {
    await fs.writeFile(metadata, JSON.stringify([{ pk: "1" }]));
    await fs.writeFile(store, JSON.stringify({ youtube_a: { id: "youtube_a", source: "youtube" } }));
    await backfillAccounts({ metadata, store });
    const [m, s] = [await fs.readFile(metadata, "utf8"), await fs.readFile(store, "utf8")];
    expect(await backfillAccounts({ metadata, store })).toEqual({ metadata: 0, store: 0 });
    expect(await fs.readFile(metadata, "utf8")).toBe(m);
    expect(await fs.readFile(store, "utf8")).toBe(s);
  });

  it("writes nothing when files are missing or fully tagged", async () => {
    expect(await backfillAccounts({ metadata, store })).toEqual({ metadata: 0, store: 0 });
    await expect(fs.access(metadata)).rejects.toThrow();
    await expect(fs.access(store)).rejects.toThrow();
  });
});
