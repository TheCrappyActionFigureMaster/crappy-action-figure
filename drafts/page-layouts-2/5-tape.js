/* 5 · TAPE — the ticker. The whole article is one line of type, and it runs through one gap in the page. Paragraphs end
   as they did in telegrams, with a stop. At the foot lies everything that has come out, too small to read: the red
   rules under it are exactly the words now in the gap, and pointing anywhere in it runs the tape to that place. */
PG.layout(function (m, stage) {
  'use strict';
  var el = PG.el, tape = el('div', 'tape'), strip = el('div', 'strip', tape), small = el('div', 'small'), marks = el('div', 'marks'), pile = el('div', 'pile', [small, marks]), parts = [];
  stage.appendChild(PG.path(m)); stage.appendChild(el('div', 'gap', strip)); stage.appendChild(pile);
  strip.tabIndex = 0; strip.setAttribute('aria-label', m.title);
  function part(cls, big, words) { var s = el('span', cls, words); tape.appendChild(big); small.appendChild(s); small.appendChild(document.createTextNode(' ')); parts.push({ big: big, small: s, n: words.length }); }
  function flat(node, box) {                                // a paragraph, a list, a table: all one line
    [].slice.call(node.childNodes).forEach(function (n) {
      if (n.nodeType === 3) { box.appendChild(document.createTextNode(n.data.replace(/\s+/g, ' '))); return; } if (n.nodeType !== 1) return;
      if (/^(A|EM|I|STRONG|B|CODE|MARK|SUB|SUP|SPAN)$/.test(n.tagName)) { var k = n.cloneNode(false); box.appendChild(k); flat(n, k); return; }
      if (n.tagName === 'BR') { box.appendChild(document.createTextNode(' ')); return; }
      if (n.tagName === 'LI') box.appendChild(document.createTextNode(' – ')); else if (box.textContent) box.appendChild(document.createTextNode(' '));
      flat(n, box);
    });
    return box;
  }
  function stop() { tape.appendChild(el('span', 'stop', 'stop')); }
  part('t', el('h1', '', m.title), m.title);
  m.sections.forEach(function (s) {
    if (s.title) part('t', el('h2', '', s.title), s.title);
    s.blocks.forEach(function (b, i) {
      if (b.type === 'fig') { var c = b.el.querySelector('figcaption'), cap = c && flat(c, el('span', 'cap')); if (c) c.remove(); part('f', b.el, '■'); if (cap) { part('', cap, PG.text(cap)); stop(); } return; }
      var big = flat(b.el, el('span', 'p')), t = PG.text(big); if (!t) return; part('', big, t); stop();
    });
  });
  tape.lastChild.className === 'stop' && (tape.lastChild.textContent = 'end'); tape.appendChild(PG.onward(m));

  function fit() {
    var lo = 3, hi = 15, f, i; pile.classList.add('test');
    for (i = 0; i < 9; i++) { f = (lo + hi) / 2; small.style.fontSize = f + 'px'; if (small.scrollHeight > pile.clientHeight + 1 || small.scrollWidth > pile.clientWidth + 1) hi = f; else lo = f; }
    small.style.fontSize = lo + 'px'; pile.classList.remove('test');
    parts.forEach(function (p) { p.x = p.big.offsetLeft; p.w = p.big.offsetWidth; }); see();
  }
  function see() {
    var a = strip.scrollLeft, b = a + strip.clientWidth, o = pile.getBoundingClientRect(); marks.textContent = '';
    parts.forEach(function (p) {
      if (p.x + p.w < a || p.x > b) return; var t = p.small.firstChild; if (!t) return;
      var i = Math.floor(Math.max(0, (a - p.x) / p.w) * p.n), j = Math.ceil(Math.min(1, (b - p.x) / p.w) * p.n), r = document.createRange(); r.setStart(t, Math.min(i, t.length)); r.setEnd(t, Math.min(Math.max(j, i + 1), t.length));
      [].forEach.call(r.getClientRects(), function (q) { var k = el('i'); k.style.cssText = 'left:' + (q.left - o.left) + 'px;top:' + (q.bottom - o.top) + 'px;width:' + q.width + 'px'; marks.appendChild(k); });
    });
  }
  function to(x, jump) { strip.scrollTo({ left: x, behavior: jump || PG.reduced ? 'auto' : 'smooth' }); }
  function jump(e, quick) {
    var q = document.caretPositionFromPoint ? document.caretPositionFromPoint(e.clientX, e.clientY) : null, r = !q && document.caretRangeFromPoint ? document.caretRangeFromPoint(e.clientX, e.clientY) : null, n = q ? q.offsetNode : r && r.startContainer, i = q ? q.offset : r ? r.startOffset : 0;
    var p = n && parts.filter(function (p) { return p.small.contains(n); })[0]; if (p) to(p.x + p.w * i / Math.max(1, p.n) - strip.clientWidth * 0.3, quick);
  }
  var press = false; pile.addEventListener('pointerdown', function (e) { press = true; pile.setPointerCapture(e.pointerId); jump(e); }); pile.addEventListener('pointermove', function (e) { if (press) jump(e, true); }); pile.addEventListener('pointerup', function () { press = false; });
  strip.addEventListener('scroll', function () { requestAnimationFrame(see); }, { passive: true });
  addEventListener('wheel', function (e) { if (e.ctrlKey || PG.busy()) return; var d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? 0 : e.deltaY * (e.deltaMode ? 32 : 1); if (d) { e.preventDefault(); strip.scrollLeft += d * 1.4; } }, { passive: false });
  var hold = null, slid = false;
  strip.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse' || e.button || e.target.closest('video, iframe, model-viewer')) return; hold = { x: e.clientX, l: strip.scrollLeft }; slid = false; });
  addEventListener('pointermove', function (e) { if (hold) { if (Math.abs(e.clientX - hold.x) > 4) slid = true; if (slid) strip.scrollLeft = hold.l - (e.clientX - hold.x); } }); addEventListener('pointerup', function () { hold = null; });
  strip.addEventListener('click', function (e) { if (slid) { e.preventDefault(); e.stopPropagation(); slid = false; } }, true); strip.addEventListener('dragstart', function (e) { e.preventDefault(); });
  addEventListener('keydown', function (e) {
    if (PG.busy() || e.target.tagName === 'BUTTON') return; var w = strip.clientWidth, d = { ArrowRight: w * 0.25, ArrowDown: w * 0.25, ' ': w * 0.8, PageDown: w * 0.8, ArrowLeft: -w * 0.25, ArrowUp: -w * 0.25, PageUp: -w * 0.8 }[e.key];
    if (d) { e.preventDefault(); to(strip.scrollLeft + d, e.repeat); } if (e.key === 'Home') to(0); if (e.key === 'End') to(strip.scrollWidth);
  });
  PG.ready(fit);
});
