/* worker.js — the guestbook of crappy-action-figure.org: a Cloudflare Worker in front of a D1 database (schema.sql).
 * No accounts: a visitor gives a name and a line, and that is the entry.
 *
 *   GET    /          the newest entries, newest first: [{ id, name, text, at }]   (?before=<id> for older ones)
 *   POST   /          { name, text, url } -> the new entry. Only from the site's own pages (ORIGINS in wrangler.toml).
 *   DELETE /<id>      with the header "Authorization: Bearer <ADMIN_KEY>": takes an entry out.
 *
 * Against rubbish, since anyone may write: lengths are capped, at most two links a line, one entry every 20 s and 20 a
 * day from one address, 200 an hour from everyone together, and a field people cannot see (`url`) that only robots
 * fill in. Addresses are not kept: only a salted hash, to count with.
 */
const NAME = 24, TEXT = 400, PAGE = 60, WAIT = 20e3, HOUR = 3600e3, DAY = 86400e3, A_DAY = 20, AN_HOUR = 200;

const clean = (s, max) => Array.from(String(s ?? '').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202e\u2066-\u2069\ufeff]/g, ' ').replace(/\s+/g, ' ').trim()).slice(0, max).join('');
async function sha(s) { return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))), b => b.toString(16).padStart(2, '0')).join(''); }

export default {
  async fetch(req, env) {
    const url = new URL(req.url), origin = req.headers.get('Origin'), ours = (env.ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
    const cors = { 'Access-Control-Allow-Origin': ours.includes(origin) ? origin : ours[0] || '*', 'Vary': 'Origin', 'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type, Authorization', 'Access-Control-Max-Age': '86400' };
    const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...cors } });
    const no = (status, error) => json({ error }, status);
    try {
      if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });

      if (req.method === 'GET' && url.pathname === '/') {
        const before = parseInt(url.searchParams.get('before'), 10) || Number.MAX_SAFE_INTEGER;
        const { results } = await env.DB.prepare('SELECT id, name, text, at FROM entries WHERE id < ? ORDER BY id DESC LIMIT ?').bind(before, PAGE).all();
        return json(results);
      }

      if (req.method === 'POST' && url.pathname === '/') {
        if (!ours.includes(origin)) return no(403, 'Not from here.');
        let body; try { body = await req.json(); } catch { return no(400, 'Not JSON.'); }
        const name = clean(body.name, NAME), text = clean(body.text, TEXT), now = Date.now();
        if (!name || !text) return no(400, 'A name and a line, please.');
        if (body.url) return json({ id: 0, name, text, at: now });                 // a robot: let it think it worked
        if ((text.match(/https?:\/\/|www\./gi) || []).length > 2) return no(400, 'Two links at most.');
        const who = await sha((req.headers.get('CF-Connecting-IP') || '?') + '|' + (env.ADMIN_KEY || 'guestbook'));
        const mine = await env.DB.prepare('SELECT COUNT(*) AS n, MAX(at) AS last FROM entries WHERE who = ? AND at > ?').bind(who, now - DAY).first();
        if (mine.last && now - mine.last < WAIT) return no(429, 'Too fast. Again in ' + Math.ceil((WAIT - (now - mine.last)) / 1000) + ' s.');
        if (mine.n >= A_DAY) return no(429, 'That is enough for today.');
        const all = await env.DB.prepare('SELECT COUNT(*) AS n FROM entries WHERE at > ?').bind(now - HOUR).first();
        if (all.n >= AN_HOUR) return no(429, 'The book is full for the moment.');
        return json(await env.DB.prepare('INSERT INTO entries (name, text, at, who) VALUES (?, ?, ?, ?) RETURNING id, name, text, at').bind(name, text, now, who).first(), 201);
      }

      const id = /^\/(\d+)$/.exec(url.pathname);
      if (req.method === 'DELETE' && id) {
        const key = (req.headers.get('Authorization') || '').replace(/^Bearer /, '');
        if (!env.ADMIN_KEY || await sha(key) !== await sha(env.ADMIN_KEY)) return no(401, 'Not yours to take out.');
        const done = await env.DB.prepare('DELETE FROM entries WHERE id = ?').bind(+id[1]).run();
        return json({ deleted: done.meta.changes });
      }
      return no(404, 'Nothing here.');
    } catch (e) {
      console.error(e); return no(500, 'The book is out.');
    }
  }
};
