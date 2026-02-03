/**
 * Deterministic explanation generator (docs/EXPLAINABLE_RECOMMENDATIONS.md).
 * No LLM; template-based, grounded in scoring inputs.
 */

import type { ProductWithTraits, UserPreference } from "./types.js";

/** Trait key -> human-readable phrase for "You said X was important" */
const TRAIT_PHRASE: Record<string, string> = {
  installation_easy: "easy installation",
  budget_friendly: "staying on budget",
  apartment_suitable: "apartment-friendly options",
  low_maintenance: "low maintenance",
  high_performance: "strong performance",
};

/** Trait key -> optional tradeoff phrase when this trait is weak */
const TRADEOFF_PHRASE: Record<string, string> = {
  installation_easy: "more involved setup",
  budget_friendly: "higher upfront cost",
  apartment_suitable: "better suited to larger spaces",
  low_maintenance: "more frequent filter or part replacements",
  high_performance: "more modest performance",
};

/**
 * Build explanation: "You said {top 1–2 priorities} were important. This product
 * matches those well, though it may involve {tradeoff}."
 */
export function buildExplanation(
  product: ProductWithTraits,
  preferences: UserPreference[],
  topTraitKeys: string[]
): string {
  const matchedPhrases: string[] = [];
  for (const key of topTraitKeys) {
    const phrase = TRAIT_PHRASE[key];
    if (phrase) matchedPhrases.push(phrase);
  }
  const priorityText =
    matchedPhrases.length > 0
      ? matchedPhrases.slice(0, 2).join(" and ")
      : "a good balance of features";

  let tradeoff: string | null = null;
  if (preferences.length > 0) {
    // Find a trait user cared about where product is weak (0 or 1)
    for (const p of preferences) {
      if (p.importance_weight >= 2) {
        const v = product.traits[p.trait_key] ?? 0;
        if (v <= 1) {
          const t = TRADEOFF_PHRASE[p.trait_key];
          if (t) {
            tradeoff = t;
            break;
          }
        }
      }
    }
  }

  let text = `You said ${priorityText} were important. This product matches those priorities well.`;
  if (tradeoff) {
    text += ` One tradeoff: it may involve ${tradeoff}.`;
  } else {
    text += " It’s a solid fit for what you care about.";
  }
  return text;
}

/**
 * Get top 1–2 trait keys for this product that the user prioritized (by weight * value).
 */
export function getTopMatchedTraits(
  product: ProductWithTraits,
  preferences: UserPreference[]
): string[] {
  if (preferences.length === 0) {
    const entries = Object.entries(product.traits)
      .filter(([, v]) => v >= 2)
      .sort((a, b) => b[1] - a[1]);
    return entries.slice(0, 2).map(([k]) => k);
  }
  const scored = preferences.map((p) => {
    const value = product.traits[p.trait_key] ?? 0;
    return { key: p.trait_key, score: p.importance_weight * value };
  });
  scored.sort((a, b) => b.score - a.score);
  return scored.filter((s) => s.score > 0).slice(0, 2).map((s) => s.key);
}
