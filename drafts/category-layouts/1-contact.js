/* 1 · CONTACT — a contact sheet. Every post is a strip of equal square frames: first its pictures, then its words,
   set into frames of the same size. However long a text is, the grid never moves; there are only more frames.
   Along the edge run the frame numbers, as on film (¶ is a frame of words); a red grease pencil rings the one in sight. */
PG.layout(function (m, stage) {
  'use strict';
  var el = PG.el, PAD = 22, all = [];
  stage.appendChild(PG.path(m));
  stage.appendChild(el('header', '', [el('h1', '', m.title), m.lede, PG.pager(m)]));
  var grid = el('div', 'grid'); stage.appendChild(grid);
  m.posts.forEach(function (p) {
    var frames = p.media.map(function (b) { return b.el; }), pics = frames.length, type = null, inner = null, few = p.words && p.words < 36 && pics;
    if (p.words && !few) { inner = el('div', 'words', p.text); type = el('div', 'type words', inner); frames.push(type); }
    if (!frames.length) { var bare = el('div', 'bare', p.title); frames.push(bare); pics = 1; }
    var edge = el('div', 'edge'), cap = few ? el('div', 'cap words', p.text) : el('p', 'cap'), r = PG.reel(frames, show), h = el('h2', '', p.href ? PG.link(p.title, p.href) : p.title);
    var cell = el('article', '', [r.el, edge, el('div', 'head', [h, p.date ? el('time', '', p.date) : null]), cap]); cell.id = p.id; grid.appendChild(cell);
    if (p.href) r.el.addEventListener('click', function () { location.href = p.href; });
    function show(i) {
      [].forEach.call(edge.children, function (b, k) { if (k === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
      if (!few) cap.textContent = (p.media[i] && p.media[i].cap) || '';
    }
    function lay() {
      var S = r.el.clientWidth, n = pics;
      if (type) {
        type.style.width = ''; inner.style.cssText = 'height:' + (S - 2 * PAD) + 'px;column-width:' + (S - 2 * PAD) + 'px;column-gap:' + 2 * PAD + 'px;width:' + (S - 2 * PAD) + 'px';
        var k = Math.max(1, Math.round((inner.scrollWidth + 2 * PAD) / S));
        type.style.width = k * S + 'px'; [].slice.call(type.querySelectorAll('.stop')).forEach(function (s) { s.remove(); });
        for (var j = 0; j < k; j++) { var s = el('i', 'stop'); s.style.left = j * S + 'px'; type.appendChild(s); }
        n += k;
      }
      edge.textContent = ''; edge.classList.toggle('tight', n > 14);
      for (var i = 0; i < n; i++) (function (i) { var b = el('button', '', i < pics ? String(i + 1) : '¶'); b.type = 'button'; b.setAttribute('aria-label', 'Frame ' + (i + 1)); b.addEventListener('click', function () { r.go(i); }); edge.appendChild(b); })(i);
      edge.classList.toggle('one', n < 2); r.go(Math.min(r.at(), n - 1), true); show(r.at());
    }
    all.push(lay);
  });
  stage.appendChild(el('footer', '', [PG.pager(m), PG.onward(m)]));
  var w = 0; PG.ready(function () { if (grid.clientWidth !== w) { w = grid.clientWidth; all.forEach(function (f) { f(); }); } });
  if (document.fonts) document.fonts.ready.then(function () { all.forEach(function (f) { f(); }); });
});
