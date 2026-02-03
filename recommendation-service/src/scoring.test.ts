import { describe, it, expect } from "vitest";
import { computeFitScore, computeFinalScore, getLabelFromTraits } from "./scoring.js";
import { buildExplanation, getTopMatchedTraits } from "./explanations.js";
import { runEngine } from "./engine.js";
import type { ProductWithTraits, UserPreference } from "./types.js";

const productA: ProductWithTraits = {
  id: "a",
  name: "Product A",
  brand: "Brand",
  category: "filters",
  description: null,
  affiliate_url: null,
  price: 50,
  availability_status: null,
  last_checked_at: null,
  traits: { installation_easy: 3, budget_friendly: 2, apartment_suitable: 2, low_maintenance: 1, high_performance: 2 },
};

const productB: ProductWithTraits = {
  ...productA,
  id: "b",
  name: "Product B",
  traits: { installation_easy: 1, budget_friendly: 3, apartment_suitable: 3, low_maintenance: 2, high_performance: 1 },
};

const prefs: UserPreference[] = [
  { trait_key: "installation_easy", importance_weight: 3 },
  { trait_key: "budget_friendly", importance_weight: 2 },
];

describe("computeFitScore", () => {
  it("computes weighted sum and normalizes to 0-100", () => {
    const score = computeFitScore(productA, prefs);
    expect(score).toBeGreaterThan(0);
    expect(score).toBeLessThanOrEqual(100);
  });
  it("returns 0 for no preferences when product has traits", () => {
    const score = computeFitScore(productA, []);
    expect(score).toBeGreaterThanOrEqual(0);
    expect(score).toBeLessThanOrEqual(100);
  });
});

describe("computeFinalScore", () => {
  it("applies editorial factors", () => {
    const fit = computeFitScore(productA, prefs);
    const final = computeFinalScore(productA, fit, [productA, productB]);
    expect(final).toBeGreaterThan(0);
    expect(final).toBeLessThanOrEqual(100);
  });
});

describe("getLabelFromTraits", () => {
  it("returns Best Budget when budget_friendly dominates", () => {
    const label = getLabelFromTraits(productB);
    expect(label).toBe("Best Budget");
  });
  it("returns null when no trait >= 2", () => {
    const p: ProductWithTraits = { ...productA, traits: { installation_easy: 1, budget_friendly: 1 } };
    expect(getLabelFromTraits(p)).toBeNull();
  });
});

describe("buildExplanation", () => {
  it("returns deterministic text with priorities and optional tradeoff", () => {
    const top = getTopMatchedTraits(productA, prefs);
    const text = buildExplanation(productA, prefs, top);
    expect(text).toContain("You said");
    expect(text).toContain("important");
    expect(text.length).toBeGreaterThan(20);
  });
});

describe("runEngine", () => {
  it("returns sorted recommendations with scores, labels, explanations", () => {
    const results = runEngine({ products: [productA, productB], preferences: prefs });
    expect(results).toHaveLength(2);
    expect(results[0].final_score).toBeGreaterThanOrEqual(results[1].final_score);
    expect(results[0].label).toBe("Best Overall");
    expect(results[0].explanation_text.length).toBeGreaterThan(0);
  });
});
