// src/__tests__/knowledge-request.test.ts
import { describe, expect, it } from "vitest";
import { buildKnowledgeRequest, isRejectedInput } from "../agents/knowledge.js";
import type { AcquiredAssets } from "../types/index.js";

const FRAMES_ONLY_NOTE =
  "\n\nNote: You are analyzing video frames (images), not the full video file. " +
  "Audio/speech is not available. For the transcript field, transcribe all legible visible text — " +
  "captions, speech bubbles, on-screen text, page and slide content — in full, in reading order, " +
  "frame by frame. Write at least one timestamped visual_description entry for every distinct frame. " +
  "If none is visible, set it to an empty string.";

const frames = (n: number): Buffer[] => Array.from({ length: n }, (_, i) => Buffer.from(`f${i}`));

describe("buildKnowledgeRequest", () => {
  it("frames only (IG): images branch + frames-only note + null override", () => {
    const a: AcquiredAssets = { videoPath: "/v.mp4", thumbnailPath: "/t.jpg", transcriptText: null };
    const req = buildKnowledgeRequest(a, frames(10));
    expect(req.input.images).toEqual(frames(10));
    expect(req.input.text).toContain(FRAMES_ONLY_NOTE);
    expect(req.input.files).toBeUndefined();
    expect(req.transcriptOverride).toBeNull();
  });

  it("frames + transcript (short YT): images branch + transcript note + override set", () => {
    const a: AcquiredAssets = { videoPath: "/v.mp4", thumbnailPath: null, transcriptText: "Real captions." };
    const req = buildKnowledgeRequest(a, frames(5));
    expect(req.input.images).toEqual(frames(5));
    expect(req.input.text).not.toContain(FRAMES_ONLY_NOTE);
    expect(req.input.text).toContain("Official transcript provided");
    expect(req.transcriptOverride).toBe("Real captions.");
  });

  it("transcript only (long YT): text-only branch + override set", () => {
    const a: AcquiredAssets = { videoPath: null, thumbnailPath: null, transcriptText: "YT transcript." };
    const req = buildKnowledgeRequest(a, null);
    expect(req.input.images).toBeUndefined();
    expect(req.input.files).toBeUndefined();
    expect(req.input.text).toContain("YT transcript.");
    expect(req.transcriptOverride).toBe("YT transcript.");
  });

  it("thumbnail only: files branch with the resolved thumbnail", () => {
    const a: AcquiredAssets = { videoPath: null, thumbnailPath: "/abs/thumb.jpg", transcriptText: null };
    const req = buildKnowledgeRequest(a, null);
    expect(req.input.files?.[0]).toBe("/abs/thumb.jpg");
    expect(req.transcriptOverride).toBeNull();
  });

  it("nothing available (both null): text-only, no files, null override", () => {
    const req = buildKnowledgeRequest({ videoPath: null, thumbnailPath: null, transcriptText: null }, null);
    expect(req.input.images).toBeUndefined();
    expect(req.input.files).toBeUndefined();
    expect(req.transcriptOverride).toBeNull();
  });

  it("video without captions: the video goes first, then the pictures, and the audio note is gone", () => {
    const a: AcquiredAssets = { videoPath: "/v.mp4", thumbnailPath: "/t.jpg", transcriptText: null };
    const req = buildKnowledgeRequest(a, frames(10), "data:video/mp4;base64,AA");
    expect(req.input.images).toEqual(["data:video/mp4;base64,AA", ...frames(10)]);
    expect(req.input.text).toContain("what is SPOKEN");
    expect(req.input.text).not.toContain("Audio/speech is not available");
    expect(req.transcriptOverride).toBeNull();
    expect(buildKnowledgeRequest(a, null, "data:video/mp4;base64,AA").input.images).toHaveLength(1);
  });

  it("official captions still win over the video", () => {
    const a: AcquiredAssets = { videoPath: "/v.mp4", thumbnailPath: null, transcriptText: "Real captions." };
    const req = buildKnowledgeRequest(a, frames(5), "data:video/mp4;base64,AA");
    expect(req.input.images).toEqual(frames(5));
    expect(req.transcriptOverride).toBe("Real captions.");
  });
});

describe("isRejectedInput", () => {
  it("is true only when the request itself was refused", () => {
    expect(isRejectedInput('{"code":400,"status":"INVALID_ARGUMENT"}')).toBe(true);
    expect(isRejectedInput("Request payload size exceeds the limit")).toBe(true);
    for (const e of ["429 RESOURCE_EXHAUSTED", "fetch failed: ETIMEDOUT", "knowledge: output was truncated"])
      expect(isRejectedInput(e)).toBe(false);
  });
});
