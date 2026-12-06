/**
 * Data builder — Tasks 1.1-1.4
 *
 * Reads all video data files and emits static JSON to dashboard/data/:
 *   dashboard/data/index.json      — {meta, videos: IndexRecord[]}
 *   dashboard/data/video/<id>.json — VideoDetail (one per video)
 *   dashboard/data/facets.json     — Facets
 *   dashboard/data/tools.json      — ToolRecord[]
 *   dashboard/data/meta.json       — Meta
 *
 * Output types mirror web/src/lib/types.ts EXACTLY.
 * Cannot import from web/ since tsconfig rootDir=src.
 * If types change, update both files.
 */

// Side-effect import so .env loads BEFORE config.js evaluates, exactly as
// runner.ts does. Without it a standalone `npm run dashboard:data` computed
// CONFIG.VIDEOS_DIR from an unset INSTAGRAM_USERNAME (-> videos/user_saved),
// so the mp4 existence check missed every file and the dashboard shipped with
// hasVideo:false and videoPath:null for all 478 videos — no player anywhere.
import "dotenv/config";

import fs from "node:fs/promises";
import path from "node:path";
import type { CatalogRecord } from "../agents/catalog.js";
import { CONFIG } from "../pipeline/config.js";
import { loadState } from "../pipeline/state.js";
import { type ProjectBriefs, briefSourceCount } from "../schemas/brief.js";
import { type AccountEntry, labelsFor, loadAccounts } from "../sources/accounts.js";
import { loadItemIndex } from "../sources/store.js";
import { type Takeaway, takeawayText, takeawayTitleText } from "../schemas/knowledge.js";
import { type ActionabilityDisplay, type TriageFile, type Tier as TriageTier, UNTRIAGED } from "../schemas/triage.js";
import type { MetadataEntry, SourceItem, VideoProperties } from "../types/index.js";
import { makeVideoId } from "../utils/video-id.js";
import { catBg, catColor } from "./colors.js";
import { type QualityInput, type Tier, qualityScore, tierOf } from "./quality.js";
import { computeRelated } from "./related.js";
import type { RelInput } from "./related.js";
import {
  creatorFor,
  dateFor,
  metadataByVideoFile,
  resolveThumb,
  resolveVideoFile,
  sourceUrlFor,
} from "./source-fields.js";
import { deriveTitle } from "./title.js";

/** Dashboard author: prefer catalog author, then instagram_user, then the username fallback. */
export function resolveDashboardAuthor(author: string, instagramUser: string, fallbackUsername: string): string {
  if (author !== "") return author;
  if (instagramUser !== "") return instagramUser;
  return fallbackUsername;
}

// ---------------------------------------------------------------------------
// Output types (mirrors web/src/lib/types.ts — update both files together)
// ---------------------------------------------------------------------------

interface IndexRecord {
  id: string;
  title: string;
  username: string;
  fullName: string;
  source: string;
  contentType: string;
  author: string;
  /** Link to the original watch or post page; null for Instagram. */
  sourceUrl: string | null;
  category: string;
  subcategory: string;
  tags: string[];
  thumb: string;
  date: string;
  likes: number;
  durationSec: number;
  verification: string;
  confidence: number;
  implementability: number;
  usefulness: string;
  hasVideo: boolean;
  appliesTo: string[];
  quality: number;
  tier: Tier;
  actionability: ActionabilityDisplay;
  /** Populated only when tier==='thin'; null otherwise. */
  thinReason: ThinReason | null;
  /** Refs of the owner's accounts that saved this item, e.g. "instagram:work"; empty when unknown. */
  accounts: string[];
  /** One display label per entry of `accounts`; a removed account shows as its bare ref. */
  labels: string[];
}

interface ActionableItem {
  name: string;
  type: string;
  description: string;
  url: string;
  installCommand: string;
  code: string;
  urlStatus: string;
  verification: string;
}

interface LinkItem {
  name?: string;
  url: string;
  type?: string;
  description?: string;
  timestamp?: string;
}

interface ItemResult {
  itemName: string;
  researchSummary: string;
  implementationResult: string;
  isUrlLive: string;
  notes: string;
}

interface VideoDetail extends IndexRecord {
  code: string;
  pk: string | null;
  caption: string;
  hashtags: string[];
  transcript: string;
  visualDescription: string;
  keyTakeaways: string[];
  topics: string[];
  links: LinkItem[];
  actionableItems: ActionableItem[];
  verificationSummary: string;
  itemResults: ItemResult[];
  relatedIds: string[];
  videoPath: string | null;
  resolution: string;
  fileSizeMb: number;
}

/** Why a thin video is thin. The pipeline already knows — classification threw,
 *  extraction ran but yielded nothing, or extraction never ran — but until now
 *  it dropped that on the floor, so the UI could only say "low quality". */
export type ThinReason = "classification-failed" | "extraction-empty" | "not-extracted" | "low-signal";

interface ThinKnowledgeView {
  low_content?: boolean;
  error?: string;
  transcript?: unknown;
  visual_description?: unknown;
  key_takeaways?: unknown[];
  topics?: unknown[];
}

/** Did extraction actually yield anything? knowledge.ts preserves prior content
 *  when a retry fails, so `error` alone does not mean the record is empty. */
function hasExtractedContent(kb: ThinKnowledgeView): boolean {
  const text = (v: unknown): boolean => typeof v === "string" && v.trim() !== "";
  return (
    text(kb.transcript) ||
    text(kb.visual_description) ||
    (Array.isArray(kb.key_takeaways) && kb.key_takeaways.length > 0) ||
    (Array.isArray(kb.topics) && kb.topics.length > 0)
  );
}

export function thinReasonFor(cls: { error?: string } | undefined, kb: ThinKnowledgeView | undefined): ThinReason {
  if (cls?.error) return "classification-failed";
  if (kb === undefined) return "not-extracted";
  if (kb.low_content) return "extraction-empty";
  // An error on a record that still holds real content is a retry marker, not
  // an empty extraction — saying "found little content" would contradict the
  // transcript rendered directly below it on the page.
  if (kb.error) return hasExtractedContent(kb) ? "low-signal" : "extraction-empty";
  return "low-signal"; // extraction succeeded; the content itself carries little
}

interface CategoryFacet {
  name: string;
  count: number;
  color: string;
  bg: string;
}

interface Facets {
  categories: CategoryFacet[];
  creators: { name: string; fullName: string; count: number }[];
  tags: { name: string; count: number }[];
  topics: { name: string; count: number }[];
  projects: { name: string; count: number }[];
  actionability: { name: string; count: number }[];
}

interface ProjectMappingRaw {
  project: string;
  confidence: "high" | "medium" | "low";
  reason: string;
}

interface ProjectMappingsFileRaw {
  portfolioHash: string;
  mappings: Record<string, ProjectMappingRaw[]>;
}

/** Projects mapped to a video at medium+ confidence, deduped, for chips + facet. */
export function accountFieldsFor(
  item: SourceItem | undefined,
  all: AccountEntry[],
): { accounts: string[]; labels: string[] } {
  const accounts = item?.accounts ?? [];
  return { accounts, labels: labelsFor(accounts, all) };
}

export function appliesToFor(mappings: Record<string, ProjectMappingRaw[]>, id: string): string[] {
  const list = mappings[id] ?? [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const m of list) {
    if (m.confidence === "low" || seen.has(m.project)) continue;
    seen.add(m.project);
    out.push(m.project);
  }
  return out;
}

interface ToolRecord {
  name: string;
  type: string;
  url: string;
  urlStatus: string;
  videoId: string;
  videoTitle: string;
  username: string;
  category: string;
  verification: string;
  description: string;
}

interface Meta {
  generatedAt: string;
  totalVideos: number;
  totalCategories: number;
  totalDurationSec: number;
}

interface IndexFile {
  meta: Meta;
  videos: IndexRecord[];
}

// ---------------------------------------------------------------------------
// Raw data shapes (from video pipeline files)
// ---------------------------------------------------------------------------

interface ClassificationEntry {
  pk?: string | null;
  code?: string | null;
  username?: string | null;
  category?: string;
  subcategory?: string;
  tags?: string[];
  description?: string;
  language?: string;
  mood?: string;
  /** Set when classification itself failed; explains an otherwise-mysterious
   *  empty record (see thinReasonFor). */
  error?: string;
}

interface KnowledgeEntry {
  category?: string;
  subcategory?: string;
  username?: string;
  classification_tags?: string[];
  transcript?: string | string[];
  visual_description?: string | Array<{ timestamp?: string; description?: string }>;
  links_and_resources?: Array<{ url?: string; description?: string; timestamp?: string }>;
  key_takeaways?: Takeaway[];
  topics?: string[];
  low_content?: boolean;
  error?: string;
}

interface AnalysisItemRaw {
  type?: string;
  name?: string;
  item_name?: string;
  description?: string;
  install_command?: string;
  code?: string;
  url?: string;
  verification_steps?: string[] | string;
}

interface AnalysisEntry {
  filename?: string;
  category?: string;
  actionable_items?: AnalysisItemRaw[];
  implementability_score?: number;
  usefulness_prediction?: string;
  error?: string;
}

interface ResearchItemRaw {
  item_name?: string;
  item_type?: string;
  url_status?: string;
  url_checked?: string;
  web_research?: string;
  claim_verification?: string;
  github_info?: string;
  alternatives?: string;
  last_checked?: string;
}

interface ResearchEntry {
  filename?: string;
  items?: ResearchItemRaw[];
  researched_at?: string;
}

interface VerificationItemResultRaw {
  item_name?: string;
  research_summary?: string;
  implementation_result?: string;
  is_url_live?: string;
  notes?: string;
}

interface VerificationEntry {
  filename?: string;
  verified_at?: string;
  overall_score?: string;
  summary?: string;
  item_results?: VerificationItemResultRaw[];
  confidence?: number;
  error?: string;
}

interface LinksV2Entry {
  links?: Array<{
    name?: string;
    url?: string;
    type?: string;
    description?: string;
    timestamp?: string;
  }>;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function normalizeTranscript(raw: KnowledgeEntry["transcript"]): string {
  if (!raw) return "";
  const out = Array.isArray(raw) ? raw.map(String).join("\n") : String(raw);
  // Legacy corruption guard: some early extractions String()-ified an array of
  // objects into "[object Object]" lines and persisted that. Treat as empty.
  return out.includes("[object Object]") ? "" : out;
}

function normalizeVisualDescription(raw: KnowledgeEntry["visual_description"]): string {
  if (!raw) return "";
  let out: string;
  if (Array.isArray(raw)) {
    out = raw
      .map((item) => {
        if (typeof item === "object" && item !== null) {
          const ts = item.timestamp ?? "";
          const desc = item.description ?? "";
          return ts ? `[${ts}] ${desc}` : desc;
        }
        return String(item);
      })
      .join("\n");
  } else {
    out = String(raw);
  }
  // Same "[object Object]" corruption guard as transcript.
  return out.includes("[object Object]") ? "" : out;
}

/**
 * Normalize a tool / actionable-item URL for display:
 *  - take the first URL when several are packed into one field
 *    ("https://a, https://b" / "https://a | https://b")
 *  - drop ephemeral Google grounding-redirect links (search artifacts that
 *    expire by design — the research agent should resolve the target, not
 *    store the redirect)
 *  - keep valid http(s) URLs as-is
 *  - upgrade bare domains ("notion.so", "calendly.com/x") to https://
 *  - drop free-text / non-URL strings ("N/A: macOS…", search instructions)
 */
export function normalizeToolUrl(raw: unknown): string {
  const s0 = String(raw ?? "").trim();
  if (!s0) return "";
  // First whitespace/pipe-delimited token, trailing punctuation stripped
  // (commas, quotes, backticks, brackets left over from markdown/prose). URLs
  // never contain raw whitespace, so this won't corrupt a single valid URL
  // (including one with commas in its query string).
  const s = s0
    .split(/[\s|]+/)[0]
    .replace(/^[`'"([]+/, "")
    .replace(/[,'"`)\]]+$/, "");
  if (/vertexaisearch\.cloud\.google\.com\/grounding-api-redirect/i.test(s)) {
    return "";
  }
  if (/^https?:\/\//i.test(s)) return s;
  if (/^[a-z0-9][a-z0-9.-]*\.[a-z]{2,}(\/\S*)?$/i.test(s)) {
    return `https://${s}`;
  }
  return "";
}

/**
 * Match a verification item_name to an analysis item.
 * Verif item_name is often "Analysis Name (type)" so we strip backticks
 * and check substring matches.
 */
function matchVerifItemToAnalysis(
  verifItemName: string,
  analysisItems: AnalysisItemRaw[],
): AnalysisItemRaw | undefined {
  const vn = verifItemName.toLowerCase();
  return analysisItems.find((ai) => {
    const an = String(ai.name ?? ai.item_name ?? "").toLowerCase();
    const anClean = an.replace(/`/g, "");
    return (
      vn.startsWith(an) || vn.startsWith(anClean) || vn.includes(an) || (anClean.length > 0 && vn.includes(anClean))
    );
  });
}

// ---------------------------------------------------------------------------
// Main entry
// ---------------------------------------------------------------------------

export async function buildDashboardData(): Promise<void> {
  console.log("\n=== Data Builder ===");

  const knowledge = await loadState<Record<string, KnowledgeEntry>>(CONFIG.STATE.KNOWLEDGE_BASE, {});
  const catalog = await loadState<CatalogRecord[]>(CONFIG.STATE.CATALOG, []);
  const classifications = await loadState<Record<string, ClassificationEntry>>(CONFIG.STATE.CLASSIFICATIONS, {});
  const metadata = await loadState<MetadataEntry[]>(CONFIG.STATE.METADATA, []);
  const analysis = await loadState<Record<string, AnalysisEntry>>(CONFIG.STATE.ANALYSIS, {});
  const research = await loadState<Record<string, ResearchEntry>>(CONFIG.STATE.RESEARCH, {});
  const verifications = await loadState<Record<string, VerificationEntry>>(CONFIG.STATE.VERIFICATIONS, {});
  const linksV2 = await loadState<Record<string, LinksV2Entry>>(CONFIG.STATE.LINKS_V2, {});
  const videoProperties = await loadState<Record<string, VideoProperties>>(CONFIG.STATE.PROPERTIES, {});
  const projectMappingsFile = await loadState<ProjectMappingsFileRaw>(CONFIG.STATE.PROJECT_MAPPINGS, {
    portfolioHash: "",
    mappings: {},
  });
  const projectMappings = projectMappingsFile.mappings ?? {};
  const projectBriefs = await loadState<ProjectBriefs>(CONFIG.STATE.PROJECT_BRIEFS, {});
  const triageFile = await loadState<TriageFile>(CONFIG.STATE.TRIAGE, {});
  const triageById = new Map<string, TriageTier>(Object.entries(triageFile).map(([id, e]) => [id, e.tier]));
  const itemIndex = await loadItemIndex();
  const accountEntries = await loadAccounts().catch((err: unknown) => {
    console.warn(`Accounts file unreadable, showing bare account refs: ${(err as Error).message}`);
    return [] as AccountEntry[];
  });

  console.log(`Catalog: ${catalog.length}, KB: ${Object.keys(knowledge).length}`);
  console.log(`Analysis: ${Object.keys(analysis).length}, Verif: ${Object.keys(verifications).length}`);
  console.log(`Research: ${Object.keys(research).length}, Links: ${Object.keys(linksV2).length}`);

  // O(1) lookup maps
  const catalogByFilename = new Map(catalog.map((c) => [c.filename, c]));
  const metadataByPk = new Map(metadata.map((m) => [m.pk, m]));
  const metadataByFile = metadataByVideoFile(metadata);

  // Union of all known filenames
  const allFilenames = new Set<string>([
    ...catalog.map((c) => c.filename),
    ...Object.keys(classifications),
    ...Object.keys(knowledge),
  ]);
  console.log(`Total unique filenames: ${allFilenames.size}`);

  const fileExists = (p: string): Promise<boolean> =>
    fs.access(p).then(
      () => true,
      () => false,
    );

  // Build normalized video records
  type NormalizedVideo = VideoDetail & { _filename: string };
  const normalized: NormalizedVideo[] = [];

  for (const filename of allFilenames) {
    const catEntry = catalogByFilename.get(filename);
    const classEntry = classifications[filename];
    const kbEntry = knowledge[filename];
    const anEntry = analysis[filename];
    const verifEntry = verifications[filename];
    const resEntry = research[filename];
    const linksEntry = linksV2[filename];
    const props = videoProperties[filename];

    const id = makeVideoId(filename);

    // pk: from classifications or parse filename pattern {username}_{pk}.mp4
    const pkFromClassification = classEntry?.pk ?? null;
    const pkFromFilename = ((): string | null => {
      const match = filename.match(/^.+_(\d+)\.mp4$/);
      return match ? match[1] : null;
    })();
    const pk = pkFromClassification ?? pkFromFilename;

    const code = classEntry?.code ?? null;
    const item = itemIndex.get(filename);
    // Enrich with metadata; older multi-video downloads are found by their video's file name
    const metaEntry = pk ? metadataByPk.get(pk) : metadataByFile.get(filename);
    const username = creatorFor(
      item,
      classEntry?.username || kbEntry?.username || catEntry?.instagram_user || metaEntry?.username || "",
    );
    const fullName = metaEntry?.full_name ?? "";

    const title = deriveTitle(
      catEntry?.description,
      takeawayTitleText(kbEntry?.key_takeaways?.[0]),
      classEntry?.description,
    );

    const category = classEntry?.category ?? kbEntry?.category ?? catEntry?.category ?? "Other";
    const subcategory = classEntry?.subcategory ?? kbEntry?.subcategory ?? catEntry?.subcategory ?? "";

    const tags: string[] = classEntry?.tags ?? catEntry?.tags ?? [];
    const date = dateFor(item, catEntry?.taken_at ?? "");
    const likes = catEntry?.like_count ?? 0;
    const durationSec = catEntry?.duration_seconds ?? 0;

    // Thumbnail: use original filename stem (before any id sanitization)
    const stem = filename.endsWith(".mp4") ? filename.slice(0, -4) : filename;
    const thumb = await resolveThumb(item, stem, fileExists);
    const sourceUrl = sourceUrlFor(item);

    // Where the item's source keeps its video, and whether the file is there
    const { hasVideo, videoPath } = await resolveVideoFile(item, filename, fileExists);

    // No verification record: distinguish "analysed but had no actionable items
    // to verify" (definitive → not_verifiable) from "never analysed" (→ unknown).
    const analysedNoItems = !!anEntry && (anEntry.actionable_items?.length ?? 0) === 0;
    const verification = verifEntry?.overall_score ?? (analysedNoItems ? "not_verifiable" : "unknown");
    const confidence = Math.round(verifEntry?.confidence ?? 0);
    const verificationSummary = verifEntry?.summary ?? "";
    const implementability = anEntry?.implementability_score ?? 0;
    const usefulness = anEntry?.usefulness_prediction ?? "unknown";

    const transcript = normalizeTranscript(kbEntry?.transcript);
    const visualDescription = normalizeVisualDescription(kbEntry?.visual_description);
    const keyTakeaways = (kbEntry?.key_takeaways ?? []).map(takeawayText);
    const topics = kbEntry?.topics ?? [];

    // Clean each link URL through the same normalizer used for tools: strips
    // grounding-redirects and multi-URL/trailing-punctuation artifacts. Links
    // whose URL cleans to nothing (e.g. an ephemeral grounding redirect) are
    // dropped — without a usable URL they're not a link.
    const links: LinkItem[] = (linksEntry?.links ?? [])
      .map((l) => ({
        name: l.name,
        url: normalizeToolUrl(l.url),
        type: l.type,
        description: l.description,
        timestamp: l.timestamp,
      }))
      .filter((l) => l.url !== "");

    // Merge analysis actionable items with research url_status + verif item_results
    const researchByItemName = new Map<string, ResearchItemRaw>();
    for (const ri of resEntry?.items ?? []) {
      if (ri.item_name) researchByItemName.set(ri.item_name, ri);
    }

    const verifItemResults = verifEntry?.item_results ?? [];
    const verifByItemName = new Map<string, VerificationItemResultRaw>();
    for (const vir of verifItemResults) {
      if (vir.item_name) verifByItemName.set(vir.item_name, vir);
    }

    const actionableItems: ActionableItem[] = [];
    for (const rawItem of anEntry?.actionable_items ?? []) {
      const name = String(rawItem.name ?? rawItem.item_name ?? "").trim();
      if (!name) continue;

      const researchMatch = researchByItemName.get(name);
      const urlStatus = researchMatch?.url_status ?? "";

      // Find matching verif item result using fuzzy name matching
      let verifItemMatch: VerificationItemResultRaw | undefined;
      for (const [vn, vir] of verifByItemName) {
        if (matchVerifItemToAnalysis(vn, [rawItem])) {
          verifItemMatch = vir;
          break;
        }
      }

      actionableItems.push({
        name,
        type: String(rawItem.type ?? ""),
        description: String(rawItem.description ?? ""),
        url: normalizeToolUrl(rawItem.url),
        installCommand: String(rawItem.install_command ?? ""),
        code: String(rawItem.code ?? ""),
        urlStatus,
        verification: verifItemMatch?.is_url_live ?? "",
      });
    }

    const itemResults: ItemResult[] = verifItemResults.map((vir) => ({
      itemName: vir.item_name ?? "",
      researchSummary: vir.research_summary ?? "",
      implementationResult: vir.implementation_result ?? "",
      isUrlLive: vir.is_url_live ?? "",
      notes: vir.notes ?? "",
    }));

    const caption = catEntry?.caption ?? "";
    const hashtags = catEntry?.hashtags ?? [];

    let resolution = catEntry?.resolution ?? "";
    if (!resolution && props) {
      resolution = `${props.width}x${props.height}`;
    }
    const fileSizeMb = catEntry?.file_size_mb ?? (props ? props.file_size / (1024 * 1024) : 0);

    const source = catEntry?.source ?? "instagram";
    const contentType = catEntry?.content_type ?? "short_video";
    const author = resolveDashboardAuthor(catEntry?.author ?? "", catEntry?.instagram_user ?? "", username);

    const appliesTo = appliesToFor(projectMappings, id);
    const qi: QualityInput = { verification, usefulness, confidence, implementability, appliesTo, tags, likes };
    const quality = qualityScore(qi);
    const tier = tierOf(qi);
    const actionability: ActionabilityDisplay = triageById.get(id) ?? UNTRIAGED;
    const thinReason = tier === "thin" ? thinReasonFor(classEntry, kbEntry) : null;

    normalized.push({
      _filename: filename,
      id,
      title,
      username,
      fullName,
      source,
      contentType,
      author,
      sourceUrl,
      category,
      subcategory,
      tags,
      thumb,
      date,
      likes,
      durationSec,
      verification,
      confidence,
      implementability,
      usefulness,
      hasVideo,
      appliesTo,
      quality,
      tier,
      actionability,
      thinReason,
      ...accountFieldsFor(item, accountEntries),
      code: code ?? "",
      pk,
      caption,
      hashtags,
      transcript,
      visualDescription,
      keyTakeaways,
      topics,
      links,
      actionableItems,
      verificationSummary,
      itemResults,
      relatedIds: [],
      videoPath,
      resolution,
      fileSizeMb,
    });
  }

  // Quality-first ordering: lead with the most useful, applicable, verified
  // learnings and let the thin tail sink to the bottom. Recency stays available
  // as an explicit sort in the app. Quality/tier were computed per video above.
  const TIER_RANK: Record<Tier, number> = { featured: 0, standard: 1, thin: 2 };
  normalized.sort((a, b) => {
    if (a.tier !== b.tier) return TIER_RANK[a.tier] - TIER_RANK[b.tier];
    if (b.quality !== a.quality) return b.quality - a.quality;
    return (b.date || "").localeCompare(a.date || "");
  });

  // Compute related IDs
  const relInputs: RelInput[] = normalized.map((v) => ({
    id: v.id,
    tags: v.tags,
    topics: v.topics,
    category: v.category,
    username: v.username,
    toolUrls: v.actionableItems.map((ai) => ai.url).filter((u) => u.length > 0),
    date: v.date,
  }));
  const relatedMap = computeRelated(relInputs);
  for (const v of normalized) {
    v.relatedIds = relatedMap.get(v.id) ?? [];
  }

  // ---------------------------------------------------------------------------
  // Output
  // ---------------------------------------------------------------------------

  const dataDir = path.resolve("dashboard", "data");
  const videoDataDir = path.join(dataDir, "video");
  await fs.mkdir(videoDataDir, { recursive: true });

  // Meta
  const totalDurationSec = normalized.reduce((s, v) => s + (v.durationSec ?? 0), 0);
  const categories = new Set(normalized.map((v) => v.category));
  const meta: Meta = {
    generatedAt: new Date().toISOString(),
    totalVideos: normalized.length,
    totalCategories: categories.size,
    totalDurationSec,
  };

  // Index
  const indexRecords: IndexRecord[] = normalized.map((v) => ({
    id: v.id,
    title: v.title,
    username: v.username,
    fullName: v.fullName,
    source: v.source,
    contentType: v.contentType,
    author: v.author,
    sourceUrl: v.sourceUrl,
    category: v.category,
    subcategory: v.subcategory,
    tags: v.tags,
    thumb: v.thumb,
    date: v.date,
    likes: v.likes,
    durationSec: v.durationSec,
    verification: v.verification,
    confidence: v.confidence,
    implementability: v.implementability,
    usefulness: v.usefulness,
    hasVideo: v.hasVideo,
    appliesTo: v.appliesTo,
    quality: v.quality,
    tier: v.tier,
    actionability: v.actionability,
    thinReason: v.thinReason,
    accounts: v.accounts,
    labels: v.labels,
  }));

  const indexFile: IndexFile = { meta, videos: indexRecords };
  await fs.writeFile(path.join(dataDir, "index.json"), JSON.stringify(indexFile), "utf8");

  // Per-video detail files (ensure unique IDs)
  const usedIds = new Map<string, number>();
  for (const v of normalized) {
    let safeId = v.id;
    const count = usedIds.get(safeId) ?? 0;
    if (count > 0) safeId = `${safeId}_${count}`;
    usedIds.set(v.id, count + 1);

    const detail: VideoDetail = {
      id: safeId,
      title: v.title,
      username: v.username,
      fullName: v.fullName,
      source: v.source,
      contentType: v.contentType,
      author: v.author,
      sourceUrl: v.sourceUrl,
      category: v.category,
      subcategory: v.subcategory,
      tags: v.tags,
      thumb: v.thumb,
      date: v.date,
      likes: v.likes,
      durationSec: v.durationSec,
      verification: v.verification,
      confidence: v.confidence,
      implementability: v.implementability,
      usefulness: v.usefulness,
      hasVideo: v.hasVideo,
      appliesTo: v.appliesTo,
      quality: v.quality,
      tier: v.tier,
      actionability: v.actionability,
      thinReason: v.thinReason,
      accounts: v.accounts,
      labels: v.labels,
      code: v.code,
      pk: v.pk,
      caption: v.caption,
      hashtags: v.hashtags,
      transcript: v.transcript,
      visualDescription: v.visualDescription,
      keyTakeaways: v.keyTakeaways,
      topics: v.topics,
      links: v.links,
      actionableItems: v.actionableItems,
      verificationSummary: v.verificationSummary,
      itemResults: v.itemResults,
      relatedIds: v.relatedIds,
      videoPath: v.videoPath,
      resolution: v.resolution,
      fileSizeMb: v.fileSizeMb,
    };

    await fs.writeFile(path.join(videoDataDir, `${safeId}.json`), JSON.stringify(detail), "utf8");
  }

  // Facets
  const catCountMap = new Map<string, number>();
  for (const v of normalized) {
    catCountMap.set(v.category, (catCountMap.get(v.category) ?? 0) + 1);
  }
  const facetCategories: CategoryFacet[] = [...catCountMap.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([name, count]) => ({
      name,
      count,
      color: catColor(name),
      bg: catBg(name),
    }));

  const creatorMap = new Map<string, { fullName: string; count: number }>();
  for (const v of normalized) {
    if (!v.username) continue;
    const existing = creatorMap.get(v.username);
    if (existing) {
      existing.count += 1;
      if (!existing.fullName && v.fullName) existing.fullName = v.fullName;
    } else {
      creatorMap.set(v.username, { fullName: v.fullName, count: 1 });
    }
  }
  const facetCreators = [...creatorMap.entries()]
    .sort((a, b) => b[1].count - a[1].count)
    .map(([name, { fullName, count }]) => ({ name, fullName, count }));

  const tagCountMap = new Map<string, number>();
  for (const v of normalized) {
    for (const tag of v.tags) {
      if (tag) tagCountMap.set(tag, (tagCountMap.get(tag) ?? 0) + 1);
    }
  }
  const facetTags = [...tagCountMap.entries()].sort((a, b) => b[1] - a[1]).map(([name, count]) => ({ name, count }));

  const topicCountMap = new Map<string, number>();
  for (const v of normalized) {
    for (const topic of v.topics) {
      if (topic) topicCountMap.set(topic, (topicCountMap.get(topic) ?? 0) + 1);
    }
  }
  const facetTopics = [...topicCountMap.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([name, count]) => ({ name, count }));

  const projectCountMap = new Map<string, number>();
  for (const v of normalized) {
    for (const project of v.appliesTo) {
      if (project) projectCountMap.set(project, (projectCountMap.get(project) ?? 0) + 1);
    }
  }
  const facetProjects = [...projectCountMap.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([name, count]) => ({ name, count }));

  const actionabilityCounts = new Map<string, number>();
  for (const v of normalized)
    actionabilityCounts.set(v.actionability, (actionabilityCounts.get(v.actionability) ?? 0) + 1);
  const facetActionability = [...actionabilityCounts.entries()].map(([name, count]) => ({ name, count }));

  const facets: Facets = {
    categories: facetCategories,
    creators: facetCreators,
    tags: facetTags,
    topics: facetTopics,
    projects: facetProjects,
    actionability: facetActionability,
  };
  await fs.writeFile(path.join(dataDir, "facets.json"), JSON.stringify(facets), "utf8");

  // Tools: flatten actionableItems with non-empty url. Unverified videos used to
  // be dropped here, which hid 145 of 478 videos (and 59% of recent ones) from
  // /tools entirely — a brand-new save contributed nothing until it happened to
  // verify well. They are included now and carry their verification status, so
  // the table can mark them rather than the builder silently discarding them.
  const urlStatusPriority: Record<string, number> = {
    live: 0,
    redirect: 1,
    error: 2,
    timeout: 3,
    dead: 4,
    no_url: 5,
    "": 6,
  };

  const toolMap = new Map<string, ToolRecord>();
  for (const v of normalized) {
    for (const ai of v.actionableItems) {
      if (!ai.url) continue;
      const key = `${ai.name}|||${ai.url}`;
      const existing = toolMap.get(key);
      const existingPriority = urlStatusPriority[existing?.urlStatus ?? ""] ?? 99;
      const newPriority = urlStatusPriority[ai.urlStatus] ?? 99;
      if (!existing || newPriority < existingPriority) {
        toolMap.set(key, {
          name: ai.name,
          type: ai.type,
          url: ai.url,
          urlStatus: ai.urlStatus,
          videoId: v.id,
          videoTitle: v.title,
          username: v.username,
          category: v.category,
          verification: v.verification,
          description: ai.description,
        });
      }
    }
  }
  const tools: ToolRecord[] = [...toolMap.values()];
  await fs.writeFile(path.join(dataDir, "tools.json"), JSON.stringify(tools), "utf8");

  // Meta (standalone)
  await fs.writeFile(path.join(dataDir, "meta.json"), JSON.stringify(meta), "utf8");

  // Per-project action briefs (public shape: drop the internal hash/generatedAt).
  const briefsPublic = Object.fromEntries(
    // sourceCount rides along so the UI can mark a single-learning brief as
    // exploratory rather than rendering it like a corroborated recommendation.
    Object.entries(projectBriefs).map(([name, b]) => [name, { actions: b.actions, sourceCount: briefSourceCount(b) }]),
  );
  await fs.writeFile(path.join(dataDir, "briefs.json"), JSON.stringify(briefsPublic), "utf8");

  // Report
  const detailFiles = await fs.readdir(videoDataDir);
  console.log(`\n--- Build complete ---`);
  console.log(`index.json: ${normalized.length} videos`);
  console.log(`video/*.json: ${detailFiles.length} files`);
  console.log(`facets.categories: ${facets.categories.length}`);
  console.log(`tools.json: ${tools.length} entries`);
  console.log(`meta.totalCategories: ${meta.totalCategories}`);
  console.log(`meta.totalDurationSec: ${Math.round(meta.totalDurationSec)}`);
  console.log(`Output: ${dataDir}`);
}

// ---------------------------------------------------------------------------
// CLI entry — invoke when run directly via `node dist/dashboard/data-builder.js`
// ---------------------------------------------------------------------------
const isMain =
  process.argv[1] !== undefined && (await import("node:url")).fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  buildDashboardData().catch((err) => {
    console.error("Data builder failed:", err);
    process.exit(1);
  });
}
