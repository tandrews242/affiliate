/**
 * Build product affiliate links. Uses Amazon search when no stored URL; tag from env.
 * Set AMAZON_AFFILIATE_TAG in .env (e.g. from Amazon Associates) to enable links.
 */

export interface ProductForLink {
  name: string;
  brand?: string | null;
  affiliate_url?: string | null;
}

/**
 * Returns the URL to use for "View product" / "Search on Amazon".
 * - If product.affiliate_url is set, use it (e.g. a direct product URL you store later).
 * - Else if AMAZON_AFFILIATE_TAG is set, build Amazon search: /s?k=name+brand&tag=YOUR_TAG.
 * - Else returns null (no link).
 */
export function getProductLink(product: ProductForLink): string | null {
  if (product.affiliate_url) {
    return product.affiliate_url;
  }
  const tag = process.env.AMAZON_AFFILIATE_TAG;
  if (!tag) return null;
  const query = [product.name, product.brand].filter(Boolean).join(" ");
  if (!query.trim()) return null;
  const params = new URLSearchParams({ k: query.trim(), tag });
  return `https://www.amazon.com/s?${params.toString()}`;
}
