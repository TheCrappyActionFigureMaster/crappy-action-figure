/* 7 · MAP — the article on one folded sheet. From above you see only its shape and the names of its places, which keep
   their size at every height and step aside for one another, as on a map. Click to go down to reading height; there
   the wheel walks the column. The scale in the corner is in words. Every place has its square in the index. */
PG.layout(function (m, stage) {
  'use strict';
  var el = PG.el, COL = Math.min(420, innerWidth - 78), GAP = 44, M = 26, field = el('div', 'field'), sheet = el('div', 'sheet'), flow = el('div', 'flow copy'), folds = el('div', 'folds'), names = el('div', 'names'), edge = el('div', 'edge');
  var W = 0, H = 0, NX = 1, NY = 1, cam = { x: 0, y: 0, k: 1 }, min = 1, raf = 0, flying = 0, places = [], rule = el('i'), says = el('span'), up = el('button', '', 'whole sheet'), index = el('p', 'index');
  up.type = 'button'; flow.appendChild(el('h1', '', m.title));
  m.sections.forEach(function (s) { var h = PG.heading(s); if (h) { flow.appendChild(h); places.push({ el: h, name: s.name }); } PG.fill(flow, s); }); flow.appendChild(PG.onward(m));
  [].forEach.call(flow.querySelectorAll('details'), function (d) { d.open = true; });
  sheet.appendChild(flow); sheet.appendChild(folds); field.appendChild(sheet); field.appendChild(names); field.appendChild(edge);
  stage.appendChild(PG.path(m)); stage.appendChild(field); stage.appendChild(el('footer', '', [el('span', 'scale', [rule, says]), index, up]));
  places.forEach(function (p) { p.tag = el('button', '', p.name); p.tag.type = 'button'; p.tag.tabIndex = -1; names.appendChild(p.tag); p.ix = el('button'); p.ix.type = 'button'; index.appendChild(p.ix); index.appendChild(document.createTextNode(' ')); [p.tag, p.ix].forEach(function (b) { b.addEventListener('click', function (e) { e.stopPropagation(); fly(p.x + COL / 2, p.y, 1, true); }); }); });

  function cols() { return Math.max(1, Math.round((flow.scrollWidth + GAP) / (COL + GAP))); }
  function lay() {
    var fw = field.clientWidth, fh = field.clientHeight, lo = 300, hi = 20000, i, h; flow.style.width = COL + 'px'; flow.style.columnWidth = COL + 'px';
    for (i = 0; i < 15; i++) { h = (lo + hi) / 2; flow.style.height = h + 'px'; if ((cols() * (COL + GAP) + GAP) / (h + 2 * GAP) > fw / fh) lo = h; else hi = h; }
    var n = (flow.style.height = hi + 'px', cols()); for (lo = 200, i = 0; i < 13; i++) { h = (lo + hi) / 2; flow.style.height = h + 'px'; if (cols() > n) lo = h; else hi = h; }
    flow.style.height = hi + 'px'; W = n * (COL + GAP) + GAP; H = hi + 2 * GAP; flow.style.width = W - 2 * GAP + 'px'; sheet.style.width = W + 'px'; sheet.style.height = H + 'px';
    min = Math.min(1, (fw - M - 4) / W, (fh - M - 4) / H); NX = Math.max(1, Math.round(W * min / 190)); NY = Math.max(1, Math.round(H * min / 190));
    folds.textContent = ''; edge.textContent = ''; for (i = 1; i < NX; i++) { var a = el('i', 'v'); a.style.left = i / NX * 100 + '%'; folds.appendChild(a); } for (i = 1; i < NY; i++) { var b = el('i', 'h'); b.style.top = i / NY * 100 + '%'; folds.appendChild(b); }
    for (i = 0; i < NX; i++) edge.appendChild(el('span', 'x', String.fromCharCode(65 + i % 26))); for (i = 0; i < NY; i++) edge.appendChild(el('span', 'y', String(i + 1)));
    places.forEach(function (p) { p.x = GAP + p.el.offsetLeft; p.y = GAP + p.el.offsetTop; p.ix.textContent = ''; p.ix.appendChild(document.createTextNode(p.name + ' ')); p.ix.appendChild(el('b', '', String.fromCharCode(65 + Math.min(NX - 1, Math.floor((p.x + 20) / W * NX))) + (1 + Math.min(NY - 1, Math.floor(p.y / H * NY))))); });
  }
  function k1() { return cam.k > 0.78; }
  function edgeX() { var fw = field.clientWidth, k = cam.k; return M + (fw - M < COL * k + 30 ? (fw - M - COL * k) / 2 : 22) - GAP * k; }   // where the sheet stands when its first column is at the left edge
  function clamp() {
    var fw = field.clientWidth, fh = field.clientHeight, w = W * cam.k, h = H * cam.k;
    cam.x = w <= fw - M ? M + (fw - M - w) / 2 : Math.max(Math.min(M + 6, k1() ? edgeX() - (cols() - 1) * (COL + GAP) * cam.k : fw - w - 10), Math.min(M + 6, cam.x)); cam.y = h <= fh - M ? M + (fh - M - h) / 2 : Math.max(fh - h - 10, Math.min(M + 6, cam.y));
  }
  function draw() {
    clamp(); var k = cam.k, i = 0; sheet.style.transform = 'translate(' + cam.x + 'px,' + cam.y + 'px) scale(' + k + ')'; folds.style.setProperty('--w', 1 / k + 'px');
    var near = min > 0.72 ? 1 : Math.max(0, Math.min(1, (k - min * 1.3) / (0.8 - min * 1.3))); flow.style.setProperty('--ink', 'rgb(' + [1, 1, 1].map(function () { return Math.round(165 - 155 * near); }) + ')'); stage.classList.toggle('near', k > 0.78 || min > 0.72);
    var taken = []; places.forEach(function (p) {
      var x = cam.x + p.x * k, y = cam.y + p.y * k, w = p.tw || (p.tw = p.tag.offsetWidth), show = k < 0.78 && min <= 0.72 && y > M && y < field.clientHeight - 12; x = Math.max(M + 4, Math.min(x, field.clientWidth - w - 4));
      if (show) show = !taken.some(function (t) { return x < t[0] + t[2] + 6 && x + w + 6 > t[0] && Math.abs(y - t[1]) < 23; }); p.tag.style.visibility = show ? '' : 'hidden'; if (show) { taken.push([x, y, w]); p.tag.style.transform = 'translate(' + x + 'px,' + (y - 4) + 'px)'; }
    });
    [].forEach.call(edge.children, function (s) { var v = s.className === 'x', j = v ? i : i - NX, a = v ? cam.x + W * k * (j + 0.5) / NX : cam.y + H * k * (j + 0.5) / NY, cell = (v ? W * k / NX : H * k / NY) / 2, lim = v ? field.clientWidth : field.clientHeight; if (a + cell < M + 12 || a - cell > lim - 12) s.style.visibility = 'hidden'; else { s.style.visibility = ''; a = Math.max(M + 10, Math.min(lim - 10, a)); s.style[v ? 'left' : 'top'] = a + 'px'; } i++; });
    var per = H * (W / (COL + GAP)) / Math.max(1, m.words + m.figs * 60) * k, n = [5, 10, 25, 50, 100, 250, 500, 1000].reduce(function (b, v) { return Math.abs(v * per - 110) < Math.abs(b * per - 110) ? v : b; }); rule.style.width = Math.round(n * per) + 'px'; says.textContent = n + ' words   1:' + (k > 0.95 ? 1 : (1 / k).toFixed(1));
  }
  function fly(x, y, k, top, to) {
    var fw = field.clientWidth, fh = field.clientHeight, a = { x: cam.x, y: cam.y, k: cam.k }; cam = { k: k, x: fw / 2 - x * k, y: (top ? M + 30 : fh / 2) - y * k };
if (k > 0.78 && min <= 0.72) { var st = (COL + GAP) * k; cam.x = edgeX() + (to == null ? Math.round((cam.x - edgeX()) / st) : -to) * st; }   // columns start whole at the left edge
    clamp(); var b = cam, t0 = performance.now(), ms = PG.reduced ? 1 : 620; flying = t0 + ms; cancelAnimationFrame(raf);
    (function f(t) {                                        // zoom in even steps of height, holding the target still
      var q = Math.max(0, Math.min(1, (t - t0) / ms)), e = q * q * (3 - 2 * q), kk = a.k * Math.pow(b.k / a.k, e), g = Math.abs(b.k - a.k) < 0.001 ? e : (kk - a.k) / (b.k - a.k); cam = { k: kk, x: a.x + (b.x - a.x) * g, y: a.y + (b.y - a.y) * g }; draw(); if (q < 1) raf = requestAnimationFrame(f); else { cam = b; draw(); }
    })(t0);
  }
  function all() { fly(W / 2, H / 2, min); }
  function zoom(x, y, f) { cancelAnimationFrame(raf); var k = Math.max(min, Math.min(1.6, cam.k * f)); cam.x = x - (x - cam.x) * k / cam.k; cam.y = y - (y - cam.y) * k / cam.k; cam.k = k; draw(); }
  function pan(dx, dy) {
    cancelAnimationFrame(raf); var y = cam.y, foot = field.clientHeight - H * cam.k - 10;
    if (dy < 0 && y <= foot + 1 && cam.k > 0.78) { var c = column() + 1; if (c < cols()) fly(0, 0, cam.k, true, c); return; }
    if (dy > 0 && y >= M + 5 && cam.k > 0.78) { var d = column() - 1; if (d >= 0) fly(0, H, cam.k, false, d); return; }
    cam.x += dx; cam.y += dy; draw();
  }
  function column() { return Math.max(0, Math.min(cols() - 1, Math.round((edgeX() - cam.x) / cam.k / (COL + GAP)))); }
  up.addEventListener('click', all);
  var rest = 0; addEventListener('wheel', function (e) {
    if (PG.busy()) return; e.preventDefault(); if (performance.now() < flying) return; var r = field.getBoundingClientRect(), d = e.deltaY * (e.deltaMode ? 32 : 1);
    if (e.ctrlKey || cam.k < 0.78) { zoom(e.clientX - r.left, e.clientY - r.top, Math.exp(-d * (e.ctrlKey ? 0.01 : 0.0022) * (e.ctrlKey ? 1 : -1))); rest = Date.now(); return; }
    if (Date.now() - rest < 260) { rest = Date.now(); return; } pan(-e.deltaX, -d);
  }, { passive: false });
  var pts = {}, drag = null, moved = false;
  field.addEventListener('pointerdown', function (e) { if (e.button || e.target.closest('video, iframe, model-viewer')) return; pts[e.pointerId] = [e.clientX, e.clientY]; drag = [e.clientX, e.clientY]; moved = false; });
  addEventListener('pointermove', function (e) {
    if (!pts[e.pointerId]) return; var ids = Object.keys(pts), r = field.getBoundingClientRect();
    if (ids.length > 1) { var o = pts[ids[0] == e.pointerId ? ids[1] : ids[0]], p = pts[e.pointerId], d0 = Math.hypot(p[0] - o[0], p[1] - o[1]), d1 = Math.hypot(e.clientX - o[0], e.clientY - o[1]); pts[e.pointerId] = [e.clientX, e.clientY]; moved = true; zoom((e.clientX + o[0]) / 2 - r.left, (e.clientY + o[1]) / 2 - r.top, d1 / (d0 || 1)); return; }
    if (!moved && Math.hypot(e.clientX - drag[0], e.clientY - drag[1]) < 5) return; moved = true; cancelAnimationFrame(raf); cam.x += e.clientX - pts[e.pointerId][0]; cam.y += e.clientY - pts[e.pointerId][1]; pts[e.pointerId] = [e.clientX, e.clientY]; draw();
  });
  ['pointerup', 'pointercancel'].forEach(function (t) { addEventListener(t, function (e) { delete pts[e.pointerId]; }); });
  field.addEventListener('dragstart', function (e) { e.preventDefault(); });
  field.addEventListener('click', function (e) {
    if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; return; } if (min > 0.72) return; var r = field.getBoundingClientRect();
    if (cam.k < 0.78) { e.preventDefault(); e.stopPropagation(); var tag = e.target.closest('.names button'); if (tag) { var p = places.filter(function (q) { return q.tag === tag; })[0]; fly(p.x + COL / 2, p.y, 1, true); return; } var x = (e.clientX - r.left - cam.x) / cam.k, c = Math.max(0, Math.min(cols() - 1, Math.floor((x - GAP / 2) / (COL + GAP)))); fly(GAP + c * (COL + GAP) + COL / 2, (e.clientY - r.top - cam.y) / cam.k, 1); } else if (!e.target.closest('a, button')) all();
  }, true);
  addEventListener('keydown', function (e) {
    if (PG.busy() || e.ctrlKey || e.metaKey) return; var c = column(), s = field.clientHeight; if (e.key === 'Escape' || e.key === '-') all(); if (e.key === '+' || e.key === '=' || e.key === 'Enter' && e.target === document.body) fly((field.clientWidth / 2 - cam.x) / cam.k, (s / 2 - cam.y) / cam.k, 1);
    if (cam.k < 0.78 && /^(Arrow|Page| )/.test(e.key) && e.target.tagName !== 'BUTTON') { e.preventDefault(); fly(GAP + COL / 2, 0, 1, true); return; }
    var d = { ArrowDown: -90, ArrowUp: 90, PageDown: -s * 0.8, PageUp: s * 0.8, ' ': -s * 0.8 }[e.key]; if (d && e.target.tagName !== 'BUTTON') { e.preventDefault(); pan(0, d); }
    if (e.key === 'ArrowRight' && c + 1 < cols()) fly(0, 0, cam.k, true, c + 1); if (e.key === 'ArrowLeft' && c) fly(0, 0, cam.k, true, c - 1);
  });
  PG.ready(function () { lay(); cam = { x: 0, y: 0, k: min }; draw(); });
});
