/* 4 · POSTCARDS — pictures in front, words on the back. The stamp is the post's own picture, franked with its date, and
   worth the minutes it takes to read. A long message is written smaller, as people do when they run out of card;
   when that will not do either, the card unfolds. */
PG.layout(function (m, stage) {
  'use strict';
  var el = PG.el, all = [], NS = 'http://www.w3.org/2000/svg', MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  stage.appendChild(PG.path(m));
  stage.appendChild(el('header', '', [el('h1', '', m.title), m.lede, PG.pager(m)]));
  var grid = el('div', 'grid'); stage.appendChild(grid);
  function mark(d, id) {                                    // the postmark: place around, date across
    var s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 150 84'); s.setAttribute('class', 'mark');
    var waves = ''; for (var i = 0; i < 5; i++) waves += '<path d="M78 ' + (22 + i * 10) + 'q9 -6 18 0t18 0t18 0t18 0"/>';
    s.innerHTML = '<g fill="none" stroke="currentColor" stroke-width="1.3"><circle cx="42" cy="42" r="39"/><circle cx="42" cy="42" r="24"/>' + waves + '</g><path id="' + id + '" d="M42 42m-28.5 0a28.5 28.5 0 1 1 57 0a28.5 28.5 0 1 1 -57 0" fill="none"/><g fill="currentColor" font-size="9"><text letter-spacing="1.2"><textPath href="#' + id + '" startOffset="2"></textPath></text><text x="42" y="39" text-anchor="middle" font-size="12">' + d.getUTCDate() + ' ' + MON[d.getUTCMonth()] + '</text><text x="42" y="52" text-anchor="middle" font-size="12">' + d.getUTCFullYear() + '</text></g>';
    s.querySelector('textPath').textContent = 'CRAPPY ACTION FIGURE · ORG ·'; s.setAttribute('aria-hidden', 'true');
    return s;
  }
  m.posts.forEach(function (p, i) {
    var r = p.media.length ? PG.reel(p.media.map(function (b) { return b.el; }), say) : null, ar = r ? PG.arrows(r) : null;
    var front = el('div', 'front', r ? r.el : el('div', 'bare', p.title)), card = el('div', 'card', front), cap = el('span', 'cap'), turn = null, msg = null, back = null;
    var h = el('h2', '', p.href ? PG.link(p.title, p.href) : p.title), foot = el('div', 'foot', [el('div', '', [h, cap]), el('span', 'ctl', [ar])]);
    function say() { cap.textContent = p.media[r.at()].cap || ''; ar.show(); }
    if (p.href) front.addEventListener('click', function () { location.href = p.href; });
    else {
      var pic = p.media[0] && p.media[0].kind === 'img' ? el('img') : null; if (pic) { pic.src = p.media[0].media.getAttribute('src'); pic.alt = ''; pic.loading = 'lazy'; }
      var stamp = el('div', 'stamp', [pic, el('b', '', Math.max(1, Math.round(p.secs / 60)) + ' min')]);
      var said = []; if (!p.words) p.media.forEach(function (b) { if (b.cap && said.indexOf(b.cap) < 0) said.push(b.cap); });
      msg = el('div', 'msg words', p.words ? p.text : said.map(function (t) { return el('p', '', t); }));
      if (/[\u3040-\u30ff\u3400-\u9fff]/.test(msg.textContent)) msg.classList.add('cjk');   // Chinese has no italic
      back = el('div', 'back', [el('div', 'to', [el('div', 'post', [p.when ? mark(p.when, 'mk' + i) : null, stamp]), el('p', '', p.title), el('p', '', m.title), el('p', '', m.site)]), msg]);
      back.inert = true; card.appendChild(back);
      turn = el('button', 'turn', 'turn over'); turn.type = 'button'; foot.lastChild.appendChild(turn);
      turn.addEventListener('click', function () { flip(); });
      back.addEventListener('click', function (e) { if (!e.target.closest('a') && !String(getSelection())) flip(); });
    }
    var cell = el('article', '', [card, foot]); cell.id = p.id; grid.appendChild(cell);
    cell.addEventListener('arrive', function () { if (p.words && !cell.classList.contains('over')) setTimeout(flip, 500); });
    function flip() {
      var on = cell.classList.toggle('over'); back.inert = !on; front.inert = on; turn.textContent = on ? 'turn back' : 'turn over';
      if (!on && cell.getBoundingClientRect().top < 0) cell.scrollIntoView({ block: 'start', behavior: PG.reduced ? 'auto' : 'smooth' });
    }
    all.push(function () {
      if (r) say(); if (!msg) return;
      var H = card.clientHeight, f = 18; cell.classList.remove('leaf'); back.style.height = ''; cell.style.setProperty('--h', H + 'px');
      do { msg.style.fontSize = f + 'px'; f -= 0.5; } while (msg.scrollHeight > msg.clientHeight + 1 && f >= 12.5);
      if (msg.scrollHeight > msg.clientHeight + 1) {        // out of card: unfold, one more panel at a time
        cell.classList.add('leaf'); msg.style.fontSize = '';
        back.style.height = Math.ceil((back.scrollHeight + 4) / H) * H + 'px';
      }
    });
  });
  stage.appendChild(el('footer', '', [PG.pager(m), PG.onward(m)]));
  PG.ready(function () { all.forEach(function (f) { f(); }); });
});
