/* GALLERY 3 · UNFOLD — small squares, one a post, its first picture and its name. A click unfolds the post under its
   row, the width of the page: its pictures to swipe or wheel through on one side, its words on the other. One is
   open at a time; Escape, or a click on the square again, folds it. */
PG.layout(function (m, stage) {
  'use strict';
  var el = PG.el, open = null, panel = el('section', 'panel'), cards = [];
  PG.top(m, stage);
  var grid = el('div', 'grid'); stage.appendChild(grid);
  m.posts.forEach(function (p, k) {
    var first = p.media[0], thumb = el('button', 'card'); thumb.type = 'button'; thumb.id = p.id;
    var pic = first ? first.media.cloneNode(true) : el('span', 'blank', p.title.slice(0, 1));
    if (first) { pic.removeAttribute('width'); pic.removeAttribute('height'); }
    thumb.appendChild(el('span', 'sq', pic));
    thumb.appendChild(el('span', 'name', p.title));
    if (p.media.length > 1) thumb.appendChild(el('span', 'n', String(p.media.length)));
    thumb.addEventListener('click', function () { toggle(k); });
    thumb.addEventListener('arrive', function () { toggle(k, true); });
    grid.appendChild(thumb); cards.push(thumb);
  });
  PG.foot(m, stage);

  function toggle(k, keep) {
    if (open === k && !keep) return fold();
    var p = m.posts[k], card = cards[k]; open = k;
    cards.forEach(function (c, i) { c.classList.toggle('on', i === k); });
    panel.textContent = '';
    if (p.media.length) {
      var r = PG.reel(p.media.map(function (b) { return b.el; }), say), count = el('span', 'count'), cap = el('p', 'cap');
      panel.appendChild(el('div', 'pics', [r.el, el('div', 'under', [PG.arrows(r), count]), cap]));
      if (p.media.length > 1) PG.wheel(r, p.media.length);
      var arrows = panel.querySelector('.pg-arrows');
      function say(i) { if (arrows) arrows.show(); cap.textContent = (p.media[i] && p.media[i].cap) || ''; }
      requestAnimationFrame(function () { say(0); });
    }
    var x = el('button', 'x', '×'); x.type = 'button'; x.setAttribute('aria-label', 'Close'); x.addEventListener('click', fold);
    panel.appendChild(el('div', 'text', [x, el('h2', '', p.title), p.date ? el('time', '', p.date) : null, el('div', 'words', p.text)]));
    place();
    if (history.replaceState) history.replaceState(null, '', '#' + p.id);
    var b = panel.getBoundingClientRect();
    if (b.bottom > innerHeight || b.top < 0) card.scrollIntoView({ block: 'start', behavior: PG.reduced ? 'auto' : 'smooth' });
  }
  function place() {                                       // after the last card of the open one's row
    var top = cards[open].offsetTop, after = cards[open];
    for (var i = open + 1; i < cards.length && cards[i].offsetTop === top; i++) after = cards[i];
    if (after.nextElementSibling !== panel) after.after(panel);
  }
  function fold() {
    open = null; panel.remove(); cards.forEach(function (c) { c.classList.remove('on'); });
    if (history.replaceState) history.replaceState(null, '', location.pathname + location.search);
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && open != null && !PG.busy()) fold(); });
  addEventListener('resize', function () { if (open != null) { panel.remove(); place(); } });
});
