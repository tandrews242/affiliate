#!/usr/bin/env node
/**
 * Run database migrations and seeds. Creates content_pages and related tables.
 * Usage: npm run db:migrate (from repo root). Requires DATABASE_URL in .env.
 */
const { config } = require("dotenv");
const { join } = require("path");
const { readFileSync } = require("fs");
const { Pool } = require("pg");

const root = join(__dirname, "..");
config({ path: join(root, ".env") });

const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) {
  console.error("DATABASE_URL is required. Add it to .env at the repo root.");
  process.exit(1);
}

const pool = new Pool({ connectionString: DATABASE_URL });

const files = [
  join(root, "database", "migrations", "001_schema.sql"),
  join(root, "database", "seeds", "001_traits.sql"),
  join(root, "database", "seeds", "002_sample_guides.sql"),
];

async function run() {
  const client = await pool.connect();
  try {
    for (const file of files) {
      const sql = readFileSync(file, "utf-8");
      await client.query(sql);
      console.log("Ran:", file.replace(root + "/", ""));
    }
    console.log("Done. Tables and sample data are ready.");
  } catch (err) {
    console.error("Migration failed:", err.message);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

run();
