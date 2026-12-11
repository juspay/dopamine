import { z } from "zod";

export const ProposalLevelSchema = z.enum(["off", "propose", "propose+implement"]);
export type ProposalLevel = z.infer<typeof ProposalLevelSchema>;

export const VerdictSchema = z.enum(["propose", "already-have", "not-fit", "need-info"]);
export type Verdict = z.infer<typeof VerdictSchema>;

export const EvidenceTierSchema = z.enum(["A", "B", "C"]);
export type EvidenceTier = z.infer<typeof EvidenceTierSchema>;

export const CitationSchema = z.object({
  file: z.string(),
  line: z.number().int(),
  quote: z.string(),
});
export type Citation = z.infer<typeof CitationSchema>;

export const GroundingResultSchema = z
  .object({
    verdict: VerdictSchema,
    reason: z.string(),
    citations: z.array(CitationSchema),
    files: z.array(z.string()),
    newFiles: z.array(z.string()).default([]),
    effort: z.enum(["S", "M", "L"]),
    risk: z.enum(["low", "medium", "high"]),
    firstPr: z.string(),
  })
  .refine((g) => g.verdict !== "propose" || g.citations.length > 0, {
    message: "a propose verdict needs at least one citation",
    path: ["citations"],
  });
export type GroundingResult = z.infer<typeof GroundingResultSchema>;

export const ProposalSchema = z.object({
  id: z.string(),
  project: z.string(),
  learningIds: z.array(z.string()),
  title: z.string(),
  summary: z.string(),
  evidenceTier: EvidenceTierSchema,
  unverifiedClaims: z.array(z.string()),
  grounding: GroundingResultSchema,
  score: z.number(),
  createdAt: z.string(),
  repoHead: z.string(),
  weekKey: z.string(),
});
export type Proposal = z.infer<typeof ProposalSchema>;

export const DecisionSchema = z.object({
  proposalId: z.string(),
  decision: z.enum(["approve", "reject", "defer"]),
  reason: z.string().optional(),
  at: z.string().refine((v) => !Number.isNaN(Date.parse(v)), { message: "not a date" }),
});
export type Decision = z.infer<typeof DecisionSchema>;

export const LedgerEntrySchema = z.object({
  key: z.string(),
  verdict: VerdictSchema,
  proposalId: z.string().optional(),
  answeredAt: z.string(),
  repoHead: z.string(),
  note: z.string().optional(),
});
export type LedgerEntry = z.infer<typeof LedgerEntrySchema>;

export const ProposalStateSchema = z.enum([
  "drafted",
  "approved",
  "rejected",
  "deferred",
  "implementing",
  "pr-open",
  "merged",
  "closed",
  "failed",
]);
export type ProposalState = z.infer<typeof ProposalStateSchema>;
