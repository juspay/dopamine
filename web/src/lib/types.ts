// Data contracts — single source of truth shared between the data builder
// (src/dashboard/data-builder.ts emits these shapes) and the app.

// Surfacing bucket — mirrors src/dashboard/quality.ts. `thin` learnings are
// the unprocessed/empty tail (demoted, hidden by default); `featured` maps to a
// project or is verified + highly useful.
export type Tier = "featured" | "standard" | "thin";

// Actionability triage tier (mirrors src/schemas/triage.ts). Only apply-now /
// evaluate-later feed the apply-loop; reference stays searchable; skip is enjoyment.
// "untriaged" is the data-builder sentinel for a video with no triage verdict yet
// (kept distinct from a real reference-only verdict).
export type ActionabilityTier = "apply-now" | "evaluate-later" | "reference-only" | "skip" | "untriaged";

// Why a thin video is thin (mirrors src/dashboard/data-builder.ts). Null unless tier==='thin'.
export type ThinReason = "classification-failed" | "extraction-empty" | "not-extracted" | "low-signal";

export interface IndexRecord {
  id: string;
  title: string;
  username: string;
  fullName: string;
  /** Where the item came from: "instagram", "youtube", ... */
  source: string;
  contentType: string;
  author: string;
  /** Link to the original watch or post page; null for Instagram. */
  sourceUrl: string | null;
  category: string;
  subcategory: string;
  tags: string[];
  /** Empty when a non-Instagram item has no thumbnail file. */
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
  actionability: ActionabilityTier;
  thinReason: ThinReason | null;
  /** Refs of the owner's accounts that saved this item, e.g. "instagram:work"; empty when unknown. */
  accounts: string[];
  /** One display label per entry of `accounts`. */
  labels: string[];
}

export interface ActionableItem {
  name: string;
  type: string;
  description: string;
  url: string;
  installCommand: string;
  code: string;
  urlStatus: string;
  verification: string;
}

export interface LinkItem {
  name?: string;
  url: string;
  type?: string;
  description?: string;
  timestamp?: string;
}

export interface ItemResult {
  itemName: string;
  researchSummary: string;
  implementationResult: string;
  isUrlLive: string;
  notes: string;
}

export interface VideoDetail extends IndexRecord {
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

export interface CategoryFacet {
  name: string;
  count: number;
  color: string;
  bg: string;
}

export interface Facets {
  categories: CategoryFacet[];
  creators: { name: string; fullName: string; count: number }[];
  tags: { name: string; count: number }[];
  topics: { name: string; count: number }[];
  projects: { name: string; count: number }[];
  actionability: { name: string; count: number }[];
}

export interface ToolRecord {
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

export interface Meta {
  generatedAt: string;
  totalVideos: number;
  totalCategories: number;
  totalDurationSec: number;
}

// Per-project action brief (mirror of src/schemas/brief.ts public shape).
export interface BriefAction {
  title: string;
  detail: string;
  basedOn: string[];
  /** Drawn from a single learning — a hunch, not a corroborated recommendation.
   *  Absent on briefs generated before the flag existed; read via isExploratory. */
  exploratory?: boolean;
}
export type Briefs = Record<string, { actions: BriefAction[]; sourceCount?: number }>;

/** Tolerant of briefs written before `exploratory` was stamped. */
export const isExploratory = (a: BriefAction): boolean => a.exploratory ?? a.basedOn.length < 2;

export interface IndexFile {
  meta: Meta;
  videos: IndexRecord[];
}

// Human labels (mirror of src/schemas/label.ts). The dashboard is the only
// writer; the pipeline never generates or overwrites these.
export type Verdict = 'applies' | 'none';
export interface Label {
  projects: string[];
  tags: string[];
  verdict: Verdict;
  note: string;
  updatedAt: string;
}
export type LabelPatch = Partial<Omit<Label, 'updatedAt'>>;
export interface LabelsFile {
  version: 1;
  labels: Record<string, Label>;
}

// Proposals (mirror of src/proposals/types.ts and src/proposals/progress.ts). Every string in a
// proposal is model or owner text: render it only through text bindings, never {@html}.
export type EvidenceTier = 'A' | 'B' | 'C';
export type GroundingVerdict = 'propose' | 'already-have' | 'not-fit' | 'need-info';
export type ProposalDecision = 'approve' | 'reject' | 'defer';
export type ProposalState =
  | 'drafted'
  | 'approved'
  | 'rejected'
  | 'deferred'
  | 'implementing'
  | 'pr-open'
  | 'merged'
  | 'closed'
  | 'failed';

export interface Citation {
  file: string;
  line: number;
  quote: string;
}

export interface Grounding {
  verdict: GroundingVerdict;
  reason: string;
  citations: Citation[];
  files: string[];
  newFiles: string[];
  effort: 'S' | 'M' | 'L';
  risk: 'low' | 'medium' | 'high';
  firstPr: string;
}

/** One row of GET /api/proposals: the stored proposal plus its current state. */
export interface ProposalView {
  id: string;
  project: string;
  learningIds: string[];
  title: string;
  summary: string;
  evidenceTier: EvidenceTier;
  unverifiedClaims: string[];
  grounding: Grounding;
  score: number;
  createdAt: string;
  repoHead: string;
  weekKey: string;
  state: ProposalState;
}

export interface RepoProgress {
  project: string;
  answered: number;
  total: number;
  proposed: number;
  shortfall: number;
}

/** GET /api/proposals/progress. */
export interface DrainProgress {
  updatedAt: string | null;
  tokensUsedToday: number;
  dailyBudget: number;
  repos: RepoProgress[];
}

/** PUT /api/proposals/:id/decision response. */
export interface DecisionResult {
  id: string;
  decision: ProposalDecision;
  state: ProposalState;
}
