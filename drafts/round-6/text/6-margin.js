/* TEXT 6 · MARGIN — nothing but the words, all open, a hairline between notes. The day and the name stand in the margin
   and stay there as long as their note does. */
PG.layout(function (m, stage) {
  'use strict';
  var el = PG.el;
  PG.top(m, stage);
  stage.appendChild(el('div', 'all', m.posts.map(function (p) {
    var a = el('article', '', [el('header', '', [el('time', '', PG.ymd(p)), el('h2', '', p.title)]), el('div', 'words', PG.body(p))]); a.id = p.id; return a;
  })));
  PG.foot(m, stage);
});
