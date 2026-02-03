#!/usr/bin/env node
/**
 * Run pipeline and persist to DB. Usage: npx tsx src/run-and-persist.ts <category> [--publish]
 * Example: npx tsx src/run-and-persist.ts air-filters --publish
 * Requires: DATABASE_URL, ANTHROPIC_API_KEY (set in repo root .env or env)
 */

import { join, dirname } from "path";
import { fileURLToPath } from "url";
import { config } from "dotenv";

const __dirname = dirname(fileURLToPath(import.meta.url));
config({ path: join(__dirname, "..", ".env") });
config({ path: join(__dirname, "..", "..", ".env") });

import { runPipeline } from "./coordinator.js";
import { resetTokenUsage, getTokenUsage } from "./llm.js";
import { createPool, persist } from "./persist.js";

const args = process.argv.slice(2);
const category = args.find((a) => !a.startsWith("--")) ?? "air-filters";
const publish = args.includes("--publish");
const mock = args.includes("--mock");
const slug = category.replace(/\s+/g, "-").toLowerCase();

if (mock) {
  process.env.PIPELINE_MOCK = "1";
  console.error("Running in mock mode (no API key). AI responses are faked.");
}

const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) {
  console.error("DATABASE_URL is required");
  process.exit(1);
}

if (!mock && !process.env.ANTHROPIC_API_KEY) {
  console.error("ANTHROPIC_API_KEY is required. Use --mock to test without an API key.");
  process.exit(1);
}

const pool = createPool(DATABASE_URL);

if (!mock) {
  resetTokenUsage();
}

runPipeline(category)
  .then(async (result) => {
    const { contentPageId, productIds } = await persist(result, {
      pool,
      slug,
      status: publish ? "published" : "draft",
    });
    const usage = !mock ? getTokenUsage() : null;
    console.log(
      JSON.stringify({
        contentPageId,
        productIds,
        slug,
        status: publish ? "published" : "draft",
        ...(usage ? { tokens: usage } : {}),
      })
    );
    if (usage) {
      console.error(`Token usage this run: ${usage.total} (input: ${usage.input}, output: ${usage.output})`);
    }
    await pool.end();
  })
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
