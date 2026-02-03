import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "How we recommend – MyBuyerAdvocate",
  description:
    "Our methodology: weighted traits, editorial factors, explainable scores. No paid placement.",
};

export default function MethodologyPage() {
  return (
    <div className="prose">
      <h1>How we recommend</h1>
      <p>
        Every recommendation is explainable. We use a fixed formula and
        templates — no black-box AI at runtime. Here’s how it works.
      </p>
      <h2>1. Your priorities</h2>
      <p>
        You tell us what matters (e.g. easy installation, budget, low
        maintenance). We map that to trait importance (1–3). If you don’t set
        preferences, we use a balanced default.
      </p>
      <h2>2. Product traits</h2>
      <p>
        Each product has trait scores (0–3) for things like installation ease,
        budget-friendliness, apartment suitability, low maintenance, and
        performance. These come from our research and data normalization, not
        from sponsors.
      </p>
      <h2>3. Fit score</h2>
      <p>
        We compute a weighted fit: for each trait, we multiply your importance
        by the product’s score and sum. That raw score is normalized to 0–100.
      </p>
      <h2>4. Editorial adjustments</h2>
      <p>
        We apply value (price vs performance), availability, and reliability
        factors so the final score reflects both fit and real-world usefulness.
        No paid boosts — sponsors never control rankings.
      </p>
      <h2>5. Labels and explanations</h2>
      <p>
        Labels like “Best Budget” or “Best for Apartments” come from dominant
        traits. Each recommendation includes a short, deterministic explanation:
        “You said X and Y were important; this product matches those well,
        though it may involve Z tradeoff.”
      </p>
      <h2>Disclosure</h2>
      <p>
        We use affiliate links. We never let sponsors or advertisers decide
        rankings. Our methodology is public; this page is it. If we ever run
        sponsored placements, they will be clearly labeled.
      </p>
    </div>
  );
}
