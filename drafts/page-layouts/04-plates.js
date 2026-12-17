/* 4 · PLATES — old books printed their pictures apart from the words. So: the words alone on the left, one
   plate on the right, and a draughtsman's leader line from "Fig. 3" to the thing it means. */
PG.layout(function (m, stage) {
  'use strict';
  var el = PG.el, NS = 'http://www.w3.org/2000/svg', marks = [], now = -1;
  var words = el('div', 'words copy'), wall = el('aside', 'wall'), tabs = el('nav', 'tabs');
  words.appendChild(PG.path(m));
  words.appendChild(el('h1', '', m.title));
  if (m.lede || m.date) words.appendChild(m.lede || el('p', 'date', m.date));

  m.sections.forEach(function (s) {
    var h = PG.heading(s); if (h) words.appendChild(h);
    if (s.date) words.appendChild(el('p', 'date', s.date));
    s.blocks.forEach(function (b) {
      if (b.type !== 'fig') { words.appendChild(b.el); return; }
      var i = marks.length, mark = el('p', 'mark'), a = el('a', '', 'Fig. ' + b.n), short = b.caption.length > 64 ? b.caption.slice(0, 60).replace(/\s+\S*$/, '') + '…' : b.caption;
      a.href = '#fig-' + b.n; a.addEventListener('click', function (e) { e.preventDefault(); show(i); });
      mark.addEventListener('mouseenter', function () { show(i); });
      mark.appendChild(a); if (short) mark.appendChild(doc(' ' + short));
      words.appendChild(mark);
      var cap = b.el.querySelector('figcaption') || b.el.appendChild(el('figcaption'));
      cap.insertBefore(doc('Fig. ' + b.n + (b.caption ? '. ' : '')), cap.firstChild);
      b.el.id = 'fig-' + b.n; wall.appendChild(b.el); marks.push({ mark: mark, a: a, fig: b.el, b: b });
      var t = el('button', '', String(b.n)); t.type = 'button'; t.setAttribute('aria-label', 'Figure ' + b.n);
      t.addEventListener('click', function () { mark.scrollIntoView({ block: 'center', behavior: PG.reduced ? 'auto' : 'smooth' }); }); tabs.appendChild(t);
    });
  });
  function doc(t) { return document.createTextNode(t); }
  words.appendChild(PG.onward(m));
  stage.appendChild(words);
  if (!marks.length) { stage.classList.add('none'); return; }
  wall.appendChild(tabs); stage.appendChild(wall);
  var svg = document.createElementNS(NS, 'svg'), line = document.createElementNS(NS, 'polyline'), dot = document.createElementNS(NS, 'circle');
  svg.setAttribute('class', 'leader'); svg.setAttribute('aria-hidden', 'true'); dot.setAttribute('r', 2.5); svg.appendChild(line); svg.appendChild(dot); stage.appendChild(svg);

  function show(i) {
    if (i !== now) {
      marks.forEach(function (k, j) {
        k.fig.classList.toggle('on', j === i); k.mark.classList.toggle('on', j === i); tabs.children[j].classList.toggle('on', j === i);
        if (j !== i && k.b.kind === 'video') k.b.media.pause();
      });
      now = i;
    }
    lead();
  }
  function lead() {
    var k = marks[now]; if (!k) return;
    var a = k.a.getBoundingClientRect(), f = (k.b.media).getBoundingClientRect(), w = words.getBoundingClientRect(), y = a.top + a.height / 2, last = k.mark.getClientRects();
    var r = document.createRange(); r.selectNodeContents(k.mark); last = r.getClientRects()[0];
    var first = [].filter.call(r.getClientRects(), function (q) { return Math.abs(q.top - a.top) < 6; }).reduce(function (x, q) { return Math.max(x, q.right); }, a.right);
    var tx = f.left + Math.min(26, f.width * 0.06), ty = Math.max(f.top + Math.min(26, f.height * 0.1), Math.min(f.bottom - 26, y)), knee = w.right + 18;
    var seen = y > 0 && y < innerHeight && f.width > 0 && f.left > w.right;
    svg.style.display = seen ? '' : 'none';
    line.setAttribute('points', [[first + 8, y], [Math.max(knee, first + 12), y], [tx, ty]].map(function (p) { return p.join(','); }).join(' '));
    dot.setAttribute('cx', tx); dot.setAttribute('cy', ty);
  }
  function follow() {
    var i = 0, y = innerHeight * Math.min(0.55, 0.22 + scrollY / innerHeight), end = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
    marks.forEach(function (k, j) { if (end ? k.mark.getBoundingClientRect().top < innerHeight : k.mark.getBoundingClientRect().top < y) i = j; });
    show(i);
  }
  addEventListener('scroll', follow, { passive: true });
  PG.ready(function () { follow(); lead(); });
});
