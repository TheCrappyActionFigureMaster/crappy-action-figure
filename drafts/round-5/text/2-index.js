/* TEXT 2 · INDEX — the titles down the left, one note at a time in a frame on the right (as an old mail program):
   a click puts it in the frame; the one being read is set in reverse. On a phone the list comes first. */
PG.layout(function (m, stage) {
  'use strict';
  var el = PG.el;
  function two(n) { return ('0' + n).slice(-2); }
  function ymd(p, sep) { return p.when ? [p.when.getUTCFullYear(), two(p.when.getUTCMonth() + 1), two(p.when.getUTCDate())].join(sep || '.') : ''; }
  function body(p) { return p.text.concat(p.media.map(function (b) { return b.el; })); }
  function mark(id) { if (history.replaceState) history.replaceState(null, '', id ? '#' + id : location.pathname + location.search); }
  function fromHash() { var id = ''; try { id = decodeURIComponent(location.hash.slice(1)); } catch (e) {} for (var i = 0; i < m.posts.length; i++) if (m.posts[i].id === id) return i; return -1; }
  PG.top(m, stage);
  if (!m.posts.length) return PG.foot(m, stage);
  var list = el('ol', 'idx'), tag = el('p', 'tag'), h = el('h2', 't'), words = el('div', 'words'), box = el('article', 'box', [tag, h, words]);
  var rows = m.posts.map(function (p, i) {
    var b = el('button', '', [el('time', '', ymd(p)), el('span', '', p.title)]); b.type = 'button';
    b.addEventListener('click', function () { show(i, true); });
    list.appendChild(el('li', '', [b]));
    return { p: p, b: b, kids: body(p) };
  });
  function show(i, user) {
    var r = rows[i];
    rows.forEach(function (x) { x.b.removeAttribute('aria-current'); });
    r.b.setAttribute('aria-current', 'true');
    tag.textContent = ymd(r.p); h.textContent = r.p.title;
    words.textContent = ''; r.kids.forEach(function (k) { words.appendChild(k); });
    if (user) { mark(r.p.id); if (matchMedia('(max-width: 760px)').matches) box.scrollIntoView({ block: 'start', behavior: PG.reduced ? 'auto' : 'smooth' }); }
  }
  stage.appendChild(el('div', 'two', [list, box]));
  show(Math.max(0, fromHash()), false);
  addEventListener('hashchange', function () { var i = fromHash(); if (i >= 0) show(i, false); });
  PG.foot(m, stage);
});
