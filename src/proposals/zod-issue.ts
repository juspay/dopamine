import type { z } from "zod";

/** "at <path>: <message>" for the first issue of a failed parse; the root reads as "(root)". */
export function firstIssue(error: z.ZodError): string {
  const issue = error.issues[0];
  if (!issue) return "at (root): invalid";
  return `at ${issue.path.length ? issue.path.join(".") : "(root)"}: ${issue.message}`;
}
