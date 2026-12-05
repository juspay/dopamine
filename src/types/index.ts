/** Mirrors the shape written by collect_metadata.py */
export interface MetadataEntry {
  pk: string;
  /** Sorted refs of the owner's accounts that saved this item, e.g. "instagram:main". */
  accounts?: string[];
  code: string;
  media_type: number;
  taken_at: string | null;
  caption_text: string | null;
  username: string | null;
  full_name: string | null;
  location: {
    pk: number;
    name: string;
    lat: number | null;
    lng: number | null;
  } | null;
  like_count: number;
  comment_count: number;
  video_url: string | null;
  thumbnail_url: string | null;
  resources: Array<{
    pk: string;
    media_type: number;
    video_url: string | null;
    thumbnail_url: string | null;
  }>;
}

/** Mirrors the shape written by extract_properties.py / PropertiesAgent */
export interface VideoProperties {
  duration: number;
  width: number;
  height: number;
  codec: string;
  file_size: number;
  bitrate: number;
  fps: number;
}

/** ffprobe JSON output structure (subset used by PropertiesAgent) */
export interface FfprobeStream {
  codec_type?: string;
  codec_name?: string;
  /** ffprobe emits width/height as numbers, not strings. */
  width?: number;
  height?: number;
  r_frame_rate?: string;
}

export interface FfprobeFormat {
  duration?: string;
  size?: string;
  bit_rate?: string;
}

export interface FfprobeOutput {
  streams?: FfprobeStream[];
  format?: FfprobeFormat;
}

// ---------------------------------------------------------------------------
// Multi-provider source model
// ---------------------------------------------------------------------------

/** Supported content-source providers, as a runtime list so tests can walk it. */
export const SOURCE_KINDS = ["instagram", "youtube", "x"] as const;
export type SourceKind = (typeof SOURCE_KINDS)[number];

/** Supported content formats. (Reserved future: "image_post" | "article_link".) */
export type ContentType = "short_video" | "long_video" | "text_post";

/**
 * Local assets resolved for a SourceItem before AI processing. Each agent builds
 * its own model input from whatever is present, so a real transcript is an
 * additional signal that can coexist with frames.
 */
export interface AcquiredAssets {
  /** Local mp4 → frames; null for transcript-only items (long YouTube videos). */
  videoPath: string | null;
  /** Fallback image when no/over-threshold video. */
  thumbnailPath: string | null;
  /** Authoritative caption text (YouTube); null for Instagram (frames-only). */
  transcriptText: string | null;
}

/**
 * Source-agnostic item record (the unified entry written to metadata.json).
 * id is the knowledge_base key — IG: "{username}_{pk}.mp4" (legacy); YT: "youtube_{videoId}"; X: "x_{tweetId}".
 */
export interface SourceItem {
  id: string;
  /** Sorted refs of the owner's accounts that saved this item, e.g. "youtube:work". */
  accounts?: string[];
  source: SourceKind;
  content_type: ContentType;
  title: string | null;
  author: string | null;
  caption_text: string | null;
  url: string | null;
  thumbnail_url: string | null;
  published_at: string | null;
  duration_seconds: number | null;
  /** Present for Instagram items; the full legacy record, nested for downstream compat. */
  ig?: MetadataEntry;
  /** Present for YouTube items. */
  yt?: { videoId: string; channelId: string | null; caption_file: string | null };
  /** Present for X items. */
  x?: {
    tweetId: string;
    handle: string;
    videoUrl: string | null;
    links: string[];
    quoted: { handle: string; text: string; links: string[] } | null;
  };
}
