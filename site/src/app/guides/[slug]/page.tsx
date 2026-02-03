import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import { getContentPageBySlug } from "@/lib/db";
import { getRecommendations, type RecommendationItem } from "@/lib/recommendation-api";
import { getProductLink } from "@/lib/affiliate";
import type { Metadata } from "next";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = await getContentPageBySlug(slug);
  if (!page) return { title: "Not found" };
  return { title: `${page.title} – MyBuyerAdvocate`, description: page.title };
}

export const dynamic = "force-dynamic";

export default async function GuidePage({ params }: Props) {
  const { slug } = await params;
  const page = await getContentPageBySlug(slug);
  if (!page) notFound();

  // Default preferences; in Phase 2 we could use quiz/preferences
  const preferences = [
    { trait_key: "installation_easy", importance_weight: 2 },
    { trait_key: "budget_friendly", importance_weight: 2 },
    { trait_key: "high_performance", importance_weight: 2 },
  ];
  let recommendations: RecommendationItem[] = [];
  try {
    recommendations = await getRecommendations(
      preferences,
      page.category ?? undefined,
      10
    );
  } catch (e) {
    // API down or no products; show guide without recs
  }

  return (
    <div>
      <article className="prose">
        <h1>{page.title}</h1>
        {page.bodyMd ? (
          <ReactMarkdown>{page.bodyMd}</ReactMarkdown>
        ) : (
          <p>No content yet.</p>
        )}
      </article>

      {recommendations.length > 0 && (
        <section style={{ marginTop: "2rem" }}>
          <h2>Our picks for this category</h2>
          <p className="prose" style={{ marginBottom: "1rem" }}>
            Based on balanced priorities (installation, budget, performance).
            Scores and explanations are from our methodology — no paid
            placement.
          </p>
          <div className="card-list">
            {recommendations.map((r: RecommendationItem) => {
              const productLink = getProductLink(r);
              return (
                <div key={r.product_id} className="recommendation-item">
                  {r.label && <span className="label">{r.label}</span>}
                  <h3 style={{ margin: "0.25rem 0 0" }}>
                    {r.name}
                    {r.brand ? ` — ${r.brand}` : ""}
                  </h3>
                  <span className="score">Score: {r.final_score.toFixed(0)}/100</span>
                  <p className="explanation">{r.explanation_text}</p>
                  {productLink && (
                    <p>
                      <a href={productLink} target="_blank" rel="noopener noreferrer sponsored">
                        Search on Amazon
                      </a>
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      <p className="disclosure">
        We use affiliate links. We never let sponsors control rankings. See our{" "}
        <a href="/methodology">methodology</a>.
      </p>
    </div>
  );
}
