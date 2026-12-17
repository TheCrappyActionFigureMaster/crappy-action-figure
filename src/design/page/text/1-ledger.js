/* TEXT · the diary.
   a line a post, the day and the name, in
   one centred column; a click opens the words under it. The year is said once, where it changes. An open post's line
   stays at the top while it is read, its address (#name) goes into the location bar; "close" folds it again. */
PG.layout(function (m, stage) {
  'use strict';
  var el = PG.el, year = '';
  PG.top(m, stage);
  var list = el('div', 'list'); stage.appendChild(list);
  m.posts.forEach(function (p) {
    var y = p.when ? String(p.when.getUTCFullYear()) : '';
    if (y !== year) { year = y; list.appendChild(el('h2', 'year', y)); }
    var d = el('details'); d.id = p.id;
    var day = p.when ? ('0' + (p.when.getUTCMonth() + 1)).slice(-2) + '.' + ('0' + p.when.getUTCDate()).slice(-2) : '';
    var sum = el('summary', '', [el('time', '', day), el('span', 't', p.title), el('span', 'len', p.words > 120 ? Math.max(1, Math.round(p.words / 230)) + ' min' : '')]);
    var close = el('button', 'close', 'close'); close.type = 'button';
    d.appendChild(sum); d.appendChild(el('div', 'body', [el('div', 'words', p.text.concat(p.media.map(function (b) { return b.el; }))), close]));
    list.appendChild(d);
    d.addEventListener('toggle', function () {
      if (!history.replaceState) return;
      if (d.open) history.replaceState(null, '', '#' + p.id);
      else if (location.hash === '#' + p.id) history.replaceState(null, '', location.pathname + location.search);
    });
    close.addEventListener('click', function () { d.open = false; if (sum.getBoundingClientRect().top < 0) sum.scrollIntoView({ block: 'start' }); sum.focus(); });
    d.addEventListener('arrive', function () { d.open = true; sum.scrollIntoView({ block: 'start' }); });
  });
  PG.foot(m, stage);
});
