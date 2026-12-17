/* 3 · FLAP — the split-flap board of a station hall. The article is set on a grid of letters, one board at a time. To change
   a board every flap turns forwards through its own drum until its letter comes up, as the real ones do: A to B is
   one clack, B to A goes all the way round. Pictures come down in slats. */
PG.layout(function (m, stage) {
  'use strict';
  var el = PG.el, DRUM = ' abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.,:;’\'"“”()-–—/&?!%+', WIDE = /[ᄀ-ᅟ⺀-꓏가-힣豈-﫿︰-﹏＀-｠￠-￦]/;
  var board = el('div', 'board'), shots = el('div', 'shots'), no = el('span', 'no'), cols = 0, rows = 0, cw = 0, pages = [], at = 0, was = [], raf = 0;
  var back = el('button', '', '←'), fwd = el('button', '', '→'), end = el('span', 'end', PG.onward(m)); back.type = fwd.type = 'button'; back.setAttribute('aria-label', 'Previous board'); fwd.setAttribute('aria-label', 'Next board');
  stage.appendChild(PG.path(m)); stage.appendChild(el('div', 'hall', [board, shots])); stage.appendChild(el('footer', '', [el('span', 'pg-arrows', [back, no, fwd]), end]));

  function runs(node, out, href) {                          // text, with its links
    [].forEach.call(node.childNodes, function (n) {
      if (n.nodeType === 3) { out.push({ t: /^PRE$/.test(node.tagName) ? n.data : n.data.replace(/\s+/g, ' '), href: href }); return; }
      if (n.nodeType !== 1) return;
      if (n.tagName === 'BR') { out.push({ t: '\n' }); return; }
      if (n.tagName === 'LI') out.push({ t: '\n– ' }); else if (/^(P|TR|DT|DD|PRE)$/.test(n.tagName) && out.length) out.push({ t: '\n' }); else if (/^T[DH]$/.test(n.tagName)) out.push({ t: '  ' });
      runs(n, out, n.tagName === 'A' ? n.getAttribute('href') : href);
    });
    return out;
  }
  function wrap(list) {                                      // a line is a list of { c, w, href }
    var lines = [], line = [], w = 0, word = [], ww = 0;
    function flush() { if (w + ww > cols && w) { trim(); lines.push(line); line = []; w = 0; } while (ww > cols) { var part = [], pw = 0; while (pw + word[0].w <= cols) { pw += word[0].w; part.push(word.shift()); } lines.push(part); ww -= pw; } line = line.concat(word); w += ww; word = []; ww = 0; }
    function trim() { while (line.length && line[line.length - 1].c === ' ') line.pop(); }
    list.forEach(function (r) { Array.from(r.t).forEach(function (c) {
      if (c === '\n') { flush(); trim(); if (line.length) lines.push(line); line = []; w = 0; return; }
      if (/\s/.test(c)) { flush(); if (w && w < cols) { line.push({ c: ' ', w: 1, href: r.href }); w++; } return; }
      var x = { c: c, w: WIDE.test(c) ? 2 : 1, href: r.href };
      if (x.w === 2) { flush(); word = [x]; ww = 2; flush(); } else { word.push(x); ww++; }
    }); });
    flush(); trim(); if (line.length) lines.push(line);
    return lines;
  }
  function compose() {
    var W = board.parentNode.clientWidth, H = board.parentNode.clientHeight;
    cols = Math.max(22, Math.min(62, Math.floor(W / (W < 700 ? 13 : 19)))); cw = Math.floor(W / cols * 2) / 2; rows = Math.floor(H / (cw * 1.95));
    stage.style.setProperty('--cw', cw + 'px'); stage.style.setProperty('--ch', cw * 1.95 + 'px');
    pages = []; var page = [], figs = [];
    function out() { while (page.length && !page[page.length - 1].length && !figs.some(function (f) { return f.row + f.rows >= page.length; })) page.pop(); if (page.length) pages.push({ lines: page, figs: figs }); page = []; figs = []; }
    function add(lines, keep) {
      if (page.length && page.length + Math.min(lines.length, keep) > rows) out();
      lines.forEach(function (l) { if (page.length >= rows) out(); page.push(l); });
      if (page.length && page.length < rows) page.push([]);
    }
    function pic(b) {                                        // a picture stands on the same grid: so many rows of it, its caption under it
      var cap = b.el.querySelector('figcaption'), lines = cap ? wrap(runs(cap, [])) : [], ch = cw * 1.95, ar = b.ar || (b.media.naturalWidth / b.media.naturalHeight) || 1.5, under = Math.min(lines.length, 3);
      var w = Math.min(cols * cw, ar * (rows - under) * ch * (rows > 12 ? 0.8 : 0.9)); if (b.kind === 'img' && b.media.naturalWidth) w = Math.min(w, b.media.naturalWidth * 1.6);
      var n = Math.min(rows - under, Math.ceil(w / ar / ch)); if (page.length && page.length + n + under > rows) out();
      figs.push({ b: b, row: page.length, rows: n, w: w, h: w / ar }); for (var i = 0; i < n; i++) page.push([]);
      if (lines.length) add(lines, 1); else if (page.length < rows) page.push([]);
    }
    add(wrap([{ t: m.title.toUpperCase() }]), 1);
    m.sections.forEach(function (s, i) {
      if (s.title) { if (i && page.length > rows * 0.6) out(); add(wrap([{ t: s.title.toUpperCase() }]), 5); }
      s.blocks.forEach(function (b) { if (b.type === 'fig') pic(b); else add(wrap(runs(b.el, [])), 2); });
    });
    out();
  }
  function text(l) { return l.map(function (x) { return x.c; }).join(''); }
  function show(i, quiet) {
    at = Math.max(0, Math.min(pages.length - 1, i)); var p = pages[at], lines = p.lines, cells = [], r, c;
    board.textContent = ''; var now = [];
    for (r = 0; r < rows; r++) {
      var row = el('div', 'row'), L = lines[r] || [], box = row, href = null; c = 0; now.push([]);
      if (text(L) && !L.some(function (x) { return x.href; })) { row.setAttribute('role', 'img'); row.setAttribute('aria-label', text(L)); }
      var full = L.slice(), used = L.reduce(function (n, x) { return n + x.w; }, 0); for (; used < cols; used++) full.push({ c: ' ', w: 1 });
      full.forEach(function (x) {
        if ((x.href || null) !== href) { href = x.href || null; box = href ? row.appendChild(PG.link('', href)) : row; }
        var from = (was[r] && was[r][c]) || ' ', s = el('i', x.w === 2 ? 'w2' : '', quiet ? x.c : from); box.appendChild(s);
        if (!quiet && from !== x.c) { var a = DRUM.indexOf(from), b = DRUM.indexOf(x.c), n = b < 0 ? 24 + (r * 7 + c * 3) % 30 : (b - Math.max(0, a) + DRUM.length) % DRUM.length; cells.push({ s: s, a: Math.max(0, a), n: n, to: x.c, wait: r * 2 }); }
        now[r][c] = x.c; if (x.w === 2) now[r][c + 1] = ' '; c += x.w;
      });
      board.appendChild(row);
    }
    was = now; cancelAnimationFrame(raf); var t0 = null;
    (function turn(t) {                                      // two flaps a frame
      if (!cells.length) return; if (t && !t0) t0 = t;
      var f = t ? (t - t0) / 8 : 0; cells = cells.filter(function (x) { var k = f - x.wait * 4; if (k < 0) return true; if (k >= x.n) { x.s.textContent = x.to; return false; } x.s.textContent = DRUM[(x.a + Math.floor(k)) % DRUM.length]; return true; });
      raf = requestAnimationFrame(turn);
    })();
    shots.textContent = ''; p.figs.forEach(function (f) { picture(f, quiet); });
    no.textContent = ' ' + (at + 1) + '/' + pages.length + ' '; back.disabled = !at; fwd.disabled = at === pages.length - 1; end.classList.toggle('on', at === pages.length - 1);
    try { history.replaceState(null, '', location.pathname + location.search + (at ? '#' + (at + 1) : '')); } catch (e) {}
  }
  function picture(f, quiet) {
    var ch = cw * 1.95, w = f.w, h = f.h, fig = f.b.el, shot = el('div', 'shot', fig); shot.style.cssText = 'top:' + f.row * ch + 'px;width:' + w + 'px;height:' + h + 'px'; shots.appendChild(shot);
    if (quiet || f.b.kind !== 'img') return;
    fig.style.visibility = 'hidden'; var n = Math.ceil(h / ch), src = f.b.media.currentSrc || f.b.media.src;
    for (var i = 0; i < n; i++) { var s = el('b', 'slat'); s.style.cssText = 'top:' + i * ch + 'px;height:' + Math.min(ch + 1, h - i * ch) + 'px;background:url("' + src + '") 0 ' + -i * ch + 'px/' + w + 'px ' + h + 'px;animation-delay:' + (180 + (f.row + i) * 45) + 'ms'; shot.appendChild(s); }
    setTimeout(function () { fig.style.visibility = ''; [].slice.call(shot.querySelectorAll('.slat')).forEach(function (x) { x.remove(); }); }, 180 + (f.row + n) * 45 + 260);
  }
  back.onclick = function () { show(at - 1, PG.reduced); }; fwd.onclick = function () { show(at + 1, PG.reduced); };
  addEventListener('keydown', function (e) {
    if (PG.busy() || e.target.tagName === 'BUTTON' && e.key === ' ') return;
    var d = { ArrowRight: 1, ArrowDown: 1, PageDown: 1, ' ': e.shiftKey ? -1 : 1, ArrowLeft: -1, ArrowUp: -1, PageUp: -1 }[e.key];
    if (d) { e.preventDefault(); if (at + d >= 0 && at + d < pages.length) show(at + d, PG.reduced); }
  });
  var rest = 0, sum = 0; addEventListener('wheel', function (e) { if (e.ctrlKey || PG.busy()) return; var t = Date.now(); if (t - rest < 650) return; sum = Math.sign(sum) === Math.sign(e.deltaY) ? sum + e.deltaY : e.deltaY; if (Math.abs(sum) < 30) return; var d = sum > 0 ? 1 : -1; sum = 0; if (at + d >= 0 && at + d < pages.length) { rest = t; show(at + d, PG.reduced); } }, { passive: true });
  var tx = null; stage.addEventListener('touchstart', function (e) { tx = [e.touches[0].clientX, e.touches[0].clientY]; }, { passive: true });
  stage.addEventListener('touchend', function (e) { if (!tx) return; var dx = e.changedTouches[0].clientX - tx[0], dy = e.changedTouches[0].clientY - tx[1], d = Math.abs(dx) > Math.abs(dy) ? dx : dy; tx = null; if (Math.abs(d) > 40) { var k = at + (d < 0 ? 1 : -1); if (k >= 0 && k < pages.length) show(k, PG.reduced); } });
  var size = '', first = true;
  PG.ready(function () { var s = innerWidth + 'x' + innerHeight; if (s === size) return; size = s; var f = pages.length ? at / pages.length : 0; compose(); show(first ? (+location.hash.slice(1) || 1) - 1 : Math.round(f * pages.length), !first || PG.reduced); first = false; });
});
