/* PAGE 1 · COLUMN — one column, nothing else. The name, a line of what is in it, the words and pictures in order,
   and at the end the next page. Pictures may be wider than the words, never wider than the window. */
PG.layout(function (m, stage) {
  'use strict';
  var el = PG.el, col = el('article', 'copy'), nx = PG.next(m);
  stage.appendChild(PG.path(m));
  col.appendChild(el('h1', '', m.title));
  col.appendChild(el('p', 'meta', [m.words + ' words', m.figs ? m.figs + (m.figs === 1 ? ' picture' : ' pictures') : ''].filter(Boolean).join(' · ')));
  if (m.lede) col.appendChild(m.lede);
  m.sections.forEach(function (s) { var h = PG.heading(s); if (h) col.appendChild(h); PG.fill(col, s); });
  stage.appendChild(col);
  stage.appendChild(el('footer', '', [el('p', '', ['next ', PG.link(nx.name, nx.href)]), PG.onward(m)]));
});
