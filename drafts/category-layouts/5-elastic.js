/* 5 · ELASTIC — one screen, and everything on it. Point at a post and its neighbours make a little room; click, and they
   make a lot: its row and its column swell until it can be read, pictures left, words right, while the others stand
   aside as slivers of themselves. Nothing ever leaves the screen. In a project folder the pictures leaf through under the hand. */
PG.layout(function (m, stage) {
  'use strict';
  var el = PG.el, root = document.documentElement, n = m.posts.length, cells = [], open = -1, over = -1, C = 1, R = 1, grid = el('div', 'grid');
  stage.appendChild(el('header', '', [PG.path(m), PG.pager(m)]));
  stage.appendChild(grid);
  m.posts.forEach(function (p, i) {
    var cap = el('p', 'cap'), r = p.media.length ? PG.reel(p.media.map(function (b) { return b.el; }), say) : null, ar = r ? PG.arrows(r) : null, leaf;
    function say() { cap.textContent = p.media[r.at()].cap || ''; ar.show(); }
    var h = el('h2', '', p.href ? PG.link(p.title, p.href) : p.title), shut = el('button', 'shut', '×'); shut.type = 'button'; shut.setAttribute('aria-label', 'Close');
    var cell = el('article', r ? '' : 'nopic', [el('div', 'pics', [r && r.el, el('div', 'under', [cap, ar])]), el('div', 'head', [h, p.date ? el('time', '', p.date) : null, shut]), el('div', 'words', m.project ? [] : p.text)]);
    cell.id = p.id; if (!p.words) cell.classList.add('mute'); grid.appendChild(cell); if (!p.href) cell.tabIndex = 0;
    cell.addEventListener('pointerenter', function (e) {
      if (e.pointerType !== 'mouse') return; over = i; size();
      if (p.href && r && !PG.reduced) leaf = setInterval(function () { r.go((r.at() + 1) % r.count(), true); }, 900);
    });
    cell.addEventListener('pointerleave', function () { if (over === i) over = -1; clearInterval(leaf); size(); });
    cell.addEventListener('click', function (e) {
      if (p.href) { location.href = p.href; return; }
      if (open !== i) { e.preventDefault(); e.stopPropagation(); set(i); }
    }, true);
    cell.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target === cell && !p.href) set(i); });
    cell.addEventListener('arrive', function () { set(i); });
    shut.addEventListener('click', function (e) { e.stopPropagation(); set(-1); });
    cells.push({ el: cell, r: r, say: r ? say : null, p: p });
  });
  function set(i) {
    open = i; if (i >= 0) over = i;
    cells.forEach(function (c, k) { c.el.classList.toggle('open', k === i); });
    stage.classList.toggle('busy', i >= 0); size();
    if (i >= 0) { var r = cells[i].r, at = r && r.at(); setTimeout(function () { if (r) { r.go(at, true); cells[i].say(); } }, 480); }
  }
  function size() {
    var t = open >= 0 ? open : over, c = [], r = [], i, k, big = open >= 0, narrow = C === 1;
    for (i = 0; i < C; i++) c.push(1); for (i = 0; i < R; i++) r.push(1);
    if (t >= 0) {
      k = t === n - 1 && n % C ? -1 : t % C;                // the last one may run to the end of its row
      var w = big ? (C === 2 ? 5 : 7) : 1.22, h = big ? (narrow ? Math.max(7, R * 1.6) : R === 2 ? 5 : 7) : narrow ? 1 : 1.22;
      if (k < 0) for (i = t % C; i < C; i++) c[i] = big ? w / (C - t % C) : 1.1; else c[k] = w;
      r[Math.floor(t / C)] = h;
    }
    grid.style.gridTemplateColumns = c.map(function (v) { return 'minmax(0,' + v + 'fr)'; }).join(' ');
    grid.style.gridTemplateRows = r.map(function (v) { return 'minmax(0,' + v + 'fr)'; }).join(' ');
  }
  function lay() {
    var W = grid.clientWidth, H = grid.clientHeight;
    C = W < 620 ? 1 : n <= 1 ? 1 : n <= 4 && n !== 3 ? 2 : W / H < 0.9 ? 2 : 3; R = Math.ceil(n / C);
    cells.forEach(function (c, i) { c.el.style.gridColumn = i === n - 1 && n % C ? (i % C + 1) + ' / -1' : ''; if (c.say) c.say(); });
    size();
  }
  addEventListener('keydown', function (e) {
    if (PG.busy()) return;
    if (e.key === 'Escape') set(-1);
    if (open < 0 || document.activeElement && document.activeElement.closest('.reel')) return;
    var r = cells[open].r; if (r && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); r.go(r.at() + (e.key === 'ArrowRight' ? 1 : -1)); }
  });
  PG.ready(lay);
});
