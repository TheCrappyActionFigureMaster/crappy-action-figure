/* 2 · GLASS — the fine print. Every post gets the same small plot, and all of its words are printed in it; the longer
   it is, the smaller the print, as in a contract. The glass reads it: it snaps to the column, and follows the hand.
   Click sets it down, then the wheel reads on and its links work. Short posts need no glass, and get none. */
PG.layout(function (m, stage) {
  'use strict';
  var el = PG.el, GAP = 36, all = [], inner = el('div', 'inner words'), lens = el('div', 'lens', inner), cur = null, pos = { c: 0, y: 0 }, down = false;
  stage.appendChild(PG.path(m));
  stage.appendChild(el('header', '', [el('h1', '', m.title), m.lede, PG.pager(m)]));
  var grid = el('div', 'grid'); stage.appendChild(grid);
  m.posts.forEach(function (p) {
    var cap = el('p', 'cap'), kids = [], r = null, ar = null;
    if (p.media.length) {
      r = PG.reel(p.media.map(function (b) { return b.el; }), function (i) { cap.textContent = p.media[i].cap || ''; ar.show(); }); ar = PG.arrows(r);
      if (p.href) r.el.addEventListener('click', function () { location.href = p.href; });
      cap.textContent = p.media[0].cap || ''; kids.push(r.el);
      kids.push(el('div', 'under', [cap, ar]));
    }
    kids.push(el('div', 'head', [el('h2', '', p.href ? PG.link(p.title, p.href) : p.title), p.date ? el('time', '', p.date) : null]));
    var o = { p: p };
    if (!m.project) { o.flow = el('div', 'flow words', p.text); o.box = el('div', 'fine', o.flow); kids.push(o.box); }
    var cell = el('article', '', kids); cell.id = p.id; grid.appendChild(cell);
    o.lay = function () { if (ar) ar.show(); if (o.box && p.words) fit(o); };
    if (o.box) {
      o.box.addEventListener('pointermove', function (e) { if (o.need && !down && e.pointerType === 'mouse') aim(o, e); });
      o.box.addEventListener('pointerleave', function (e) { if (!down && e.pointerType === 'mouse') hide(); });
      o.box.addEventListener('click', function (e) { if (o.need) { e.stopPropagation(); e.preventDefault(); aim(o, e); set(true); } });
    }
    all.push(o);
  });
  stage.appendChild(el('footer', '', [PG.pager(m), PG.onward(m)])); stage.appendChild(lens);

  function fit(o) {                                         // the largest print in which the whole text fits its plot
    var w = o.box.clientWidth, h = o.box.clientHeight, lo = 0.08, hi = 1, i, k;
    function full(k) {
      var W = w / k, c = Math.max(1, Math.floor((W + GAP) / (350 + GAP)));
      o.col = (W - (c - 1) * GAP) / c; o.cols = c; o.H = h / k; o.k = k;
      o.flow.style.cssText = 'width:' + W + 'px;height:' + h / k + 'px;column-width:' + (o.col - 0.5) + 'px;transform:scale(' + k + ')';
      return o.flow.scrollWidth > W + 2 || (c === 1 && o.flow.scrollHeight > h / k + 2);
    }
    if (full(1)) { for (i = 0; i < 11; i++) { k = (lo + hi) / 2; if (full(k)) hi = k; else lo = k; } full(lo); }
    o.need = o.k < 0.78; o.box.classList.toggle('needs', o.need);
  }
  function aim(o, e) {
    var r = o.box.getBoundingClientRect();
    if (cur !== o) { cur = o; inner.textContent = ''; var c = o.flow.cloneNode(true); c.style.transform = 'none'; inner.appendChild(c); lens.style.width = Math.min(innerWidth - 12, o.col + 44) + 'px'; }
    pos.c = Math.max(0, Math.min(o.cols - 1, Math.floor((e.clientX - r.left) / o.k / (o.col + GAP)))); pos.y = (e.clientY - r.top) / o.k;
    lens.classList.add('on'); place();
  }
  function place() {
    var o = cur, r = o.box.getBoundingClientRect(), lw = lens.offsetWidth, lh = lens.offsetHeight, x = pos.c * (o.col + GAP);
    pos.y = Math.max(0, Math.min(o.H, pos.y));
    var top = o.H < lh ? o.H / 2 : Math.max(lh / 2 - 22, Math.min(o.H - lh / 2 + 22, pos.y));
    inner.style.transform = 'translate(' + ((lw - 2 - o.col) / 2 - x) + 'px,' + (lh / 2 - top) + 'px)';
    lens.style.left = Math.max(lw / 2 + 5, Math.min(innerWidth - lw / 2 - 5, r.left + (x + o.col / 2) * o.k)) + 'px';
    lens.style.top = Math.max(lh / 2 + 5, Math.min(innerHeight - lh / 2 - 5, r.top + pos.y * o.k)) + 'px';
  }
  function walk(d) {
    pos.y += d;
    if (pos.y > cur.H && pos.c < cur.cols - 1) { pos.c++; pos.y = 60; } else if (pos.y < 0 && pos.c > 0) { pos.c--; pos.y = cur.H - 60; }
    place();
  }
  function set(v) { down = v; lens.classList.toggle('down', v); if (!v) hide(); }
  function hide() { lens.classList.remove('on'); }
  document.addEventListener('click', function (e) { if (down && !e.target.closest('.lens a') && !String(getSelection())) set(false); });
  addEventListener('keydown', function (e) {
    if (!down || PG.busy()) return; var d = { ArrowDown: 60, ArrowUp: -60, PageDown: 200, PageUp: -200, ' ': 200 }[e.key];
    if (e.key === 'Escape') set(false); if (d) { e.preventDefault(); walk(d); }
  });
  addEventListener('wheel', function (e) { if (down && !e.ctrlKey) { e.preventDefault(); walk(e.deltaY * (e.deltaMode ? 32 : 1)); } }, { passive: false });
  var ty = null;
  lens.addEventListener('touchstart', function (e) { ty = e.touches[0].clientY; }, { passive: true });
  lens.addEventListener('touchmove', function (e) { var y = e.touches[0].clientY; e.preventDefault(); walk((ty - y) * 1.4); ty = y; }, { passive: false });
  addEventListener('scroll', function () { if (down) place(); else hide(); }, { passive: true });
  PG.ready(function () { all.forEach(function (o) { o.lay(); }); if (down) set(false); });
});
