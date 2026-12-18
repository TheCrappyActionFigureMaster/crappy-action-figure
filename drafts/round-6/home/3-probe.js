/* HOME 3 · PROBE — the page as a file, read where the pointer is: eight bytes, their place in it, and what they spell.
   Over the portrait, the pixel: where it is and its colour. */
HOME.toy(function (h) {
  'use strict';
  var el = h.el, doc = document, enc = new TextEncoder(), off = new Map(), all = 0, main = doc.querySelector('main');
  var a = el('i', '', '00000000'), b = el('span', 'hex'), c = el('span', 'asc'), sw = el('b'); h.line.appendChild(a); h.line.appendChild(b); h.line.appendChild(c); h.line.setAttribute('aria-hidden', 'true');
  var w = doc.createTreeWalker(main, NodeFilter.SHOW_TEXT), t;
  while ((t = w.nextNode())) if (t.data.trim() && !t.parentNode.closest('script, .line')) { off.set(t, all); all += enc.encode(t.data).length; }
  function hex(n, k) { return ('0000000' + n.toString(16)).slice(-k); }
  function text(node, i) {
    var s = node.data, j = i, got = [], from = off.get(node) + enc.encode(s.slice(0, i)).length;
    while (j < s.length) { var ch = String.fromCodePoint(s.codePointAt(j)), by = enc.encode(ch); if (got.length + by.length > 8) break; by.forEach(function (x) { got.push(x); }); j += ch.length; }
    a.textContent = hex(from, 8); b.textContent = '  ' + (got.map(function (x) { return hex(x, 2); }).join(' ') + '                        ').slice(0, 23) + '  ';
    c.textContent = '|' + (got.map(function (x) { return x > 31 && x < 127 ? String.fromCharCode(x) : '.'; }).join('') + '        ').slice(0, 8) + '|';
    if (window.Highlight && CSS.highlights) { var r = doc.createRange(); r.setStart(node, i); r.setEnd(node, j); CSS.highlights.set('probe', new Highlight(r)); }
  }
  var pic = null;
  function pixel(e) {
    if (!pic) { var t = el('canvas'); t.width = h.img.naturalWidth; t.height = h.img.naturalHeight; pic = t.getContext('2d', { willReadFrequently: true }); pic.drawImage(h.img, 0, 0); }
    var r = h.img.getBoundingClientRect(), x = Math.min(h.img.naturalWidth - 1, Math.max(0, Math.floor((e.clientX - r.left) / r.width * h.img.naturalWidth))), y = Math.min(h.img.naturalHeight - 1, Math.max(0, Math.floor((e.clientY - r.top) / r.height * h.img.naturalHeight)));
    var d = pic.getImageData(x, y, 1, 1).data, col = '#' + hex(d[0], 2) + hex(d[1], 2) + hex(d[2], 2);
    a.textContent = 'portrait.jpg'; b.textContent = '  ' + ('   ' + x).slice(-3) + ',' + ('   ' + y).slice(-3) + '  ' + col + ' '; sw.style.background = col; c.textContent = ''; c.appendChild(sw);
    if (window.Highlight && CSS.highlights) CSS.highlights.delete('probe');
  }
  function look(e) {
    if (e.target === h.img) return h.img.complete && pixel(e);
    var p = doc.caretPositionFromPoint ? doc.caretPositionFromPoint(e.clientX, e.clientY) : null, n = p && p.offsetNode, i = p && p.offset;
    if (!p && doc.caretRangeFromPoint) { var r = doc.caretRangeFromPoint(e.clientX, e.clientY); n = r && r.startContainer; i = r && r.startOffset; }
    if (!n || !off.has(n) || !n.data.slice(i).trim()) return;
    var q = n.parentNode.getBoundingClientRect(); if (e.clientX < q.left - 8 || e.clientX > q.right + 8 || e.clientY < q.top - 4 || e.clientY > q.bottom + 4) return;
    text(n, i);
  }
  doc.addEventListener('pointermove', look, { passive: true }); doc.addEventListener('pointerdown', look, { passive: true });
  text(off.keys().next().value, 0);
});
