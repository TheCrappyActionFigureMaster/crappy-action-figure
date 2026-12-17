/* PAGE 2 · MARGIN — the words in one column, and in the margin beside them the page's chapters, which stay put.
   The chapter being read is the one with a dash in front of it. On a phone the chapters are a line at the top. */
PG.layout(function (m, stage) {
  'use strict';
  var el = PG.el, side = el('nav', 'side'), toc = el('ol'), col = el('article', 'copy'), marks = [], nx = PG.next(m);
  stage.appendChild(PG.path(m));
  side.appendChild(el('p', 'name', m.title));
  side.appendChild(toc);
  m.sections.forEach(function (s, i) {
    var h = PG.heading(s); if (h) { h.id = 'c' + (i + 1); col.appendChild(h); }
    PG.fill(col, s);
    if (h) { var a = PG.link(s.label, '#c' + (i + 1)); toc.appendChild(el('li', '', a)); marks.push({ h: h, a: a }); }
  });
  side.appendChild(el('p', 'next', ['next ', PG.link(nx.name, nx.href)]));
  if (m.lede) col.insertBefore(m.lede, col.firstChild);
  col.insertBefore(el('h1', '', m.title), col.firstChild);
  stage.appendChild(el('div', 'room', [side, col]));
  stage.appendChild(el('footer', '', PG.onward(m)));
  function now() {
    var cur = null;
    marks.forEach(function (k) { if (k.h.getBoundingClientRect().top < innerHeight * 0.35) cur = k; });
    marks.forEach(function (k) { if (k === cur) k.a.setAttribute('aria-current', 'true'); else k.a.removeAttribute('aria-current'); });
  }
  addEventListener('scroll', now, { passive: true }); now();
});
