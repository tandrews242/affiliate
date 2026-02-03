# Cost Strategy

Goals:
- Keep AI spend under $50/month initially
- No per-user LLM calls
- Batch content generation

Tactics:
- Cache all AI outputs
- Reuse product research
- Nightly AI jobs only
- Use smaller models for drafts
- Only use premium models for final editorial passes

LLM Use:
- Research
- Content drafts
- SEO optimization
- Spec normalization

Never:
- Call LLMs on page load
- Personalize copy with LLM at runtime
