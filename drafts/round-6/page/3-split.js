/* PAGE 3 · SPLIT — two equal frames. The words run through the right one; the left one holds the picture they have
   got to, and changes when their line (fig. 3, with its caption) goes by. A click on that line puts it up at once. */
PG.layout(function (m, stage) {
  'use strict';
  var el = PG.el, left = el('div', 'half pics'), view = el('div', 'view'), tl = el('p', 'tag'), tr = el('p', 'tag'), right = el('div', 'half text', [view, tr]);
  var pics = [], cells = [], now = -1;
  stage.appendChild(PG.path(m)); stage.appendChild(el('h1', '', m.title));
  var list = PG.blocks(m, stage), words = 0;
  list.forEach(function (b) {
    var c;
    if (b.fig) {
      var k = pics.length, name = el('button', 'tag', b.tag); name.type = 'button';
      c = el('div', 'mark', [name, b.title ? el('h2', '', b.title) : null, b.cap]);
      c.addEventListener('click', function (e) { if (!e.target.closest('a, summary, details')) show(k); });
      b.frame.hidden = true; left.appendChild(b.frame); pics.push({ b: b, mark: c });
    } else { c = el('section', 'copy', el('div', 'in', b.els)); words++; }
    cells.push({ b: b, el: c }); view.appendChild(c);
  });
  left.appendChild(tl); stage.appendChild(el('div', 'pair' + (pics.length ? '' : ' alone'), [pics.length ? left : null, right]));
  function show(k) {
    if (k === now) return; now = k;
    pics.forEach(function (p, i) { p.b.frame.hidden = i !== k; p.mark.classList.toggle('on', i === k); });
    tl.textContent = pics[k].b.tag + ' of ' + pics.length;
  }
  function look() {                                        // the line that counts travels down the frame as the words end
    var H = view.clientHeight, y = view.scrollTop, most = view.scrollHeight - H, line = y + (most > 1 ? H * y / most : 0), k = -1, s = '';
    cells.forEach(function (c) { if (c.el.offsetTop <= line + 1) { if (c.b.fig) k++; else s = c.b.tag; } });
    tr.textContent = s || (words ? '§ 1' : 'list');
    if (pics.length) show(Math.max(0, k));
  }
  view.tabIndex = 0; view.setAttribute('role', 'region'); view.setAttribute('aria-label', m.title);
  view.addEventListener('scroll', look, { passive: true }); PG.ready(look); view.focus({ preventScroll: true });
  stage.addEventListener('wheel', function (e) { if (!e.ctrlKey && !view.contains(e.target)) view.scrollTop += e.deltaY * (e.deltaMode === 1 ? 16 : 1); }, { passive: true });
});
