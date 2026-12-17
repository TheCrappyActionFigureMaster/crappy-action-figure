/* 9 · RECEIPT — printed for you, at the minute you came in. A thermal printer has one colour, so pictures are
   dithered to black dots (touch one for the original). You pay in minutes; the change is worked out as you
   read; the bars at the end are the article itself, one per word, as wide as the word is long. */
PG.layout(function (m, stage) {
  'use strict';
  var el = PG.el, t0 = new Date(), roll = el('div', 'roll'), two = function (n) { return ('0' + n).slice(-2); };
  function row(a, b, cls) { return el('p', 'row ' + (cls || ''), [el('span', '', a), el('i'), el('span', '', b)]); }
  function rule() { return el('hr'); }

  roll.appendChild(PG.path(m));
  roll.appendChild(el('h1', '', m.title));
  roll.appendChild(m.lede || el('p', 'mid', m.date || ''));
  roll.appendChild(row(t0.getFullYear() + '-' + two(t0.getMonth() + 1) + '-' + two(t0.getDate()), two(t0.getHours()) + ':' + two(t0.getMinutes())));
  roll.appendChild(rule());
  if (m.sections.length > 1) {
    m.sections.forEach(function (s) {
      var r = row('', s.href ? s.date : s.words + (s.pics ? '+' + s.pics : '')), a = PG.link(s.title || m.title, s.href || '#s' + s.i); r.firstChild.appendChild(a); roll.appendChild(r);
    });
    roll.appendChild(rule());
  }
  if (m.archive) m.sections.forEach(function (s) { var d = PG.fill(el('section', 'copy', [PG.heading(s)]), s); d.id = 's' + s.i; roll.appendChild(d); });
  else m.sections.forEach(function (s) { var h = PG.heading(s), d = el('section', 'copy', h); d.id = 's' + s.i; roll.appendChild(PG.fill(d, s)); });
  roll.appendChild(rule());
  var paid = row('PAID', '0:00'), change = row('CHANGE', '0:00');
  [row('WORDS', String(m.words)), row('PICTURES', String(m.figs)), row('TOTAL', PG.clock(m.secs), 'total'), paid, change].forEach(function (n) { roll.appendChild(n); });
  roll.appendChild(rule());
  var bars = el('div', 'bars'); bars.setAttribute('aria-hidden', 'true');
  var ws = (m.sections.map(function (s) { return s.blocks.map(function (b) { return PG.text(b.el); }).join(' '); }).join(' ').match(/[\w’'-]+|[㐀-鿿]/g) || ['crappy', 'action', 'figure']), x = 0, g = '';
  for (var i = 0; x < 300 && i < 400; i++) { var w = Math.min(5, Math.ceil(ws[i % ws.length].length / 2.2)); if (x + w > 300) break; g += 'M' + x + ' 0h' + w + 'v46h-' + w + 'z'; x += w + 1 + (i % 3 ? 0 : 1); }
  bars.innerHTML = '<svg viewBox="0 0 ' + (x - 1) + ' 46" preserveAspectRatio="none" shape-rendering="crispEdges"><path d="' + g + '"/></svg>';
  roll.appendChild(bars); roll.appendChild(el('p', 'mid', 'Thank you. 謝謝光臨'));
  roll.appendChild(PG.onward(m));
  stage.appendChild(roll);

  var spent = 0; setInterval(function () { if (document.hidden) return; spent++; var d = spent - m.secs; paid.lastChild.textContent = PG.clock(spent); change.lastChild.textContent = (d < 0 ? '-' : '') + PG.clock(Math.abs(d)); }, 1000);
  change.lastChild.textContent = '-' + PG.clock(m.secs);

  function dither(img) {                                    // Atkinson, at the printer's resolution
    var w = Math.min(384, Math.round(img.clientWidth || 384)), h = Math.round(w * img.naturalHeight / img.naturalWidth), c = el('canvas'), x = c.getContext('2d'), d, g, i, j, p, o, e;
    if (!w || !h) return; c.width = w; c.height = h; x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.drawImage(img, 0, 0, w, h);
    try { d = x.getImageData(0, 0, w, h); } catch (err) { return; }
    g = new Float32Array(w * h); var lo = 255, hi = 0;
    for (i = 0; i < g.length; i++) { g[i] = d.data[i * 4] * 0.3 + d.data[i * 4 + 1] * 0.59 + d.data[i * 4 + 2] * 0.11; if (g[i] < lo) lo = g[i]; if (g[i] > hi) hi = g[i]; }
    for (i = 0; i < g.length; i++) g[i] = 255 * Math.pow((g[i] - lo) / Math.max(1, hi - lo), 0.72);
    for (j = 0; j < h; j++) for (i = 0; i < w; i++) {
      p = j * w + i; o = g[p]; e = o < 128 ? 0 : 255; var q = (o - e) / 8; g[p] = e;
      if (i + 1 < w) g[p + 1] += q; if (i + 2 < w) g[p + 2] += q;
      if (j + 1 < h) { if (i) g[p + w - 1] += q; g[p + w] += q; if (i + 1 < w) g[p + w + 1] += q; } if (j + 2 < h) g[p + 2 * w] += q;
      d.data[p * 4] = d.data[p * 4 + 1] = d.data[p * 4 + 2] = e ? 255 : 10; d.data[p * 4 + 3] = e ? 0 : 255;
    }
    x.putImageData(d, 0, 0); c.setAttribute('aria-hidden', 'true'); img.parentNode.classList.add('dots'); img.parentNode.appendChild(c);
  }
  [].forEach.call(roll.querySelectorAll('figure img'), function (img) { if (img.complete && img.naturalWidth) dither(img); else img.addEventListener('load', function () { dither(img); }, { once: true }); });
});
