/* 5 · PAPERBACK — a small book, open on a large table. Turn it with the arrows, the wheel or a click on
   either page. The edges thin and thicken by one line per leaf, and someone is skipping in the corner:
   hold → and he skips for real. */
PG.layout(function (m, stage) {
  'use strict';
  var el = PG.el, at = 0, total = 1, per = 2, secs = [];
  var flow = el('div', 'flow copy'), title = el('div', 'titlepage', [el('h1', '', m.title), m.lede || null, el('p', 'by', m.date || 'Shih Kang Chiu 裘世綱'), el('p', 'pub', PG.link(m.site, '/'))]);
  flow.appendChild(title);
  m.sections.forEach(function (s) {
    var h = PG.heading(s); if (h) { flow.appendChild(h); secs.push({ h: h, s: s }); }
    if (s.date) flow.appendChild(el('p', 'date', s.date));
    PG.fill(flow, s);
  });
  flow.appendChild(PG.onward(m));

  var book = el('div', 'book', flow), L = el('div', 'edge l'), R = el('div', 'edge r');
  var hl = el('p', 'run l'), hr = el('p', 'run r'), fl = el('button', 'folio l'), fr = el('button', 'folio r'), man = el('div', 'man');
  [L, R, hl, hr, fl, fr, man].forEach(function (n) { book.appendChild(n); });
  fl.type = fr.type = 'button'; fl.setAttribute('aria-label', 'Previous page'); fr.setAttribute('aria-label', 'Next page');
  stage.appendChild(PG.path(m)); stage.appendChild(book);

  // one frame per page: eight poses of a man with a rope
  function pose(f) {
    var a = f / 8 * Math.PI * 2, up = Math.max(0, Math.sin(a)) * 5, y = 30 - up, k = up > 2 ? 2 : 0, ry = y - 10 + Math.cos(a + Math.PI / 2) * -19 * -1;
    return '<svg viewBox="0 0 40 44" width="40" height="44" aria-hidden="true"><g fill="none" stroke="#0a0a0a" stroke-linecap="round" stroke-linejoin="round">' +
      '<circle cx="20" cy="' + (y - 18) + '" r="3"/><path d="M20 ' + (y - 15) + 'V' + (y - 5) + 'M20 ' + (y - 5) + 'l-3 ' + (5 - k) + 'l' + (k ? -1.5 : 0) + ' ' + 5 + 'M20 ' + (y - 5) + 'l3 ' + (5 - k) + 'l' + (k ? -1.5 : 0) + ' ' + 5 + 'M20 ' + (y - 13) + 'l-5 4l-3 1M20 ' + (y - 13) + 'l5 4l3 1"/>' +
      '<path stroke="#e2001a" d="M12 ' + (y - 8) + 'Q20 ' + (2 * (y - 8 + Math.sin(a + 0.3) * 24) - (y - 8)) + ' 28 ' + (y - 8) + '"/></g></svg>';
  }

  function measure() {
    per = innerWidth < 900 ? 1 : 2; book.classList.toggle('single', per === 1);
    var cs = getComputedStyle(flow), w = parseFloat(cs.columnWidth), g = parseFloat(cs.columnGap);
    total = Math.max(1, Math.round((flow.scrollWidth + g) / (w + g)));
    flow.step = w + g;
    secs.forEach(function (k) { k.page = Math.round((k.h.getBoundingClientRect().left - flow.getBoundingClientRect().left + flow.scrollLeft) / flow.step); });
    go(Math.min(at, total - 1));
  }
  function go(p) {
    var last = Math.max(0, Math.ceil(total / per) * per - per);
    at = Math.max(0, Math.min(last, Math.floor(p / per) * per));
    flow.scrollLeft = at * flow.step;
    var right = at + per - 1, sec = secs.filter(function (k) { return k.page <= right; }).pop();
    hl.textContent = at ? m.title : ''; hr.textContent = at && sec ? sec.s.name : '';
    fl.textContent = at ? (per === 2 ? at : '←') : ''; fr.textContent = right && right < total ? right : '';
    if (per === 1) { hl.textContent = ''; fr.textContent = at || ''; }
    edge(L, Math.ceil(at / 2)); edge(R, Math.ceil((total - 1 - right) / 2));
    man.innerHTML = pose(at / per); fr.disabled = at >= last; fl.disabled = !at;
  }
  function edge(n, leaves) { n.style.width = Math.max(0, leaves) * 3 + 'px'; }
  function turn(d) { go(at + d * per); }

  fl.addEventListener('click', function (e) { e.stopPropagation(); turn(-1); });
  fr.addEventListener('click', function (e) { e.stopPropagation(); turn(1); });
  book.addEventListener('click', function (e) {
    if (e.target.closest('a, summary, video, iframe, model-viewer, button') || String(getSelection())) return;
    var r = book.getBoundingClientRect(); turn(e.clientX < r.left + r.width / (per === 1 ? 4 : 2) ? -1 : 1);
  });
  addEventListener('keydown', function (e) {
    var d = { ArrowRight: 1, ArrowDown: 1, PageDown: 1, ' ': 1, ArrowLeft: -1, ArrowUp: -1, PageUp: -1 }[e.key];
    if (!d || e.target.closest('video, summary, button, model-viewer') || document.querySelector('.lightbox:not([hidden])')) return;
    e.preventDefault(); turn(e.key === ' ' && e.shiftKey ? -1 : d);
  });
  var acc = 0, hold = 0;
  addEventListener('wheel', function (e) {
    if (e.ctrlKey) return; acc += e.deltaY + e.deltaX; clearTimeout(hold); hold = setTimeout(function () { acc = 0; }, 160);
    if (Math.abs(acc) > 60) { turn(acc > 0 ? 1 : -1); acc = 0; }
  }, { passive: true });
  var tx = 0;
  book.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
  book.addEventListener('touchend', function (e) { var d = e.changedTouches[0].clientX - tx; if (Math.abs(d) > 40) turn(d < 0 ? 1 : -1); });
  flow.addEventListener('scroll', function () { if (flow.step && Math.abs(flow.scrollLeft - at * flow.step) > 2) go(Math.round(flow.scrollLeft / flow.step)); });   // find-in-page, tabbing
  flow.addEventListener('toggle', measure, true);
  PG.ready(measure);
});
