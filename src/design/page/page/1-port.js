/* PAGE · PORT — one frame that never moves; the page runs through it, cut clean at its edges. Every block is the same
   size, a picture's: words that run longer go on in the next block. Every block has its tag on the line above it
   (fig. 3, § 4, § 4 (cont.)); the tag of the one at the top hangs on the frame itself until the next arrives. The
   frame's right-hand line is the scrollbar: the thick part is where you are. */
PG.layout(function (m, stage) {
  'use strict';
  var el = PG.el, view = el('div', 'view'), tag = el('p', 'tag'), thumb = el('i', 'thumb'), port = el('div', 'port', [view, tag, thumb]);
  stage.appendChild(PG.path(m)); stage.appendChild(el('h1', '', m.title)); stage.appendChild(port);
  var list = PG.blocks(m, stage), cells = [], tags = [], W = 0;
  // Every block the same size: a picture's (the tallest, with its caption; without pictures three quarters of the
  // width). Words that do not fit go on in the next one, "§ 3 (cont.)", a paragraph at a time.
  function cell(b, kids, part) {
    var c = el('section', 'cell ' + (b.fig ? 'pic' : 'copy'), [PG.tag(b, part)].concat(kids)); view.appendChild(c);
    cells.push(c); tags.push(c.firstChild.textContent); return c;
  }
  function build() {
    var w = view.clientWidth; if (!w || w === W) return; W = w;
    var at = view.scrollHeight ? view.scrollTop / view.scrollHeight : 0, H = 0;
    view.textContent = ''; cells = []; tags = [];
    list.forEach(function (b) { if (b.fig) H = Math.max(H, cell(b, [b.el]).offsetHeight); });
    H = H || Math.round(w * 0.75);
    view.textContent = ''; cells = []; tags = [];
    list.forEach(function (b) {
      if (b.fig) { cell(b, [b.el]).style.height = H + 'px'; return; }
      var inn, c, part = 0;
      function open() { inn = el('div', 'in'); c = cell(b, [inn], part++ ? ' (cont.)' : ''); c.style.height = H + 'px'; }
      open();
      b.els.forEach(function (e) {
        inn.appendChild(e);
        if (c.scrollHeight <= H + 1) return;
        if (e.tagName === 'P') { inn.removeChild(e); return lines(e); }
        if (inn.children.length < 2) return;
        var back = [e], prev = e.previousElementSibling;
        if (prev && /^H\d$/.test(prev.tagName) && inn.children.length > 2) back.unshift(prev);   // a heading goes with what follows
        open(); back.forEach(function (n) { inn.appendChild(n); });
      });
      // a paragraph: as many whole lines as there is room for, and on from there in the next block (a copy of it,
      // moved up by the lines already read, behind a window as high as the lines it shows)
      function lines(e) {
        var off = 0, lh = 0, pb = parseFloat(getComputedStyle(inn).paddingBottom) || 0;
        for (var guard = 0; guard < 99; guard++) {
          var w = el('div', 'cut'), x = off ? e.cloneNode(true) : e;
          w.style.overflow = 'hidden'; if (off) { x.style.marginTop = -off * lh + 'px'; w.setAttribute('aria-hidden', 'true'); }
          w.appendChild(x); inn.appendChild(w);
          if (c.scrollHeight <= H + 1) return;
          lh = lh || parseFloat(getComputedStyle(x).lineHeight);
          var n = Math.floor((H - w.offsetTop - pb) / lh);
          if (!(n >= 2)) {                                   // not two lines' room: on in the next block (or, alone, as it is)
            if (inn.children.length > 1) { inn.removeChild(w); if (off) { x.style.marginTop = ''; } else w.removeChild(x); open(); continue; }
            return;
          }
          w.style.height = n * lh + 'px'; off += n; open();
        }
      }
    });
    cells.forEach(function (k) { if (k.scrollHeight > H + 1) k.style.height = ''; });   // (what still does not fit grows)
    view.scrollTop = at * view.scrollHeight;
  }
  view.tabIndex = 0; view.setAttribute('role', 'region'); view.setAttribute('aria-label', m.title);
  function look() {
    var H = view.clientHeight, all = view.scrollHeight, y = view.scrollTop, k = 0;
    cells.forEach(function (c, i) { if (c.offsetTop <= y) k = i; });
    tag.textContent = tags[k] || '';
    thumb.hidden = all <= H + 1;
    thumb.style.height = H / all * 100 + '%'; thumb.style.top = y / all * 100 + '%';
  }
  view.addEventListener('scroll', look, { passive: true }); PG.ready(function () { W = 0; build(); look(); });
  // the wheel and the keys work wherever the pointer is
  stage.addEventListener('wheel', function (e) { if (!e.ctrlKey && !view.contains(e.target)) view.scrollTop += e.deltaY * (e.deltaMode === 1 ? 16 : 1); }, { passive: true });
  view.focus({ preventScroll: true });
  // the thick part can be dragged
  var from = null;
  thumb.addEventListener('pointerdown', function (e) { from = { y: e.clientY, s: view.scrollTop }; thumb.setPointerCapture(e.pointerId); e.preventDefault(); });
  thumb.addEventListener('pointermove', function (e) { if (from) view.scrollTop = from.s + (e.clientY - from.y) * view.scrollHeight / view.clientHeight; });
  thumb.addEventListener('pointerup', function () { from = null; });
});
