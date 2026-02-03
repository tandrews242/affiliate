# MyBuyerAdvocate – Business & Technical Blueprint

## 1. Mission

Build a modern, independent consumer guide brand that helps people confidently choose everyday products using transparent, data-driven recommendations — without the bias and SEO spam of traditional affiliate review sites.

Core principles:
- Trust first, monetization second
- Explainable recommendations
- Consumer advocacy mindset
- Long-term brand > short-term affiliate arbitrage

---

## 2. Business Model

### Primary Revenue (Phase 1)
- Affiliate commissions (Amazon, Home Depot, etc.)
- Light display ads once traffic justifies it

### Secondary Revenue (Phase 2)
- Product finder quizzes (conversion lift)
- Lead generation for high-intent verticals
- Selective brand partnerships (clearly labeled)

### Long-Term Moat (Phase 3+)
- Digital buying guides
- Subscription tier (ad-free + deep comparisons)
- Licensing recommendation engine to partners
- Private label products (optional)

---

## 3. Brand & Tone

Positioning:
"MyBuyerAdvocate is your practical, no-BS consumer guide. We test, compare, and explain products the way a knowledgeable friend would — transparent about tradeoffs, not pay-to-play rankings."

Tone:
- Friendly, grounded, non-hype
- Data-backed but plain English
- Skeptical of marketing claims
- Transparent about limitations and tradeoffs
- “Here’s what actually matters when buying this”

---

## 4. Product Strategy (Initial Vertical)

Initial niche: Recurring-purchase consumer products (e.g., home filters, consumables, maintenance items).

Criteria:
- Repeat buying behavior
- High buyer confusion
- Many similar products
- Clear attributes for scoring
- Affiliate-friendly

---

## 5. Platform Architecture

### Core Components
- Content site (Next.js)
- Product database (Postgres)
- Recommendation engine (Node.js service)
- AI agent pipeline (Node.js + Claude Code)
- Data ingestion & price updater (cron jobs + APIs)
- Affiliate link management
- Quiz / product finder

### Design Principles
- Deterministic logic at runtime (no LLM calls in user flows)
- AI used offline for content generation, research, enrichment
- Modular services for easy vertical expansion
- Low-cost infrastructure, scale with traffic

---

## 6. AI Agent System

Agents:
- Researcher: Finds products, specs, sources
- Writer: Drafts guides and reviews
- Reviewer: Fact checks, enforces tone & trust policy
- Data Agent: Normalizes product specs
- SEO Agent: Title/meta/internal linking suggestions
- Coordinator: Orchestrates workflow and approvals

Feedback Loop:
- Reviewer never edits directly
- Reviewer returns structured feedback
- Writer revises
- Coordinator approves or loops again

Agents operate with:
- Shared style guide
- Fact citation requirements
- Structured JSON outputs

---

## 7. Recommendation Engine

Goals:
- Transparent, explainable scoring
- Personalized to user needs
- No black-box rankings

Inputs:
- Product traits (normalized)
- User preferences (quiz)
- Editorial weighting
- Price/value signals

Outputs:
- Ranked product list
- Fit scores
- “Best for X” labels
- Personalized explanations

---

## 8. Trust & Editorial Integrity

Rules:
- Sponsored placements are labeled
- Sponsors never control rankings
- All affiliate relationships disclosed
- Methodology published publicly
- “Why this is right for you” explanations always shown

---

## 9. Cost Controls

- LLM usage only in offline workflows
- Caching all AI outputs
- No per-user LLM calls
- Deterministic runtime logic
- Batch AI tasks (nightly jobs)

---

## 10. KPIs

- Organic traffic growth
- Quiz completion rate
- Affiliate CTR
- Conversion rate
- Email capture rate
- Returning users
- Revenue per visitor

---

## 11. Roadmap

Phase 1:
- First niche live
- Product DB
- Recommendation engine
- 10–20 high-quality guides

Phase 2:
- Quiz
- Email capture
- Price monitoring automation

Phase 3:
- Second vertical
- Product finder v2
- Monetization expansion
