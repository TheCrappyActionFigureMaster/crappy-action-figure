/* PAGE 3 · TEXTFILE — the page as a plain .txt: one monospaced face, the name underlined with ='s as long as it is,
   chapters numbered and underlined with -'s, pictures numbered [fig. 3] and grey until the pointer comes. */
PG.layout(function (m, stage) {
  'use strict';
  var el = PG.el, doc = el('article', 'copy'), nx = PG.next(m), n = 0;
  function rule(t, c) { return el('p', 'rule', new Array(Math.min(64, Math.max(3, Array.from(t).reduce(function (k, ch) { return k + (/[⺀-￯]/.test(ch) ? 2 : 1); }, 0))) + 1).join(c)); }
  stage.appendChild(PG.path(m));
  doc.appendChild(el('h1', '', m.title.toUpperCase())); doc.appendChild(rule(m.title, '='));
  doc.appendChild(el('p', 'meta', [m.words + ' words', m.figs ? m.figs + ' pictures' : ''].filter(Boolean).join(', ')));
  if (m.lede) doc.appendChild(m.lede);
  m.sections.forEach(function (s, i) {
    if (s.title) { var t = (s.num ? s.num : ++n) + '. ' + (s.name || s.title); doc.appendChild(el('h2', '', t)); doc.appendChild(rule(t, '-')); }
    s.blocks.forEach(function (b) {
      if (b.type === 'fig') {
        var cap = b.el.querySelector('figcaption'), tag = el('span', 'tag', '[fig. ' + b.n + '] ');
        if (cap) cap.insertBefore(tag, cap.firstChild); else b.el.appendChild(el('figcaption', '', tag));
      }
      doc.appendChild(b.el);
    });
  });
  doc.appendChild(el('p', 'end', ['-- end --  next: ', PG.link(nx.name, nx.href)]));
  stage.appendChild(doc);
  stage.appendChild(el('footer', '', PG.onward(m)));
});
