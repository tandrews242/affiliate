/**
 * Client for recommendation service (POST /recommend).
 * No LLM; deterministic results only.
 */

const RECOMMENDATION_API_URL =
  process.env.NEXT_PUBLIC_RECOMMENDATION_API_URL ?? "http://localhost:3001";

export interface UserPreference {
  trait_key: string;
  importance_weight: number; // 1–3
}

export interface RecommendationItem {
  product_id: string;
  name: string;
  brand: string;
  category: string;
  description: string | null;
  affiliate_url: string | null;
  price: number | null;
  final_score: number;
  label: string | null;
  explanation_text: string;
}

export interface RecommendResponse {
  recommendations: RecommendationItem[];
}

export async function getRecommendations(
  preferences: UserPreference[] = [],
  category?: string,
  limit = 20
): Promise<RecommendationItem[]> {
  const res = await fetch(`${RECOMMENDATION_API_URL}/recommend`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ preferences, category, limit }),
  });
  if (!res.ok) throw new Error("Recommendation API error");
  const data = (await res.json()) as RecommendResponse;
  return data.recommendations ?? [];
}
