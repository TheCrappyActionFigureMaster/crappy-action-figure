/* toys.js — small interactions and other layouts for the home page, under review, to stand beside the snake. Only
 * `npm start` loads this file (home.njk): the site itself does not. Each load draws one play at random: the snake or
 * one of the toys (with a toy on, the snake is off). ?toy=N fixes toy N (0: the snake), ?layout=N layout N (0 is none,
 * the page as it is). The rows in the bottom right corner flip through them, and so do the keys [ ] (toys) and { }
 * (layouts).
 *
 * A layout is layouts/N-name.css + layouts/N-name.js; <html> gets the class layout-name. It moves the page's own
 * parts with CSS and never replaces them; its script may only add decoration. Where it fits one screen with nothing
 * to scroll it says so with `--one-screen: 1` on :root, and h.wide() reads that.
 *
 * A toy is toys/N-name.js + toys/N-name.css. While it is on, <html> has the class toy-name. Its script is one call,
 * HOME.toy(function (h) { … }), with
 *   h.el(tag, cls, kids)   an element; kids: a string, a node, or an array of them
 *   h.$ h.$$               querySelector, and querySelectorAll as an array
 *   h.main h.say h.face h.img h.line h.tree h.foot h.guest      the page's parts
 *   h.entries              the pages of the tree: { li, a, dir, title, url, modified, time, bytes, locked, external }
 *   h.reduced h.coarse     prefers-reduced-motion; a touch device
 *   h.wide()               does the page fit one screen, with nothing to scroll (the layout says)
 *   h.layout               the layout's name, '' for the page as it is
 *   h.under                an empty line of 11px mono right under the snake's arrows: where a toy puts its few characters
 *   h.snake(fn)            fn(true) just BEFORE the snake starts (put the page back: it measures it next), fn(false)
 *                          when its game is over;  h.snaking()  is it running now
 *   h.store(key[, value])  JSON in localStorage, under the toy's name
 *   h.blank(e)             was this click/press on bare paper (not a link, control, the photo, or a letter)
 *   h.raster(o)            the page as it stands now, drawn on a new canvas (see raster() below): for toys that turn the
 *                          whole page into one thing (a copy, a print, a fold). o: { box, scale, roots, skip }
 */
(function () {
  'use strict';
  var TOYS = ['glow', 'loose-cursor', 'copier'],   // kept from round 3 (2026-12-20); the other 27 were dropped
    LAYOUTS = [];                                         // layouts were tried in round 2 and dropped (2026-12-20)
  var doc = document, root = doc.documentElement, $ = function (s) { return doc.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(doc.querySelectorAll(s)); };
  function el(tag, cls, kids) {
    var n = doc.createElement(tag); if (cls) n.className = cls; if (tag === 'button') n.type = 'button';
    [].concat(kids == null ? [] : kids).forEach(function (k) { if (k != null) n.appendChild(k.nodeType ? k : doc.createTextNode(k)); }); return n;
  }
  // raster({ box, scale, roots, skip }): the page drawn on a canvas, as it stands, in DOM order: the paper white; each
  // element's background colour and its solid/dashed/dotted borders; pictures and canvases; every letter in its own font
  // and colour where it stands (a ::before/::after with quoted content too, at the start/end of its box); the tree's
  // twigs (drawn by CSS pseudo-elements, as home.css draws them). box: {x, y, w, h} in CSS px of the window (default the
  // window); scale: device px per CSS px (default devicePixelRatio); roots: what to draw (default [main]); skip: a
  // selector for what not to draw (e.g. a toy's own overlay). Not drawn: other pseudo-element boxes, masks (the snake's
  // bites), transforms of the letters themselves, opacity.
  function raster(o) {
    o = o || {}; var box = o.box || { x: 0, y: 0, w: innerWidth, h: innerHeight }, k = o.scale || devicePixelRatio || 1;
    var c = el('canvas'), g = c.getContext('2d'), r = doc.createRange(); c.width = Math.max(1, Math.round(box.w * k)); c.height = Math.max(1, Math.round(box.h * k));
    g.scale(k, k); g.translate(-box.x, -box.y); g.fillStyle = '#fff'; g.fillRect(box.x, box.y, box.w, box.h);
    var on = function (b) { return b.right > box.x && b.left < box.x + box.w && b.bottom > box.y && b.top < box.y + box.h; };
    var font = function (css) { return css.fontStyle + ' ' + css.fontWeight + ' ' + css.fontSize + ' ' + css.fontFamily; };
    function edges(b, css) {
      [['Top', b.left, b.top, b.width, 0], ['Bottom', b.left, b.bottom, b.width, 0], ['Left', b.left, b.top, 0, b.height], ['Right', b.right, b.top, 0, b.height]].forEach(function (e) {
        var w = parseFloat(css['border' + e[0] + 'Width']), st = css['border' + e[0] + 'Style']; if (!w || st === 'none' || st === 'hidden') return;
        g.strokeStyle = css['border' + e[0] + 'Color']; g.lineWidth = w; g.setLineDash(st === 'dashed' ? [3 * w, 3 * w] : st === 'dotted' ? [w, w] : []);
        var x = e[0] === 'Right' ? e[1] - w / 2 : e[0] === 'Left' ? e[1] + w / 2 : e[1], y = e[0] === 'Bottom' ? e[2] - w / 2 : e[0] === 'Top' ? e[2] + w / 2 : e[2];
        g.beginPath(); g.moveTo(x, y); g.lineTo(x + e[3], y + e[4]); g.stroke();
      }); g.setLineDash([]);
    }
    function pseudo(n, which, b) {                         // a quoted ::before at the start of the content box, an ::after at its end
      var css = getComputedStyle(n, which), own = getComputedStyle(n), m = /^"(.*)"$/.exec(css.content); if (!m || !m[1]) return;
      var px = function (k) { return parseFloat(own[k]) || 0; }; g.font = font(css); g.fillStyle = css.color; g.textBaseline = 'alphabetic';
      var up = g.measureText('x').fontBoundingBoxAscent, y = b.top + px('borderTopWidth') + px('paddingTop') + (parseFloat(own.lineHeight) ? (parseFloat(own.lineHeight) - parseFloat(css.fontSize) * 1.15) / 2 : 0);
      g.fillText(m[1], which === '::before' ? b.left + px('borderLeftWidth') + px('paddingLeft') : b.right - px('borderRightWidth') - px('paddingRight') - g.measureText(m[1]).width, y + up);
    }
    function walk(n) {
      if (o.skip && n.matches(o.skip)) return;
      var css = getComputedStyle(n); if (css.display === 'none') return;
      var shown = css.visibility === 'visible', rs = Array.prototype.slice.call(n.getClientRects()).filter(on);
      if (shown && rs.length) {
        if (!/rgba\(0, 0, 0, 0\)|transparent/.test(css.backgroundColor)) { g.fillStyle = css.backgroundColor; rs.forEach(function (b) { g.fillRect(b.left, b.top, b.width, b.height); }); }
        rs.forEach(function (b) { edges(b, css); });
        if (/^(IMG|CANVAS)$/.test(n.tagName) && (n.tagName === 'CANVAS' || (n.complete && n.naturalWidth))) try { var b0 = n.getBoundingClientRect(); g.drawImage(n, b0.left, b0.top, b0.width, b0.height); } catch (e) {}
        if (n.tagName === 'LI' && n.closest('.tree') && !n.closest('details:not([open]) > :not(summary)')) {      // the twigs: home.css, "the tree"
          var b1 = n.getBoundingClientRect(), em = parseFloat(css.fontSize), x = Math.round(b1.left), y = Math.round(b1.top), t = Math.round(b1.top + em * 0.7);
          g.fillStyle = '#0a0a0a'; g.fillRect(x, y, 1, (n.nextElementSibling ? Math.round(b1.bottom) : t + 1) - y); g.fillRect(x, t, Math.round(em), 1);
        }
        if (/^(INPUT|TEXTAREA)$/.test(n.tagName) && n.type !== 'hidden' && (n.value || n.placeholder)) {          // what is typed, or the grey hint
          var bi = rs[0], ph = !n.value; g.font = font(css); g.textBaseline = 'middle'; g.fillStyle = ph ? getComputedStyle(n, '::placeholder').color : css.color;
          g.save(); g.beginPath(); g.rect(bi.left, bi.top, bi.width, bi.height); g.clip(); g.fillText(n.value || n.placeholder, bi.left + parseFloat(css.paddingLeft) + parseFloat(css.borderLeftWidth), bi.top + bi.height / 2); g.restore();
        }
        pseudo(n, '::before', rs[0]);
      }
      var clip = css.overflow !== 'visible' && rs.length;  // a box that scrolls or clips: its children only inside it
      if (clip) { var bc = n.getBoundingClientRect(), bl = parseFloat(css.borderLeftWidth), bt = parseFloat(css.borderTopWidth); g.save(); g.beginPath(); g.rect(bc.left + bl, bc.top + bt, n.clientWidth, n.clientHeight); g.clip(); }
      for (var ch = n.firstChild; ch; ch = ch.nextSibling) {
        if (ch.nodeType === 1) walk(ch);
        else if (ch.nodeType === 3 && shown && ch.data.trim()) {
          g.font = font(css); g.fillStyle = css.color; g.textBaseline = 'alphabetic';
          var up = g.measureText('x').fontBoundingBoxAscent, i = 0;
          Array.from(ch.data).forEach(function (s) { r.setStart(ch, i); r.setEnd(ch, i += s.length); var q = r.getClientRects()[0]; if (q && q.width && s.trim() && on(q)) g.fillText(s, q.left, q.top + up); });
        }
      }
      if (clip) g.restore();
      if (shown && rs.length) pseudo(n, '::after', rs[rs.length - 1]);
    }
    (o.roots || [doc.querySelector('main')]).forEach(function (n) { if (n) walk(n); });
    return c;
  }
  window.HOME = { raster: raster };

  function pick(key, list) {                                // ?key=N; without it a new draw on every load. 0: none (the snake)
    var q = new RegExp('[?&]' + key + '=(\\d+)').exec(location.search), k = q ? +q[1] : Math.floor(Math.random() * (list.length + 1));
    return k >= 1 && k <= list.length ? k : 0;
  }
  var n = pick('toy', TOYS), name = n ? TOYS[n - 1] : '', m = pick('layout', LAYOUTS), layout = m ? LAYOUTS[m - 1] : '';
  // One play a visit: the snake, or one of the toys. With a toy on, the snake's four arrows are hidden (their place under
  // the photo is kept, so nothing moves) and the arrow keys are only keys again.
  if (n) {
    addEventListener('keydown', function (e) { if (/^Arrow/.test(e.key)) e.stopImmediatePropagation(); }, true);   // before snake.js hears it (on document)
    doc.head.appendChild(el('style', '', 'html.toy-on .line > button { visibility: hidden; }'));
    root.classList.add('toy-on');
  }

  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) {           // the rows: which is on, and the others
    var css = el('style', '', '.toy-switch { position: fixed; right: 6px; bottom: 4px; z-index: 90; font: 11px/16px "Courier New", Courier, monospace; color: #767676; white-space: pre; text-align: right; background: #fff; }' +
      ' .toy-switch a { padding: 0 3px; } .toy-switch a[aria-current] { background: #0a0a0a; color: #fff; } .blocks .toy-switch { visibility: hidden; }');
    var nav = el('nav', 'toy-switch');
    [['layout', LAYOUTS, m, layout], ['toy', TOYS, n, name]].filter(function (r) { return r[1].length; }).forEach(function (r) {
      var row = el('div', '', r[0] + ' ' + (r[3] || (r[0] === 'toy' ? 'snake' : 'none')) + '  ');
      [''].concat(r[1]).forEach(function (t, i) { var a = el('a', '', String(i)); a.href = '?' + r[0] + '=' + i; a.title = t || (r[0] === 'toy' ? 'the snake' : 'none: the page as it is'); if (i === r[2]) a.setAttribute('aria-current', 'true'); row.appendChild(a); });
      nav.appendChild(row);
    });
    doc.head.appendChild(css); doc.body.appendChild(nav);
    doc.addEventListener('keydown', function (e) {
      var k = { '[': -1, ']': 1, '{': -1, '}': 1 }[e.key];
      if (!k || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.target.isContentEditable) return;
      var lay = e.key === '{' || e.key === '}', list = lay ? LAYOUTS : TOYS, at = lay ? m : n;
      e.preventDefault(); e.stopImmediatePropagation(); location.search = '?' + (lay ? 'layout' : 'toy') + '=' + (at + k + list.length + 1) % (list.length + 1);
    }, true);
  }
  doc.head.appendChild(el('style', '', '@media (min-width: 900px) and (min-height: 540px) { html:not([class*="layout-"]) { --one-screen: 1; } }'));
  function load(file, done) {                              // its CSS, then its script
    var link = el('link'), js = el('script'); link.rel = 'stylesheet'; link.href = file + '.css'; js.src = file + '.js';
    js.onload = js.onerror = done || null; link.onload = link.onerror = function () { doc.head.appendChild(js); }; doc.head.appendChild(link);
  }
  if (layout) root.classList.add('layout-' + layout);
  var then = function () { if (n) toy(); };
  if (layout) load('/design/home/layouts/' + m + '-' + layout, then); else then();
  function toy() {
    var tree = $('.tree'), entries = $$('.tree ul ul li').map(function (li) {
      var a = li.querySelector('a'), m = li.dataset.m || '';
      return { li: li, a: a, dir: li.parentNode.closest('li').querySelector('summary').firstChild.textContent.replace('/', '').trim(), title: a.textContent, url: a.getAttribute('href'), modified: m,
        time: m ? Date.parse(m.length < 11 ? m : m + ':00') : null, bytes: +li.dataset.b || 0, locked: !!li.querySelector('small'), external: a.target === '_blank' };
    });
    // The snake starts on an arrow key or on one of its four buttons. Toys hear of it first (capture), while the page
    // is still theirs to put back; the end of a game is seen in the class that snake.js takes off <html>.
    var watchers = [], told = false, line = $('.line');
    function tell(on) { if (on === told) return; told = on; watchers.forEach(function (fn) { fn(on); }); }
    function soon() { tell(true); setTimeout(function () { if (!root.classList.contains('blocks')) tell(false); }, 400); }   // it did not start after all
    addEventListener('keydown', function (e) {
      if (/^Arrow/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey && !e.repeat && !/INPUT|TEXTAREA/.test(e.target.tagName) && !root.classList.contains('blocks')) soon();
    }, true);
    if (line) line.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b && /^Snake/.test(b.getAttribute('aria-label') || '') && !root.classList.contains('blocks')) soon(); }, true);
    new MutationObserver(function () { tell(root.classList.contains('blocks')); }).observe(root, { attributes: true, attributeFilter: ['class'] });
    var under = el('div', 'toy-under'); if (line) line.appendChild(under);
    doc.head.appendChild(el('style', '', '.toy-under { position: absolute; top: 100%; left: 50%; transform: translateX(-50%); margin-top: 2px; width: max-content; max-width: 92vw; font: 0.6875rem/16px var(--mono); white-space: pre; text-align: center; }' +
      ' .toy-under:empty { display: none; } .blocks .toy-under { visibility: hidden; }'));
    var h = {
      name: name, el: el, $: $, $$: $$, main: $('main'), say: $('.say'), face: $('.face'), img: $('.face img'), line: line, under: under, tree: tree, foot: $('footer'), guest: $('.guest'), entries: entries,
      reduced: matchMedia('(prefers-reduced-motion: reduce)').matches, coarse: matchMedia('(pointer: coarse)').matches,
      wide: function () { return getComputedStyle(root).getPropertyValue('--one-screen').trim() === '1'; }, layout: layout,
      snake: function (fn) { watchers.push(fn); }, snaking: function () { return root.classList.contains('blocks'); },
      raster: raster, blank: blank,
      store: function (key, value) {
        try { if (arguments.length > 1) { if (value == null) localStorage.removeItem('toy:' + name + ':' + key); else localStorage.setItem('toy:' + name + ':' + key, JSON.stringify(value)); return value; }
          var v = localStorage.getItem('toy:' + name + ':' + key); return v == null ? null : JSON.parse(v); } catch (e) { return arguments.length > 1 ? value : null; }
      }
    };
    // A press or click on bare paper: not on a link, a control, the photo, a row of the tree, the guestbook or the
    // review rows, and not on a letter or in the gap between two words of a line.
    function blank(e) {
      var t = e.target, x = e.clientX, y = e.clientY, r, n, i, a, b;
      if (!t || !t.closest || t.closest('a, button, input, textarea, select, label, summary, [contenteditable], [tabindex], img, .tree li, .guest, .toy-switch')) return false;
      r = doc.caretRangeFromPoint ? doc.caretRangeFromPoint(x, y) : null;
      if (!r || (n = r.startContainer).nodeType !== 3) return true;
      function box(k) { if (k < 0 || k >= n.length) return null; var g = doc.createRange(); g.setStart(n, k); g.setEnd(n, k + 1); return g.getBoundingClientRect(); }
      function ink(k) { return k >= 0 && k < n.length && /\S/.test(n.data[k]); }
      for (i = r.startOffset - 1; i <= r.startOffset; i++) {
        if (!ink(i)) continue; b = box(i);
        if (x >= b.left - 1 && x <= b.right + 1 && y >= b.top && y <= b.bottom) return false;   // on a letter
      }
      for (a = r.startOffset - 1; a >= 0 && !ink(a); a--);                                     // the letters either side of a gap
      for (i = r.startOffset; i < n.length && !ink(i); i++);
      if (a >= 0 && i < n.length) { var p = box(a), q = box(i);
        if (Math.abs(p.top - q.top) < 2 && x >= p.left && x <= q.right && y >= p.top && y <= p.bottom) return false;   // a space within a line
      }
      return true;
    }
    root.classList.add('toy-' + name);
    window.HOME.toy = function (fn) { fn(h); };
    load('/design/home/toys/' + n + '-' + name);
  }
})();
