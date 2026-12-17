/* 8 · SLIDES — a projector. One thing at a time: a sentence, a picture, in the middle of an empty wall. The
   row of slots at the foot is the tray. Pictures sit a fraction of a degree off, as slides do, and for a
   moment between two of them there is nothing at all. */
PG.layout(function (m, stage) {
  'use strict';
  var el = PG.el, slides = [], at = 0, wall = el('div', 'wall'), tray = el('div', 'tray'), num = el('p', 'num'), ch = el('p', 'chapter'), t = 0;
  function add(node, s, kind) { var d = el('div', 'slide ' + kind, node); d.hidden = true; wall.appendChild(d); slides.push({ el: d, s: s, node: node }); return d; }

  add(el('div', '', [el('h1', '', m.title), m.lede || (m.date ? el('p', '', m.date) : null)]), null, 'title');
  m.sections.forEach(function (s) {
    if (s.href) {                                           // a post in an archive: its picture, its name
      var f = s.blocks.filter(function (b) { return b.type === 'fig'; })[0], a = PG.link(s.title, s.href);
      add(el('div', '', [f ? f.el : null, el('h2', '', a), s.date ? el('p', '', s.date) : null]), s, 'post'); return;
    }
    var bag = null;
    s.blocks.forEach(function (b) {
      if (b.type === 'fig') { bag = null; add(b.el, s, 'pic').style.setProperty('--tilt', (((b.n * 37) % 11) - 5) * 0.09 + 'deg'); return; }
      var len = PG.text(b.el).length;                       // short paragraphs share a slide
      if (bag && bag.len + len < 230 && b.el.tagName === 'P') { bag.node.appendChild(b.el); bag.len += len; size(bag); return; }
      bag = { node: el('div', 'copy', b.el), len: len }; bag.d = add(bag.node, s, 'say'); size(bag);
    });
    function size(b) { b.d.style.setProperty('--fs', Math.max(1.2, Math.min(2.75, 2.95 - b.len / 330)).toFixed(2)); }
  });
  add(el('div', '', [el('p', '', 'Next tray'), PG.onward(m)]), null, 'end');

  slides.forEach(function (s, i) {
    var b = el('button', s.s && (!slides[i - 1] || slides[i - 1].s !== s.s) ? 'first' : ''); b.type = 'button'; b.setAttribute('aria-label', 'Slide ' + (i + 1));
    b.title = s.s && s.s.title || ''; b.addEventListener('click', function (e) { e.stopPropagation(); go(i); }); tray.appendChild(b);
  });
  [PG.path(m), ch, num, wall, tray].forEach(function (n) { stage.appendChild(n); });

  function go(i, quick) {
    i = Math.max(0, Math.min(slides.length - 1, i));
    if (i === at && !quick) return;
    var v = slides[at].el.querySelector('video'); if (v) v.pause();
    slides[at].el.hidden = true; tray.children[at].removeAttribute('aria-current'); at = i;
    tray.children[at].setAttribute('aria-current', 'true');
    num.textContent = at + 1; ch.textContent = slides[at].s && !slides[at].s.href && slides[at].s.title || '';
    try { history.replaceState(null, '', location.pathname + location.search + (at ? '#' + (at + 1) : '')); } catch (e) {}
    clearTimeout(t); t = setTimeout(function () { slides[at].el.hidden = false; }, quick || PG.reduced ? 0 : 110);
  }
  stage.addEventListener('click', function (e) {
    if (e.target.closest('a, button, summary, video, iframe, model-viewer, nav') || String(getSelection())) return;
    go(at + (e.clientX < innerWidth * 0.3 ? -1 : 1));
  });
  addEventListener('keydown', function (e) {
    if (document.querySelector('.lightbox:not([hidden])') || e.target.closest('video, summary, model-viewer')) return;
    var d = { ArrowRight: 1, ArrowDown: 1, PageDown: 1, ' ': 1, ArrowLeft: -1, ArrowUp: -1, PageUp: -1 }[e.key];
    if (d) { e.preventDefault(); go(at + (e.shiftKey ? -d : d)); } else if (e.key === 'Home') go(0); else if (e.key === 'End') go(slides.length);
  });
  var acc = 0, rest = 0, busy = 0;
  addEventListener('wheel', function (e) {
    var s = e.target.closest('.slide'); if (e.ctrlKey || (s && s.scrollHeight > s.clientHeight + 4)) return;
    acc += e.deltaY + e.deltaX; clearTimeout(rest); rest = setTimeout(function () { acc = 0; }, 160);
    if (Math.abs(acc) > 60 && Date.now() - busy > 260) { go(at + (acc > 0 ? 1 : -1)); acc = 0; busy = Date.now(); }
  }, { passive: true });
  var tx = 0; stage.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
  stage.addEventListener('touchend', function (e) { var d = e.changedTouches[0].clientX - tx; if (Math.abs(d) > 40) go(at + (d < 0 ? 1 : -1)); });
  go(Math.max(0, (+location.hash.slice(1) || 1) - 1), true);
});
