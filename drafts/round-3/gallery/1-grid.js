/* GALLERY 1 · GRID — square cards, as on IG. The pictures of a post move in their square by swipe, drag, the wheel
   (pointer on them) or the ticks; a click shows the picture whole. Under it the name and the day, and three lines
   of words; "more" lets the card grow to hold the rest. */
PG.layout(function (m, stage) {
  'use strict';
  var el = PG.el;
  PG.top(m, stage);
  var grid = el('div', 'grid'); stage.appendChild(grid);
  m.posts.forEach(function (p) {
    var card = el('article'), n = p.media.length, shots = p.media.map(PG.loose), show = null; card.id = p.id;
    if (n) {
      var r = PG.reel(p.media.map(function (b) { return b.el; }), mark), ticks = el('div', 'ticks');
      card.appendChild(r.el);
      if (n > 1) {
        p.media.forEach(function (b, i) { var t = el('button'); t.type = 'button'; t.setAttribute('aria-label', 'Picture ' + (i + 1)); t.addEventListener('click', function () { r.go(i); }); ticks.appendChild(t); });
        PG.wheel(r, n);
      }
      card.appendChild(ticks);
      shots.forEach(function (s, i) { s.title = p.title; s.date = p.date; s.img.addEventListener('click', function () { (show = show || PG.viewer(shots))(i); }); });
      mark(0);
    }
    card.appendChild(el('h2', '', [el('span', '', p.title), p.date ? el('time', '', p.date) : null]));
    var caps = p.media.filter(function (b) { return b.cap; }).map(function (b) { return b.cap; }).filter(function (c, i, a) { return a.indexOf(c) === i; });
    var words = el('div', 'words', caps.map(function (c) { return el('p', '', c); }).concat(p.text));
    if (words.children.length) {
      var more = el('button', 'more', 'more'); more.type = 'button'; more.hidden = true;
      card.appendChild(words); card.appendChild(more);
      more.addEventListener('click', function () { var o = card.classList.toggle('open'); more.textContent = o ? 'less' : 'more'; });
      PG.ready(function () { if (!card.classList.contains('open')) more.hidden = words.scrollHeight <= words.clientHeight + 2; });
    }
    grid.appendChild(card);
    function mark(i) { [].forEach.call(card.querySelectorAll('.ticks button'), function (t, k) { if (k === i) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current'); }); }
  });
  PG.foot(m, stage);
});
