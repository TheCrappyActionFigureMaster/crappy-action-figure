/* PHOTO · squares: every picture the same square, and nothing else.
   A click shows it whole, with its day, and walks on through the page. */
PG.layout(function (m, stage) {
  'use strict';
  var el = PG.el, shots = [], show = null;
  PG.top(m, stage);
  var grid = el('div', 'grid'); stage.appendChild(grid);
  m.posts.forEach(function (p, i) {
    var b = p.media[0]; if (!b) return;
    var s = PG.loose(b), k = shots.length, sq = el('button', 'sq', s.img); sq.type = 'button'; sq.setAttribute('aria-label', p.title || s.img.alt || 'Picture ' + (k + 1));
    s.title = p.title; s.date = p.date; s.id = p.id; shots.push(s);
    var cell = el('figure', 'cell', [sq]); cell.id = p.id;                // only the picture: no words under it
    function open() { (show = show || PG.viewer(shots))(k); }
    sq.addEventListener('click', open); cell.addEventListener('arrive', open);
    grid.appendChild(cell);
  });
  PG.foot(m, stage);
});
