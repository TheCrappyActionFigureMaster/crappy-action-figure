/* TEXT 1 · DIARY — a line a post, the day and the name, in one centred column; a click opens the words under it.
   The year is said once, where it changes. An open post's line stays at the top while it is read, and its address
   (#name) goes into the location bar; at its end, "close" folds it and puts its line back in sight. */
PG.layout(function (m, stage) {
  'use strict';
  var el = PG.el, all = [], year = '', busy = 0;
  var head = PG.top(m, stage), toggle = el('button', 'all', 'open all'); toggle.type = 'button';
  if (m.posts.length > 1) head.appendChild(toggle);
  var list = el('div', 'list'); stage.appendChild(list);
  m.posts.forEach(function (p) {
    var y = p.when ? String(p.when.getUTCFullYear()) : '';
    if (y !== year) { year = y; list.appendChild(el('h2', 'year', y)); }
    var d = el('details'); d.id = p.id;
    var day = p.when ? ('0' + (p.when.getUTCMonth() + 1)).slice(-2) + '.' + ('0' + p.when.getUTCDate()).slice(-2) : '';
    var sum = el('summary', '', [el('time', '', day), el('span', 't', p.title), el('span', 'len', p.words > 120 ? Math.max(1, Math.round(p.words / 230)) + ' min' : '')]);
    var close = el('button', 'close', 'close'); close.type = 'button';
    d.appendChild(sum); d.appendChild(el('div', 'body', [el('div', 'words', p.text.concat(p.media.map(function (b) { return b.el; }))), close]));
    list.appendChild(d); all.push(d);
    d.addEventListener('toggle', function () {
      if (!history.replaceState || Date.now() - busy < 300) return;
      if (d.open) history.replaceState(null, '', '#' + p.id);
      else if (location.hash === '#' + p.id) history.replaceState(null, '', location.pathname + location.search);
      toggle.textContent = all.every(function (x) { return x.open; }) ? 'close all' : 'open all';
    });
    close.addEventListener('click', function () { d.open = false; if (sum.getBoundingClientRect().top < 0) sum.scrollIntoView({ block: 'start' }); sum.focus(); });
    d.addEventListener('arrive', function () { d.open = true; sum.scrollIntoView({ block: 'start' }); });
  });
  toggle.addEventListener('click', function () {
    var open = toggle.textContent === 'open all';
    busy = Date.now(); all.forEach(function (d) { d.open = open; });
    toggle.textContent = open ? 'close all' : 'open all';
    if (history.replaceState && location.hash) history.replaceState(null, '', location.pathname + location.search);
  });
  PG.foot(m, stage);
});
