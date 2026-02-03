/**
 * Recommendation service HTTP API (docs/RECOMMENDATION_ENGINE.md).
 * POST /recommend with preferences; returns ranked products, scores, labels, explanations.
 * No LLM; deterministic only.
 */

import { join } from "path";
import { fileURLToPath } from "url";
import { dirname } from "path";
import { config } from "dotenv";

const __dirname = dirname(fileURLToPath(import.meta.url));
// Load .env from repo root when running from recommendation-service/
config({ path: join(__dirname, "..", ".env") });
config({ path: join(__dirname, "..", "..", ".env") });

import { createServer } from "http";
import { createPool, loadProducts, hashPreferences, getCachedRecommendations, setCachedRecommendations } from "./db.js";
import { runEngine } from "./engine.js";
import type { RecommendRequest, RecommendResponse } from "./types.js";

const PORT = Number(process.env.RECOMMENDATION_SERVICE_PORT ?? 3001);
const DATABASE_URL = process.env.DATABASE_URL;
const USE_CACHE = process.env.RECOMMENDATION_USE_CACHE !== "false";

if (!DATABASE_URL) {
  console.error("DATABASE_URL is required");
  process.exit(1);
}

const pool = createPool(DATABASE_URL);

async function handleRecommend(body: RecommendRequest): Promise<RecommendResponse> {
  const { preferences = [], category, limit = 20 } = body;
  const userHash = hashPreferences(preferences, category);

  if (USE_CACHE) {
    const cached = await getCachedRecommendations(pool, userHash, limit);
    if (cached) return { recommendations: cached };
  }

  const products = await loadProducts(pool, category);
  if (products.length === 0) return { recommendations: [] };

  const recommendations = runEngine({
    products,
    preferences,
    assignBestOverall: true,
  }).slice(0, limit);

  if (USE_CACHE && recommendations.length > 0) {
    await setCachedRecommendations(pool, userHash, recommendations);
  }

  return { recommendations };
}

const server = createServer(async (req, res) => {
  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    });
    res.end();
    return;
  }
  const url = new URL(req.url ?? "", `http://localhost:${PORT}`);
  if (url.pathname === "/health") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ status: "ok" }));
    return;
  }
  if (url.pathname === "/recommend" && req.method === "POST") {
    let body = "";
    for await (const chunk of req) body += chunk;
    try {
      const parsed = JSON.parse(body) as RecommendRequest;
      const result = await handleRecommend(parsed);
      res.writeHead(200, {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
      });
      res.end(JSON.stringify(result));
    } catch (e) {
      console.error(e);
      res.writeHead(400, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: "Invalid request or server error" }));
    }
    return;
  }
  res.writeHead(404);
  res.end("Not Found");
});

server.listen(PORT, () => {
  console.log(`Recommendation service listening on http://localhost:${PORT}`);
});
