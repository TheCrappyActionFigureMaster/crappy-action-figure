/* TEXT 3 · READER — first only the names, centred, the newest on top; a click takes the list away and leaves the one
   text alone on the page. At its end the older and the newer one, and the way back to all of them. The browser's
   back button goes back to the list (each text has its address, #name). */
PG.layout(function (m, stage) {
  'use strict';
  var el = PG.el, posts = m.posts;
  PG.top(m, stage);
  var index = el('ol', 'index'), read = el('article', 'read'); read.hidden = true;
  posts.forEach(function (p) {
    var a = PG.link(p.title, '#' + p.id);
    index.appendChild(el('li', '', [a, p.when ? el('time', '', String(p.when.getUTCFullYear())) : null]));
  });
  stage.appendChild(index); stage.appendChild(read);
  var foot = PG.foot(m, stage);
  function show() {
    var id = ''; try { id = decodeURIComponent(location.hash.slice(1)); } catch (e) {}
    var k = -1; posts.forEach(function (p, i) { if (p.id === id) k = i; });
    stage.classList.toggle('reading', k >= 0);
    index.hidden = k >= 0; read.hidden = k < 0; foot.hidden = k >= 0;
    if (k < 0) return;
    var p = posts[k], newer = posts[k - 1], older = posts[k + 1];
    read.textContent = '';
    read.appendChild(el('p', 'back', PG.link('← ' + m.title, location.pathname + location.search)));
    read.appendChild(el('h2', '', p.title));
    if (p.date) read.appendChild(el('time', '', p.date));
    read.appendChild(el('div', 'words', p.text.concat(p.media.map(function (b) { return b.el; }))));
    read.appendChild(el('nav', 'turn', [newer ? PG.link('← ' + newer.title, '#' + newer.id) : el('span'), older ? PG.link(older.title + ' →', '#' + older.id) : el('span')]));
    scrollTo(0, 0);
  }
  addEventListener('hashchange', show); show();
});
