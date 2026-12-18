/* PAGE · PORT — one frame that never moves; the page runs through it, cut clean at its edges. Every block has its tag on
   the line above it (fig. 3, § 4); the tag of the one at the top hangs on the frame itself until the next arrives. The
   frame's right-hand line is the scrollbar: the thick part is where you are. */
PG.layout(function (m, stage) {
  'use strict';
  var el = PG.el, view = el('div', 'view'), tag = el('p', 'tag'), thumb = el('i', 'thumb'), port = el('div', 'port', [view, tag, thumb]);
  stage.appendChild(PG.path(m)); stage.appendChild(el('h1', '', m.title)); stage.appendChild(port);
  var list = PG.blocks(m, stage), cells = list.map(function (b) {
    var c = el('section', 'cell ' + (b.fig ? 'pic' : 'copy'), [PG.tag(b), b.fig ? b.el : el('div', 'in', b.els)]); view.appendChild(c); return c;
  });
  view.tabIndex = 0; view.setAttribute('role', 'region'); view.setAttribute('aria-label', m.title);
  function look() {
    var H = view.clientHeight, all = view.scrollHeight, y = view.scrollTop, k = 0;
    cells.forEach(function (c, i) { if (c.offsetTop <= y) k = i; });
    tag.textContent = PG.tag(list[k]).textContent;
    thumb.hidden = all <= H + 1;
    thumb.style.height = H / all * 100 + '%'; thumb.style.top = y / all * 100 + '%';
  }
  view.addEventListener('scroll', look, { passive: true }); PG.ready(look);
  // the wheel and the keys work wherever the pointer is
  stage.addEventListener('wheel', function (e) { if (!e.ctrlKey && !view.contains(e.target)) view.scrollTop += e.deltaY * (e.deltaMode === 1 ? 16 : 1); }, { passive: true });
  view.focus({ preventScroll: true });
  // the thick part can be dragged
  var from = null;
  thumb.addEventListener('pointerdown', function (e) { from = { y: e.clientY, s: view.scrollTop }; thumb.setPointerCapture(e.pointerId); e.preventDefault(); });
  thumb.addEventListener('pointermove', function (e) { if (from) view.scrollTop = from.s + (e.clientY - from.y) * view.scrollHeight / view.clientHeight; });
  thumb.addEventListener('pointerup', function () { from = null; });
});
