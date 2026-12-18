/* TEXT 4 · TXT — the notes as a folder of text files: date, name.txt, size, in one framed listing set in a typewriter
   face. A click opens the file under its line, "# title" first, as it would read in a plain editor. */
PG.layout(function (m, stage) {
  'use strict';
  var el = PG.el;
  function two(n) { return ('0' + n).slice(-2); }
  function ymd(p, sep) { return p.when ? [p.when.getUTCFullYear(), two(p.when.getUTCMonth() + 1), two(p.when.getUTCDate())].join(sep || '.') : ''; }
  function body(p) { return p.text.concat(p.media.map(function (b) { return b.el; })); }
  function mark(id) { if (history.replaceState) history.replaceState(null, '', id ? '#' + id : location.pathname + location.search); }
  function fromHash() { var id = ''; try { id = decodeURIComponent(location.hash.slice(1)); } catch (e) {} for (var i = 0; i < m.posts.length; i++) if (m.posts[i].id === id) return i; return -1; }
  function size(p) { var n = 0; try { n = new Blob([body(p).map(function (k) { return k.textContent; }).join('\n')]).size; } catch (e) {} return n < 1000 ? n + ' B' : (n / 1000).toFixed(1) + ' K'; }
  PG.top(m, stage);
  var dir = el('div', 'dir', [el('p', 'bar', [el('span', '', (m.slug || 'notes') + '/'), el('span', '', m.posts.length + (m.posts.length === 1 ? ' file' : ' files'))])]);
  m.posts.forEach(function (p) {
    var d = el('details'); d.id = p.id;
    d.appendChild(el('summary', '', [el('time', '', ymd(p, '-')), el('span', 'n', p.id.replace(/^sample-/, '') + '.txt'), el('span', 's', size(p))]));
    d.appendChild(el('div', 'file', [el('h2', '', p.title), el('div', 'words', body(p))]));
    d.addEventListener('toggle', function () { if (d.open) mark(p.id); else if (location.hash === '#' + p.id) mark(''); });
    d.addEventListener('arrive', function () { d.open = true; });
    dir.appendChild(d);
  });
  stage.appendChild(dir);
  PG.foot(m, stage);
});
