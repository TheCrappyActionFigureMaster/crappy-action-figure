/* PAGE 2 · PANE — the tag layout's blocks (see 1-tag.js); on a wide screen only the column of frames scrolls. */
PG.layout(function (m, stage) {
  'use strict';
  var el = PG.el, col = el('article', 'col');
  stage.appendChild(PG.path(m));
  var head = el('header', 'head', [el('h1', '', m.title), el('p', 'meta', [m.words + (m.words === 1 ? ' word' : ' words'), m.figs ? m.figs + (m.figs === 1 ? ' picture' : ' pictures') : ''].filter(Boolean).join(' · '))]);
  if (m.lede) head.appendChild(m.lede);
  stage.appendChild(head);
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
  // Wide screens: the page stands still and only the column moves. The wheel anywhere on the page, and the keys,
  // move the column.
  var WIDE = matchMedia("(min-width: 900px) and (min-height: 540px)");
  col.tabIndex = -1;
  if (WIDE.matches) col.focus({ preventScroll: true });
  stage.addEventListener("wheel", function (e) {
    if (!WIDE.matches || col.contains(e.target) || PG.busy()) return;
    e.preventDefault(); col.scrollBy({ top: e.deltaY * (e.deltaMode === 1 ? 16 : 1) });
  }, { passive: false });
  document.addEventListener("keydown", function (e) {
    if (!WIDE.matches || PG.busy() || e.ctrlKey || e.metaKey || e.altKey || document.activeElement === col || /INPUT|TEXTAREA|SELECT|BUTTON|A/.test(document.activeElement.tagName)) return;
    var k = { ArrowDown: 60, ArrowUp: -60, PageDown: 0.85, PageUp: -0.85, " ": 0.85, Home: -1e9, End: 1e9 }[e.key];
    if (k === undefined) return;
    e.preventDefault(); col.scrollBy({ top: Math.abs(k) < 1 ? k * col.clientHeight : k });
  });
});
