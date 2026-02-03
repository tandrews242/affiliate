# Recommendation Algorithm

## Step 1: Normalize Inputs

- User preferences: trait weights (1–3)
- Product traits: trait scores (0–3)

## Step 2: Weighted Fit Score

For each product:

fit_score = Σ (user_weight(trait) * product_trait_value(trait))

Normalize to 0–100 scale.

## Step 3: Editorial Adjustments

Apply:
- Value multiplier (price vs performance)
- Availability penalty
- Reliability score boost

final_score = fit_score * value_multiplier * availability_factor * reliability_factor

## Step 4: Labels

- Best Overall
- Best Budget
- Best for Apartments
- Best for Low Maintenance

Derived from dominant traits.

## Step 5: Explanation Generator

Use deterministic templates:

"You said {top 1–2 priorities} were important. This product matches those priorities well, though it may involve {tradeoff}."

No runtime LLM usage.
