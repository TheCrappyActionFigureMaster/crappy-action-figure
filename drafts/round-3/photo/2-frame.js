/* PHOTO 2 · FRAME — every picture in the same frame, whole, as in a mount: a tall one stands, a wide one lies,
   and the white around them evens it out. Under the frame, small, its name and day. A click shows it big. */
PG.layout(function (m, stage) {
  'use strict';
  var el = PG.el, shots = [], show = null;
  PG.top(m, stage);
  var grid = el('div', 'grid'); stage.appendChild(grid);
  m.posts.forEach(function (p) {
    var b = p.media[0]; if (!b) return;
    var s = PG.loose(b), k = shots.length, mount = el('button', 'mount', s.img); mount.type = 'button'; mount.setAttribute('aria-label', p.title);
    s.title = p.title; s.date = p.date; s.id = p.id; shots.push(s);
    var fig = el('figure', '', [mount, el('figcaption', '', [el('span', '', p.title), p.date ? el('time', '', p.date) : null])]); fig.id = p.id;
    mount.addEventListener('click', function () { (show = show || PG.viewer(shots))(k); });
    fig.addEventListener('arrive', function () { (show = show || PG.viewer(shots))(k); });
    grid.appendChild(fig);
  });
  PG.foot(m, stage);
});
