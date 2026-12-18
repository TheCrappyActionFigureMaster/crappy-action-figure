/* TEXT 6 · READER — one note at a time, in one frame, as a book is read: its day on the frame, "2 / 6" on the other
   side; newer and older under it, and the ← → keys. */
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
  var tag = el('p', 'tag'), at = el('p', 'tag at'), h = el('h2', 't'), words = el('div', 'words'), box = el('article', 'box', [tag, at, h, words]);
  var prev = el('button', 'prev', '← newer'), next = el('button', 'next', 'older →'); prev.type = next.type = 'button';
  var kids = m.posts.map(body), now = 0;
  function show(i, user) {
    now = Math.max(0, Math.min(m.posts.length - 1, i)); var p = m.posts[now];
    tag.textContent = ymd(p); at.textContent = (now + 1) + ' / ' + m.posts.length; h.textContent = p.title;
    words.textContent = ''; kids[now].forEach(function (k) { words.appendChild(k); });
    prev.hidden = now === 0; next.hidden = now === m.posts.length - 1;
    if (user) { mark(p.id); if (box.getBoundingClientRect().top < 0) box.scrollIntoView({ block: 'start' }); }
  }
  prev.addEventListener('click', function () { show(now - 1, true); });
  next.addEventListener('click', function () { show(now + 1, true); });
  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || PG.busy()) return;
    if (e.key === 'ArrowLeft' && now > 0) show(now - 1, true);
    if (e.key === 'ArrowRight' && now < m.posts.length - 1) show(now + 1, true);
  });
  stage.appendChild(box); stage.appendChild(el('nav', 'turn', [prev, next]));
  show(Math.max(0, fromHash()), false);
  addEventListener('hashchange', function () { var i = fromHash(); if (i >= 0) show(i, false); });
  PG.foot(m, stage);
});
