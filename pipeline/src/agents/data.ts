import { complete, parseJson } from "../llm.js";
import { getMockDataOutput } from "../mocks.js";
import { DATA_CONFIG, EXPLAINABLE } from "../prompts.js";
import type { ResearcherOutput } from "../types.js";
import type { DataNormalizedProduct } from "../types.js";

/**
 * Normalize researcher output into trait scores. In Phase 1 we use researcher
 * traits as-is but run Data agent to validate/refine; product_id is assigned
 * when we persist (placeholder here).
 */
export async function runDataNormalizer(
  researcherOutput: ResearcherOutput
): Promise<DataNormalizedProduct[]> {
  if (process.env.PIPELINE_MOCK === "1") {
    return getMockDataOutput(researcherOutput);
  }
  const system = `${DATA_CONFIG}\n\n${EXPLAINABLE}`;
  const productsJson = JSON.stringify(researcherOutput.products, null, 2);
  const user = `Output valid JSON only. For each product in the following list, output one object with "product_id" (use placeholder "product_" + index, e.g. product_0), "normalized_traits" (same keys: installation_easy, budget_friendly, apartment_suitable, low_maintenance, high_performance, 0–3), and "notes". Be conservative with scores. Input products:\n${productsJson}\n\nReturn a JSON array of these objects.`;
  const raw = await complete(system, user);
  const parsed = parseJson<DataNormalizedProduct[]>(raw);
  return Array.isArray(parsed) ? parsed : [parsed];
}
