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

/** The first `n` pictures of a page's HTML, for a listing that shows no words. */
export function pictures(html, n) {
  return (String(html || '').match(/<img\b[^>]*>/g) || []).slice(0, n).join('\n');
}

export function absoluteUrl(url, base) {
  return new URL(url, base).href;
}

// 150846 → "147K" (the home ledger's Size column).
export function kilobytes(bytes) {
  return `${Math.round(Number(bytes) / 1024)}K`;
}
