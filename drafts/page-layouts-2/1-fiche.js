/* 1 · FICHE — microfiche. The whole article on one sheet, all of it in view at once, too small to read; the
   glass reads it. It snaps to the column, so every line is whole; the wheel walks it down one column and up
   into the next. Click sets it down (and the links in it work). Short pages fit life-size and need no glass. */
PG.layout(function (m, stage) {
  'use strict';
  var el = PG.el, COL = Math.min(416, innerWidth - 44), GAP = 44, sheet = el('div', 'sheet'), wrap = el('div', 'wrap', sheet), lens = el('div', 'lens'), inner = el('div', 'inner'), k = 1, W = 0, H = 0, pos = { c: 0, y: 0 }, down = false;
  var meta = el('p', 'meta', [m.date, m.words + ' words', m.figs ? m.figs + (m.figs === 1 ? ' picture' : ' pictures') : ''].filter(Boolean).join(', '));
  stage.appendChild(PG.path(m)); stage.appendChild(el('header', '', [el('h1', '', m.title), meta])); stage.appendChild(wrap);
  var flow = el('div', 'flow copy'); sheet.appendChild(flow);
  if (m.lede) flow.appendChild(m.lede);
  m.sections.forEach(function (s) { var h = PG.heading(s); if (h) flow.appendChild(h); if (s.date) flow.appendChild(el('p', 'date', s.date)); PG.fill(flow, s); });
  flow.appendChild(PG.onward(m));
  [].forEach.call(flow.querySelectorAll('details'), function (d) { d.open = true; });      // a fiche hides nothing
  lens.appendChild(inner); stage.appendChild(lens);

  function cols() { return Math.max(1, Math.round((flow.scrollWidth + GAP) / (COL + GAP))); }
  function lay() {
    var bw = wrap.clientWidth, bh = wrap.clientHeight, lo = 300, hi = 16000, i, h;
    flow.style.width = COL + 'px'; flow.style.columnWidth = COL + 'px';
    for (i = 0; i < 14; i++) {                              // the column height whose sheet has the window's shape
      h = (lo + hi) / 2; flow.style.height = h + 'px';
      if ((cols() * (COL + GAP) - GAP) / h > bw / bh) lo = h; else hi = h;
    }
    var best = null, n0 = (flow.style.height = hi + 'px', cols());
    [n0 - 1, n0, n0 + 1].forEach(function (n) {             // and the column count that leaves it largest
      if (n < 1) return;
      for (lo = 200, hi = 16000, i = 0; i < 13; i++) { h = (lo + hi) / 2; flow.style.height = h + 'px'; if (cols() > n) lo = h; else hi = h; }
      var z = Math.min(1, bw / (n * (COL + GAP) - GAP), bh / hi); if (!best || z > best.z) best = { z: z, h: Math.max(hi, z < 1 ? Math.min(bh / z, hi * 1.08) : hi) };
    });
    H = best.h; flow.style.height = H + 'px'; W = cols() * (COL + GAP) - GAP; k = Math.min(1, bw / W, bh / H);
    if (k === 1) { flow.style.height = bh + 'px'; H = bh; W = cols() * (COL + GAP) - GAP; k = Math.min(1, bw / W); }
    sheet.style.transform = 'scale(' + k + ')'; flow.style.width = W + 'px';
    var need = k < 0.72; stage.classList.toggle('needs', need);
    inner.textContent = '';
    if (need) {
      var c = flow.cloneNode(true);
      [].forEach.call(c.querySelectorAll('iframe, video, model-viewer'), function (n) { var b = el('div', 'still', n.tagName === 'IFRAME' ? 'film' : n.tagName === 'VIDEO' ? 'film' : 'model'); b.style.aspectRatio = n.style.aspectRatio; n.replaceWith(b); });
      [].forEach.call(c.querySelectorAll('[id]'), function (n) { n.removeAttribute('id'); });
      [].forEach.call(c.querySelectorAll('figure > a'), function (a, i) { a.addEventListener('click', function (e) { e.preventDefault(); flow.querySelectorAll('figure > a')[i].click(); }); });
      inner.appendChild(c); place();
    }
  }
  function place() {
    var r = wrap.getBoundingClientRect(), lw = lens.offsetWidth, lh = lens.offsetHeight, pad = (lw - COL) / 2, x = pos.c * (COL + GAP);
    pos.y = Math.max(0, Math.min(H, pos.y));
    var top = Math.max(lh / 2 - 26, Math.min(H - lh / 2 + 26, pos.y));
    inner.style.transform = 'translate(' + (pad - x) + 'px,' + (lh / 2 - top) + 'px)';
    var cx = r.left + (x + COL / 2) * k, cy = r.top + pos.y * k;
    lens.style.left = Math.max(lw / 2 + 4, Math.min(innerWidth - lw / 2 - 4, cx)) + 'px'; lens.style.top = Math.max(lh / 2 + 4, Math.min(innerHeight - lh / 2 - 4, cy)) + 'px';
  }
  function aim(e) {
    var r = wrap.getBoundingClientRect();
    pos.c = Math.max(0, Math.min(cols() - 1, Math.floor((e.clientX - r.left) / k / (COL + GAP)))); pos.y = (e.clientY - r.top) / k; place();
  }
  function set(v) { down = v; stage.classList.toggle('down', v); }
  stage.addEventListener('pointermove', function (e) { if (!down || e.pointerType === 'touch') { if (!e.target.closest('.pg-path')) aim(e); } });
  stage.addEventListener('click', function (e) {
    if (e.target.closest('a, button')) return;
    if (!stage.classList.contains('needs')) return;
    if (e.target.closest('.lens')) { if (!String(getSelection())) set(false); return; }
    e.preventDefault(); aim(e); set(true);
  });
  addEventListener('keydown', function (e) {
    var d = { ArrowDown: 60, ArrowUp: -60, PageDown: 220, PageUp: -220, ' ': 220 }[e.key];
    if (e.key === 'Escape') set(false);
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { pos.c = Math.max(0, Math.min(cols() - 1, pos.c + (e.key === 'ArrowRight' ? 1 : -1))); place(); }
    if (d) { e.preventDefault(); walk(d); }
  });
  function walk(d) {
    var n = cols() - 1; pos.y += d;
    if (pos.y > H) { if (pos.c < n) { pos.c++; pos.y = 60; } } else if (pos.y < 0) { if (pos.c > 0) { pos.c--; pos.y = H - 60; } }
    place();
  }
  addEventListener('wheel', function (e) { if (!e.ctrlKey && stage.classList.contains('needs')) { e.preventDefault(); walk(e.deltaY * (e.deltaMode ? 32 : 1)); } }, { passive: false });
  var first = true; PG.ready(function () { lay(); if (first && H) { pos.y = H * 0.5; first = false; if (stage.classList.contains('needs')) place(); } });
});
