# Agent pipeline

Coordinator-driven content pipeline: Researcher → Data Normalizer → Writer → Reviewer (loop) → SEO. See [docs/AI_AGENT_PLAYBOOK.md](../docs/AI_AGENT_PLAYBOOK.md) and [agents/](../agents/).

## Requirements

- **DATABASE_URL** — for run-and-persist (loads from repo root `.env`).
- **ANTHROPIC_API_KEY** — for Claude. Not needed in mock mode.

**Model:** Default is **Claude Sonnet 4.5** (`claude-sonnet-4-5-20250929`). Override with `PIPELINE_LLM_MODEL` in `.env` — e.g. `claude-haiku-4-5-20251001` for cheaper, `claude-opus-4-5-20251101` for premium.

**Token cap:** Set `PIPELINE_MAX_TOKENS` in `.env` to stop a run when total input+output tokens hit the limit (avoids overspend). Example: `200000` ≈ ~\$1–2 per run with Haiku. Each run logs token usage to stderr.

## Test without an API key (mock mode)

Use `--mock` to run the pipeline with fake AI responses. No API key required; useful for testing end-to-end (Researcher → Data → Writer → Reviewer → SEO → persist).

From repo root:
```bash
npm run generate:mock
```
Or from `pipeline/`:
```bash
npx tsx src/run-and-persist.ts air-filters --publish --mock
```

When you run `npm run generate` (interactive), you can choose "Run in mock mode?" to test without a key.

## Run pipeline (output JSON only)

```bash
cd pipeline
npm install
npx tsx src/run.ts air-filters
```

Output is printed to stdout. Use this to inspect the pipeline without persisting.

## Run and persist to DB

```bash
export DATABASE_URL=postgresql://mybuyer:mybuyer@localhost:5432/mybuyer
export ANTHROPIC_API_KEY=your_key
npx tsx src/run-and-persist.ts air-filters --publish
```

- Creates products and product_traits from researcher + data output.
- Creates or updates content_pages (slug from category, body from writer, title from SEO).
- `--publish` sets status to `published`; otherwise `draft`.

## Producing a few guides

1. **Without LLM (sample data):** Run the DB seed so one guide and products exist:
   ```bash
   psql "$DATABASE_URL" -f database/seeds/002_sample_guides.sql
   ```
2. **With LLM:** Run the pipeline for 2–3 categories and publish:
   ```bash
   npx tsx src/run-and-persist.ts air-filters --publish
   npx tsx src/run-and-persist.ts water-filters --publish
   ```

Cost: LLM calls are batch-only; target &lt;$50/mo (see [docs/COST_STRATEGY.md](../docs/COST_STRATEGY.md)).
