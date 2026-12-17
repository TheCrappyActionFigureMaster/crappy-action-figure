/* 2 · DRAWER — a filing drawer. Every heading is a tab, always in sight: the read ones stack at the top,
   the unread at the bottom, and the open file stands between them, under its own tab. Only CSS sticky. */
PG.layout(function (m, stage) {
  'use strict';
  var el = PG.el, list = m.sections.slice(), n = list.length + 1;
  stage.style.setProperty('--n', n);
  stage.style.setProperty('--steps', Math.max(1, n - 1));

  function tab(i, kids, tag) {
    var h = el(tag || 'h2', 'tab', el('span', 'lab', kids));
    h.style.setProperty('--i', i);
    h.addEventListener('click', function (e) { if (!(e.target.closest && e.target.closest('a, button, .pg-dir'))) go(i); });
    return h;
  }
  var files = [];
  function go(i) {
    var f = files[i], row = stage.querySelector('.tab').offsetHeight;
    scrollTo({ top: Math.max(0, f.getBoundingClientRect().top + scrollY - (i + 1) * row), behavior: PG.reduced ? 'auto' : 'smooth' });
  }

  stage.appendChild(tab(0, PG.path(m), 'div'));
  var front = el('div', 'file front', [el('h1', '', m.title), m.lede || (m.date ? el('p', '', m.date) : null)]);
  if (list[0] && !list[0].title) { front.appendChild(PG.fill(el('div', 'copy'), list.shift())); n--; stage.style.setProperty('--n', n); stage.style.setProperty('--steps', Math.max(1, n - 1)); }
  front.style.setProperty('--i', 0); files.push(front); stage.appendChild(front);

  list.forEach(function (s, k) {
    var i = k + 1, f = PG.fill(el('div', 'file copy'), s);
    if (s.href && !f.querySelector('p a')) f.appendChild(el('p', '', PG.link('read', s.href)));
    stage.appendChild(tab(i, [el('button', '', s.title), el('small', '', s.count)]));
    stage.lastChild.querySelector('button').addEventListener('click', function () { go(i); });
    f.style.setProperty('--i', i); files.push(f); stage.appendChild(f);
  });
  files[files.length - 1].appendChild(PG.onward(m));
});
