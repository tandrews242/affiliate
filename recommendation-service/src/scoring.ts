/**
 * Deterministic recommendation scoring (docs/RECOMMENDATION_ENGINE.md).
 * No LLM; formula and factors are auditable.
 */

import type { ProductWithTraits, UserPreference } from "./types.js";

/**
 * Step 1–2: Weighted fit score, normalized 0–100.
 * fit_score = Σ (user_weight(trait) * product_trait_value(trait))
 */
export function computeFitScore(
  product: ProductWithTraits,
  preferences: UserPreference[]
): number {
  if (preferences.length === 0) {
    // No preferences: use equal weight 1 for all traits present
    const traits = Object.keys(product.traits);
    if (traits.length === 0) return 0;
    const sum = traits.reduce((s, k) => s + (product.traits[k] ?? 0), 0);
    const maxPossible = traits.length * 3;
    return maxPossible > 0 ? (sum / maxPossible) * 100 : 0;
  }
  let raw = 0;
  for (const p of preferences) {
    const weight = Math.min(3, Math.max(1, p.importance_weight));
    const value = product.traits[p.trait_key] ?? 0;
    raw += weight * value;
  }
  const maxRaw = preferences.reduce((m) => m + 3 * 3, 0); // each pref max 3*3
  if (maxRaw <= 0) return 0;
  return (raw / maxRaw) * 100;
}

/**
 * Value multiplier: price vs performance. Simple heuristic.
 * If product has high_performance and low price relative to others, slight boost.
 * Default 1.0 when no price or single product.
 */
export function getValueMultiplier(
  product: ProductWithTraits,
  allProducts: ProductWithTraits[]
): number {
  const price = product.price;
  const perf = product.traits["high_performance"] ?? 0;
  if (price == null || allProducts.length <= 1) return 1.0;
  const prices = allProducts.map((p) => p.price).filter((x): x is number => x != null);
  if (prices.length === 0) return 1.0;
  const minP = Math.min(...prices);
  const maxP = Math.max(...prices);
  const range = maxP - minP;
  if (range <= 0) return 1.0;
  // Lower price percentile = cheaper. High perf + cheap => boost up to 1.1
  const pricePercentile = (price - minP) / range;
  if (perf >= 2 && pricePercentile < 0.5) return 1.05;
  return 1.0;
}

/** Availability factor: 1.0 if in stock or unknown, 0.8 if unavailable */
export function getAvailabilityFactor(product: ProductWithTraits): number {
  const s = (product.availability_status ?? "").toLowerCase();
  if (s === "out_of_stock" || s === "discontinued") return 0.8;
  return 1.0;
}

/** Reliability factor: placeholder for future data; default 1.0 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function getReliabilityFactor(_product: ProductWithTraits): number {
  return 1.0;
}

/**
 * Step 3: Final score after editorial adjustments.
 * final_score = fit_score * value_multiplier * availability_factor * reliability_factor
 */
export function computeFinalScore(
  product: ProductWithTraits,
  fitScore: number,
  allProducts: ProductWithTraits[]
): number {
  const value = getValueMultiplier(product, allProducts);
  const avail = getAvailabilityFactor(product);
  const rel = getReliabilityFactor(product);
  const final = fitScore * value * avail * rel;
  return Math.min(100, Math.round(final * 100) / 100);
}

/** Label trait keys that map to "Best for X" */
const LABEL_TRAIT_MAP: Record<string, string> = {
  budget_friendly: "Best Budget",
  apartment_suitable: "Best for Apartments",
  low_maintenance: "Best for Low Maintenance",
  high_performance: "Best for High Performance",
  installation_easy: "Best for Easy Installation",
};

/**
 * Step 4: Derive label from dominant trait (highest trait value).
 * "Best Overall" is reserved for the top-ranked product (assigned by caller).
 */
export function getLabelFromTraits(product: ProductWithTraits): string | null {
  const entries = Object.entries(product.traits).filter(([, v]) => v > 0);
  if (entries.length === 0) return null;
  entries.sort((a, b) => b[1] - a[1]);
  const [topKey, topVal] = entries[0];
  if (topVal < 2) return null;
  return LABEL_TRAIT_MAP[topKey] ?? null;
}
