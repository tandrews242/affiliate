import { complete, parseJson } from "../llm.js";
import { getMockSEOOutput } from "../mocks.js";
import { SEO_CONFIG } from "../prompts.js";
import type { SEOOutput } from "../types.js";

export async function runSEO(
  title: string,
  contentMarkdown: string
): Promise<SEOOutput> {
  if (process.env.PIPELINE_MOCK === "1") {
    return getMockSEOOutput(title, contentMarkdown);
  }
  const system = SEO_CONFIG;
  const user = `Output valid JSON only. For the guide with title "${title}" and the following body, suggest: title_suggestions (array of 1–3), meta_description (string), heading_suggestions (array), internal_links (array of slug or anchor text). No clickbait. Editorial integrity first.\n\nBody:\n${contentMarkdown.slice(0, 4000)}`;
  const raw = await complete(system, user);
  return parseJson<SEOOutput>(raw);
}
