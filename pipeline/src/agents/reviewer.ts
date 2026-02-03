import { complete, parseJson } from "../llm.js";
import { getMockReviewerOutput } from "../mocks.js";
import { REVIEWER_CONFIG, STYLE_GUIDE, EXPLAINABLE } from "../prompts.js";
import type { ReviewerOutput } from "../types.js";

export async function runReviewer(contentMarkdown: string): Promise<ReviewerOutput> {
  if (process.env.PIPELINE_MOCK === "1") {
    return getMockReviewerOutput();
  }
  const system = `${REVIEWER_CONFIG}\n\n${STYLE_GUIDE}\n\n${EXPLAINABLE}`;
  const user = `Review the following guide content. Output valid JSON only: { "approved": true|false, "issues": [ { "type": "factual|tone|trust|structure", "description": "", "suggested_fix": "" } ] }. Do NOT rewrite the content. Provide structured feedback only.\n\nContent:\n${contentMarkdown}`;
  const raw = await complete(system, user);
  return parseJson<ReviewerOutput>(raw);
}
