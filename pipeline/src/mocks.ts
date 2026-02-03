/**
 * Mock AI responses for testing the pipeline without an API key.
 * Used when PIPELINE_MOCK=1 or --mock is passed.
 */

import type {
  ResearcherOutput,
  DataNormalizedProduct,
  ReviewerOutput,
  SEOOutput,
} from "./types.js";

function slugToTitle(slug: string): string {
  return slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export function getMockResearcherOutput(category: string): ResearcherOutput {
  const title = slugToTitle(category);
  return {
    category,
    products: [
      {
        name: `Basic ${title} Option`,
        brand: "Generic",
        description: `A solid budget-friendly option for ${title.toLowerCase()}.`,
        price_range: "$15–25",
        traits: {
          installation_easy: 3,
          budget_friendly: 3,
          apartment_suitable: 2,
          low_maintenance: 2,
          high_performance: 1,
        },
        pros: ["Affordable", "Easy to install", "Widely available"],
        cons: ["Shorter lifespan", "Basic performance"],
        sources: ["Mock data for testing"],
      },
      {
        name: `Mid-Range ${title}`,
        brand: "Brand A",
        description: `A balanced choice for most users.`,
        price_range: "$30–50",
        traits: {
          installation_easy: 2,
          budget_friendly: 2,
          apartment_suitable: 3,
          low_maintenance: 2,
          high_performance: 2,
        },
        pros: ["Good value", "Reliable", "Easy to maintain"],
        cons: ["Not the cheapest"],
        sources: ["Mock data for testing"],
      },
      {
        name: `Premium ${title}`,
        brand: "Brand B",
        description: `Higher performance for demanding use.`,
        price_range: "$60–90",
        traits: {
          installation_easy: 2,
          budget_friendly: 1,
          apartment_suitable: 2,
          low_maintenance: 3,
          high_performance: 3,
        },
        pros: ["Best performance", "Long lifespan", "Low maintenance"],
        cons: ["Higher cost"],
        sources: ["Mock data for testing"],
      },
    ],
  };
}

export function getMockDataOutput(
  researcherOutput: ResearcherOutput
): DataNormalizedProduct[] {
  return researcherOutput.products.map((p, i) => ({
    product_id: `product_${i}`,
    normalized_traits: { ...p.traits },
    notes: ["Mock normalized traits for testing"],
  }));
}

export function getMockWriterOutput(
  category: string,
  _researcherOutput: ResearcherOutput,
  _dataOutput: DataNormalizedProduct[]
): string {
  const title = slugToTitle(category);
  return `## What this guide is for

This is **mock content** for testing the pipeline without an API key. Real pipeline runs will generate full guides.

## Who this guide is for

Anyone comparing ${title.toLowerCase()} options.

## What actually matters when choosing

- **Fit** — Match your setup.
- **Budget** — Balance cost and lifespan.
- **Performance** — Higher isn’t always better for your use case.

## Our picks (mock)

The recommendations below are ranked by our methodology. This guide was generated in mock mode.

## Bottom line

Use mock mode to test the pipeline end-to-end. Run without \`--mock\` and set \`ANTHROPIC_API_KEY\` for real AI-generated content.
`;
}

export function getMockReviewerOutput(): ReviewerOutput {
  return {
    approved: true,
    issues: [],
  };
}

export function getMockSEOOutput(
  title: string,
  _contentMarkdown: string
): SEOOutput {
  return {
    title_suggestions: [title, `${title} — Buyer's Guide`, `Best ${title} 2025`],
    meta_description: `Practical guide to choosing ${title}. No hype, honest tradeoffs.`,
    heading_suggestions: ["What this guide is for", "What actually matters", "Bottom line"],
    internal_links: ["/guides", "/methodology"],
  };
}
