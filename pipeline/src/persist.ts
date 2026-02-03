/**
 * Persist pipeline result to Postgres: products, product_traits, content_pages.
 * Uses DATABASE_URL. Content page status = draft until explicitly published.
 */

import pg from "pg";
import type { PipelineResult } from "./coordinator.js";

const { Pool } = pg;

export function createPool(connectionString: string): pg.Pool {
  return new Pool({ connectionString });
}

export interface PersistOptions {
  slug: string;
  status?: "draft" | "published";
  pool: pg.Pool;
}

/**
 * Insert products and product_traits from researcher + data output;
 * insert or update content_pages with body_md, category, SEO title/meta.
 */
export async function persist(
  result: PipelineResult,
  options: PersistOptions
): Promise<{ contentPageId: string; productIds: string[] }> {
  const { pool, slug, status = "draft" } = options;
  const { researcherOutput, dataOutput, bodyMd, seoOutput } = result;
  const productIds: string[] = [];

  for (let i = 0; i < researcherOutput.products.length; i++) {
    const p = researcherOutput.products[i];
    const data = dataOutput[i];
    const traits = data?.normalized_traits ?? p.traits;
    const priceMatch = p.price_range?.match(/\d+(\.\d+)?/);
    const price = priceMatch ? parseFloat(priceMatch[0]) : null;

    const productRes = await pool.query(
      `INSERT INTO products (name, brand, category, description, affiliate_url, price, availability_status)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id`,
      [
        p.name,
        p.brand,
        researcherOutput.category,
        p.description || null,
        null,
        price,
        null,
      ]
    );
    const productId = productRes.rows[0].id;
    productIds.push(productId);

    for (const [traitKey, value] of Object.entries(traits)) {
      if (value < 0 || value > 3) continue;
      await pool.query(
        `INSERT INTO product_traits (product_id, trait_key, value)
         VALUES ($1, $2, $3)
         ON CONFLICT (product_id, trait_key) DO UPDATE SET value = $3`,
        [productId, traitKey, value]
      );
    }
  }

  const title = seoOutput.title_suggestions?.[0] ?? result.category.replace(/-/g, " ");
  await pool.query(
    `INSERT INTO content_pages (slug, title, body_md, category, status)
     VALUES ($1, $2, $3, $4, $5)
     ON CONFLICT (slug) DO UPDATE SET
       title = EXCLUDED.title,
       body_md = EXCLUDED.body_md,
       category = EXCLUDED.category,
       status = EXCLUDED.status,
       updated_at = now()`,
    [slug, title, bodyMd, researcherOutput.category, status]
  );
  const pageRes = await pool.query("SELECT id FROM content_pages WHERE slug = $1", [slug]);
  const contentPageId = pageRes.rows[0]?.id ?? "";

  return { contentPageId, productIds };
}
