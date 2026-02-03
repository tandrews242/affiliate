# Personalized Recommendation Explanations

Goal:
Every recommendation must include a human-readable explanation of why it fits the user’s stated preferences.

Principles:
- Deterministic
- Transparent
- Non-hype
- Honest about tradeoffs

Template Example:

"Why this is a great fit for you:
You said easy installation and budget were important. This product scores high on both, though it may require more frequent filter replacements."

Implementation:
- Trait → phrase mapping
- Select top 1–2 positive matches
- Optionally include 1 tradeoff
- Always grounded in actual scoring inputs
