import { describe, expect, it } from "vitest";
import { bodiesToBatch } from "../pipeline/piggyback/harvester.js";

const EXACT = "3890428129637670275";
const ROUNDED = "3890428129637670400";
const body = (...pks: string[]) =>
  `{"items":[${pks.map((pk) => `{"media":{"pk":${pk},"code":"c${pk}","media_type":2,"user":{"username":"u"}}}`).join(",")}]}`;
const pks = (bodies: string[], ...files: string[]) =>
  bodiesToBatch(bodies, new Set(files), "instagram:main").map((e) => e.pk);

describe("bodiesToBatch", () => {
  it("reads a new video under its exact id and tags the account", () => {
    const [entry] = bodiesToBatch([body(EXACT)], new Set(), "instagram:main");
    expect(entry).toMatchObject({ pk: EXACT, username: "u", accounts: ["instagram:main"] });
  });

  it("does not make a second copy of a video stored under either id", () => {
    expect(pks([body(EXACT)], `u_${EXACT}.mp4`)).toEqual([EXACT]);
    expect(pks([body(EXACT)], `u_${ROUNDED}.mp4`)).toEqual([ROUNDED]);
    expect(pks([body(EXACT)], `u_${EXACT}.mp4`, `u_${ROUNDED}.mp4`)).toEqual([EXACT]);
  });

  it("keeps two videos whose ids round to the same number apart, lists each once and skips a broken answer", () => {
    const near = "3890428129637670301";
    expect(pks([body(EXACT, near), "<html>", body(EXACT)])).toEqual([EXACT, near]);
  });
});
