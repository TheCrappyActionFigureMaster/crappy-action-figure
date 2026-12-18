/* PAGE 5 · PILE — the name stays, the blocks come up and lie on each other. Each stops a line lower than the one
   before, so what has been read is left as a pile of top edges: fig. 1, § 1, § 2 … A click on an edge goes back. */
PG.layout(function (m, stage) {
  'use strict';
  var el = PG.el, probe = el('div', 'probe'), pile = el('div', 'pile'), count = el('p', 'count'), deck = [], list, step = 14;
  stage.appendChild(PG.path(m)); stage.appendChild(el('header', 'head', [el('h1', '', m.title), count])); stage.appendChild(pile); stage.appendChild(probe);
  list = PG.blocks(m, stage);
  function look() {
    if (!deck.length) return; var k = 0;
    deck.forEach(function (c, i) { if (scrollY >= i * deck[0].run - 2) k = i; });
    count.textContent = (k + 1) + '/' + deck.length;
  }
  function build() {
    var top = stage.querySelector('.head').getBoundingClientRect().height + parseFloat(getComputedStyle(stage).getPropertyValue('--top')), H, tries = 0;
    deck = list.map(function () { return 0; });
    do {                                                   // the more cards, the thinner the edges and the lower the cards
      var n = deck.length; step = Math.max(7, Math.min(16, (innerHeight * 0.34) / n));
      H = Math.max(240, Math.floor(innerHeight - top - step * (n - 1) - 34)); H = Math.min(H, 560);
      deck = PG.cards(list, probe, H);
    } while (deck.length !== n && ++tries < 4);
    pile.textContent = '';
    stage.style.setProperty('--step', step + 'px'); stage.style.setProperty('--h', H + 'px');
    var gap = Math.max(40, innerHeight * 0.16), run = H + gap - step;
    deck.forEach(function (c, i) {
      c.run = run; c.el.style.setProperty('--i', i); c.el.style.top = top + i * step + 'px';
      c.el.style.marginTop = i ? gap + 'px' : '0';
      c.el.firstChild.addEventListener('click', function () { scrollTo({ top: i * run, behavior: 'instant' }); });
      pile.appendChild(c.el);
    });
    pile.style.paddingBottom = Math.max(0, innerHeight - top - step * (deck.length - 1) - H) + 'px';
    look();
  }
  addEventListener('scroll', look, { passive: true });
  build(); if (document.fonts) document.fonts.ready.then(build);
  var w = innerWidth, h = innerHeight;
  addEventListener('resize', function () { if (innerWidth !== w || Math.abs(innerHeight - h) > 120) { w = innerWidth; h = innerHeight; build(); } });
});
