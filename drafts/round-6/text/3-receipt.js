/* TEXT 3 · RECEIPT — one narrow strip off the printer, everything open, a dashed line to tear along after each. At
   the bottom it adds up: the notes, the words, and a barcode that is the collection's name in bits. */
PG.layout(function (m, stage) {
  'use strict';
  var el = PG.el, sum = 0, roll = el('div', 'roll'), bits = '', name = m.title.toUpperCase();
  function line(a, b, cls) { return el('p', 'line ' + (cls || ''), [el('span', '', a), el('span', '', b)]); }
  stage.appendChild(PG.path(m));
  roll.appendChild(el('header', 'top', [el('h1', '', name), el('p', '', location.hostname === 'localhost' ? 'crappy-action-figure.org' : location.hostname)]));
  m.posts.forEach(function (p, i) {
    var t = p.text.map(function (x) { return x.textContent; }).join(' '), n = (t.match(/[㐀-鿿]|[^\s㐀-鿿]+/g) || []).length; sum += n;
    var a = el('article', 'slip', [line('#' + ('00' + (m.posts.length - i)).slice(-3), PG.ymd(p), 'no'), el('h2', '', p.title), el('div', 'words', PG.body(p))]);
    a.id = p.id; roll.appendChild(a);
  });
  for (var i = 0; i < name.length; i++) bits += '1' + ('0000000' + name.charCodeAt(i).toString(2)).slice(-8) + '01';
  var code = el('div', 'code'); code.setAttribute('aria-hidden', 'true');
  (bits + '1').split('').forEach(function (b) { code.appendChild(el('i', b === '1' ? 'b' : '')); });
  roll.appendChild(el('footer', 'end', [line('NOTES', String(m.posts.length)), line('WORDS', String(sum)), line('TOTAL', '0.00', 'total'), code, el('p', '', 'THANK YOU, COME AGAIN')]));
  stage.appendChild(roll); PG.foot(m, stage);
});
