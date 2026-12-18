/* PAGE 4 · SPINES — the whole page on one shelf: every block a spine (a picture's is a slice of the picture), one of
   them pulled open. A step opens the next; a click opens any. Nothing slides. */
PG.layout(function (m, stage) {
  'use strict';
  var el = PG.el, probe = el('div', 'probe'), shelf = el('div', 'shelf'), count = el('p', 'count'), deck = [], list;
  stage.appendChild(PG.path(m)); stage.appendChild(el('div', 'mid', [el('header', 'head', [el('h1', '', m.title), count]), shelf])); stage.appendChild(probe);
  list = PG.blocks(m, stage);
  var run = PG.steps(function (k) {
    if (!deck.length) return;
    deck.forEach(function (c, i) { c.box.classList.toggle('on', i === k); c.spine.setAttribute('aria-expanded', i === k); });
    count.textContent = (k + 1) + '/' + deck.length;
  });
  function build() {
    stage.style.setProperty('--n', list.length);
    deck = PG.cards(list, probe, probe.clientWidth && parseFloat(getComputedStyle(probe).maxHeight));
    stage.style.setProperty('--n', deck.length); shelf.textContent = '';
    deck.forEach(function (c, i) {
      var name = c.el.firstChild.textContent, src = c.b.fig && (c.b.media.poster || (c.b.media.tagName === 'IMG' && c.b.media.currentSrc || c.b.media.src));
      c.spine = el('button', 'spine', el('span', 'tag', name)); c.spine.type = 'button'; c.spine.title = name;
      if (src && !/youtube|\.glb|\.mp4|\.webm/i.test(src)) { c.spine.classList.add('slice'); c.spine.style.backgroundImage = 'url("' + src + '")'; }
      c.spine.addEventListener('click', function () { run.go(i); });
      c.box = el('div', 'book', [c.spine, c.el]); shelf.appendChild(c.box);
    });
    run.size(deck.length);
  }
  build(); if (document.fonts) document.fonts.ready.then(build);
  var w = innerWidth, h = innerHeight;
  addEventListener('resize', function () { if (innerWidth !== w || Math.abs(innerHeight - h) > 120) { w = innerWidth; h = innerHeight; build(); } });
});
