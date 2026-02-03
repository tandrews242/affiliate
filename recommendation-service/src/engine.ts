/**
 * Recommendation engine: load products, score, label, explain, optional cache.
 */

import type {
  ProductWithTraits,
  RecommendationItem,
  UserPreference,
} from "./types.js";
import { buildExplanation, getTopMatchedTraits } from "./explanations.js";
import {
  computeFitScore,
  computeFinalScore,
  getLabelFromTraits,
} from "./scoring.js";

export interface EngineInput {
  products: ProductWithTraits[];
  preferences: UserPreference[];
  assignBestOverall?: boolean; // assign "Best Overall" to top result
}

/**
 * Run full pipeline: fit score -> final score -> label -> explanation.
 * Returns sorted by final_score descending.
 */
export function runEngine(input: EngineInput): RecommendationItem[] {
  const { products, preferences, assignBestOverall = true } = input;
  if (products.length === 0) return [];

  const withScores = products.map((product) => {
    const fitScore = computeFitScore(product, preferences);
    const finalScore = computeFinalScore(product, fitScore, products);
    const labelFromTraits = getLabelFromTraits(product);
    const topTraits = getTopMatchedTraits(product, preferences);
    const explanationText = buildExplanation(product, preferences, topTraits);
    return {
      product,
      finalScore,
      labelFromTraits,
      explanationText,
    };
  });

  withScores.sort((a, b) => b.finalScore - a.finalScore);

  const results: RecommendationItem[] = withScores.map((r, index) => {
    let label = r.labelFromTraits;
    if (assignBestOverall && index === 0) {
      label = "Best Overall";
    }
    return {
      product_id: r.product.id,
      name: r.product.name,
      brand: r.product.brand,
      category: r.product.category,
      description: r.product.description,
      affiliate_url: r.product.affiliate_url,
      price: r.product.price,
      final_score: r.finalScore,
      label,
      explanation_text: r.explanationText,
    };
  });

  return results;
}
