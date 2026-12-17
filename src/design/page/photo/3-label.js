/* PHOTO (the same squares as 1-big.js; 3-label.css frames them). PHOTO · squares (all three layouts share this script; the CSS sizes and frames them): every picture the same
   square. A click shows it whole, with its name and day, and walks on through the page. */
PG.layout(function (m, stage) {
  'use strict';
  var el = PG.el, shots = [], show = null;
  PG.top(m, stage);
  var grid = el('div', 'grid'); stage.appendChild(grid);
  m.posts.forEach(function (p, i) {
    var b = p.media[0]; if (!b) return;
    var s = PG.loose(b), k = shots.length, sq = el('button', 'sq', s.img); sq.type = 'button'; sq.setAttribute('aria-label', p.title);
    s.title = p.title; s.date = p.date; s.id = p.id; shots.push(s);
    var cell = el('figure', 'cell', [sq, el('figcaption', '', [el('span', 'n', ('0' + (k + 1)).slice(-2)), el('span', 't', p.title), p.date ? el('time', '', p.date) : null])]); cell.id = p.id;
    function open() { (show = show || PG.viewer(shots))(k); }
    sq.addEventListener('click', open); cell.addEventListener('arrive', open);
    grid.appendChild(cell);
  });
  PG.foot(m, stage);
});
