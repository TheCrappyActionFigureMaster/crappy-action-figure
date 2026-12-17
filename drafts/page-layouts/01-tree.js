/* 1 · TREE — the page is the home page's tree, with this leaf opened where it hangs.
   The branch you are reading fills with red as far as you have read. */
PG.layout(function (m, stage) {
  'use strict';
  var el = PG.el, inks = [];

  function folder(name, open, build) {
    var li = el('li', 'dir'), b = el('button', '', name + '/'), ul = el('ul');
    b.type = 'button';
    function set(v) { li.classList.toggle('on', v); b.setAttribute('aria-expanded', v); draw(); }
    b.addEventListener('click', function () { set(!li.classList.contains('on')); });
    build(ul); li.appendChild(b); li.appendChild(ul); li.classList.toggle('on', open); b.setAttribute('aria-expanded', open);
    return li;
  }
  function chapter(s, open) {
    if (!s.title) { var lc = el('li', 'leafcopy on', [PG.fill(el('div', 'copy'), s), el('i', 'ink')]); inks.push({ li: lc, ink: lc.lastChild }); return lc; }
    var li = el('li', 'ch'), h = el('h2'), b = el('button', '', [el('span', 't', s.title), el('span', 'c', s.count)]), box = PG.fill(el('div', 'copy'), s), ink = el('i', 'ink');
    b.type = 'button';
    function set(v) { li.classList.toggle('on', v); b.setAttribute('aria-expanded', v); draw(); }
    b.addEventListener('click', function () { set(!li.classList.contains('on')); });
    if (s.href && !box.querySelector('p a')) box.appendChild(el('p', '', PG.link('read', s.href)));
    h.appendChild(b); li.appendChild(h); li.appendChild(box); li.appendChild(ink); inks.push({ li: li, ink: ink });
    li.classList.toggle('on', open); b.setAttribute('aria-expanded', open);
    return li;
  }
  function here() {
    var li = el('li', 'here'), ul = el('ul'), first = true;
    li.appendChild(el('h1', '', m.title));
    if (m.date || m.lede) li.appendChild(m.lede ? el('p', 'lede', [].slice.call(m.lede.childNodes)) : el('p', 'lede', m.date));
    m.sections.forEach(function (s) { ul.appendChild(chapter(s, !!s.title && first && !m.archive)); if (s.title) first = false; });
    if (m.pages.length) ul.appendChild(el('li', 'ch', PG.onward(m)));
    li.appendChild(ul);
    return li;
  }

  var tree = el('ul', 't'), top = el('p', 'root', PG.link(m.site + '/', '/')), placed = false;
  m.nav.forEach(function (f) {
    var mine = f === m.folder; if (mine) placed = true;
    tree.appendChild(folder(f.name, mine, function (ul) {
      f.items.forEach(function (i) {
        if (mine && i === m.leaf) ul.appendChild(here());
        else if (mine && i === m.shelf) ul.appendChild(el('li', 'shelf', [PG.link(i.name, i.href), '/', el('ul', '', here())]));
        else ul.appendChild(el('li', '', PG.link(i.name, i.href)));
      });
    }));
  });
  if (!placed) tree.appendChild(here());
  stage.appendChild(top); stage.appendChild(tree);

  function draw() {
    var y = innerHeight * 0.55;
    inks.forEach(function (k) { var r = k.li.getBoundingClientRect(); k.ink.style.height = k.li.classList.contains('on') ? Math.max(0, Math.min(r.height, y - r.top)) + 'px' : '0'; });
  }
  addEventListener('scroll', draw, { passive: true });
  stage.addEventListener('toggle', draw, true);
  PG.ready(draw);
});
