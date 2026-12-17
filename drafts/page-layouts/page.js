/* page.js — every inner page, read into a small model and handed to one layout.
 *
 *   1. MODEL   the old WordPress markup becomes { title, date, folder, sections: [{ title, blocks }] }.
 *              An archive is the same thing: each post in it is a section whose title is a link.
 *   2. PARTS   what layouts share: the path (the home page's tree, as one line), figures, the way out
 *   3. LAYOUT  ?page=1…10 picks one (kept for this tab); it lives in its own NN-name.js + .css
 *   4. SWITCH  the row of numbers that compares them, on localhost only
 *
 * A layout calls PG.layout(function (m, stage) { … }) and builds into `stage`.
 */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  var LAYOUTS = ['tree', 'drawer', 'timetable', 'plates', 'paperback', 'handscroll', 'fiche', 'slides', 'receipt', 'typewriter'];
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
    media.removeAttribute('loading');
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

  function model() {
    var main = doc.querySelector('main'), content = main.querySelector('.entry-content'), list = doc.querySelector('ul.wp-block-post-template');
    var h1 = [].filter.call(doc.querySelectorAll('main h1'), function (h) { return !h.closest('.entry-content'); })[0];
    var m = { title: '', date: '', sections: [], pages: [], lede: null, archive: !!list, site: 'crappy-action-figure.org' };

    // the folders: the site's own menu (content/_data/menu.json), already in the page
    m.nav = [].map.call(doc.querySelectorAll('.mega-menu-item-has-children'), function (li) {
      return { name: text(li.querySelector('a')).toLowerCase(), items: [].map.call(li.querySelectorAll('.mega-sub-menu a'), function (a) {
        return { name: text(a), href: a.getAttribute('href'), here: here(a.getAttribute('href')) };
      }) };
    });
    var cat = main.querySelector('.taxonomy-category a'), time = main.querySelector('time'), catHref = !list && cat && cat.getAttribute('href');
    m.nav.forEach(function (f) { f.items.forEach(function (i) {
      if (i.here) { m.folder = f; m.leaf = i; } else if (catHref && i.href === catHref) { m.folder = f; m.shelf = i; }
    }); });
    if (!m.leaf && !m.folder) m.folder = null;
    m.title = (m.leaf && m.leaf.name) || text(h1) || text(content && content.querySelector('h1, h2'));

    if (list) {
      if (!m.leaf && cat && h1) m.title = text(h1);
      var cover = doc.querySelector('.wp-site-blocks .wp-block-cover'), blurb = cover && cover.closest('.wp-block-columns') && cover.closest('.wp-block-columns').nextElementSibling;
      var p = blurb && !blurb.contains(list) && blurb.tagName !== 'MAIN' && blurb.querySelector('p');
      if (p && text(p)) { m.lede = clean(p); m.lede.className = 'flat'; }
      m.sections = [].map.call(list.children, function (li) {
        var a = li.querySelector('h2 a'), t = li.querySelector('time'), img = li.querySelector('img'), ex = li.querySelector('.wp-block-post-excerpt p'), s = { title: text(a), href: a.getAttribute('href'), date: t ? text(t) : '', blocks: [] };
        if (img) s.blocks.push(figure(img));
        var x = text(ex).replace(/[.…\s]+$/, '');
        if (x && !same(x, s.title) && !/^There is no excerpt/.test(x)) s.blocks.push({ type: 'p', el: el('p', '', [x + '… ', link('read', s.href)]) });
        return s;
      });
      [].forEach.call(doc.querySelectorAll('.wp-block-query-pagination a'), function (a) { m.pages.push({ name: text(a), href: a.getAttribute('href') }); });
    } else {
      m.date = time ? text(time) : '';
      if (content) m.sections = read(content, m.title);
    }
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
      m.folder.items.forEach(function (i) { var a = link(i.name, i.href); if (i.here) a.setAttribute('aria-current', 'page'); ul.appendChild(el('li', '', a)); });
      var box = el('span', 'pg-dir', [b, '/', ul]);
      b.addEventListener('click', function (e) { e.stopPropagation(); b.setAttribute('aria-expanded', box.classList.toggle('on')); });
      doc.addEventListener('click', function (e) { if (!ul.contains(e.target)) { box.classList.remove('on'); b.setAttribute('aria-expanded', 'false'); } });
      doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') { box.classList.remove('on'); b.setAttribute('aria-expanded', 'false'); } });
      nav.appendChild(box);
      if (m.shelf) { nav.appendChild(link(m.shelf.name, m.shelf.href)); nav.appendChild(doc.createTextNode('/')); }
    }
    nav.appendChild(el('span', 'pg-leaf', m.title));
    return nav;
  }

  // where to go from here: the rest of the folder
  function onward(m) {
    var p = el('p', 'pg-on'), items = [];
    m.pages.forEach(function (i) { items.push(i); });
    if (m.shelf) items.push({ name: 'back to ' + m.shelf.name, href: m.shelf.href });
    else if (m.folder) { var f = m.folder.items, k = f.indexOf(m.leaf); items = items.concat(f.slice(k + 1), f.slice(0, k)); }
    items.forEach(function (i, n) { if (n) p.appendChild(doc.createTextNode('  ')); p.appendChild(link(i.name, i.href)); });
    return p;
  }
  function next(m) {
    if (m.shelf || !m.folder) return m.shelf || { name: m.site, href: '/' };
    var f = m.folder.items.filter(function (i) { return !/^https?:|\.pdf$/.test(i.href); }), k = f.indexOf(m.leaf);
    return f.length > 1 ? f[(k + 1) % f.length] : { name: m.site, href: '/' };
  }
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
    var q = /[?&]page=(\d+)/.exec(location.search), n = q && +q[1];
    try { if (n) sessionStorage.setItem('pg', n); else n = +sessionStorage.getItem('pg'); } catch (e) {}
    return n >= 1 && n <= LAYOUTS.length ? n : 1;
  }
  var n = pick(), name = LAYOUTS[n - 1], me = doc.getElementById('design-page-js'), base = me ? me.src.replace(/[^\/]*$/, '') : '/design/page/';
  var m = null;

  window.PG = {
    el: el, link: link, text: text, path: path, onward: onward, next: next, heading: heading, fill: fill, ready: ready, clock: clock,
    reduced: !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches),
    layout: function (fn) {
      var old = doc.querySelector('.wp-site-blocks'), skip = doc.querySelector('.skip-link'), stage = el('div', 'pg pg-' + name);
      try {
        m = model();
        doc.title = m.title + ' — Shih Kang Chiu 裘世綱';
        doc.body.insertBefore(stage, old);
        fn(m, stage);
        old.remove(); if (skip) skip.remove();
      } catch (err) { stage.remove(); if (window.console) console.error(err); }
      root.classList.remove('pg-wait');
      window.dispatchEvent(new Event('resize'));
    }
  };

  var css = el('link'); css.rel = 'stylesheet'; css.href = base + ('0' + n).slice(-2) + '-' + name + '.css';
  css.onload = css.onerror = function () { var s = el('script'); s.src = base + ('0' + n).slice(-2) + '-' + name + '.js'; doc.head.appendChild(s); };
  doc.head.appendChild(css);

  /* --------------------------------------------------------------- 4. SWITCH */

  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) {
    var row = el('nav', 'pg-switch'); row.setAttribute('aria-label', 'Layouts (localhost only)');
    row.appendChild(el('span', '', name + ' '));
    LAYOUTS.forEach(function (l, i) { var a = link(String(i + 1), '?page=' + (i + 1)); a.title = l; if (i + 1 === n) a.setAttribute('aria-current', 'true'); row.appendChild(a); });
    doc.body.appendChild(row);
    doc.addEventListener('keydown', function (e) {
      if (e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA/.test(e.target.tagName)) return;
      if (e.key === '[' || e.key === ']') location.search = '?page=' + ((n - 1 + (e.key === ']' ? 1 : LAYOUTS.length - 1)) % LAYOUTS.length + 1);
    });
  }
})();
