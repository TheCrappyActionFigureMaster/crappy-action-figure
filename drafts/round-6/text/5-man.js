/* TEXT 5 · MAN — the diary as its manual page, read in a pager: the bar at the bottom says which line you are on,
   j k and space move, / searches, n goes on, q quits to the front page. */
PG.layout(function (m, stage) {
  'use strict';
  var el = PG.el, doc = document, NAME = m.title.toUpperCase() + '(7)', LINE = 20, hits = [], at = -1;
  function side(a, b, c) { return el('p', 'side', [el('span', '', a), el('span', 'mid', b), el('span', '', c)]); }
  function sec(t, kids) { return el('section', 'sec', [el('h2', '', t), el('div', 'ind', kids)]); }
  stage.appendChild(PG.path(m));
  var page = el('div', 'man', [side(NAME, 'Miscellaneous', NAME), sec('NAME', [el('h1', '', m.title.toLowerCase()), m.lede ? ' — ' + m.lede : null]),
    sec('DESCRIPTION', m.posts.map(function (p) { var a = el('article', '', [el('h3', '', p.title), el('div', 'words', PG.body(p).concat(el('p', 'day', PG.ymd(p, '-'))))]); a.id = p.id; return a; })),
    side('crappy-action-figure', m.posts[0] ? PG.ymd(m.posts[0], '-') : '', NAME)]);
  var say = el('span', 'say'), find = el('input', 'find'), bar = el('div', 'less', [say, find]);
  find.type = 'search'; find.hidden = true; find.setAttribute('aria-label', 'Search'); find.autocomplete = 'off'; find.spellcheck = false;
  stage.appendChild(page); stage.appendChild(bar); PG.foot(m, stage);
  function status() {
    var most = doc.documentElement.scrollHeight - innerHeight, y = Math.max(0, scrollY);
    say.textContent = ' Manual page ' + m.title.toLowerCase() + '(7) line ' + (Math.round(y / LINE) + 1) + (y >= most - 2 ? ' (END)' : ' ' + Math.round(y / Math.max(1, most) * 100) + '%') + ' (/ to search, q to quit) ';
  }
  function clear() { hits.forEach(function (k) { var p = k.parentNode; p.replaceChild(doc.createTextNode(k.textContent), k); p.normalize(); }); hits = []; at = -1; }
  function search(q) {
    clear(); if (!q) return status();
    var w = doc.createTreeWalker(page, NodeFilter.SHOW_TEXT), list = [], n; while ((n = w.nextNode())) list.push(n);
    list.forEach(function (t) { var i; while ((i = t.data.toLowerCase().indexOf(q.toLowerCase())) >= 0) { var h = t.splitText(i); t = h.splitText(q.length); var k = el('mark', '', h.data); h.parentNode.replaceChild(k, h); hits.push(k); } });
    if (hits.length) next(1); else say.textContent = ' Pattern not found ';
  }
  function next(d) { if (!hits.length) return; if (hits[at]) hits[at].className = ''; at = (at + d + hits.length) % hits.length; hits[at].className = 'on'; hits[at].scrollIntoView({ block: 'center' }); }
  function ask(on) { find.hidden = !on; say.hidden = on; bar.classList.toggle('ask', on); if (on) { find.value = ''; find.focus(); } else find.blur(); status(); }
  find.addEventListener('keydown', function (e) { if (e.key === 'Enter') { var q = find.value.trim(); ask(false); search(q); } if (e.key === 'Escape') ask(false); });
  find.addEventListener('blur', function () { if (!find.hidden) ask(false); });
  say.addEventListener('click', function () { ask(true); });
  doc.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || PG.busy()) return;
    if (e.key === 'j') scrollBy(0, LINE * 2); else if (e.key === 'k') scrollBy(0, -LINE * 2);
    else if (e.key === 'g') scrollTo(0, 0); else if (e.key === 'G') scrollTo(0, 1e7);
    else if (e.key === '/') { e.preventDefault(); ask(true); } else if (e.key === 'n') next(1); else if (e.key === 'N') next(-1);
    else if (e.key === 'q') location.href = '/';
  });
  addEventListener('scroll', status, { passive: true }); addEventListener('resize', status); PG.ready(status);
});
