-- Sample guide + products so the site and recommendation API work without running the LLM pipeline.
-- Run after 001_schema.sql and 001_traits.sql.
-- Idempotent: removes existing sample products for category 'air-filters' then inserts.

DELETE FROM product_traits WHERE product_id IN (SELECT id FROM products WHERE category = 'air-filters');
DELETE FROM products WHERE category = 'air-filters';

-- One published guide
INSERT INTO content_pages (slug, title, body_md, category, status) VALUES
  (
    'best-air-filters',
    'Best air filters: a practical guide',
    '## What this guide is for

We compared air filters for typical home use: replacement frequency, fit, and value.

## What actually matters when choosing

- **Fit** — Size must match your system (check your current filter).
- **MERV** — Higher MERV catches more particles but can restrict airflow; 8–11 is a good range for most homes.
- **Price vs life** — Some last 90 days, others 6–12 months; compare cost per month.

## Our picks

The recommendations below are ranked by our methodology (weighted traits, no paid placement). Score and explanation are generated from your priorities.

## Bottom line

Choose a filter that fits, matches your MERV needs, and fits your budget. Replace on schedule.',
    'air-filters',
    'published'
  )
ON CONFLICT (slug) DO UPDATE SET title = EXCLUDED.title, body_md = EXCLUDED.body_md, category = EXCLUDED.category, status = EXCLUDED.status, updated_at = now();

-- Sample products (same category as guide for recommendation filtering)
INSERT INTO products (name, brand, category, description, affiliate_url, price, availability_status) VALUES
  ('Basic Pleated Filter', 'Generic', 'air-filters', 'Standard 1" pleated filter, MERV 8.', NULL, 12.99, NULL),
  ('Allergen Filter', 'Brand A', 'air-filters', 'MERV 11, 90-day life.', NULL, 24.99, NULL),
  ('Premium Long-Life', 'Brand B', 'air-filters', 'MERV 10, 12-month life.', NULL, 39.99, NULL);

-- Get product ids and insert traits (Postgres doesn't support RETURNING in a multi-row INSERT the same way, so we use a DO block or separate inserts)
-- For simplicity: insert product_traits by selecting product id by name+brand+category
INSERT INTO product_traits (product_id, trait_key, value)
SELECT p.id, t.key, v.value
FROM products p
CROSS JOIN (VALUES
  ('installation_easy', 3),
  ('budget_friendly', 3),
  ('apartment_suitable', 2),
  ('low_maintenance', 2),
  ('high_performance', 1)
) AS v(key, value)
JOIN traits t ON t.key = v.key
WHERE p.name = 'Basic Pleated Filter' AND p.brand = 'Generic' AND p.category = 'air-filters'
ON CONFLICT (product_id, trait_key) DO UPDATE SET value = EXCLUDED.value;

INSERT INTO product_traits (product_id, trait_key, value)
SELECT p.id, t.key, v.value
FROM products p
CROSS JOIN (VALUES
  ('installation_easy', 2),
  ('budget_friendly', 2),
  ('apartment_suitable', 3),
  ('low_maintenance', 2),
  ('high_performance', 3)
) AS v(key, value)
JOIN traits t ON t.key = v.key
WHERE p.name = 'Allergen Filter' AND p.brand = 'Brand A' AND p.category = 'air-filters'
ON CONFLICT (product_id, trait_key) DO UPDATE SET value = EXCLUDED.value;

INSERT INTO product_traits (product_id, trait_key, value)
SELECT p.id, t.key, v.value
FROM products p
CROSS JOIN (VALUES
  ('installation_easy', 2),
  ('budget_friendly', 1),
  ('apartment_suitable', 2),
  ('low_maintenance', 3),
  ('high_performance', 3)
) AS v(key, value)
JOIN traits t ON t.key = v.key
WHERE p.name = 'Premium Long-Life' AND p.brand = 'Brand B' AND p.category = 'air-filters'
ON CONFLICT (product_id, trait_key) DO UPDATE SET value = EXCLUDED.value;
