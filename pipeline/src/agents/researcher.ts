import { complete, parseJson } from "../llm.js";
import { getMockResearcherOutput } from "../mocks.js";
import { RESEARCHER_CONFIG, BLUEPRINT } from "../prompts.js";
import type { ResearcherOutput } from "../types.js";

export async function runResearcher(category: string): Promise<ResearcherOutput> {
  if (process.env.PIPELINE_MOCK === "1") {
    return getMockResearcherOutput(category);
  }
  const system = `${BLUEPRINT}\n\n${RESEARCHER_CONFIG}`;
  const user = `Output valid JSON only. No markdown or commentary outside the JSON.\n\nResearch the category: "${category}". Identify 3–5 products (mainstream, budget, premium). For each product provide: name, brand, description, price_range, traits (installation_easy, budget_friendly, apartment_suitable, low_maintenance, high_performance as 0–3), pros, cons, sources. Category key in output must match: "${category}".`;
  const raw = await complete(system, user);
  return parseJson<ResearcherOutput>(raw);
}
