/* home.js — the home page's one small toy: a line of 11px type under the portrait. Five of them are under review;
 * ?x=1…5 picks one (kept for this tab), on localhost also the row in the corner and the [ ] keys. N-name.js + .css.
 *
 * A toy is HOME.toy(function (h) { … }) with h = { el, line, say, face, img, tree, entries, reduced }.
 *   entries   every page in the tree: { li, a, dir, name (as a file: "eyes-wide-shut"), time (ms, or null) }
 */
(function () {
  'use strict';
  var TOYS = ['prompt', 'life', 'probe', 'epoch', 'snake'], doc = document, $ = function (s) { return doc.querySelector(s); };
  function el(tag, cls, kids) {
    var n = doc.createElement(tag); if (cls) n.className = cls; if (tag === 'button') n.type = 'button';
    [].concat(kids == null ? [] : kids).forEach(function (k) { if (k != null) n.appendChild(k.nodeType ? k : doc.createTextNode(k)); }); return n;
  }
  var q = /[?&]x=(\d)/.exec(location.search), n = q && +q[1];
  try { if (n) sessionStorage.setItem('home-toy', n); else n = +sessionStorage.getItem('home-toy'); } catch (e) {}
  if (!(n >= 1 && n <= TOYS.length)) n = 1;
  var name = TOYS[n - 1], line = el('div', 'line ' + name); $('.face').appendChild(line);
  var entries = [].map.call(doc.querySelectorAll('.tree ul ul li'), function (li) {
    var a = li.querySelector('a'), m = li.dataset.m;
    return { li: li, a: a, dir: li.closest('details').querySelector('summary').firstChild.textContent.replace('/', ''), time: m ? Date.parse(m.length < 11 ? m : m + 'Z') : null,
      name: a.textContent.toLowerCase().replace(/中文/, 'zh').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') };
  });
  window.HOME = { toy: function (fn) { fn({ el: el, line: line, say: $('.say'), face: $('.face'), img: $('.face img'), tree: $('.tree'), entries: entries, reduced: matchMedia('(prefers-reduced-motion: reduce)').matches }); } };
  var css = el('link'), js = el('script'), file = '/design/home/' + n + '-' + name;
  css.rel = 'stylesheet'; css.href = file + '.css'; js.src = file + '.js'; css.onload = css.onerror = function () { doc.head.appendChild(js); }; doc.head.appendChild(css);

  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) {
    var row = el('nav', 'pg-switch', 'home: ' + name + '  ');
    TOYS.forEach(function (t, i) { var a = el('a', '', String(i + 1)); a.href = '?x=' + (i + 1); a.title = t; if (i + 1 === n) a.setAttribute('aria-current', 'true'); row.appendChild(a); });
    doc.body.appendChild(row);
    doc.addEventListener('keydown', function (e) { if ((e.key === '[' || e.key === ']') && !e.ctrlKey && !e.metaKey) { e.preventDefault(); e.stopImmediatePropagation(); location.search = '?x=' + ((n - 1 + (e.key === ']' ? 1 : TOYS.length - 1)) % TOYS.length + 1); } }, true);
  }
})();
