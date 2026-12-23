/* GALLERY · cards: a post's pictures in a square — swipe,
   drag, the wheel (pointer on them) or the ticks; a click shows a picture whole — and its name, day and words in a
   frame, every frame the same size. Words the frame cannot hold wait behind "more", which opens them over the picture. */
PG.layout(function (m, stage) {
  'use strict';
  var el = PG.el;
  PG.top(m, stage);
  var grid = el('div', 'grid'); stage.appendChild(grid);
  m.posts.forEach(function (p) {
    var card = el('article'), n = p.media.length, shots = p.media.map(PG.loose), show = null, ticks = el('div', 'ticks'); card.id = p.id;
    var pic = el('div', 'pic');
    if (n) {
      var r = PG.reel(p.media.map(function (b) { return b.el; }), mark);
      pic.appendChild(r.el);
      if (n > 1) {
        p.media.forEach(function (b, i) { var t = el('button'); t.type = 'button'; t.setAttribute('aria-label', 'Picture ' + (i + 1)); t.addEventListener('click', function () { r.go(i); }); ticks.appendChild(t); });
        PG.wheel(r, n);
      }
      shots.forEach(function (s, i) { s.title = p.title; s.date = p.date; s.img.addEventListener('click', function () { (show = show || PG.viewer(shots))(i); }); });
    } else pic.appendChild(el('div', 'none'));
    pic.appendChild(ticks);
    var caps = p.media.map(function (b) { return b.cap; }).filter(function (c, i, a) { return c && a.indexOf(c) === i; });
    var words = el('div', 'words', caps.map(function (c) { return el('p', '', c); }).concat(p.text));
    var more = el('button', 'more', 'more'); more.type = 'button'; more.hidden = true;
    var name = el('span', '', p.title), box = el('div', 'box', [el('h2', '', [name, p.date ? el('time', '', p.date) : null]), words, more]);
    card.appendChild(pic); card.appendChild(box);
    more.addEventListener('click', function () {               // the frame keeps its size: the words open over the picture
      card.style.height = card.classList.contains('open') ? '' : card.offsetHeight + 'px';
      var o = card.classList.toggle('open'); more.textContent = o ? 'less' : 'more';
    });
    PG.ready(function () {
      if (card.classList.contains('open')) return;
      more.hidden = words.scrollHeight <= words.clientHeight + 2 && name.scrollHeight <= name.clientHeight + 2;   // (a name cut short too)
      // whole lines only: a line the frame cuts through is not shown (the frame stays as it is)
      var W = words.getBoundingClientRect(), H = words.clientHeight, cut = 0;
      [].forEach.call(words.children, function (e) {
        var r = e.getBoundingClientRect(), t = r.top - W.top, lh = parseFloat(getComputedStyle(e).lineHeight) || r.height;
        var n = Math.min(Math.round(r.height / lh), Math.floor((H - t + 1) / lh));
        if (n > 0) cut = Math.max(cut, t + n * lh);
      });
      words.style.clipPath = cut < H - 1 ? 'inset(0 0 ' + (H - cut).toFixed(1) + 'px 0)' : '';
    });
    grid.appendChild(card);
    function mark(i) { [].forEach.call(ticks.children, function (t, k) { if (k === i) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current'); }); }
    mark(0);
  });
  PG.foot(m, stage);
});
