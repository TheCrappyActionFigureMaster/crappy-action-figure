/* TEXT 2 · LOG — the diary as `git log`: a star and a line a note, its hash taken from its own words, so a note that
   is edited gets another. A line opens the way `git show` would. */
PG.layout(function (m, stage) {
  'use strict';
  var el = PG.el, now = Date.now();
  function hash(s) { var h = 0x811c9dc5; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); } return ('0000000' + (h >>> 0).toString(16)).slice(-7); }
  function ago(p) { var d = Math.max(0, Math.round((now - p.when) / 864e5)); return d < 14 ? d + ' days ago' : d < 70 ? Math.round(d / 7) + ' weeks ago' : d < 700 ? Math.round(d / 30.4) + ' months ago' : Math.round(d / 365) + ' years ago'; }
  PG.top(m, stage);
  var log = el('div', 'log', [el('p', 'cmd', '$ git log --graph ' + m.title.toLowerCase())]); stage.appendChild(log);
  m.posts.forEach(function (p, i) {
    var id = hash(p.title + p.text.map(function (t) { return t.textContent; }).join('\n'));
    var sum = el('summary', '', [el('span', 'star', '*'), el('span', 'id', id), el('span', 't', [p.title, i ? null : el('span', 'ref', ' (HEAD)')])]);
    var d = el('details', '', [sum, el('div', 'in', [el('p', 'meta', p.when ? 'Date:   ' + PG.ymd(p, '-') + '  (' + ago(p) + ')' : ''), el('div', 'words', PG.body(p))])]);
    d.id = p.id; log.appendChild(d);
    d.addEventListener('toggle', function () { if (d.open) PG.mark(p.id); else if (decodeURIComponent(location.hash) === '#' + p.id) PG.mark(''); });
    d.addEventListener('arrive', function () { d.open = true; sum.scrollIntoView({ block: 'start' }); });
  });
  log.appendChild(el('p', 'cmd', '(END)'));
  PG.foot(m, stage);
});
