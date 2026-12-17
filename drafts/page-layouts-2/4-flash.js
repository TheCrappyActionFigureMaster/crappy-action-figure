/* 4 · FLASH — the tachistoscope, 1907: it shows one word at a time, always at the same point, so the eye need not move.
   Hold the space bar (or press and hold anywhere) and the words come; the longer you hold, the faster they come, and
   they wait a little at long words and at the ends of sentences. Let go, and the page is there around the word. */
PG.layout(function (m, stage) {
  'use strict';
  var el = PG.el, flow = el('div', 'flow copy'), units = [], now = 0, run = false, wpm = 220, timer = 0, held = 0, cam = 0;
  var hint = el('span', 'hint', matchMedia('(pointer: coarse)').matches ? 'press and hold to read' : 'hold the space bar to read'), left = el('span', 'left'), bar = el('i', 'fill'), line = el('div', 'line', bar);
  flow.appendChild(el('h1', '', m.title));
  var starts = []; m.sections.forEach(function (s) { var h = PG.heading(s); if (h) { flow.appendChild(h); starts.push({ el: h, name: s.label }); } PG.fill(flow, s); });
  var out = PG.onward(m); flow.appendChild(out);
  [].forEach.call(flow.querySelectorAll('details'), function (d) { d.open = true; });
  stage.appendChild(el('div', 'field', flow)); stage.appendChild(el('i', 'tick up')); stage.appendChild(el('i', 'tick')); stage.appendChild(PG.path(m)); stage.appendChild(el('footer', '', [line, el('p', '', [hint, left])]));

  var seg = window.Intl && Intl.Segmenter ? new Intl.Segmenter('zh', { granularity: 'word' }) : null;
  (function cut(node) {
    [].slice.call(node.childNodes).forEach(function (n) {
      if (n.nodeType === 1) { if (/^(FIGURE)$/.test(n.tagName)) { var md = n.querySelector('img, video, iframe, model-viewer'); if (md) { units.push({ el: n, fig: true }); } var fc = n.querySelector('figcaption'); if (fc) cut(fc); } else if (n !== out) cut(n); return; }
      if (n.nodeType !== 3 || !n.data.trim()) return;
      var f = document.createDocumentFragment();
      n.data.split(/(\s+)/).forEach(function (w) {
        if (!w) return; if (/^\s+$/.test(w)) { f.appendChild(document.createTextNode(node.tagName === 'PRE' ? w : ' ')); return; }
        var bits = [w]; if (seg && /[㐀-鿿぀-ヿ]/.test(w)) { bits = []; Array.from(seg.segment(w)).forEach(function (x) { if (!x.isWordLike && bits.length) bits[bits.length - 1] += x.segment; else bits.push(x.segment); }); }
        bits.forEach(function (b) { var s = el('span', '', b); f.appendChild(s); units.push({ el: s, t: b, slow: !!s }); });
      });
      n.replaceWith(f);
    });
  })(flow);
  units.forEach(function (u) { u.head = !u.fig && !!u.el.closest('h1, h2, h3'); });

  function cost(u) {                                        // how long a unit stays, in words
    if (u.fig) return 8; var k = 1 + Math.max(0, u.t.length - 6) * 0.07;
    if (/[.!?。！？]["”’)]?$/.test(u.t)) k += 1.2; else if (/[,;:，；：、)]$/.test(u.t)) k += 0.5;
    return u.head ? k + 0.8 : k;
  }
  function measure() {
    units.forEach(function (u) { var r = u.el; u.x = r.offsetLeft; u.y = r.offsetTop; u.w = r.offsetWidth; u.h = r.offsetHeight; });
    var sum = 0; for (var i = units.length - 1; i >= 0; i--) { sum += cost(units[i]); units[i].rest = sum; }
    [].slice.call(line.querySelectorAll('button')).forEach(function (b) { b.remove(); });
    starts.forEach(function (s) { var i = units.findIndex(function (u) { return s.el.contains(u.el); }); if (i < 0) return; var b = el('button'); b.type = 'button'; b.title = s.name; b.setAttribute('aria-label', s.name); b.style.left = (1 - units[i].rest / units[0].rest) * 100 + '%'; b.addEventListener('click', function (e) { e.stopPropagation(); seek(i); }); line.appendChild(b); });
  }
  function place() {
    var u = units[now], W = stage.clientWidth, H = stage.clientHeight, x = (W - flow.offsetWidth) / 2, y = H * 0.46 - cam;
    if (run) { y = H * 0.46 - (u.y + u.h / 2); x = u.fig ? x : W / 2 - u.x - u.w * (u.t.length < 4 ? 0.5 : 0.36); cam = u.y + u.h / 2; }
    flow.style.transform = 'translate(' + x + 'px,' + y + 'px)';
    stage.classList.toggle('pic', !!u.fig); bar.style.width = (1 - u.rest / units[0].rest) * 100 + '%';
    left.textContent = run ? Math.round(wpm) + ' words a minute' : now >= units.length - 1 ? '' : PG.clock(u.rest / 260 * 60) + ' left';
  }
  function mark(i) { units[now].el.classList.remove('now'); now = Math.max(0, Math.min(units.length - 1, i)); units[now].el.classList.add('now'); }
  function seek(i) { mark(i); cam = units[now].y + units[now].h / 2; place(); }
  function step() {
    if (!run) return; place(); var u = units[now], ms = 60000 / wpm * cost(u); wpm = Math.min(460, wpm + ms / 1000 * 9);
    timer = setTimeout(function () { if (now >= units.length - 1) { stop(); return; } mark(now + 1); step(); }, ms);
  }
  function start() { if (run || PG.busy()) return; if (now >= units.length - 1) seek(0); run = true; wpm = 220; stage.classList.add('run'); hint.style.visibility = 'hidden'; getSelection().removeAllRanges(); step(); }
  function stop() { clearTimeout(held); if (!run) return; run = false; clearTimeout(timer); stage.classList.remove('run'); hint.style.visibility = ''; place(); }
  function roll(d) {                                        // stopped, it is a page: it scrolls
    if (run) return; var last = units[units.length - 1]; cam = Math.max(units[0].y + units[0].h / 2, Math.min(Math.max(last.y + last.h, out.offsetTop), cam + d));
    var i = units.findIndex(function (u) { return u.y + u.h > cam; }); mark(i < 0 ? units.length - 1 : i); stage.classList.add('roll'); place(); clearTimeout(roll.t); roll.t = setTimeout(function () { stage.classList.remove('roll'); }, 150);
  }
  addEventListener('keydown', function (e) {
    if (PG.busy() || e.target.tagName === 'BUTTON') return;
    if (e.key === ' ') { e.preventDefault(); if (!e.repeat) start(); return; }
    var d = { ArrowDown: 80, ArrowUp: -80, PageDown: innerHeight * 0.6, PageUp: -innerHeight * 0.6 }[e.key]; if (d) { e.preventDefault(); roll(d); }
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') seek(now + (e.key === 'ArrowRight' ? 1 : -1)); if (e.key === 'Home') seek(0); if (e.key === 'End') seek(units.length - 1);
  });
  addEventListener('keyup', function (e) { if (e.key === ' ') stop(); }); addEventListener('blur', stop);
  addEventListener('wheel', function (e) { if (!e.ctrlKey && !PG.busy()) roll(e.deltaY * (e.deltaMode ? 32 : 1)); }, { passive: true });
  var p0 = null, ate = false;
  stage.addEventListener('pointerdown', function (e) { if (e.button || e.target.closest('.pg-path, footer, video, iframe, model-viewer')) return; p0 = { x: e.clientX, y: e.clientY }; ate = false; held = setTimeout(function () { ate = true; start(); }, 260); });
  stage.addEventListener('pointermove', function (e) { if (!p0 || run) return; var dy = p0.y - e.clientY; if (e.pointerType !== 'mouse' && Math.abs(dy) > 4) { clearTimeout(held); roll(dy); p0.y = e.clientY; ate = true; } else if (Math.abs(dy) + Math.abs(e.clientX - p0.x) > 8) clearTimeout(held); });
  ['pointerup', 'pointercancel'].forEach(function (t) { addEventListener(t, function () { p0 = null; stop(); }); });
  stage.addEventListener('click', function (e) { if (ate) { e.preventDefault(); e.stopPropagation(); ate = false; } }, true); stage.addEventListener('contextmenu', function (e) { if (run) e.preventDefault(); });
  stage.addEventListener('focusin', function (e) { var i = units.findIndex(function (u) { return e.target.contains(u.el); }); if (i >= 0 && e.target.matches(':focus-visible') && flow.contains(e.target)) seek(i); flow.parentNode.scrollTop = 0; });
  var first = true; PG.ready(function () { measure(); if (first) { first = false; mark(0); cam = units[0].y + units[0].h / 2; } else cam = units[now].y + units[now].h / 2; place(); });
});
