/* PAGE · blocks (every page layout shares this script; only the CSS differs, in how it draws the frames): one column of equal blocks. Every picture
   stands in a frame of the same size, whole; the words between two pictures are one block, framed, as wide as a
   picture, a chapter's name at its head. At the end, the next page. */
PG.layout(function (m, stage) {
  'use strict';
  var el = PG.el, col = el('article', 'col'), nx = PG.next(m);
  stage.appendChild(PG.path(m));
  var head = el('header', 'head', [el('h1', '', m.title), el('p', 'meta', [m.words + ' words', m.figs ? m.figs + (m.figs === 1 ? ' picture' : ' pictures') : ''].filter(Boolean).join(' · '))]);
  if (m.lede) head.appendChild(m.lede);
  col.appendChild(head);
  PG.runs(m).forEach(function (r) {
    if (r.fig) {
      var fig = r.fig.el, fc = fig.querySelector('figcaption'), frame = el('div', 'frame');
      [].slice.call(fig.childNodes).forEach(function (c) { if (c !== fc) frame.appendChild(c); });
      fig.insertBefore(frame, fc || null);
      col.appendChild(fig);
      return;
    }
    var run = el('section', 'run copy');
    if (r.title) run.appendChild(el('h2', '', r.title));
    r.els.forEach(function (e) { run.appendChild(e); });
    col.appendChild(run);
  });
  // one frame for every picture of the page: the shape most of them have (the middle one), within reason
  var ars = [];
  m.sections.forEach(function (s) { s.blocks.forEach(function (b) { if (b.type === 'fig' && b.ar) ars.push(b.ar); }); });
  ars.sort(function (a, b) { return a - b; });
  if (ars.length) col.style.setProperty('--frame', Math.max(0.8, Math.min(2, ars[Math.floor(ars.length / 2)])));
  stage.appendChild(col);
  stage.appendChild(el('footer', '', [el('p', 'next', ['next ', PG.link(nx.name, nx.href)]), PG.onward(m)]));
});
