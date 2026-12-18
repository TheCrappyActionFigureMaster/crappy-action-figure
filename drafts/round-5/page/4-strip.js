/* PAGE 4 · STRIP — the tag layout's blocks side by side in one strip the wheel moves sideways (see 1-tag.js). */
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
  // Wide screens: the frames stand side by side and the wheel moves them sideways; a long block of words scrolls
  // inside its own frame first. The frames are as tall as the strip leaves room for.
  // a long block of words scrolls inside an inner layer, so its frame (and the tag on its top line) stays whole
  [].forEach.call(col.querySelectorAll('.run'), function (run) { var inner = el('div', 'in'); while (run.firstChild) inner.appendChild(run.firstChild); run.appendChild(inner); });
  var WIDE = matchMedia("(min-width: 900px) and (min-height: 540px)");
  col.tabIndex = -1;
  function fit() { if (WIDE.matches) { var cs = getComputedStyle(col); col.style.setProperty('--sh', (col.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom)) + 'px'); } }
  addEventListener('resize', fit); fit();
  if (WIDE.matches) col.focus({ preventScroll: true });
  stage.addEventListener('wheel', function (e) {
    if (!WIDE.matches || PG.busy()) return;
    var dy = e.deltaY * (e.deltaMode === 1 ? 16 : 1), dx = e.deltaX * (e.deltaMode === 1 ? 16 : 1);
    var run = e.target.closest && e.target.closest('.run .in');
    if (run && Math.abs(dy) > Math.abs(dx) && run.scrollHeight > run.clientHeight + 1 &&
        ((dy > 0 && run.scrollTop + run.clientHeight < run.scrollHeight - 1) || (dy < 0 && run.scrollTop > 0))) return;
    e.preventDefault(); col.scrollBy({ left: Math.abs(dx) > Math.abs(dy) ? dx : dy });
  }, { passive: false });
  document.addEventListener('keydown', function (e) {
    if (!WIDE.matches || PG.busy() || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
    var step = col.clientWidth * 0.6, k = { ArrowRight: step, ArrowDown: step, PageDown: step, ' ': step, ArrowLeft: -step, ArrowUp: -step, PageUp: -step, Home: -1e9, End: 1e9 }[e.key];
    if (k === undefined) return;
    e.preventDefault(); col.scrollBy({ left: k, behavior: PG.reduced ? 'auto' : 'smooth' });
  });
});
