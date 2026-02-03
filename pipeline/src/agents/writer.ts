import { complete } from "../llm.js";
import { getMockWriterOutput } from "../mocks.js";
import { WRITER_CONFIG, STYLE_GUIDE, BLUEPRINT } from "../prompts.js";
import type { ResearcherOutput } from "../types.js";
import type { DataNormalizedProduct } from "../types.js";
import type { ReviewerOutput } from "../types.js";

export async function runWriter(
  category: string,
  researcherOutput: ResearcherOutput,
  dataOutput: DataNormalizedProduct[],
  reviewerFeedback?: ReviewerOutput
): Promise<string> {
  if (process.env.PIPELINE_MOCK === "1") {
    return getMockWriterOutput(category, researcherOutput, dataOutput);
  }
  const system = `${BLUEPRINT}\n\n${STYLE_GUIDE}\n\n${WRITER_CONFIG}`;
  const productsContext = JSON.stringify(
    researcherOutput.products.map((p, i) => ({
      ...p,
      normalized_traits: dataOutput[i]?.normalized_traits ?? p.traits,
    })),
    null,
    2
  );
  const feedbackBlock = reviewerFeedback?.issues?.length
    ? `\n\nReviewer feedback (address these without changing tone):\n${JSON.stringify(reviewerFeedback.issues, null, 2)}`
    : "";
  const user = `Write a product guide in Markdown for the category: "${category}". Use the following product data. Structure: What this category is, Who this guide is for, What actually matters when choosing, Product summaries with pros/cons, Bottom line. No hype. Honest tradeoffs. Output only the Markdown body (no JSON wrapper).${feedbackBlock}\n\nProduct data:\n${productsContext}`;
  const raw = await complete(system, user);
  return raw.trim();
}
