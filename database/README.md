# Database

Postgres schema and seeds for MyBuyerAdvocate. See [docs/DATABASE_SCHEMA.md](../docs/DATABASE_SCHEMA.md).

## Local setup

1. **Start Postgres** (Docker Compose at repo root):

   ```bash
   docker compose up -d
   ```

2. **Connection string** (for apps):

   ```
   DATABASE_URL=postgresql://mybuyer:mybuyer@localhost:5432/mybuyer
   ```

   Or set in `.env`:

   ```
   DATABASE_URL=postgresql://mybuyer:mybuyer@localhost:5432/mybuyer
   ```

3. **Run migrations and seeds** (with `psql` or any Postgres client):

   ```bash
   psql "$DATABASE_URL" -f database/migrations/001_schema.sql
   psql "$DATABASE_URL" -f database/seeds/001_traits.sql
   psql "$DATABASE_URL" -f database/seeds/002_sample_guides.sql
   ```

   Or from repo root:

   ```bash
   export DATABASE_URL=postgresql://mybuyer:mybuyer@localhost:5432/mybuyer
   psql "$DATABASE_URL" -f database/migrations/001_schema.sql
   psql "$DATABASE_URL" -f database/seeds/001_traits.sql
   psql "$DATABASE_URL" -f database/seeds/002_sample_guides.sql
   ```

   `002_sample_guides.sql` adds one published guide and three sample products with traits so the site and recommendation API work without running the LLM pipeline.

## Schema

- **users** — optional; for future quiz/preferences
- **user_preferences** — trait importance (1–3) per user
- **products** — product catalog with category, affiliate_url, price, availability
- **product_traits** — trait scores (0–3) per product
- **traits** — lookup: key, label, description
- **recommendations_cache** — cached recommendation results by user_hash
- **content_pages** — guide/review pages (slug, title, body_md, status)
