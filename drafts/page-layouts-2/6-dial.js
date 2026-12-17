/* 6 · DIAL — the article is a telephone directory. Every chapter has a number; dial it and you are put through. The
   dial is a dial: put a finger in a hole, pull it round to the stop and let go, and nothing happens until it has run back,
   which is why 0 is far and 1 is near. Keys and the numbers themselves dial too. 0 is the next page. */
PG.layout(function (m, stage) {
  'use strict';
  var el = PG.el, NS = 'http://www.w3.org/2000/svg', chapters = [], cur = -1, dialled = '', busy = false, rot = 0, next = PG.next(m);
  m.sections.forEach(function (s) { if (s.title || !chapters.length) chapters.push({ name: s.name || 'Opening', parts: [s] }); else chapters[chapters.length - 1].parts.push(s); });
  var two = chapters.length > 9; chapters.forEach(function (c, i) { c.no = String(two ? 11 + i : i + 1); });
  var list = el('ol', 'book'), room = el('main', 'room'), centre = null, shown = el('p', 'shown');
  chapters.forEach(function (c, i) { var b = el('button', '', [el('span', '', c.name), el('i'), el('b', '', c.no)]); b.type = 'button'; b.addEventListener('click', function () { ring(c.no); }); c.row = el('li', '', b); list.appendChild(c.row); });
  var on = el('button', '', [el('span', '', next.name), el('i'), el('b', '', '0')]); on.type = 'button'; on.addEventListener('click', function () { ring('0'); }); list.appendChild(el('li', 'zero', on));

  function n(tag, at, kid) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (kid != null) e.textContent = kid; return e; }
  function ang(d) { return -60 - 30 * ((d || 10) - 1); }     // 1 stands at one o'clock, the rest follow round to 0
  function xy(a, r) { a *= Math.PI / 180; return [Math.cos(a) * r, Math.sin(a) * r]; }
  var svg = n('svg', { viewBox: '-151 -151 302 302', 'class': 'dial', role: 'group', 'aria-label': 'Dial' }), wheel = n('g', { 'class': 'wheel' });
  svg.appendChild(n('circle', { r: 150, 'class': 'ln' }));
  [1, 2, 3, 4, 5, 6, 7, 8, 9, 0].forEach(function (d) { var p = xy(ang(d), 112); svg.appendChild(n('text', { x: p[0], y: p[1] + 8, 'text-anchor': 'middle' }, d)); });
  wheel.appendChild(n('circle', { r: 141, 'class': 'ln' })); wheel.appendChild(n('circle', { r: 68, 'class': 'ln' }));
  [1, 2, 3, 4, 5, 6, 7, 8, 9, 0].forEach(function (d) { var p = xy(ang(d), 112), h = n('circle', { cx: p[0], cy: p[1], r: 23, 'class': 'ln hole', 'data-d': d }); wheel.appendChild(h); });
  svg.appendChild(wheel); centre = n('text', { y: 12, 'text-anchor': 'middle', 'class': 'centre' }); svg.appendChild(centre);
  var s0 = xy(4, 152), s1 = xy(-3, 92); svg.appendChild(n('path', { d: 'M' + s0 + 'L' + s1, 'class': 'stopper' }));
  stage.appendChild(el('div', 'desk', [PG.path(m), el('h1', '', m.title), m.date ? el('p', 'date', m.date) : null, list, el('div', 'set', [svg, shown])])); stage.appendChild(room);

  function turn(a) { rot = a; wheel.setAttribute('transform', 'rotate(' + a.toFixed(1) + ')'); }
  function move(to, ms, ease, done) {
    if (PG.reduced) { turn(to); done && done(); return; } var from = rot, t0 = performance.now();
    (function f(t) { var k = Math.max(0, Math.min(1, (t - t0) / ms)); turn(from + (to - from) * (ease ? 1 - Math.pow(1 - k, 2) : k)); if (k < 1) requestAnimationFrame(f); else if (done) done(); })(t0);
  }
  function home(done) { move(0, Math.max(60, rot * 3.1), false, done); }   // the governor: always the same speed
  function reach(d) { return -ang(d); }
  function pull(d, done) { busy = true; move(reach(d), 180 + reach(d) * 0.9, true, function () { home(function () { busy = false; digit(String(d), done); }); }); }
  function digit(d, done) {
    dialled += d; shown.textContent = dialled;
    if (d === '0' && dialled === '0') { shown.textContent = next.name; location.href = next.href; return; }
    if (dialled.length < (two ? 2 : 1)) { if (done) done(); else { clearTimeout(digit.t); digit.t = setTimeout(function () { dialled = ''; shown.textContent = ''; }, 6000); } return; }
    clearTimeout(digit.t); var no = dialled; dialled = ''; var i = chapters.findIndex(function (c) { return c.no === no; });
    if (i >= 0) open(i); else shown.textContent = no + ' is not in service. 這是空號。';
    if (done) done();
  }
  function ring(no) { if (busy) return; dialled = ''; clearTimeout(digit.t); var q = no.split(''); (function go() { if (q.length) pull(+q.shift(), q.length ? go : null); })(); }
  function open(i, still) {
    cur = i; var c = chapters[i]; room.textContent = ''; shown.textContent = ''; centre.textContent = c.no;
    chapters.forEach(function (x, k) { if (k === i) x.row.setAttribute('aria-current', 'true'); else x.row.removeAttribute('aria-current'); });
    var box = el('div', 'copy'); if (c.parts[0].title) box.appendChild(el('h2', '', c.name)); c.parts.forEach(function (s) { PG.fill(box, s); }); room.appendChild(box);
    var nx = chapters[i + 1], b = el('button', 'redial', nx ? ['Dial ' + nx.no + ' for ' + nx.name] : ['Dial 0 for ' + next.name]); b.type = 'button'; b.addEventListener('click', function () { ring(nx ? nx.no : '0'); }); room.appendChild(b);
    room.scrollTop = 0; if (!still && getComputedStyle(stage).display === 'block') room.scrollIntoView({ behavior: PG.reduced ? 'auto' : 'smooth' });
    try { history.replaceState(null, '', location.pathname + location.search + (i ? '#' + c.no : '')); } catch (e) {}
  }
  var grip = null;
  function polar(e) { var r = svg.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180 / Math.PI; }
  svg.addEventListener('pointerdown', function (e) { var h = e.target.closest('.hole'); if (!h || busy) return; e.preventDefault(); svg.setPointerCapture(e.pointerId); grip = { d: +h.getAttribute('data-d'), a: polar(e), sum: 0, moved: false }; });
  svg.addEventListener('pointermove', function (e) { if (!grip) return; var a = polar(e), d = ((a - grip.a + 540) % 360) - 180; grip.a = a; grip.sum += d; if (Math.abs(grip.sum) > 5) grip.moved = true; if (grip.moved) turn(Math.max(0, Math.min(reach(grip.d), grip.sum))); });
  ['pointerup', 'pointercancel'].forEach(function (t) { svg.addEventListener(t, function () { if (!grip) return; var g = grip; grip = null; if (!g.moved) { pull(g.d); return; } var ok = rot > reach(g.d) - 14; busy = true; home(function () { busy = false; if (ok) digit(String(g.d)); }); }); });
  addEventListener('keydown', function (e) { if (PG.busy() || e.ctrlKey || e.metaKey || e.altKey) return; if (/^\d$/.test(e.key) && !busy) pull(+e.key); });
  var h = chapters.findIndex(function (c) { return c.no === location.hash.slice(1); }); open(Math.max(0, h), true);
});
