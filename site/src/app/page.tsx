import Link from "next/link";

export default function HomePage() {
  return (
    <div className="prose">
      <h1>MyBuyerAdvocate</h1>
      <p>
        Your practical, no-BS consumer guide. We test, compare, and explain
        products the way a knowledgeable friend would — transparent about
        tradeoffs, not pay-to-play rankings.
      </p>
      <p>
        <strong>What we do:</strong> We focus on recurring-purchase products —
        home filters, consumables, maintenance items — where buyer confusion is
        high and clear comparisons help. Our recommendations are explainable:
        you see why something fits your priorities and what the tradeoffs are.
      </p>
      <h2>Get started</h2>
      <ul>
        <li>
          <Link href="/guides">Browse our guides</Link> — category roundups and
          product deep-dives.
        </li>
        <li>
          <Link href="/methodology">How we recommend</Link> — weighted traits,
          editorial factors, no paid placement.
        </li>
      </ul>
      <p className="disclosure">
        We use affiliate links (e.g. Amazon, Home Depot). We never let sponsors
        control rankings. Our methodology is public; see{" "}
        <Link href="/methodology">here</Link>.
      </p>
    </div>
  );
}
