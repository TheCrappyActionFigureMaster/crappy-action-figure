// Nunjucks filters, registered in eleventy.config.js.
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "Sep 20, 2024" (UTC, like the old WordPress site) */
export function displayDate(date) {
  const d = new Date(date);
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
}

/** "2024-09-20T10:16:31+00:00" */
export function isoDate(date) {
  return new Date(date).toISOString().replace(/\.\d{3}Z$/, '+00:00');
}

/** A post's listing excerpt: its `excerpt` field, otherwise the start of its text. */
export function excerpt(post) {
  if (post.data.excerpt) return post.data.excerpt;
  const text = String(post.content || '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
  const words = text.split(' ');
  // CJK text has few spaces: cut by characters instead of words
  if (/[぀-ヿ㐀-鿿]/.test(text.slice(0, 100))) return [...text].slice(0, 80).join('');
  return words.slice(0, 10).join(' ');
}

/** True when the excerpt was shortened (so the listing adds "…"). */
export function excerptIsCut(post) {
  if (post.data.excerpt) return true;
  const text = String(post.content || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  return excerpt(post).length < text.length;
}

export function absoluteUrl(url, base) {
  return new URL(url, base).href;
}

/** Category display name from content/_data/categoryInfo.json, falling back to the slug. */
export function categoryName(slug, categories) {
  return categories?.[slug]?.name || slug;
}

// 150846 → "147K" (the home ledger's Size column).
export function kilobytes(bytes) {
  return `${Math.round(Number(bytes) / 1024)}K`;
}
