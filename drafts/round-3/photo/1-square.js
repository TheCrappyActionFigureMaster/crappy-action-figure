/* PHOTO 1 · SQUARE — every picture the same square, edge to edge, nothing written. A click shows it whole, with its
   name and day, and walks on through the page. */
PG.layout(function (m, stage) {
  'use strict';
  var el = PG.el, shots = [], show = null;
  PG.top(m, stage);
  var grid = el('div', 'grid'); stage.appendChild(grid);
  m.posts.forEach(function (p) {
    var b = p.media[0]; if (!b) return;
    var s = PG.loose(b), k = shots.length, cell = el('button', 'cell', s.img); cell.type = 'button'; cell.id = p.id; cell.setAttribute('aria-label', p.title);
    s.title = p.title; s.date = p.date; s.id = p.id; shots.push(s);
    cell.addEventListener('click', function () { (show = show || PG.viewer(shots))(k); });
    cell.addEventListener('arrive', function () { (show = show || PG.viewer(shots))(k); });
    grid.appendChild(cell);
  });
  PG.foot(m, stage);
});
