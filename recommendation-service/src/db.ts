/**
 * Postgres access for recommendation service: products, product_traits, optional cache.
 */

import pg from "pg";
import type { ProductWithTraits, RecommendationItem, UserPreference } from "./types.js";

const { Pool } = pg;

export function createPool(connectionString: string): pg.Pool {
  return new Pool({ connectionString });
}

/**
 * Load products (with traits) for a category, or all if no category.
 */
export async function loadProducts(
  pool: pg.Pool,
  category?: string
): Promise<ProductWithTraits[]> {
  const productsResult = await pool.query(
    category
      ? "SELECT id, name, brand, category, description, affiliate_url, price, availability_status, last_checked_at FROM products WHERE category = $1"
      : "SELECT id, name, brand, category, description, affiliate_url, price, availability_status, last_checked_at FROM products",
    category ? [category] : []
  );
  if (productsResult.rows.length === 0) return [];

  const traitsResult = await pool.query(
    "SELECT product_id, trait_key, value FROM product_traits WHERE product_id = ANY($1)",
    [productsResult.rows.map((r: { id: string }) => r.id)]
  );
  const traitsByProduct = new Map<string, Record<string, number>>();
  for (const row of traitsResult.rows as { product_id: string; trait_key: string; value: number }[]) {
    let map = traitsByProduct.get(row.product_id);
    if (!map) {
      map = {};
      traitsByProduct.set(row.product_id, map);
    }
    map[row.trait_key] = row.value;
  }

  return productsResult.rows.map((r: {
    id: string;
    name: string;
    brand: string;
    category: string;
    description: string | null;
    affiliate_url: string | null;
    price: string | null;
    availability_status: string | null;
    last_checked_at: string | null;
  }) => ({
    id: r.id,
    name: r.name,
    brand: r.brand,
    category: r.category,
    description: r.description,
    affiliate_url: r.affiliate_url,
    price: r.price != null ? parseFloat(r.price) : null,
    availability_status: r.availability_status,
    last_checked_at: r.last_checked_at,
    traits: traitsByProduct.get(r.id) ?? {},
  }));
}

/** Hash preferences for cache key (stable string). */
export function hashPreferences(preferences: UserPreference[], category?: string): string {
  const payload = JSON.stringify({ preferences: preferences.slice().sort((a, b) => a.trait_key.localeCompare(b.trait_key)), category });
  let h = 0;
  for (let i = 0; i < payload.length; i++) {
    const c = payload.charCodeAt(i);
    h = (h << 5) - h + c;
    h |= 0;
  }
  return `rec_${h >>> 0}`;
}

/**
 * Read cached recommendations by user_hash. Returns null if miss or empty.
 */
export async function getCachedRecommendations(
  pool: pg.Pool,
  userHash: string,
  limit: number
): Promise<RecommendationItem[] | null> {
  const rows = await pool.query(
    `SELECT r.product_id, r.final_score, r.explanation_text,
            p.name, p.brand, p.category, p.description, p.affiliate_url, p.price
     FROM recommendations_cache r
     JOIN products p ON p.id = r.product_id
     WHERE r.user_hash = $1
     ORDER BY r.final_score DESC
     LIMIT $2`,
    [userHash, limit]
  );
  if (rows.rows.length === 0) return null;
  return rows.rows.map((r: {
    product_id: string;
    final_score: string;
    explanation_text: string | null;
    name: string;
    brand: string;
    category: string;
    description: string | null;
    affiliate_url: string | null;
    price: string | null;
  }) => ({
    product_id: r.product_id,
    name: r.name,
    brand: r.brand,
    category: r.category,
    description: r.description,
    affiliate_url: r.affiliate_url,
    price: r.price != null ? parseFloat(r.price) : null,
    final_score: parseFloat(r.final_score),
    label: null,
    explanation_text: r.explanation_text ?? "",
  }));
}

/**
 * Write recommendation results to cache (optional). Inserts per product for user_hash.
 */
export async function setCachedRecommendations(
  pool: pg.Pool,
  userHash: string,
  recommendations: RecommendationItem[]
): Promise<void> {
  await pool.query("DELETE FROM recommendations_cache WHERE user_hash = $1", [userHash]);
  for (const r of recommendations) {
    await pool.query(
      `INSERT INTO recommendations_cache (user_hash, product_id, final_score, explanation_text)
       VALUES ($1, $2, $3, $4)`,
      [userHash, r.product_id, r.final_score, r.explanation_text]
    );
  }
}
