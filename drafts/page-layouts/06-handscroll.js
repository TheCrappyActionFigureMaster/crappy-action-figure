/* 6 · HANDSCROLL — one long sheet, read sideways. Pictures take the full height, words stand between them in
   narrow columns, a scale runs along the foot, and the sheet ends the way scrolls do: with a red seal. */
PG.layout(function (m, stage) {
  'use strict';
  var el = PG.el, sheet = el('div', 'sheet'), root = document.documentElement, scale = el('div', 'scale'), knob = el('i'), where = el('span');
  stage.appendChild(PG.path(m)); stage.appendChild(sheet); stage.appendChild(scale); scale.appendChild(knob); scale.appendChild(where);
  root.classList.add('sideways');
  var parts = [];
  m.sections.forEach(function (s) {
    var h = PG.heading(s); if (h) parts.push({ el: h, head: s });
    if (s.date) parts.push({ el: el('p', 'date', s.date) });
    s.blocks.forEach(function (b) { parts.push(b); });
  });
  var slip = el('header', '', [el('h1', '', m.title), m.date ? el('p', '', m.date) : null]);
  if (m.title.length > 22) slip.classList.add('long');
  var seal = el('div', 'seal', [el('span', '', '裘'), el('span', '', '世'), el('span', '', '綱'), el('span', '', '印')]); seal.setAttribute('role', 'img'); seal.setAttribute('aria-label', 'Seal of 裘世綱');
  var colophon = el('footer', '', [seal, PG.onward(m)]), marks = [];

  function lay() {                                          // pour the words into columns as tall as the sheet
    var keep = root.scrollLeft / Math.max(1, root.scrollWidth - innerWidth), col = null, H;
    sheet.textContent = ''; sheet.appendChild(slip); marks = [];
    H = sheet.clientHeight;
    if (m.lede) { sheet.appendChild(el('div', 'col copy', m.lede)); }
    function fresh() { col = el('div', 'col copy'); sheet.appendChild(col); return col; }
    parts.forEach(function (b, i) {
      if (b.head) marks.push(b);
      if (b.type === 'fig') {
        col = null; sheet.appendChild(b.el); return;
      }
      if (b.head && col && col.lastChild && col.scrollHeight > H * 0.6) col = null;
      (col || fresh()).appendChild(b.el);
      if (col.scrollHeight > H + 1 && col.children.length > 1) {
        var last = [b.el], p = col.children[col.children.length - 2];
        if (/^H2$/.test(p.tagName) || p.className === 'date') last.unshift(p);
        fresh(); last.forEach(function (n) { col.appendChild(n); });
      }
      if (col.scrollHeight > H + 1) { col.classList.add('wide'); if (col.scrollHeight > H + 1) col.classList.add('over'); }
    });
    sheet.appendChild(colophon);
    root.scrollLeft = keep * (root.scrollWidth - innerWidth);
    [].forEach.call(scale.querySelectorAll('button'), function (b) { b.remove(); });
    marks.forEach(function (k) {                            // chapters are marks on the scale
      var x = k.el.getBoundingClientRect().left + root.scrollLeft, b = el('button'); b.type = 'button'; b.title = k.head.title; b.setAttribute('aria-label', k.head.title);
      b.style.left = Math.min(100, x / Math.max(1, root.scrollWidth - innerWidth) * 100) + '%'; k.x = x;
      b.addEventListener('click', function () { to(x - innerWidth * 0.12); }); scale.appendChild(b);
    });
    follow();
  }
  var goal = null;
  function to(x) { goal = null; scrollTo({ left: x, behavior: PG.reduced ? 'auto' : 'smooth' }); }
  function follow() {
    var max = Math.max(1, root.scrollWidth - innerWidth), f = Math.min(1, root.scrollLeft / max), k = marks.filter(function (k) { return k.x <= root.scrollLeft + innerWidth * 0.4; }).pop();
    knob.style.left = f * 100 + '%'; where.textContent = f > 0.995 || !k ? '' : k.head.name; where.style.left = f * 100 + '%'; where.classList.toggle('flip', f > 0.6);
  }
  addEventListener('scroll', follow, { passive: true });
  addEventListener('wheel', function (e) {
    if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.target.closest('.over, .pg-dir ul')) return;
    e.preventDefault(); root.scrollLeft += e.deltaY * (e.deltaMode ? 32 : 1);
  }, { passive: false });
  addEventListener('keydown', function (e) {
    var d = { PageDown: 0.85, ' ': 0.85, ArrowDown: 0.3, PageUp: -0.85, ArrowUp: -0.3 }[e.key];
    if (e.key === 'End') { e.preventDefault(); to(root.scrollWidth); } else if (e.key === 'Home') { e.preventDefault(); to(0); }
    else if (d && !e.target.closest('video, summary, button')) { e.preventDefault(); to(root.scrollLeft + d * innerWidth * (e.shiftKey && e.key === ' ' ? -1 : 1)); }
  });
  var size = ''; PG.ready(function () { lay(); });
});
