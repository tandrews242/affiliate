/**
 * Coordinator: Researcher → Data → Writer → Reviewer (loop) → SEO.
 * Reviewer never edits; structured feedback only. No publish until approved.
 */

import { runResearcher } from "./agents/researcher.js";
import { runDataNormalizer } from "./agents/data.js";
import { runWriter } from "./agents/writer.js";
import { runReviewer } from "./agents/reviewer.js";
import { runSEO } from "./agents/seo.js";
import type { ResearcherOutput } from "./types.js";
import type { DataNormalizedProduct } from "./types.js";
import type { SEOOutput } from "./types.js";

const MAX_REVISIONS = 3;

export interface PipelineResult {
  category: string;
  researcherOutput: ResearcherOutput;
  dataOutput: DataNormalizedProduct[];
  bodyMd: string;
  seoOutput: SEOOutput;
  revisionCount: number;
}

export async function runPipeline(category: string): Promise<PipelineResult> {
  const researcherOutput = await runResearcher(category);
  const dataOutput = await runDataNormalizer(researcherOutput);

  let bodyMd: string;
  let revisionCount = 0;
  let feedback: { approved: boolean; issues: { type: string; description: string; suggested_fix: string }[] } | undefined;

  do {
    bodyMd = await runWriter(category, researcherOutput, dataOutput, feedback);
    const reviewerOutput = await runReviewer(bodyMd);
    if (reviewerOutput.approved) break;
    feedback = reviewerOutput;
    revisionCount++;
    if (revisionCount >= MAX_REVISIONS) {
      console.warn("Max revisions reached; proceeding with current draft.");
      break;
    }
  } while (feedback && !feedback.approved);

  const title = researcherOutput.products.length
    ? `Best ${category.replace(/-/g, " ")}: A practical guide`
    : `${category.replace(/-/g, " ")} guide`;
  const seoOutput = await runSEO(title, bodyMd);

  return {
    category: researcherOutput.category,
    researcherOutput,
    dataOutput,
    bodyMd,
    seoOutput,
    revisionCount,
  };
}
