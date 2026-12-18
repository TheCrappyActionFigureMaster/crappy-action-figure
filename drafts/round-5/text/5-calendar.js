/* TEXT 5 · CALENDAR — each year a frame of twelve lines of days: a dot a day, a black square a day something was
   written. A square shows its note in the frame below; the one being read is ringed. */
PG.layout(function (m, stage) {
  'use strict';
  var el = PG.el;
  function two(n) { return ('0' + n).slice(-2); }
  function ymd(p, sep) { return p.when ? [p.when.getUTCFullYear(), two(p.when.getUTCMonth() + 1), two(p.when.getUTCDate())].join(sep || '.') : ''; }
  function body(p) { return p.text.concat(p.media.map(function (b) { return b.el; })); }
  function mark(id) { if (history.replaceState) history.replaceState(null, '', id ? '#' + id : location.pathname + location.search); }
  function fromHash() { var id = ''; try { id = decodeURIComponent(location.hash.slice(1)); } catch (e) {} for (var i = 0; i < m.posts.length; i++) if (m.posts[i].id === id) return i; return -1; }
  PG.top(m, stage);
  if (!m.posts.length) return PG.foot(m, stage);
  var M = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
  var cells = [], byDay = {}, years = [];
  m.posts.forEach(function (p, i) { if (!p.when) return; var k = ymd(p); (byDay[k] = byDay[k] || []).push(i); var y = p.when.getUTCFullYear(); if (years.indexOf(y) < 0) years.push(y); });
  var cals = el('div', 'cals');
  years.forEach(function (y) {
    var cal = el('div', 'cal', [el('p', 'tag', String(y))]);
    var head = el('p', 'row head', [el('span', 'mo', '')]);
    for (var d = 1; d <= 31; d++) head.appendChild(el('span', 'd', d === 1 || d % 10 === 0 ? String(d) : ''));
    cal.appendChild(head);
    M.forEach(function (name, mo) {
      var row = el('p', 'row', [el('span', 'mo', name)]), len = new Date(Date.UTC(y, mo + 1, 0)).getUTCDate();
      for (var d = 1; d <= 31; d++) {
        var k = [y, two(mo + 1), two(d)].join('.'), hit = byDay[k];
        if (d > len) { row.appendChild(el('span', 'c none')); continue; }
        if (!hit) { row.appendChild(el('span', 'c')); continue; }
        var b = el('button', 'c on'); b.type = 'button'; b.title = k + '  ' + m.posts[hit[0]].title; b.setAttribute('aria-label', b.title);
        (function (i) { b.addEventListener('click', function () { show(i, true); }); })(hit[0]);
        hit.forEach(function (i) { cells[i] = b; });
        row.appendChild(b);
      }
      cal.appendChild(row);
    });
    cals.appendChild(cal);
  });
  var tag = el('p', 'tag'), h = el('h2', 't'), words = el('div', 'words'), box = el('article', 'box', [tag, h, words]);
  var kids = m.posts.map(body);
  function show(i, user) {
    var p = m.posts[i];
    cells.forEach(function (c) { if (c) c.removeAttribute('aria-current'); });
    if (cells[i]) cells[i].setAttribute('aria-current', 'true');
    tag.textContent = ymd(p); h.textContent = p.title;
    words.textContent = ''; kids[i].forEach(function (k) { words.appendChild(k); });
    if (user) { mark(p.id); box.scrollIntoView({ block: 'nearest', behavior: PG.reduced ? 'auto' : 'smooth' }); }
  }
  stage.appendChild(cals); stage.appendChild(box);
  show(Math.max(0, fromHash()), false);
  addEventListener('hashchange', function () { var i = fromHash(); if (i >= 0) show(i, false); });
  PG.foot(m, stage);
});
