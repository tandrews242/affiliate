/** User preference: trait key and importance 1–3 */
export interface UserPreference {
  trait_key: string;
  importance_weight: number; // 1–3
}

/** Product with traits from DB */
export interface ProductWithTraits {
  id: string;
  name: string;
  brand: string;
  category: string;
  description: string | null;
  affiliate_url: string | null;
  price: number | null;
  availability_status: string | null;
  last_checked_at: string | null;
  traits: Record<string, number>; // trait_key -> 0–3
}

/** Single recommendation result */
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

/** API request body */
export interface RecommendRequest {
  preferences: UserPreference[];
  category?: string;
  limit?: number;
}

/** API response */
export interface RecommendResponse {
  recommendations: RecommendationItem[];
}
