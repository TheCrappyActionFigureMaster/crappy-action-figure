/* PAGE 2 · DECK — the page as a stack of cards, all one size. One step, one card: no sliding, it is simply the next
   one. The lines behind the card are the cards still to come, one line each. */
PG.layout(function (m, stage) {
  'use strict';
  var el = PG.el, probe = el('div', 'probe'), slot = el('div', 'slot'), count = el('p', 'count'), list = null, deck = [];
  stage.appendChild(PG.path(m)); stage.appendChild(el('header', 'head', [el('h1', '', m.title), count])); stage.appendChild(slot); stage.appendChild(probe);
  list = PG.blocks(m, stage);
  var run = PG.steps(function (k) {
    if (!deck.length) return;
    deck.forEach(function (c, i) { c.el.hidden = i !== k; });
    var left = Math.min(deck.length - 1 - k, 40), s = [], gap = innerWidth < 700 ? 2 : 3;
    for (var i = 1; i <= left; i++) s.push(i * gap + 'px ' + i * gap + 'px 0 -1px #fff', i * gap + 'px ' + i * gap + 'px 0 0 #0a0a0a');
    slot.style.boxShadow = s.join(',');
    count.textContent = (k + 1) + '/' + deck.length;
  });
  function deal() {
    deck = PG.cards(list, probe, slot.clientHeight); slot.textContent = '';
    deck.forEach(function (c) { slot.appendChild(c.el); });
    run.size(deck.length);
  }
  slot.addEventListener('click', function (e) { if (!e.target.closest('a, button, summary, video, iframe, model-viewer') && !String(getSelection())) run.go(run.at() + 1); });
  deal(); if (document.fonts) document.fonts.ready.then(deal);
  var w = innerWidth, h = innerHeight;
  addEventListener('resize', function () { if (innerWidth !== w || Math.abs(innerHeight - h) > 120) { w = innerWidth; h = innerHeight; deal(); } });
});
