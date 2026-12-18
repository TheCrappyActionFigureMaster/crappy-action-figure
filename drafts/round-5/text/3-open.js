/* TEXT 3 · OPEN — nothing folded: every note in its own frame, one under the other, its day set into the top line. */
PG.layout(function (m, stage) {
  'use strict';
  var el = PG.el;
  function two(n) { return ('0' + n).slice(-2); }
  function ymd(p, sep) { return p.when ? [p.when.getUTCFullYear(), two(p.when.getUTCMonth() + 1), two(p.when.getUTCDate())].join(sep || '.') : ''; }
  function body(p) { return p.text.concat(p.media.map(function (b) { return b.el; })); }
  function mark(id) { if (history.replaceState) history.replaceState(null, '', id ? '#' + id : location.pathname + location.search); }
  function fromHash() { var id = ''; try { id = decodeURIComponent(location.hash.slice(1)); } catch (e) {} for (var i = 0; i < m.posts.length; i++) if (m.posts[i].id === id) return i; return -1; }
  PG.top(m, stage);
  var list = el('div', 'list'); stage.appendChild(list);
  m.posts.forEach(function (p) {
    var a = el('article', 'note', [el('p', 'tag', ymd(p)), el('h2', 't', p.title), el('div', 'words', body(p))]); a.id = p.id;
    list.appendChild(a);
  });
  PG.foot(m, stage);
});
