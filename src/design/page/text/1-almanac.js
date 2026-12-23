/* TEXT 1 · ALMANAC — a year is one frame: its days as dots (a black square: something was written), and under them
   the notes of that year, a line each. A square opens its line; a line under the pointer rings its square. */
PG.layout(function (m, stage) {
  'use strict';
  var el = PG.el, years = {}, order = [], M = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
  PG.top(m, stage).appendChild(PG.pager(m));                // the years, at the top: over the dots, not under the list
  m.posts.forEach(function (p) { var y = p.when ? String(p.when.getUTCFullYear()) : '—'; if (!years[y]) { years[y] = []; order.push(y); } years[y].push(p); });
  function fold(p) {
    var sum = el('summary', '', [el('time', '', p.when ? PG.two(p.when.getUTCMonth() + 1) + '.' + PG.two(p.when.getUTCDate()) : ''), el('span', 't', p.title)]), d = el('details', '', [sum, el('div', 'words', PG.body(p))]);
    d.id = p.id;
    function ring() { if (d.cell) d.cell.classList.toggle('lit', d.open || d.over); }
    d.addEventListener('toggle', function () { ring(); if (d.open) PG.mark(p.id); else if (decodeURIComponent(location.hash) === '#' + p.id) PG.mark(''); });
    sum.addEventListener('pointerenter', function () { d.over = true; ring(); }); sum.addEventListener('pointerleave', function () { d.over = false; ring(); });
    d.addEventListener('arrive', function () { d.open = true; sum.scrollIntoView({ block: 'center' }); });
    d.lit = function (on) { sum.classList.toggle('lit', on); };
    return d;
  }
  function dots(y, folds) {
    var by = {}, cal = el('div', 'cal'), head = el('p', 'row head', [el('span', 'mo', '')]);
    folds.forEach(function (f) { var k = f.p.when.getUTCMonth() + '.' + f.p.when.getUTCDate(); (by[k] = by[k] || []).push(f.d); });
    for (var d = 1; d <= 31; d++) head.appendChild(el('span', 'd', d === 1 || d % 10 === 0 ? String(d) : ''));
    cal.appendChild(head);
    M.forEach(function (name, mo) {
      var row = el('p', 'row', [el('span', 'mo', name)]), len = new Date(Date.UTC(+y, mo + 1, 0)).getUTCDate();
      for (var d = 1; d <= 31; d++) row.appendChild(d > len ? el('span', 'c none') : by[mo + '.' + d] ? square(by[mo + '.' + d], y + '.' + PG.two(mo + 1) + '.' + PG.two(d)) : el('span', 'c'));
      cal.appendChild(row);
    });
    return cal;
  }
  function square(ds, day) {
    var b = el('button', 'c on'); b.type = 'button'; b.setAttribute('aria-label', day + '  ' + ds[0].querySelector('.t').textContent);
    ds.forEach(function (d) { d.cell = b; });
    b.addEventListener('click', function () { var open = !ds[0].open; ds.forEach(function (d) { d.open = open; }); if (open) ds[0].scrollIntoView({ block: 'nearest' }); });
    b.addEventListener('pointerenter', function () { ds.forEach(function (d) { d.lit(true); }); });
    b.addEventListener('pointerleave', function () { ds.forEach(function (d) { d.lit(false); }); });
    return b;
  }
  order.forEach(function (y) {
    var folds = years[y].map(function (p) { return { p: p, d: fold(p) }; });
    stage.appendChild(el('section', 'year', [el('h2', 'tag', y), y === '—' ? null : dots(y, folds), el('div', 'list', folds.map(function (f) { return f.d; }))]));
  });
});
