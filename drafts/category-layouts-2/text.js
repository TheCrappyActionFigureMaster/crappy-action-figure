/* TEXT — words only, as a diary keeps them: a line a post, the day and the name; click and the words open under it.
   The year is said once, where it changes. An open post's line stays at the top while it is read, and its address
   (#name) goes into the location bar, to be sent on; at its end, "close" folds it up and puts its line back in sight.
   "open all" turns the page into one long read. */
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
    var mins = Math.max(1, Math.round(p.words / 230));
    var sum = el('summary', '', [el('time', '', day), el('span', 't', p.title), el('span', 'len', p.words > 120 ? mins + ' min' : '')]);
    if (p.when) sum.firstChild.setAttribute('datetime', p.when.toISOString().slice(0, 10));
    var close = el('button', 'close', 'close'); close.type = 'button';
    var body = el('div', 'body', [el('div', 'words', p.text.concat(p.media.map(function (b) { return b.el; }))), close]);
    d.appendChild(sum); d.appendChild(body);
    list.appendChild(d); all.push(d);
    d.addEventListener('toggle', function () {
      if (!history.replaceState || Date.now() - busy < 300) return;
      if (d.open) history.replaceState(null, '', '#' + p.id);
      else if (location.hash === '#' + p.id) history.replaceState(null, '', location.pathname + location.search);
      toggle.textContent = all.every(function (x) { return x.open; }) ? 'close all' : 'open all';
    });
    close.addEventListener('click', function () {
      d.open = false;
      if (sum.getBoundingClientRect().top < 0) sum.scrollIntoView({ block: 'start' });
      sum.focus();
    });
    d.addEventListener('arrive', function () { d.open = true; sum.scrollIntoView({ block: 'start' }); });
  });
  if (!m.posts.length) list.appendChild(el('p', 'none', 'Nothing here yet.'));

  toggle.addEventListener('click', function () {
    var open = toggle.textContent === 'open all';
    busy = Date.now(); all.forEach(function (d) { d.open = open; });
    toggle.textContent = open ? 'close all' : 'open all';
    if (history.replaceState && location.hash) history.replaceState(null, '', location.pathname + location.search);
  });
  PG.foot(m, stage);
});
