/* LONG — Project, Game: an index, a line a page. Number, name, year; a year already said above is a ditto mark (〃),
   as in a ledger. The picture of the line under the pointer (or in focus) stands to the right; on a phone, beside the line.
   The page itself is a click away. */
PG.layout(function (m, stage) {
  'use strict';
  var el = PG.el;
  PG.top(m, stage);
  var list = el('ol', 'index'), view = el('figure', 'view'), shown = null, last = '';
  stage.appendChild(el('div', 'room', [list, view]));

  m.posts.forEach(function (p, i) {
    var pic = p.media[0], year = p.when ? String(p.when.getUTCFullYear()) : '';
    var a = PG.link('', p.href || '#');
    a.appendChild(el('span', 'n', ('0' + (i + 1)).slice(-2)));
    a.appendChild(el('span', 't', p.title));
    a.appendChild(el('span', 'y', year && year === last ? '〃' : year));
    if (year) a.lastChild.title = year;
    last = year || last;
    var thumb = pic ? pic.media.cloneNode(true) : null;
    if (thumb) thumb.removeAttribute('loading');
    a.insertBefore(el('span', 'thumb', thumb), a.firstChild);
    var li = el('li', '', a); li.id = p.id; list.appendChild(li);
    function show() {
      if (shown === li) return;
      if (shown) shown.classList.remove('on');
      shown = li; li.classList.add('on');
      view.textContent = '';
      if (pic) { var img = pic.media.cloneNode(true); img.removeAttribute('loading'); view.appendChild(img); }
    }
    a.addEventListener('pointerenter', show);
    a.addEventListener('focus', show);
    if (!i) show();
  });
  if (!m.posts.length) list.appendChild(el('li', 'none', 'Nothing here yet.'));
  PG.foot(m, stage);
});
