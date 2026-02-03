/**
 * Postgres access via pg (node-postgres). No Prisma — no binary download, no SSL fetch.
 * Matches docs/DATABASE_SCHEMA.md content_pages table.
 */

import { join } from "path";
import { config } from "dotenv";

// Load repo root .env when running from site/ (Next.js cwd is site/)
config({ path: join(process.cwd(), "..", ".env") });
config({ path: join(process.cwd(), ".env") });

import pg from "pg";

export interface ContentPage {
  id: string;
  slug: string;
  title: string;
  bodyMd: string | null;
  category: string | null;
  status: string;
  updatedAt: Date;
}

const globalForPool = globalThis as unknown as { pool: pg.Pool | undefined };

function getPool(): pg.Pool {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is required for the site");
  if (globalForPool.pool) return globalForPool.pool;
  const pool = new pg.Pool({ connectionString: url });
  if (process.env.NODE_ENV !== "production") globalForPool.pool = pool;
  return pool;
}

function rowToContentPage(r: pg.QueryResultRow): ContentPage {
  return {
    id: r.id,
    slug: r.slug,
    title: r.title,
    bodyMd: r.body_md ?? null,
    category: r.category ?? null,
    status: r.status,
    updatedAt: new Date(r.updated_at),
  };
}

export async function getPublishedContentPages(): Promise<ContentPage[]> {
  const pool = getPool();
  const result = await pool.query(
    `SELECT id, slug, title, body_md, category, status, updated_at
     FROM content_pages
     WHERE status = 'published'
     ORDER BY updated_at DESC`
  );
  return result.rows.map(rowToContentPage);
}

export async function getContentPageBySlug(
  slug: string
): Promise<ContentPage | null> {
  const pool = getPool();
  const result = await pool.query(
    `SELECT id, slug, title, body_md, category, status, updated_at
     FROM content_pages
     WHERE slug = $1 AND status = 'published'`,
    [slug]
  );
  if (result.rows.length === 0) return null;
  return rowToContentPage(result.rows[0]);
}
