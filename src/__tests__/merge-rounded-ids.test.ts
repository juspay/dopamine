import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  idMap,
  mergeEntries,
  mergeRoundedIds,
  pickAnswer,
  pkFromCode,
  undoMerge,
} from "../scripts/merge-rounded-ids.js";

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
const codeOf = (pk: string): string => {
  let code = "";
  for (let n = BigInt(pk); n > 0n; n /= 64n) code = ALPHABET[Number(n % 64n)] + code;
  return code;
};
const PAIR = "3890428129637670275";
const PAIR_ROUNDED = "3890428129637670400";
const ONCE = "4057764640676228123";
const ONCE_ROUNDED = String(Number(ONCE));
const id = (pk: string): string => `u_${pk}`;
const mp4 = (pk: string): string => `u_${pk}.mp4`;
const X = "x_2012993648601346800";

describe("the exact id", () => {
  it("comes from the short code, also with a private post's suffix", () => {
    expect(pkFromCode("DhQE3EVpaxH")).toMatch(/^40577646406762\d{5}$/);
    expect(pkFromCode(codeOf(PAIR))).toBe(PAIR);
    expect(pkFromCode(`${codeOf(PAIR)}private-suffix`)).toBe(PAIR);
    expect(() => pkFromCode("a b")).toThrow("not a short code");
  });

  it("maps a rounded id by its code, or by the exact copy when there is no code", () => {
    const byCode = idMap([{ pk: ONCE_ROUNDED, code: codeOf(ONCE), username: "u" }], [mp4(ONCE_ROUNDED)]);
    expect([...byCode.map]).toEqual([[id(ONCE_ROUNDED), id(ONCE)]]);
    expect([...idMap([], [mp4(PAIR), mp4(PAIR_ROUNDED)]).map]).toEqual([[id(PAIR_ROUNDED), id(PAIR)]]);
  });

  it("leaves alone what it cannot prove, an id that really ends in zeros, other users and X posts", () => {
    expect(idMap([], [mp4(PAIR_ROUNDED)])).toEqual({ map: new Map(), unproven: [id(PAIR_ROUNDED)] });
    const real = [{ pk: PAIR_ROUNDED, code: codeOf(PAIR_ROUNDED), username: "u" }];
    expect(idMap(real, [mp4(PAIR_ROUNDED)])).toEqual({ map: new Map(), unproven: [] });
    expect(idMap([], [mp4(PAIR), `v_${PAIR_ROUNDED}.mp4`]).map.size).toBe(0);
    expect(idMap([], [X, "x_2012993648601346750"]).map.size).toBe(0);
  });

  it("stops when a code and an id disagree, or two videos round to one id", () => {
    expect(() => idMap([{ pk: ONCE, code: codeOf(PAIR), username: "u" }], [])).toThrow("disagree");
    const near = "3890428129637670300";
    expect(() => idMap([], [mp4(PAIR), mp4(near.replace(/300$/, "301")), mp4(PAIR_ROUNDED)])).toThrow("more than one");
  });
});

describe("merging two copies", () => {
  it("keeps the fuller text and lists, the exact copy's other fields, and drops low_content when one is rich", () => {
    const out = mergeEntries(
      { transcript: "a", key_takeaways: [1, 2, 3], topics: [], category: "Tech", low_content: true },
      { transcript: "longer", key_takeaways: [1], topics: ["t"], category: "Other", verification_status: "verified" },
    );
    expect(out).toEqual({
      transcript: "longer",
      key_takeaways: [1, 2, 3],
      topics: ["t"],
      category: "Tech",
      verification_status: "verified",
    });
    expect(mergeEntries({ low_content: true }, { low_content: true })).toEqual({ low_content: true });
  });

  it("prefers a proposal, then a firm answer, then the later one", () => {
    const a = (verdict: string, answeredAt = "1") => ({ verdict, answeredAt });
    for (const [x, y, want] of [
      [a("not-fit", "2"), a("propose"), "propose"],
      [a("need-info", "2"), a("not-fit"), "not-fit"],
      [a("not-fit", "1"), a("already-have", "2"), "already-have"],
    ] as const) {
      expect(pickAnswer(x, y).verdict).toBe(want);
      expect(pickAnswer(y, x).verdict).toBe(want);
    }
  });
});

describe("mergeRoundedIds on a folder", () => {
  let root: string;
  let videos: string;
  const read = (f: string) => JSON.parse(fs.readFileSync(path.join(videos, `${f}.json`), "utf8"));
  const take = (n: number) => Array.from({ length: n }, () => ({ takeaway: "x" }));
  const answer = (pk: string, verdict: string) => ({ key: `${id(pk)}::P`, verdict, answeredAt: "1" });
  /** Every file and link below videos/, with its content or target. */
  const snapshot = () =>
    fs
      .readdirSync(videos, { recursive: true, withFileTypes: true })
      .filter((d) => !d.isDirectory() && !d.parentPath.includes("before-id-merge"))
      .map((d) => {
        const p = path.join(d.parentPath, d.name);
        return [path.relative(videos, p), d.isSymbolicLink() ? fs.readlinkSync(p) : fs.readFileSync(p, "utf8")];
      })
      .sort();

  beforeEach(() => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), "merge-ids-"));
    videos = path.join(root, "videos");
    for (const d of ["me_saved", "thumbnails", "classified/Tech"])
      fs.mkdirSync(path.join(videos, d), { recursive: true });
    for (const pk of [PAIR, PAIR_ROUNDED, ONCE_ROUNDED]) {
      fs.writeFileSync(path.join(videos, "me_saved", mp4(pk)), `video ${pk}`);
      fs.writeFileSync(path.join(videos, "thumbnails", `${id(pk)}.jpg`), `picture ${pk}`);
      fs.symlinkSync(`../../me_saved/${mp4(pk)}`, path.join(videos, "classified/Tech", mp4(pk)));
    }
    const data = {
      metadata: [
        { pk: PAIR, code: codeOf(PAIR), username: "u", accounts: ["a"] },
        { pk: PAIR_ROUNDED, code: codeOf(PAIR), username: "u", accounts: ["b"] },
        { pk: ONCE_ROUNDED, code: codeOf(ONCE), username: "u" },
      ],
      knowledge_base: {
        [mp4(PAIR_ROUNDED)]: { filename: mp4(PAIR_ROUNDED), transcript: "much longer", key_takeaways: take(2) },
        [mp4(PAIR)]: { filename: mp4(PAIR), transcript: "short", key_takeaways: take(3), category: "Tech" },
        [mp4(ONCE_ROUNDED)]: { filename: mp4(ONCE_ROUNDED), transcript: "once" },
        youtube_abc: { transcript: "yt" },
        [X]: { transcript: "x" },
      },
      research: { [mp4(PAIR_ROUNDED)]: { filename: mp4(PAIR_ROUNDED), items: [1] } },
      classifications: { [mp4(ONCE_ROUNDED)]: { pk: ONCE_ROUNDED, category: "Tech" } },
      triage: { [id(PAIR_ROUNDED)]: { tier: "second" }, [id(PAIR)]: { tier: "exact" } },
      project_mappings: { videoHashes: {}, mappings: { [id(PAIR)]: [], [id(PAIR_ROUNDED)]: [{ project: "P" }] } },
      project_briefs: { P: { actions: [{ title: "t", basedOn: [id(PAIR_ROUNDED), id(PAIR)] }] } },
      digest_state: { digestedIds: [id(PAIR), id(PAIR_ROUNDED), id(ONCE_ROUNDED)] },
      labels: { version: 1, labels: { [id(PAIR_ROUNDED)]: { tier: "a" } } },
      ideas_state: { written: [`${id(PAIR)}::P`, `${id(PAIR_ROUNDED)}::P`] },
      proposal_ledger: {
        [`${id(PAIR)}::P`]: answer(PAIR, "not-fit"),
        [`${id(PAIR_ROUNDED)}::P`]: answer(PAIR_ROUNDED, "propose"),
      },
    };
    for (const [f, v] of Object.entries(data)) fs.writeFileSync(path.join(videos, `${f}.json`), JSON.stringify(v));
  });
  afterEach(() => {
    vi.restoreAllMocks();
    fs.rmSync(root, { recursive: true, force: true });
  });

  it("only reports without apply", () => {
    const before = snapshot();
    expect(mergeRoundedIds(root, false)).toMatchObject({ merged: 2, movedAside: 4, renamed: 2, manifest: null });
    expect(snapshot()).toEqual(before);
  });

  it("leaves one entry per video in every file", () => {
    mergeRoundedIds(root, true);
    const kb = read("knowledge_base");
    expect(Object.keys(kb).sort()).toEqual([mp4(ONCE), mp4(PAIR), X, "youtube_abc"].sort());
    expect(kb[mp4(PAIR)]).toEqual({
      filename: mp4(PAIR),
      transcript: "much longer",
      key_takeaways: take(3),
      category: "Tech",
    });
    expect(kb[mp4(ONCE)]).toEqual({ filename: mp4(ONCE), transcript: "once" });
    expect(read("research")).toEqual({ [mp4(PAIR)]: { filename: mp4(PAIR), items: [1] } });
    expect(read("classifications")).toEqual({ [mp4(ONCE)]: { pk: ONCE, category: "Tech" } });
    expect(read("triage")).toEqual({ [id(PAIR)]: { tier: "exact" } });
    expect(read("project_mappings").mappings).toEqual({ [id(PAIR)]: [{ project: "P" }] });
    expect(read("project_briefs").P.actions[0].basedOn).toEqual([id(PAIR)]);
    expect(read("digest_state").digestedIds).toEqual([id(PAIR), id(ONCE)]);
    expect(read("labels").labels).toEqual({ [id(PAIR)]: { tier: "a" } });
    expect(read("ideas_state").written).toEqual([`${id(PAIR)}::P`]);
    expect(read("proposal_ledger")).toEqual({ [`${id(PAIR)}::P`]: answer(PAIR, "propose") });
    expect(read("metadata").map((m: { pk: string; accounts?: string[] }) => [m.pk, m.accounts])).toEqual([
      [PAIR, ["a", "b"]],
      [ONCE, undefined],
    ]);
  });

  it("moves second files aside, renames single ones, and changes no video", () => {
    mergeRoundedIds(root, true);
    const text = (...p: string[]) => fs.readFileSync(path.join(videos, ...p), "utf8");
    expect(fs.readdirSync(path.join(videos, "me_saved")).sort()).toEqual([mp4(PAIR), mp4(ONCE)].sort());
    expect(text("me_saved", mp4(PAIR))).toBe(`video ${PAIR}`);
    expect(text("me_saved", mp4(ONCE))).toBe(`video ${ONCE_ROUNDED}`);
    expect(text("thumbnails", `${id(ONCE)}.jpg`)).toBe(`picture ${ONCE_ROUNDED}`);
    expect(text("duplicates-2026-12", "me_saved", mp4(PAIR_ROUNDED))).toBe(`video ${PAIR_ROUNDED}`);
    expect(fs.readdirSync(path.join(videos, "classified/Tech"))).toEqual([mp4(PAIR)]);
  });

  it("finds nothing more to do, and refuses to overwrite its backup", () => {
    mergeRoundedIds(root, true);
    expect(mergeRoundedIds(root, false)).toMatchObject({ merged: 0, movedAside: 0, renamed: 0 });
    expect(() => mergeRoundedIds(root, true)).toThrow("EEXIST");
  });

  it("puts everything back", () => {
    const before = snapshot();
    mergeRoundedIds(root, true);
    undoMerge(root);
    expect(snapshot()).toEqual(before);
  });

  it("puts everything back after a run that stopped halfway", () => {
    const before = snapshot();
    const rename = fs.renameSync;
    let calls = 0;
    vi.spyOn(fs, "renameSync").mockImplementation((a, b) => {
      if (++calls === 4) throw new Error("disk trouble");
      rename(a, b);
    });
    expect(() => mergeRoundedIds(root, true)).toThrow("disk trouble");
    vi.restoreAllMocks();
    expect(snapshot()).not.toEqual(before);
    undoMerge(root);
    expect(snapshot()).toEqual(before);
  });

  it("changes nothing when a target name is taken", () => {
    const aside = path.join(videos, "duplicates-2026-12/me_saved");
    fs.mkdirSync(aside, { recursive: true });
    fs.writeFileSync(path.join(aside, mp4(PAIR_ROUNDED)), "mine");
    const before = snapshot();
    expect(() => mergeRoundedIds(root, true)).toThrow("already there");
    expect(snapshot()).toEqual(before);
  });
});
