/* GALLERY 2 · STRIP — a row a post: the words on the left, the pictures on the right, side by side at one height,
   like a strip of negatives. The strip scrolls sideways (the wheel too, with the pointer on it, until its end);
   a click shows a picture whole. */
PG.layout(function (m, stage) {
  'use strict';
  var el = PG.el, pageWheel = -1e9;
  document.addEventListener('wheel', function (e) { if (!e.defaultPrevented) pageWheel = e.timeStamp; }, { passive: true });
  PG.top(m, stage);
  m.posts.forEach(function (p) {
    var row = el('article'), shots = p.media.map(PG.loose), show = null; row.id = p.id;
    var info = el('div', 'info', [el('h2', '', p.title), p.date ? el('time', '', p.date) : null, el('div', 'words', p.text)]);
    row.appendChild(info);
    if (shots.length) {
      var strip = el('div', 'strip'), count = el('p', 'count', shots.length > 1 ? shots.length + ' pictures' : '');
      shots.forEach(function (s, i) {
        var b = p.media[i], f = el('figure', '', s.img); if (b.ar) f.style.setProperty('--ar', b.ar);
        if (b.cap) { s.title = b.cap; f.title = b.cap; } else s.title = p.title;
        s.date = p.date; strip.appendChild(f);
        s.img.addEventListener('click', function () { (show = show || PG.viewer(shots))(i); });
      });
      row.appendChild(el('div', 'film', [strip, count]));
      var last = -1e9, mine = false;
      strip.addEventListener('wheel', function (e) {
        if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
        if (e.timeStamp - last > 160) mine = e.timeStamp - pageWheel > 160;
        last = e.timeStamp;
        var end = e.deltaY > 0 ? strip.scrollLeft + strip.clientWidth >= strip.scrollWidth - 1 : strip.scrollLeft <= 0;
        if (!mine || end) return;
        e.preventDefault(); strip.scrollLeft += e.deltaY;
      }, { passive: false });
    }
    stage.appendChild(row);
  });
  PG.foot(m, stage);
});
