/** Researcher output (agents/researcher.config.md) */
export interface ResearcherOutput {
  category: string;
  products: {
    name: string;
    brand: string;
    description: string;
    price_range: string;
    traits: Record<string, number>;
    pros: string[];
    cons: string[];
    sources: string[];
  }[];
}

/** Data normalizer output (agents/data.config.md) – per product after DB ids exist */
export interface DataNormalizedProduct {
  product_id: string;
  normalized_traits: Record<string, number>;
  notes: string[];
}

/** Reviewer output (agents/reviewer.config.md) */
export interface ReviewerOutput {
  approved: boolean;
  issues: { type: string; description: string; suggested_fix: string }[];
}

/** SEO output (agents/seo.config.md) */
export interface SEOOutput {
  title_suggestions: string[];
  meta_description: string;
  heading_suggestions: string[];
  internal_links: string[];
}
