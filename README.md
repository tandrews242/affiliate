# MyBuyerAdvocate

Phase 1: first niche live, Product DB, Recommendation engine, and a few high-quality guides. See [docs/BLUEPRINT.md](docs/BLUEPRINT.md) and the Phase 1 plan.

## Quick start

1. **Start Postgres**
   ```bash
   docker compose up -d
   ```

2. **Run migrations and seeds** (from repo root; ensure `.env` has `DATABASE_URL`)
   ```bash
   npm install
   npm run db:migrate
   ```
   Or with `psql`: `psql "$DATABASE_URL" -f database/migrations/001_schema.sql` then the seeds.

3. **Start the recommendation service**
   ```bash
   cd recommendation-service && npm install && npm run build && npm start
   ```
   (In another terminal, or run in background.) Listens on `http://localhost:3001`.

4. **Start the Next.js site**
   ```bash
   cd site && npm install && npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000). Guides at `/guides`; one sample guide at `/guides/best-air-filters` with recommendations.

## Repo layout

- **database/** — Postgres migrations and seeds ([docs/DATABASE_SCHEMA.md](docs/DATABASE_SCHEMA.md)).
- **recommendation-service/** — Node.js recommendation API (deterministic scoring, labels, explanations). No LLM at runtime.
- **site/** — Next.js content site (App Router, pg for DB, recommendation API client).
- **pipeline/** — Agent pipeline: Researcher → Data → Writer → Reviewer → SEO; persist to DB. Requires `ANTHROPIC_API_KEY`.

## Producing a few guides

- **Without LLM:** The seed `002_sample_guides.sql` adds one published guide and three sample products with traits. Run it as in step 2 above (`npm run db:migrate`).
- **With LLM (interactive):** From repo root, run:
  ```bash
  npm run generate
  ```
  You’ll be prompted for the category (e.g. `air-filters`, `water-filters`) and whether to publish. Requires `ANTHROPIC_API_KEY` in `.env`.
- **With LLM (direct):** From `pipeline/`:
  ```bash
  cd pipeline && npm install
  npx tsx src/run-and-persist.ts air-filters --publish
  npx tsx src/run-and-persist.ts water-filters --publish
  ```

## Env

Copy `.env.example` to `.env` and set `DATABASE_URL`. For the pipeline, set `ANTHROPIC_API_KEY`. For the site, `NEXT_PUBLIC_RECOMMENDATION_API_URL` defaults to `http://localhost:3001`. Set `AMAZON_AFFILIATE_TAG` (from Amazon Associates) so product links become “Search on Amazon” with your tag.

## Trust and disclosure

- Affiliate disclosure on guide pages and in the footer.
- Methodology page at `/methodology` (how we recommend; no paid placement).
- No LLM at runtime; recommendations are deterministic.
