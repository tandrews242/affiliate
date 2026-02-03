-- MyBuyerAdvocate Phase 1 schema (docs/DATABASE_SCHEMA.md)

-- users
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- user_preferences (importance 1-3)
CREATE TABLE user_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  trait_key TEXT NOT NULL,
  importance_weight SMALLINT NOT NULL CHECK (importance_weight >= 1 AND importance_weight <= 3),
  UNIQUE(user_id, trait_key)
);

CREATE INDEX idx_user_preferences_user_id ON user_preferences(user_id);

-- products
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  brand TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT,
  affiliate_url TEXT,
  price DECIMAL(12, 2),
  availability_status TEXT,
  last_checked_at TIMESTAMPTZ
);

CREATE INDEX idx_products_category ON products(category);

-- product_traits (value 0-3)
CREATE TABLE product_traits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  trait_key TEXT NOT NULL,
  value SMALLINT NOT NULL CHECK (value >= 0 AND value <= 3),
  UNIQUE(product_id, trait_key)
);

CREATE INDEX idx_product_traits_product_id ON product_traits(product_id);
CREATE INDEX idx_product_traits_trait_key ON product_traits(trait_key);

-- traits (lookup: key, label, description)
CREATE TABLE traits (
  key TEXT PRIMARY KEY,
  label TEXT NOT NULL,
  description TEXT
);

-- recommendations_cache
CREATE TABLE recommendations_cache (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_hash TEXT NOT NULL,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  final_score DECIMAL(5, 2) NOT NULL,
  explanation_text TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_recommendations_cache_user_hash ON recommendations_cache(user_hash);
CREATE INDEX idx_recommendations_cache_created_at ON recommendations_cache(created_at);

-- content_pages (category optional: for filtering recommendations)
CREATE TABLE content_pages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  body_md TEXT,
  category TEXT,
  status TEXT NOT NULL CHECK (status IN ('draft', 'published')),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_content_pages_slug ON content_pages(slug);
CREATE INDEX idx_content_pages_status ON content_pages(status);
CREATE INDEX idx_content_pages_category ON content_pages(category);
