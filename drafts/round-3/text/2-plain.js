/* TEXT 2 · PLAIN — as a page was before anyone styled it: one monospaced face, the year on its own, then "11-28 name"
   a line, the name a link. A click opens the words under it, set in the same face; a second click closes them. */
PG.layout(function (m, stage) {
  'use strict';
  var el = PG.el, year = '';
  PG.top(m, stage);
  var list = el('div', 'list'); stage.appendChild(list);
  m.posts.forEach(function (p) {
    var y = p.when ? String(p.when.getUTCFullYear()) : '';
    if (y !== year) { year = y; list.appendChild(el('h2', 'year', y)); }
    var day = p.when ? ('0' + (p.when.getUTCMonth() + 1)).slice(-2) + '-' + ('0' + p.when.getUTCDate()).slice(-2) : '-----';
    var a = PG.link(p.title, '#' + p.id), body = el('div', 'words', p.text.concat(p.media.map(function (b) { return b.el; })));
    var item = el('div', 'item', [el('p', 'line', [day + ' ', a]), body]); item.id = p.id;
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var open = item.classList.toggle('open');
      if (history.replaceState) history.replaceState(null, '', open ? '#' + p.id : location.pathname + location.search);
    });
    item.addEventListener('arrive', function () { item.classList.add('open'); item.scrollIntoView({ block: 'start' }); });
    list.appendChild(item);
  });
  PG.foot(m, stage);
});
