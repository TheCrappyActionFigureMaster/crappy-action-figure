/* TEXT 4 · COLUMNS — the collection set as one sheet of small news: a masthead with the first and last day on it, then
   every note in full, running down hairline columns. */
PG.layout(function (m, stage) {
  'use strict';
  var el = PG.el, dated = m.posts.filter(function (p) { return p.when; });
  stage.appendChild(PG.path(m));
  var ears = el('p', 'ears', [el('span', '', 'No. ' + m.posts.length), el('span', '', dated.length ? PG.ymd(dated[dated.length - 1]) + ' – ' + PG.ymd(dated[0]) : ''), el('span', '', 'free')]);
  stage.appendChild(el('div', 'sheet', [el('h1', '', m.title), ears, el('div', 'cols', m.posts.map(function (p) {
    var a = el('article', '', [el('h2', '', p.title), el('time', '', PG.ymd(p)), el('div', 'words', PG.body(p))]); a.id = p.id; return a;
  }))]));
  PG.foot(m, stage);
});
