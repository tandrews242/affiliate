import Link from "next/link";
import { getPublishedContentPages } from "@/lib/db";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Guides – MyBuyerAdvocate",
  description: "Category roundups and product guides.",
};

export const dynamic = "force-dynamic";

export default async function GuidesPage() {
  const pages = await getPublishedContentPages();

  return (
    <div>
      <h1>Guides</h1>
      <p className="prose">
        Category roundups and product deep-dives. Each guide includes
        explainable recommendations for that category.
      </p>
      {pages.length === 0 ? (
        <p className="prose">No published guides yet. Check back soon.</p>
      ) : (
        <ul className="card-list" style={{ listStyle: "none", padding: 0 }}>
          {pages.map((p) => (
            <li key={p.id} className="card">
              <Link href={`/guides/${p.slug}`}>
                <h3>{p.title}</h3>
              </Link>
              <span className="meta">/{p.slug}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
