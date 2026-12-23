/* page.js — every inner page, read into a small model and handed to one layout.
 *
 *   1. MODEL   a page (project, about): { title, folder, sections: [{ title, blocks }] } out of the old WordPress markup.
 *              A listing (src/pages/category.njk): { kind, title, posts: [{ title, date, media, text }], pages }.
 *   2. PARTS   what layouts share: the path (the home page's tree, as one line), figures, the reel of pictures, the way out
 *   3. LAYOUT  four folders: page/ (a project, about), and a blog collection's type: gallery/, photo/, text/.
 *              ?v=N picks a layout (kept for this tab, for each folder); N-name.js + .css
 *   4. SWITCH  the row of numbers that compares them, on localhost only
 *
 * A layout calls PG.layout(function (m, stage) { … }) and builds into `stage`.
 */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  var CAT = doc.querySelector('main.cat'), LISTING = !!CAT, KEY = 'v', DIR = LISTING ? CAT.getAttribute('data-kind') : 'page';
  var LAYOUTS = {
    page: ['port'],
    gallery: ['polaroid'],
    photo: ['big'],
    text: ['almanac']
  }[DIR] || ['polaroid'];
  var WPM = 230;

  function el(tag, cls, kids) {
    var e = doc.createElement(tag);
    if (cls) e.className = cls;
    [].concat(kids == null ? [] : kids).forEach(function (k) { if (k != null) e.appendChild(typeof k === 'object' ? k : doc.createTextNode(k)); });
    return e;
  }
  function link(text, href) {
    var a = el('a', '', text); a.href = href;
    if (/^https?:|\.pdf$/.test(href)) { a.target = '_blank'; a.rel = 'noopener'; }
    return a;
  }
  function text(n) { return n ? n.textContent.replace(/\s+/g, ' ').trim() : ''; }
  function same(a, b) { return a.toLowerCase().replace(/\W+/g, '') === b.toLowerCase().replace(/\W+/g, '') && !!a; }
  function words(s) { return (s.match(/[A-Za-z0-9’'-]+|[㐀-鿿]/g) || []).length; }
  function here(href) { try { return decodeURI(href) === decodeURI(location.pathname); } catch (e) { return false; } }

  /* ---------------------------------------------------------------- 1. MODEL */

  var MEDIA = 'img, video, iframe, model-viewer';

  function clean(node) {                                   // the words, without WordPress's opinions about them
    [node].concat([].slice.call(node.querySelectorAll('*'))).forEach(function (n) {
      if (/^(svg|path|MODEL-VIEWER)$/i.test(n.tagName)) return;
      var colour = n.tagName === 'MARK' && n.style.color;
      n.removeAttribute('style'); n.removeAttribute('class');
      if (colour) n.style.color = colour;                  // GazeNoter's keyword colours mean something
    });
    return node;
  }

  function figure(media, caption) {
    var a = media.closest('a'), fig = el('figure'), kind = media.tagName.toLowerCase();
    var w = +media.getAttribute('width') || 0, h = +media.getAttribute('height') || 0;
    if (kind === 'iframe' && !(w && h)) { w = 16; h = 9; }
    if (kind === 'model-viewer') { w = 4; h = 3; } else clean(media);
    if (kind === 'iframe') { media.removeAttribute('width'); media.removeAttribute('height'); }
    if (w && h) { fig.style.setProperty('--ar', w / h); if (kind !== 'img') media.style.aspectRatio = w + ' / ' + h; }
    if (LISTING && kind !== 'model-viewer') media.setAttribute('loading', 'lazy'); else media.removeAttribute('loading');
    if (a) { clean(a); a.textContent = ''; a.appendChild(media); fig.appendChild(a); } else fig.appendChild(media);
    if (kind === 'img' && !(w && h)) {                      // no size in the markup: ask the picture, then lay out again
      var ask = function () { fig.style.setProperty('--ar', media.naturalWidth / media.naturalHeight); window.dispatchEvent(new Event('resize')); };
      if (media.complete && media.naturalWidth) fig.style.setProperty('--ar', media.naturalWidth / media.naturalHeight); else media.addEventListener('load', ask, { once: true });
    }
    var b = { type: 'fig', kind: kind, el: fig, media: media, ar: w && h ? w / h : 0, caption: '' };
    if (caption && text(caption)) addCaption(b, caption);
    return b;
  }
  function addCaption(b, node) {
    var cap = el('figcaption');
    clean(node);
    if (node.tagName === 'DETAILS') {
      [].forEach.call(node.querySelectorAll('p'), function (p) { if (!text(p)) p.remove(); });
      var sum = node.querySelector('summary');
      b.caption = text(sum);
      if (node.children.length > 1) cap.appendChild(node); else cap.appendChild(doc.createTextNode(b.caption));
    } else { b.caption = text(node); while (node.firstChild) cap.appendChild(node.firstChild); }
    b.el.appendChild(cap);
  }

  function read(content, title) {
    var sections = [], cur = null;
    function open(name) { cur = { title: name, blocks: [] }; sections.push(cur); }
    function put(b) { if (!cur) open(''); cur.blocks.push(b); }
    function last() { return cur && cur.blocks[cur.blocks.length - 1]; }
    function walk(n) {
      if (n.nodeType === 3) { if (n.data.trim()) put({ type: 'p', el: el('p', '', n.data.trim()) }); return; }
      if (n.nodeType !== 1) return;
      var t = n.tagName, c = n.classList;
      if (/^(HR|SCRIPT|STYLE)$/.test(t) || c.contains('wp-block-spacer') || c.contains('wp-block-social-links')) return;
      if (/^H[1-6]$/.test(t)) {
        var name = text(n);
        if (!name || (same(name, title) && !(cur && cur.title))) return;
        if (+t[1] > 3) { put({ type: 'p', el: el('h3', '', name) }); return; }
        open(name); return;
      }
      if (c.contains('wp-block-cover')) {                  // a picture with a word on it: a chapter and its picture
        var pic = n.querySelector('img'), label = text(n);
        if (label) open(label);
        if (pic) put(figure(pic));
        return;
      }
      if (t === 'DETAILS') {
        var prev = last();
        if (prev && prev.type === 'fig' && !prev.caption) addCaption(prev, n);
        else if (text(n)) put({ type: 'p', el: clean(n) });
        return;
      }
      if (/^(IMG|VIDEO|IFRAME|MODEL-VIEWER)$/.test(t)) { put(figure(n)); return; }
      if (t === 'FIGURE' || (/^(P|A)$/.test(t) && n.querySelector(MEDIA))) {
        var all = [].slice.call(n.querySelectorAll(MEDIA)), cap = n.querySelector('figcaption');
        all.forEach(function (m) { var f = m.closest('figure'); put(figure(m, all.length > 1 ? (f !== n && f ? f.querySelector('figcaption') : null) : cap)); });
        return;
      }
      if (/^(P|UL|OL|PRE|TABLE|BLOCKQUOTE|DL)$/.test(t)) {
        if (!text(n)) return;
        clean(n);
        var s = n.querySelector('strong');                 // a paragraph that is all bold is not emphasis
        if (s && text(n).length - text(s).length < 4) n.className = 'flat';
        put({ type: 'p', el: n }); return;
      }
      [].slice.call(n.childNodes).forEach(walk);
    }
    [].slice.call(content.childNodes).forEach(walk);
    return sections.filter(function (s) { return s.title || s.blocks.length; });
  }

  // A post in a listing: its pictures on one side, its words on the other. These posts are written "pictures, then a
  // line about them", so where there are several pictures that line goes with them, and changes as they pass.
  function post(art, i, project) {
    var h = art.querySelector('h2'), a = h && h.querySelector('a'), time = art.querySelector('time');
    var s = { i: i, id: art.id, title: h ? text(h) : '', href: a && a.getAttribute('href'), date: time ? text(time) : '', when: time && new Date(time.getAttribute('datetime')), media: [], text: [] };
    var blocks = [], run = [];
    read(art.querySelector('.entry-content'), s.title).forEach(function (sec) {
      if (sec.title && !same(sec.title, s.title)) blocks.push({ type: 'p', el: el('h3', '', sec.title) });
      blocks = blocks.concat(sec.blocks);
    });
    var many = blocks.filter(function (b) { return b.type === 'fig'; }).length > 1;
    blocks.forEach(function (b, k) {
      var before = k && blocks[k - 1].type === 'fig', t;
      if (b.type === 'fig') {
        if (!before) run = [];
        b.cap = b.caption; run.push(b); s.media.push(b);
        var fc = b.el.querySelector('figcaption'); if (fc) fc.remove();
        return;
      }
      t = text(b.el);
      if (before && many && b.el.tagName === 'P' && t.length < 110) run.forEach(function (f) { if (!f.cap) f.cap = t; });
      else s.text.push(b.el);
    });
    s.words = s.text.reduce(function (n, e) { return n + words(text(e)); }, 0);
    s.secs = s.words / WPM * 60 + s.media.length * 4;
    s.project = project;
    return s;
  }

  function folders() {                                     // the site's own menu (content/_data/menu.json), already in the page
    return [].map.call(doc.querySelectorAll('.mega-menu-item-has-children'), function (li) {
      var top = li.querySelector('a');
      return { name: text(top).toLowerCase(), href: top.getAttribute('data-url'), items: [].map.call(li.querySelectorAll('.mega-sub-menu a'), function (a) {
        return { name: text(a), href: a.getAttribute('href'), here: here(a.getAttribute('href')) };
      }) };
    });
  }

  function listing() {
    var main = doc.querySelector('main.cat'), base = main.getAttribute('data-base'), intro = main.querySelector('.cat-intro');
    var m = { listing: true, kind: main.getAttribute('data-kind'), count: +main.getAttribute('data-count'), title: text(main.querySelector('h1')).toLowerCase(), nav: folders(), pages: [], page: 1, lede: null, site: 'crappy-action-figure.org' };
    m.project = m.kind === 'long';
    m.nav.forEach(function (f) {
      if (f.href === base) { m.folder = f; m.title = f.name; }
      f.items.forEach(function (i) { if (i.href === base) { m.folder = f; m.leaf = i; i.here = true; m.title = i.name; } });
    });
    if (intro) { m.lede = el('div', 'lede'); [].slice.call(intro.children).forEach(function (p) { m.lede.appendChild(clean(p)); }); }
    m.posts = [].map.call(main.querySelectorAll('article'), function (a, i) { return post(a, i, m.project); });
    [].forEach.call(main.querySelectorAll('.cat-pages a'), function (a, i) {
      var on = a.hasAttribute('aria-current'); if (on) m.page = i + 1;
      m.pages.push({ name: a.textContent.trim() || String(i + 1), href: a.getAttribute('href'), here: on });
    });
    return m;
  }

  function model() {
    var main = doc.querySelector('main'), content = main.querySelector('.entry-content');
    var h1 = [].filter.call(doc.querySelectorAll('main h1'), function (h) { return !h.closest('.entry-content'); })[0];
    var m = { title: '', date: '', sections: [], lede: null, site: 'crappy-action-figure.org' };

    m.nav = folders();
    m.nav.forEach(function (f) { f.items.forEach(function (i) { if (i.here) { m.folder = f; m.leaf = i; } }); });
    m.title = (m.leaf && m.leaf.name) || text(h1) || text(content && content.querySelector('h1, h2'));
    if (content) m.sections = read(content, m.title);
    if (!m.sections.length) m.sections = [{ title: '', blocks: [{ type: 'p', el: el('p', '', 'Nothing here yet. 還沒有內容。') }] }];

    var at = 0, figs = 0;
    m.sections.forEach(function (s, i) {
      s.i = i;
      var num = /^(\d+)[.、)]\s*(.+)$/.exec(s.title);
      s.num = num ? num[1] : ''; s.name = num ? num[2] : s.title;
      s.label = s.name || (i ? '…' : m.title);
      s.words = s.blocks.reduce(function (n, b) { return n + words(text(b.el)); }, 0);
      s.pics = s.blocks.filter(function (b) { return b.type === 'fig'; }).length;
      s.blocks.forEach(function (b) { if (b.type === 'fig') b.n = ++figs; });
      s.at = at; s.secs = s.words / WPM * 60 + s.pics * 6; at += s.secs;
      s.count = [s.date, s.words && !s.href ? s.words + (s.words === 1 ? ' word' : ' words') : '', s.pics && !s.href ? s.pics + (s.pics === 1 ? ' picture' : ' pictures') : ''].filter(Boolean).join(', ');
    });
    m.secs = at; m.figs = figs;
    m.words = m.sections.reduce(function (n, s) { return n + s.words; }, 0);
    return m;
  }

  /* ---------------------------------------------------------------- 2. PARTS */

  // crappy-action-figure.org/project/gazenoter — the tree, as one line. A folder opens in place.
  function path(m) {
    var nav = el('nav', 'pg-path'); nav.setAttribute('aria-label', 'Site');
    nav.appendChild(link(m.site, '/')); nav.appendChild(doc.createTextNode('/'));
    if (m.folder) {
      var b = el('button', '', m.folder.name), ul = el('ul');
      b.type = 'button'; b.setAttribute('aria-expanded', 'false');
      if (m.folder.href) ul.appendChild(el('li', '', m.listing && !m.leaf ? 'all of them' : link('all of them', m.folder.href)));
      m.folder.items.forEach(function (i) { var a = link(i.name, i.href); if (i.here) a.setAttribute('aria-current', 'page'); ul.appendChild(el('li', '', a)); });
      var box = el('span', 'pg-dir', [b, '/', ul]);
      b.addEventListener('click', function (e) { e.stopPropagation(); b.setAttribute('aria-expanded', box.classList.toggle('on')); });
      doc.addEventListener('click', function (e) { if (!ul.contains(e.target)) { box.classList.remove('on'); b.setAttribute('aria-expanded', 'false'); } });
      doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') { box.classList.remove('on'); b.setAttribute('aria-expanded', 'false'); } });
      nav.appendChild(box);
    }
    if (m.leaf || !m.folder) nav.appendChild(el('span', 'pg-leaf', m.title));
    return nav;
  }

  // where to go from here: the rest of the folder
  function onward(m) {
    var p = el('p', 'pg-on'), items = [];
    if (m.listing && !m.leaf) items = m.nav.filter(function (f) { return f.href && f !== m.folder; });
    else if (m.folder) { var f = m.folder.items, k = f.indexOf(m.leaf); items = f.slice(k + 1).concat(f.slice(0, Math.max(0, k))); }
    items.forEach(function (i, n) { if (n) p.appendChild(doc.createTextNode('  ')); p.appendChild(link(i.name, i.href)); });
    return p;
  }
  function next(m) {
    if (!m.folder) return { name: m.site, href: '/' };
    var f = m.folder.items.filter(function (i) { return !/^https?:|\.pdf$/.test(i.href); }), k = f.indexOf(m.leaf);
    return f.length > 1 ? f[(k + 1) % f.length] : { name: m.site, href: '/' };
  }

  // the pages of a listing: 1 2 3. Nothing at all when there is only one.
  function pager(m) {
    var nav = el('nav', 'pg-pages'); nav.setAttribute('aria-label', 'Pages');
    if (m.pages.length < 2) return nav;
    m.pages.forEach(function (p) {
      var a = p.here ? el('span', '', p.name) : link(p.name, p.href);
      if (p.here) a.setAttribute('aria-current', 'page');
      nav.appendChild(a);
    });
    return nav;
  }

  // one frame at a time, side by side: swipe, drag, or its two arrows. `frames` are elements; a frame may be several wide (--n).
  function reel(frames, seen) {
    var box = el('div', 'reel', frames), n = 0, at = 0, from = null, moved = false;
    frames.forEach(function (f) { f.classList.add('frame'); });
    function count() { n = Math.max(1, Math.round(box.scrollWidth / (box.clientWidth || 1))); return n; }
    function go(i, jump) { box.scrollTo({ left: Math.max(0, Math.min(count() - 1, i)) * box.clientWidth, behavior: jump || reduced ? 'auto' : 'smooth' }); }
    function look() { var i = Math.round(box.scrollLeft / (box.clientWidth || 1)); if (i !== at) { at = i; if (seen) seen(i); } }
    box.addEventListener('scroll', look, { passive: true });
    box.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse' && e.button === 0 && !e.target.closest('.words, video, iframe, model-viewer')) { from = { x: e.clientX, l: box.scrollLeft }; moved = false; } });
    addEventListener('pointermove', function (e) { if (!from) return; var d = e.clientX - from.x; if (Math.abs(d) > 4) { moved = true; box.classList.add('drag'); } if (moved) box.scrollLeft = from.l - d; });
    addEventListener('pointerup', function (e) {
      if (!from) return; var d = e.clientX - from.x, i = Math.round(from.l / box.clientWidth); from = null;
      if (moved) { go(i + (d < -30 ? 1 : d > 30 ? -1 : 0)); setTimeout(function () { box.classList.remove('drag'); moved = false; }, 350); }
    });
    box.addEventListener('click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); } }, true);
    box.addEventListener('dragstart', function (e) { e.preventDefault(); });
    return { el: box, go: go, count: count, at: function () { return at; } };
  }
  function arrows(r, label) {                               // ← 2/8 →
    var l = el('button', '', '←'), c = el('span', '', ''), g = el('button', '', '→'), box = el('span', 'pg-arrows', [l, c, g]);
    l.type = g.type = 'button'; l.setAttribute('aria-label', 'Previous'); g.setAttribute('aria-label', 'Next');
    l.addEventListener('click', function (e) { e.stopPropagation(); r.go(r.at() - 1); }); g.addEventListener('click', function (e) { e.stopPropagation(); r.go(r.at() + 1); });
    box.show = function () { var n = r.count(), i = r.at(); box.hidden = n < 2; c.textContent = label ? label(i, n) : (i + 1) + '/' + n; l.disabled = i <= 0; g.disabled = i >= n - 1; };
    return box;
  }
  function arrive() {                                       // /weird-game/#harvester: where the old address of a post leads
    var id = ''; try { id = decodeURIComponent(location.hash.slice(1)); } catch (e) {}
    var t = id && doc.getElementById(id);
    if (t) { t.scrollIntoView({ block: 'center' }); t.classList.add('arrived'); t.dispatchEvent(new Event('arrive')); }
  }
  // a listing's top and bottom, the same for every type: the path, the name, a line about it; the pages, the other folders
  function top(m, stage) {
    stage.appendChild(path(m));
    var h = el('header', 'pg-head', [el('h1', '', m.title), m.lede]);
    stage.appendChild(h);
    return h;
  }
  function foot(m, stage) {
    var f = el('footer', 'pg-foot', [pager(m)]);   // a listing's foot: its pages only, no links to the other collections
    stage.appendChild(f);
    return f;
  }
  // A picture on white, grown out of the place it was. ← → / wheel / swipe walk the list, Escape or a click puts it back.
  // shots: [{ img, full, title, date, id }]; bare: the picture alone, no line under it. Returns show(k).
  function viewer(shots, bare) {
    var box = el('div', 'pg-viewer'), img = el('img'), line = el('p', 'line'), at = -1, last = -1e9, x0 = null;
    box.hidden = true; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
    box.appendChild(img); box.appendChild(line); doc.body.appendChild(box);
    function from(s) {
      var a = s.img.getBoundingClientRect(), b = img.getBoundingClientRect();
      if (!a.width || !b.width) return 'none';
      return 'translate(' + (a.left + a.width / 2 - b.left - b.width / 2) + 'px,' + (a.top + a.height / 2 - b.top - b.height / 2) + 'px) scale(' + a.width / b.width + ')';
    }
    function show(k) {
      var s = shots[k], first = at < 0; at = k;
      img.src = s.img.currentSrc || s.img.src;
      if (s.full && s.full !== img.src) { var big = new Image(); big.onload = function () { if (at === k) img.src = s.full; }; big.src = s.full; }
      img.alt = s.img.alt || s.title || '';
      line.textContent = ''; line.hidden = !!bare;
      if (!bare) {
        if (s.title) line.appendChild(el('span', '', s.title));
        if (s.date) line.appendChild(el('time', '', s.date));
        if (shots.length > 1) line.appendChild(el('span', 'k', (k + 1) + ' / ' + shots.length));
      }
      box.hidden = false; root.classList.add('lightbox-open');
      if (first && !reduced) {
        img.style.transition = 'none'; img.style.transform = from(s); box.style.opacity = 0;
        requestAnimationFrame(function () { requestAnimationFrame(function () { img.style.transition = ''; img.style.transform = ''; box.style.opacity = ''; }); });
      }
      if (s.id && history.replaceState) history.replaceState(null, '', '#' + s.id);
    }
    function hide() {
      if (at < 0) return;
      var s = shots[at]; at = -1;
      if (history.replaceState) history.replaceState(null, '', location.pathname + location.search);
      function done() { box.hidden = true; img.removeAttribute('src'); img.style.transform = ''; box.classList.remove('going'); root.classList.remove('lightbox-open'); }
      if (reduced) return done();
      box.classList.add('going'); img.style.transform = from(s); setTimeout(done, 260);
    }
    function step(d) { if (at >= 0) show((at + d + shots.length) % shots.length); }
    box.addEventListener('click', hide);
    doc.addEventListener('keydown', function (e) {
      if (at < 0) return;
      if (e.key === 'Escape') hide(); else if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); step(1); } else if (e.key === 'ArrowLeft') step(-1);
    });
    box.addEventListener('wheel', function (e) { e.preventDefault(); if (e.timeStamp - last > 220 && Math.abs(e.deltaY) + Math.abs(e.deltaX) > 4) step((e.deltaY || e.deltaX) > 0 ? 1 : -1); last = e.timeStamp; }, { passive: false });
    box.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    box.addEventListener('touchend', function (e) { if (x0 == null) return; var d = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(d) > 40) { step(d < 0 ? 1 : -1); e.preventDefault(); } }, { passive: false });
    return show;
  }
  // a picture taken out of its link (so the old lightbox leaves it alone), with the address of its full size
  function loose(b) {
    var a = b.media.closest('a'), full = a ? a.getAttribute('href') : '';
    if (a) a.replaceWith(b.media);
    return { img: b.media, full: /\.(jpe?g|png|gif|webp|avif)$/i.test(full) ? full : '' };
  }
  // the wheel turns a reel while the pointer is on it, one picture a turn; a wheel already scrolling the page, or
  // one on a reel not wholly in sight, goes on scrolling the page; and so does the turn after the last picture
  var pageWheel = -1e9;
  doc.addEventListener('wheel', function (e) { if (!e.defaultPrevented) pageWheel = e.timeStamp; }, { passive: true });
  function wheel(r, n) {
    var last = -1e9, moved = 0, sum = 0, mine = false;
    r.el.addEventListener('wheel', function (e) {
      if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      var now = e.timeStamp, dir = e.deltaY > 0 ? 1 : -1, at = r.at();
      if (now - last > 160) {
        var b = r.el.getBoundingClientRect(), slack = b.height * 0.12;
        mine = now - pageWheel > 160 && b.top > -slack && b.bottom < innerHeight + slack;
        moved = 0; sum = 0;
      }
      last = now;
      if (!mine) return;
      if (moved) { e.preventDefault(); sum += Math.abs(e.deltaY); if (sum < 260 || now - moved < 280) return; }
      if ((dir > 0 && at >= n - 1) || (dir < 0 && at <= 0)) { if (moved) e.preventDefault(); else mine = false; return; }
      e.preventDefault(); r.go(at + dir); moved = now; sum = 0;
    }, { passive: false });
  }
  // A page as runs: each picture alone, and the words between two pictures together (a chapter's name starts a run).
  // [{ fig: block } | { title, els: [element] }]
  function runs(m) {
    var out = [], cur = null;
    m.sections.forEach(function (s) {
      if (s.title) { cur = { title: s.title, els: [] }; out.push(cur); }
      s.blocks.forEach(function (b) {
        if (b.type === 'fig') { out.push({ fig: b }); cur = null; return; }
        if (!cur) { cur = { title: '', els: [] }; out.push(cur); }
        cur.els.push(b.el);
      });
    });
    return out.filter(function (r) { return r.fig || r.title || r.els.length; });
  }
  // The same, as the blocks a project page is made of: { el, fig, tag, title, els }. A picture keeps its caption and
  // stands in .frame, every frame of a page in one shape (box.style --frame: the one most of its pictures have).
  // A chapter's name with no words of its own goes to the picture after it.
  function blocks(m, box) {
    var out = [], held = '', figs = 0, secs = 0, ars = [];
    function words(title, els) { secs++; out.push({ fig: false, tag: '§ ' + secs, title: title, els: (title ? [el('h2', '', title)] : []).concat(els) }); }
    runs(m).forEach(function (r) {
      if (!r.fig) {
        if (held) { words(held, []); held = ''; }
        if (r.els.length) words(r.title, r.els); else held = r.title;
        return;
      }
      var fig = r.fig.el, cap = fig.querySelector('figcaption'), frame = el('div', 'frame');
      [].slice.call(fig.childNodes).forEach(function (c) { if (c !== cap) frame.appendChild(c); });
      fig.insertBefore(frame, cap || null);
      if (r.fig.ar) ars.push(r.fig.ar);
      out.push({ fig: true, tag: 'fig. ' + (++figs), title: held, el: fig, cap: cap, frame: frame, media: r.fig.media }); held = '';
    });
    if (held) words(held, []);
    // a line or so right under a picture that has no caption is its caption
    for (var i = out.length - 1; i > 0; i--) {
      var w = out[i], f = out[i - 1];
      if (w.fig || w.title || !f.fig || f.cap || w.els.length > 1 || w.els[0].tagName !== 'P' || w.els[0].textContent.length > 150) continue;
      f.cap = el('figcaption', '', w.els[0]); f.el.appendChild(f.cap); out.splice(i, 1);
    }
    secs = 0; out.forEach(function (b) { if (!b.fig) b.tag = '§ ' + (++secs); });
    ars.sort(function (a, b) { return a - b; });
    if (ars.length) box.style.setProperty('--frame', Math.max(0.8, Math.min(2, ars[Math.floor(ars.length / 2)])).toFixed(3));
    return out;
  }
  function tag(b, part) { return el('p', 'tag', b.tag + (part || '') + (b.fig && b.title ? '  ' + b.title : '')); }
  // What the notes layouts share: a day written out, a post's body, its address in the location bar.
  function two(n) { return ('0' + n).slice(-2); }
  function ymd(p, sep) { return p.when ? [p.when.getUTCFullYear(), two(p.when.getUTCMonth() + 1), two(p.when.getUTCDate())].join(sep || '.') : ''; }
  function body(p) { return p.text.concat(p.media.map(function (b) { return b.el; })); }
  function mark(id) { if (history.replaceState) history.replaceState(null, '', id ? '#' + id : location.pathname + location.search); }
  function heading(s, tag) { return s.title ? el(tag || 'h2', '', s.href ? link(s.title, s.href) : s.title) : null; }
  function fill(box, s) { s.blocks.forEach(function (b) { box.appendChild(b.el); }); return box; }
  function ready(fn) {                                      // after pictures know their size
    var t; function go() { clearTimeout(t); t = setTimeout(fn, 60); }
    fn();
    [].forEach.call(doc.querySelectorAll('.pg img, .pg video'), function (n) { if (!(n.complete || n.readyState > 0)) { n.addEventListener('load', go); n.addEventListener('loadedmetadata', go); n.addEventListener('error', go); } });
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(go);
    window.addEventListener('resize', go);
  }
  function clock(s) { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }

  /* --------------------------------------------------------------- 3. LAYOUT */

  function pick() {
    var q = new RegExp('[?&]' + KEY + '=(\\d+)').exec(location.search), n = q && +q[1], slot = 'pg-' + DIR;
    try { if (n) sessionStorage.setItem(slot, n); else n = +sessionStorage.getItem(slot); } catch (e) {}
    return n >= 1 && n <= LAYOUTS.length ? n : 1;
  }
  var n = pick(), name = LAYOUTS[n - 1], FILE = n + '-' + name, me = doc.getElementById('design-page-js'), base = me ? me.src.replace(/[^\/]*$/, '') : '/design/page/';
  var m = null, reduced = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  window.PG = {
    el: el, link: link, text: text, path: path, onward: onward, next: next, heading: heading, fill: fill, ready: ready, clock: clock,
    pager: pager, reel: reel, top: top, foot: foot, viewer: viewer, runs: runs, two: two, ymd: ymd, body: body, mark: mark, blocks: blocks, tag: tag, loose: loose, wheel: wheel, arrows: arrows, words: words, reduced: reduced,
    busy: function () { return root.classList.contains('lightbox-open'); },
    layout: function (fn) {
      var old = doc.querySelector('.wp-site-blocks'), skip = doc.querySelector('.skip-link'), stage = el('div', 'pg pg-' + DIR + ' pg-' + name);
      try {
        m = LISTING ? listing() : model();
        doc.title = m.title + ' — Shih Kang Chiu 裘世綱';
        doc.body.insertBefore(stage, old);
        fn(m, stage);
        old.remove(); if (skip) skip.remove();
      } catch (err) { stage.remove(); if (window.console) console.error(err); }
      root.classList.remove('pg-wait');
      window.dispatchEvent(new Event('resize'));
      if (LISTING) { setTimeout(arrive, 80); addEventListener('hashchange', arrive); }
    }
  };

  var css = el('link'); css.rel = 'stylesheet'; css.href = base + DIR + '/' + FILE + '.css';
  css.onload = css.onerror = function () { var s = el('script'); s.src = base + DIR + '/' + FILE + '.js'; doc.head.appendChild(s); };
  doc.head.appendChild(css);

  /* --------------------------------------------------------------- 4. SWITCH */

  if (LAYOUTS.length > 1 && /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) {
    var row = el('nav', 'pg-switch'); row.setAttribute('aria-label', 'Layouts (localhost only)');
    row.appendChild(el('span', '', DIR + ': ' + name + ' '));
    LAYOUTS.forEach(function (l, i) { var a = link(String(i + 1), '?' + KEY + '=' + (i + 1)); a.title = l; if (i + 1 === n) a.setAttribute('aria-current', 'true'); row.appendChild(a); });
    doc.body.appendChild(row);
    doc.addEventListener('keydown', function (e) {
      if (e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA/.test(e.target.tagName)) return;
      if (e.key === '[' || e.key === ']') location.search = '?' + KEY + '=' + ((n - 1 + (e.key === ']' ? 1 : LAYOUTS.length - 1)) % LAYOUTS.length + 1);
    });
  }
})();
