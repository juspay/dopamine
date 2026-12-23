import { describe, expect, it } from "vitest";
import { webResponseToEntries } from "../pipeline/piggyback/map-web-media.js";
import { keepStoredIds, parseKeepingLongIds, roundedPk, sameVideoKey } from "../utils/instagram-id.js";

const EXACT = "3890428129637670275";
const ROUNDED = "3890428129637670400";

describe("parseKeepingLongIds", () => {
  it("keeps every digit of a long id sent as a number", () => {
    const text = `{"items":[{"media":{"pk":${EXACT},"code":"c","media_type":2,"carousel_media":[{"pk":${EXACT}}]}}]}`;
    const [entry] = webResponseToEntries(parseKeepingLongIds(text) as never);
    expect(entry.pk).toBe(EXACT);
    expect(entry.resources[0].pk).toBe(EXACT);
  });

  it("leaves strings, short numbers, fractions and exponents as they are", () => {
    const text = `{"a":"${EXACT}","b":12,"c":1.5,"d":1e30,"e":null,"f":[true]}`;
    expect(parseKeepingLongIds(text)).toEqual(JSON.parse(text));
  });
});

describe("sameVideoKey", () => {
  it("is the same for an id and its rounded copy, with or without .mp4", () => {
    expect(roundedPk(EXACT)).toBe(ROUNDED);
    const keys = [`a_b_${EXACT}`, `a_b_${ROUNDED}`, `a_b_${EXACT}.mp4`, `a_b_${ROUNDED}.mp4`].map(sameVideoKey);
    expect(new Set(keys).size).toBe(1);
  });

  it("keeps other videos, users and sources apart", () => {
    const ids = [`a_${EXACT}`, `b_${EXACT}`, "a_3890428129637680275", "youtube_scGMpiAszSg", "youtube_1y5ST5yZjec"];
    expect(new Set(ids.map(sameVideoKey)).size).toBe(ids.length);
    const tweets = ["x_2012993648601346750", "x_2012993648601346751"];
    expect(new Set(tweets.map(sameVideoKey)).size).toBe(2);
  });
});

describe("keepStoredIds", () => {
  const entry = { pk: EXACT, username: "a" };

  it("keeps the rounded id only when the video is stored under that name alone", () => {
    const run = (...files: string[]) => keepStoredIds([entry], new Set(files))[0].pk;
    expect(run(`a_${ROUNDED}.mp4`)).toBe(ROUNDED);
    expect(run(`a_${ROUNDED}.mp4`, `a_${EXACT}.mp4`)).toBe(EXACT);
    expect(run(`b_${ROUNDED}.mp4`)).toBe(EXACT);
    expect(run()).toBe(EXACT);
  });
});
