# Database Schema

## users
- id (uuid)
- email (nullable)
- created_at

## user_preferences
- id
- user_id
- trait_key
- importance_weight (1–3)

## products
- id
- name
- brand
- category
- description
- affiliate_url
- price
- availability_status
- last_checked_at

## product_traits
- id
- product_id
- trait_key
- value (0–3)

## traits
- key
- label
- description

## recommendations_cache
- id
- user_hash
- product_id
- final_score
- explanation_text
- created_at

## content_pages
- id
- slug
- title
- body_md
- status (draft/published)
- updated_at
