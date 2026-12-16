/* crappy-action-figure.org — design 11, "one screen"
 *
 * Runs on every page: the hand-written home page, the WordPress pages, the password
 * lock screen (and again inside the unlocked document) and the 404.
 *
 *   1. NAV     one list of links: a one-line masthead on inner pages
 *   2. BAR     the line at the bottom of every page: the player (play.js) and the page turner (pages.js)
 *   3. PAGES   small repairs to the WordPress markup (a real <h1>, sort headers on archives)
 *   4. RUBBER  big type stretches like taffy, tears if you insist, and the page feels it
 *   5. the other files: pages.js, strings.js, sort.js, play.js (which loads one of four play-*.js)
 *
 * Vanilla, no dependencies, nothing here may throw.
 */
(function () {
  'use strict';

  var doc = document, root = doc.documentElement, body = doc.body;
  if (!body || root.classList.contains('rb-js')) return;
  root.classList.add('rb-js');

  var REDUCED = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var HOME = body.classList.contains('rb-home');
  var LOCK = body.classList.contains('cafo-protected');

  function el(tag, cls, text) {
    var e = doc.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }

  /* What the five files share: a few helpers and a tiny event bus.
       'layout'  the page turner has laid the columns out again (strings.js redraws headlines)
       'reflow'  something changed the size of things (pages.js lays out again)                 */
  var listeners = {};
  var RB = window.RB = {
    el: el, clamp: clamp, reduced: REDUCED, home: HOME,
    on: function (name, fn) { (listeners[name] = listeners[name] || []).push(fn); },
    emit: function (name, arg) {
      (listeners[name] || []).forEach(function (fn) { try { fn(arg); } catch (e) { if (window.console) console.warn(name, e); } });
    },
    grabbing: function () { return !!(press && press.drag); }
  };

  /* -------------------------------------------------------------- 0. VARIANTS
     Design alternatives under review. ?read=… chooses the layout of inner pages, ?ix=… the home index;
     the choice is kept for this tab. On localhost a small switcher shows them all. Once one is chosen,
     the others (and this section) go. */

  var VARIANTS = {
    read: [['side', 'current: side column'], ['a', 'A · one column'], ['b', 'B · narrow margin'], ['c', 'C · plain document']],
    ix:   [['ledger', 'current: ledger'], ['path', 'paths'], ['tree', 'tree'], ['cols', 'columns']]
  };
  function variant(key) {
    var names = VARIANTS[key].map(function (v) { return v[0]; }), m = new RegExp('[?&]' + key + '=([a-z]+)').exec(location.search), v = null;
    if (m && names.indexOf(m[1]) >= 0) { v = m[1]; try { sessionStorage.setItem('rb-' + key, v); } catch (e) {} }
    if (!v) { try { v = sessionStorage.getItem('rb-' + key); } catch (e) {} }
    return names.indexOf(v) >= 0 ? v : names[0];
  }
  root.setAttribute('data-read', variant('read'));
  root.setAttribute('data-ix', variant('ix'));

  function switcher() {
    if (!/^(localhost|127\.0\.0\.1)$/.test(location.hostname) || LOCK) return;
    var box = el('div', 'rb-variants');
    box.setAttribute('aria-label', 'Design variants (localhost only)');
    [['read', 'page'], ['ix', 'index']].forEach(function (k) {
      var row = el('p'), now = root.getAttribute('data-' + k[0]);
      row.appendChild(el('b', '', k[1] + ' '));
      VARIANTS[k[0]].forEach(function (v) {
        var a = el('a', v[0] === now ? 'rb-on' : '', v[0]);
        a.title = v[1];
        a.href = location.pathname + '?' + k[0] + '=' + v[0];
        row.appendChild(a);
      });
      box.appendChild(row);
    });
    body.appendChild(box);
  }

  /* ------------------------------------------------------------------ 1. NAV */

  var ABOUT = '/about/';
  var NAV = [
    ['Project', [
      ['GazeNoter', '/gazenoter/'], ['transPAF', '/transpaf/'], ['Haptic Revolver', '/haptic-revolver/'],
      ['Free Person', '/free-person/'], ['Linux ricing', '/linux-ricing/']]],
    ['Game', [
      ['Eyes Wide Shut', '/eyeswideshut/'], ['MidJournalist', '/midjournalist/']]],
    ['Blog', [
      ['crappy action figures', '/category/crappy-action-figure/'], ['random', '/random/'],
      ['techy', '/category/tech/'], ['weird games', '/category/weird-game/'],
      ['virtual settlements', '/category/virtual-settlement/']]],
    ['Publication', [
      ['GazeNoter, CHI ’25', 'https://dl.acm.org/doi/10.1145/3706598.3714294'],
      ['transPAF, CHI ’23', 'https://dl.acm.org/doi/abs/10.1145/3544548.3581092']]],
    ['About', [
      ['About', ABOUT], ['CV (English)', '/media/2026/02/General_CV-1.pdf'],
      ['CV (中文)', '/media/2026/02/General_CV__Chinese_-1.pdf']]]
  ];

  function samePath(href) {
    try { return decodeURI(href) === decodeURI(location.pathname); } catch (e) { return false; }
  }

  var hereLabel = '';   // nav label of the current page, if it is in the nav

  function buildMasthead() {
    var head = el('header', 'rb-mast');

    var id = el('p', 'rb-mast-id');
    var home = el('a', '', 'Shih Kang Chiu 裘世綱');
    home.href = '/';
    id.appendChild(home);
    head.appendChild(id);

    // Phones fold the index behind one word; on wide screens CSS keeps the five groups in the line.
    var toggle = el('button', 'rb-mast-toggle', 'Index');
    toggle.type = 'button';
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-controls', 'rb-index');
    head.appendChild(toggle);

    var nav = el('nav', 'rb-index');
    nav.id = 'rb-index';
    nav.setAttribute('aria-label', 'Site');
    NAV.forEach(function (group) {
      var box = el('div', 'rb-group'), label = el('p'), btn = el('button', '', group[0]);
      btn.type = 'button';
      btn.setAttribute('aria-expanded', 'false');
      label.appendChild(btn);
      box.appendChild(label);
      var ul = el('ul');
      group[1].forEach(function (item) {
        var li = el('li'), a = el('a', '', item[0]);
        a.href = item[1];
        if (/^https?:|\.pdf$/.test(item[1])) { a.target = '_blank'; a.rel = 'noopener'; }
        if (samePath(item[1])) { a.setAttribute('aria-current', 'page'); hereLabel = item[0]; box.classList.add('rb-here'); }
        li.appendChild(a);
        ul.appendChild(li);
      });
      box.appendChild(ul);
      nav.appendChild(box);
      // hover and keyboard focus open a group through CSS; a tap needs this
      btn.addEventListener('click', function () {
        var open = !box.classList.contains('rb-on');
        Array.prototype.forEach.call(nav.querySelectorAll('.rb-on'), function (o) { o.classList.remove('rb-on'); });
        box.classList.toggle('rb-on', open);
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    });
    head.appendChild(nav);
    doc.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('.rb-group')) return;
      Array.prototype.forEach.call(nav.querySelectorAll('.rb-on'), function (o) { o.classList.remove('rb-on'); });
    });

    toggle.addEventListener('click', function () {
      var open = head.classList.toggle('rb-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.textContent = open ? 'Close' : 'Index';
    });

    body.insertBefore(head, body.firstChild);

    // the WordPress header it replaces (mascot row + mega menu row)
    var old = doc.getElementById('mega-menu-wrap-max_mega_menu_2');
    old = old && old.closest('.wp-site-blocks > .wp-block-columns');
    if (old) {
      old.classList.add('rb-old');
      var row = old.previousElementSibling;
      if (row && row.querySelector('img[src*="/assets/images/logo"]')) row.classList.add('rb-old');
    }
  }

  /* ------------------------------------------------------------------ 2. BAR
     One line at the bottom of every page, like the transport of a player:

        [play] ----------------[] 20:26 / 20:26        status        <-  2 / 7  ->

     The left half belongs to play.js: a play button and a timeline that, on every page, turn out to be
     something else (see play.js). The right half belongs to pages.js (nothing on this site scrolls; long
     pages are turned). This file only builds it. */

  var statusSlots = {}, statusEl = null;
  // Whoever has something to say fills a slot; the most urgent non-empty slot is shown.
  RB.status = function (slot, node) {
    statusSlots[slot] = node;
    if (!statusEl) return;
    var show = statusSlots.play || statusSlots.sort || statusSlots.copy || null;
    statusEl.textContent = '';
    if (show) statusEl.appendChild(typeof show === 'string' ? doc.createTextNode(show) : show);
  };

  function buildBar() {
    var bar = el('footer', 'rb-bar');
    bar.innerHTML =
      '<div class="rb-era rb-player">' +
        '<button type="button" class="rb-play" aria-label="Play"><i></i></button>' +
        '<div class="rb-seek" role="slider" tabindex="0" aria-label="Timeline" ' +
             'aria-valuemin="0" aria-valuemax="100" aria-valuenow="100"><i class="rb-track"></i><i class="rb-fill"></i><i class="rb-knob"></i></div>' +
        '<output class="rb-clock">20:26<span> / 20:26</span></output>' +
      '</div>' +
      '<p class="rb-status" role="status"></p>' +
      '<nav class="rb-pager" aria-label="Pages" hidden>' +
        '<button type="button" class="rb-prev" aria-label="Previous page">\u2190</button>' +
        '<span class="rb-count"><b>1</b> / 1</span>' +
        '<button type="button" class="rb-next" aria-label="Next page">\u2192</button>' +
      '</nav>';
    body.appendChild(bar);
    statusEl = bar.querySelector('.rb-status');
    RB.bar = bar;
    if (!HOME) RB.status('copy', 'Copyright \u00a9 Shih Kang Chiu');   // the home page says it itself
  }

  /* ---------------------------------------------------------------- 3. PAGES */

  var WIDE = /[⺀-⿿぀-ヿ㐀-鿿豈-﫿]/;        // ideographs, kana
  var FULL = /[　-〿＀-￯]/;                                    // full-width punctuation
  var OPEN = /[（「『【〈《(\[]/;

  /* Break a whitespace-free token into "words" that may each stretch as one piece.
     A word ends where the script changes (Latin <-> CJK) and before an opening bracket; CJK runs are cut
     into threes (never leaving one character alone) so a long Chinese heading can still wrap. Closing
     punctuation stays with what it closes. */
  function chunks(token) {
    var out = [], cur = '', kind = 0, run = 0, chars = Array.from(token);   // kind: 0 nothing yet, 1 Latin, 2 CJK
    chars.forEach(function (ch, i) {
      var wide = WIDE.test(ch), open = OPEN.test(ch),
          punct = !open && (FULL.test(ch) || /[.,;:!?)\]’”]/.test(ch)),
          k = wide ? 2 : 1;
      var cut = cur && !punct && !OPEN.test(cur.slice(-1)) &&
                (open || (kind && k !== kind) || (wide && run >= 3 && WIDE.test(chars[i + 1] || '')));
      if (cut) { out.push(cur); cur = ''; kind = 0; run = 0; }
      cur += ch;
      if (!punct && !open) { kind = k; if (wide) run++; }
    });
    if (cur) out.push(cur);
    return out;
  }

  // Rough width of a string in em, for a bold grotesque: good enough to size a headline before it is laid out.
  function ems(s) {
    var n = 0;
    Array.from(s).forEach(function (ch) {
      n += (WIDE.test(ch) || FULL.test(ch)) ? 1 : /[iljtfr.,:;'|!()’ ]/.test(ch) ? 0.34 : /[mwMW]/.test(ch) ? 0.9 : /[A-Z0-9]/.test(ch) ? 0.68 : 0.57;
    });
    return n;
  }

  /* One enormous headline per page. Here it is only measured (the longest word and the whole title, in
     em); pages.js sizes it to the column once it knows how wide and how tall a page is, and strings.js
     then redraws it as strings. */
  function fitHeadline(h1) {
    // "裘世綱（Shih Kang Chiu）": a full-width bracket against Latin letters brings half an em of air with it
    // and looks like a typo at this size. Same bracket, half-width, with the space on the outside.
    var walker = doc.createTreeWalker(h1, NodeFilter.SHOW_TEXT, null), node;
    while ((node = walker.nextNode())) {
      node.nodeValue = node.nodeValue.replace(/\s*（(?=[A-Za-z])/g, ' (').replace(/([A-Za-z])）\s*/g, '$1) ');
    }
    var text = h1.textContent.replace(/\s+/g, ' ').trim();
    if (!text) return;
    var longest = 0.5;
    text.split(' ').forEach(function (tok) {
      chunks(tok).forEach(function (c) { longest = Math.max(longest, ems(c)); });
    });
    h1.rbLongest = longest;
    h1.rbTotal = ems(text);
    h1.classList.add('rb-title');
  }

  function repairPage() {
    var main = doc.querySelector('.wp-site-blocks main') || doc.querySelector('main');
    var h1 = [].filter.call(doc.querySelectorAll('h1'), function (h) { return !h.closest('.entry-content'); })[0];

    // Project and game pages have no <h1> of their own (an <h1> inside the article is just a big section
    // heading): their title is the nav label, often repeated as the first <h2>.
    if (!h1 && main) {
      var content = main.querySelector('.entry-content') || main;
      var first = content.querySelector('h2');
      var title = hereLabel || (first && first.textContent.trim());
      if (title) {
        h1 = el('h1', '', title);
        main.insertBefore(h1, main.firstChild);
        var same = function (n) { return n && n.textContent.trim().toLowerCase() === title.toLowerCase(); };
        var only = content.children.length === 1 ? content.firstElementChild : null;
        if (same(only)) only.classList.add('rb-dup');
      }
    }
    // Posts often open with a heading that only repeats the headline. Once is enough.
    if (h1 && main) {
      var lead = (main.querySelector('.entry-content') || main).querySelector('h2, h3');
      var norm = function (n) { return n.textContent.replace(/\s+/g, ' ').trim().toLowerCase(); };
      if (lead && lead !== h1 && norm(lead) === norm(h1)) lead.classList.add('rb-dup');
    }
    if (h1) fitHeadline(h1);

    // Archives: the category blurb ("Yes, I DO write technical blogs.") reads better right under the headline.
    var query = doc.querySelector('h1.wp-block-query-title');
    if (query) {
      var cover = doc.querySelector('.wp-site-blocks > .wp-block-columns .wp-block-cover');
      var blurb = cover && cover.closest('.wp-block-columns').nextElementSibling;
      var p = blurb && blurb.matches('.wp-block-columns') && blurb.querySelector('p');
      if (p && p.textContent.trim()) {
        p.className = 'rb-lede';
        query.parentNode.insertBefore(p, query.nextSibling);
      }
    }

    // A few tag and author archives were exported without their posts. Say so instead of saying nothing.
    if (query && main && !main.querySelector('.wp-block-post')) {
      var none = el('p', 'rb-none', 'Nothing is filed here. 這裡沒有文章。');
      main.appendChild(none);
    }

    // Archives are a ledger, and a ledger can be sorted: two words above the list (sort.js makes them work).
    var list = doc.querySelector('ul.wp-block-post-template');
    if (query && list && list.children.length > 1) {
      var sorter = el('p', 'rb-sorthead');
      sorter.setAttribute('data-sort-for', 'posts');
      sorter.innerHTML = '<span>Sort by</span> <button type="button" data-col="M">Date</button> <button type="button" data-col="N">Title</button>';
      list.parentNode.insertBefore(sorter, list);
      list.setAttribute('data-sortable', 'posts');
    }

    // The WordPress footer is one line of copyright; the bar says it, so it does not need a page of its own.
    var foot = doc.querySelector('.wp-site-blocks > .wp-block-columns:last-child');
    if (foot && !foot.classList.contains('rb-old') && /copyright/i.test(foot.textContent) && foot.textContent.trim().length < 80) foot.classList.add('rb-old');
  }

  /* The password screen is headed with the site's name, which the masthead already says. It gets the one
     word a visitor needs instead (the page's <title> and everything its script touches stay as they are),
     and a wrong password is answered by a hand across its strings (strings.js). */
  function lockScreen() {
    var h1 = doc.querySelector('main.card h1'), err = doc.getElementById('err');
    if (!h1) return;
    h1.textContent = 'Locked';
    if (!err || !window.MutationObserver) return;
    new MutationObserver(function () {
      if (err.textContent.trim() && RB.strum) RB.strum();
    }).observe(err, { childList: true, characterData: true, subtree: true });
  }

  /* --------------------------------------------------------------- 4. RUBBER
   *
   * Each word is a little elastic sheet: a lattice of point masses, two rows (top and bottom edge of the
   * line) by n+1 columns (the glyph boundaries). What is simulated is the *displacement* u of every node
   * from its resting place, with linear springs
   *
   *     along the row      k/l   (softer for wide glyphs, so strain is even across "i" and "m")
   *     between the rows   KV    (lets the top edge lead the bottom one: the lean)
   *     to home            K0    (weak; mostly there so loose ends come back)
   *
   * plus damping. x and y decouple, so it is two cheap 1-D problems per row.
   *
   *   press + drag   the far end of the word is pinned; the exact point under the pointer (bilinear
   *                  coordinates f, gy inside one glyph's quad) is constrained to follow it by projecting
   *                  the four surrounding nodes — the same weights a finite element would use.
   *   release        the constraint vanishes and the lattice rings: overshoot, wobble, rest.
   *   hover          a quick pass of the cursor adds velocity to the nearby nodes: a nudge.
   *   too far        the word trembles, then tears: every glyph becomes a loose body that whips back
   *                  past where it came from, bounces off the edges of the window, and is then reeled
   *                  home on a spring of its own.
   *   either way     the page feels it: a ring of velocity spreads from the word at 1500 px/s and
   *                  every other word in its way sways.
   *
   * Drawing: glyph i sits on the quad between columns i and i+1. Its CSS matrix is the affine map that best
   * fits that quad (mean of opposite edges), thinned across the pull like real rubber (1/sqrt(stretch)).
   * At rest every transform is removed again, so the page is plain text.
   */

  var SUB = 1 / 600;      // physics step (s); the stiffest word needs < 2 ms
  var K0 = 100;           // home spring while a word is pinned and pulled: weak, the pin does the work
  var KFREE = 1000;       // home spring otherwise: a nudge stays a local dent (~5 Hz) instead of shoving the word
  var KV = 300;           // row-to-row spring
  var ZETA = 0.11;        // damping ratio of the big boing after a pull: overshoots by two thirds, rings six or seven times
  var DFREE = 9;          // air damping (1/s) for a nudge
  var DH = 18;            // damping between neighbours: kills zig-zag modes first
  var SHEAR = 0.55;       // how far top and bottom edge may part, as a fraction of the line height
  var THIN = 0.3;         // a glyph never gets thinner than this, however long
  var RESIST = 9000;      // px; the further you pull, the more the rubber wins (barely: it follows the hand)
  var GRAVITY = 2600;     // px/s^2, for torn glyphs
  var FLIGHT = 1.35;      // s a torn glyph is loose before its spring reels it in
  var WAVE = 1500;        // px/s, the speed of the shock that runs through the page
  var SLOP = 5;           // px of movement that turns a click into a drag
  var HOLD = 170;         // ms a finger must rest before a vertical drag stretches instead of scrolling
  var MAXLEN = 30;        // glyphs; longer "words" (URLs) are left alone

  var live = [], raf = 0, lastT = 0;

  function Word(node) {
    this.el = node;
    this.g = node.querySelectorAll('.rg');
    this.n = this.g.length;
    this.live = false;
    this.pin = -1;        // pinned column (-1: none)
    this.grab = null;     // {k, f, gy, x, y}: glyph, point inside it, target displacement
    this.torn = null;     // {t, b: [{x, y, vx, vy, a, va, hx, hy}]}: the glyphs as loose bodies
  }

  Word.prototype.wake = function () {
    if (this.live || !this.n) return this.live;
    var n = this.n, N = n + 1, g = this.g, i;
    var X = this.X = new Float32Array(N);                 // resting x of every column
    for (i = 0; i < n; i++) X[i] = g[i].offsetLeft;
    X[n] = g[n - 1].offsetLeft + g[n - 1].offsetWidth;
    for (i = 1; i < N; i++) if (X[i] < X[i - 1] + 1) X[i] = X[i - 1] + 1;
    this.h = this.el.offsetHeight || 1;
    var mean = this.mean = (X[n] - X[0]) / n;

    // segment lengths and node masses, in units of the mean glyph width
    var l = this.l = new Float32Array(n), m = this.m = new Float32Array(N);
    for (i = 0; i < n; i++) l[i] = Math.max((X[i + 1] - X[i]) / mean, 0.45);
    for (i = 0; i < N; i++) m[i] = Math.max(((i ? l[i - 1] : 0) + (i < n ? l[i] : 0)) / 2, 0.45);

    // Pitch. Waves run along the word at c glyphs per second: big type is heavier and slower, and the
    // quarter-wave "boing" of the whole word (c / 4n) is kept between 2.2 and 7 Hz so that every word
    // reads as rubber, neither as mud nor as a buzz.
    var c = 95 * Math.sqrt(14 / Math.max(mean, 4));
    c = clamp(c, 8.8 * n, 28 * n);
    c = Math.min(c, 215);
    this.kh = c * c;
    // Air damping for the release, as a fraction of critical for this word's own fundamental
    // (pinned-free chain: w1 = pi c / 2n, stiffened a little by the home spring), so that a two-letter
    // word and a ten-letter one wobble the same number of times, just at different pitches.
    var w1 = Math.PI * c / (2 * n);
    this.damp = 2 * ZETA * Math.sqrt(w1 * w1 + K0);

    this.ux = new Float32Array(2 * N); this.uy = new Float32Array(2 * N);   // displacement
    this.vx = new Float32Array(2 * N); this.vy = new Float32Array(2 * N);   // velocity
    this.ax = new Float32Array(2 * N); this.ay = new Float32Array(2 * N);   // scratch
    this.live = true;
    this.el.classList.add('rb-live');
    live.push(this);
    if (!raf) { lastT = performance.now(); raf = requestAnimationFrame(tick); }
    return true;
  };

  Word.prototype.sleep = function () {
    for (var i = 0; i < this.n; i++) this.g[i].style.transform = '';
    this.live = false;
    this.pin = -1;
    this.torn = null;
    this.el.classList.remove('rb-live');
  };

  /* Torn: no lattice any more, just n bodies. Displacement (x, y) from home, angle a. For FLIGHT seconds
     they are free (gravity, the edges of the window); after that each one is on a spring to its place. */
  Word.prototype.tear = function () {
    var n = this.n, N = n + 1, ux = this.ux, uy = this.uy, vx = this.vx, vy = this.vy, X = this.X,
        r = this.el.getBoundingClientRect(), b = [], i, x, y, ang, w;
    for (i = 0; i < n; i++) {
      w = X[i + 1] - X[i];
      x = (ux[i] + ux[i + 1] + ux[N + i] + ux[N + i + 1]) / 4;
      y = (uy[i] + uy[i + 1] + uy[N + i] + uy[N + i + 1]) / 4;
      ang = Math.atan2(uy[i + 1] - uy[i], w + ux[i + 1] - ux[i]);
      b.push({
        x: x, y: y, a: ang,
        // elastic recoil: the further a glyph was dragged, the harder it is thrown back the way it came
        vx: -x * (5 + Math.random() * 5) + (Math.random() - 0.5) * 500 + (vx[i] + vx[i + 1]) / 2,
        vy: -y * (5 + Math.random() * 5) - 250 - Math.random() * 450 + (vy[i] + vy[i + 1]) / 2,
        va: (Math.random() - 0.5) * 26,
        hx: r.left + (X[i] + X[i + 1]) / 2, hy: r.top + this.h / 2, r: Math.max(w, this.h) * 0.35
      });
    }
    this.torn = { t: 0, b: b };
    this.grab = null;
    this.pin = -1;
  };

  Word.prototype.fly = function (dt) {
    var T = this.torn, b = T.b, loose = T.t < FLIGHT && !REDUCED, floor = innerHeight - (RB.bar ? RB.bar.offsetHeight : 0),
        i, p, sx, sy, k = 70, c = 9;
    T.t += dt;
    for (i = 0; i < b.length; i++) {
      p = b[i];
      if (loose) {
        p.vy += GRAVITY * dt;
        p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.va * dt;
        sx = p.hx + p.x; sy = p.hy + p.y;                       // where it is in the window
        if (sx < p.r && p.vx < 0) { p.x += p.r - sx; p.vx *= -0.62; p.va *= -0.6; }
        if (sx > innerWidth - p.r && p.vx > 0) { p.x -= sx - (innerWidth - p.r); p.vx *= -0.62; p.va *= -0.6; }
        if (sy < p.r && p.vy < 0) { p.y += p.r - sy; p.vy *= -0.62; }
        if (sy > floor - p.r && p.vy > 0) { p.y -= sy - (floor - p.r); p.vy *= -0.55; p.vx *= 0.82; p.va = p.vx / Math.max(p.r, 6); }
      } else {
        if (!p.homing) { p.homing = true; p.a = Math.atan2(Math.sin(p.a), Math.cos(p.a)); }     // unwind: the short way round
        p.vx += (-k * p.x - c * p.vx) * dt; p.vy += (-k * p.y - c * p.vy) * dt; p.va += (-k * p.a - c * p.va) * dt;
        p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.va * dt;
      }
    }
  };

  Word.prototype.step = function (dt) {
    if (this.torn) return;
    var N = this.n + 1, ux = this.ux, uy = this.uy, vx = this.vx, vy = this.vy, ax = this.ax, ay = this.ay,
        l = this.l, m = this.m, kh = this.kh, pinned = this.pin >= 0, r, c, i, o, k, fx, fy,
        // reduced motion: while held it is the same rubber (just heavily damped); let go, it walks home
        // critically damped (75 ~ 2 sqrt 1400) instead of ringing
        k0 = this.grab ? K0 : REDUCED ? 1400 : pinned ? K0 : KFREE,
        damp = REDUCED ? 75 : pinned ? this.damp : DFREE;

    for (r = 0; r < 2; r++) for (c = 0; c < N; c++) {
      i = r * N + c; o = (1 - r) * N + c;
      fx = 0; fy = 0;
      if (c > 0) {
        k = kh / l[c - 1];
        fx += k * (ux[i - 1] - ux[i]) + DH * (vx[i - 1] - vx[i]);
        fy += k * (uy[i - 1] - uy[i]) + DH * (vy[i - 1] - vy[i]);
      }
      if (c < N - 1) {
        k = kh / l[c];
        fx += k * (ux[i + 1] - ux[i]) + DH * (vx[i + 1] - vx[i]);
        fy += k * (uy[i + 1] - uy[i]) + DH * (vy[i + 1] - vy[i]);
      }
      ax[i] = fx / m[c] + KV * (ux[o] - ux[i]) - k0 * ux[i] - damp * vx[i];
      ay[i] = fy / m[c] + KV * (uy[o] - uy[i]) - k0 * uy[i] - damp * vy[i];
    }
    for (i = 0; i < 2 * N; i++) {                       // symplectic Euler
      vx[i] += ax[i] * dt; ux[i] += vx[i] * dt;
      vy[i] += ay[i] * dt; uy[i] += vy[i] * dt;
    }

    // the two edges of the sheet can only part so far before the whole word has to follow
    var lim = SHEAR * this.h, dx, dy, d, e;
    for (c = 0; c < N; c++) {
      dx = ux[N + c] - ux[c]; dy = uy[N + c] - uy[c];
      d = Math.sqrt(dx * dx + dy * dy);
      if (d > lim) {
        e = (1 - lim / d) / 2;
        ux[c] += dx * e; ux[N + c] -= dx * e;
        uy[c] += dy * e; uy[N + c] -= dy * e;
      }
    }

    // the pointer: bilinear point (f, gy) of glyph k must sit at (grab.x, grab.y)
    var gb = this.grab, pin = this.pin;
    if (gb) {
      var id = [gb.k, gb.k + 1, N + gb.k, N + gb.k + 1],
          wt = [(1 - gb.f) * (1 - gb.gy), gb.f * (1 - gb.gy), (1 - gb.f) * gb.gy, gb.f * gb.gy],
          sx = 0, sy = 0, svx = 0, svy = 0, ww = 0, j;
      for (j = 0; j < 4; j++) {
        if (id[j] % N === pin) continue;                // pinned nodes stay at 0 and take no correction
        sx += wt[j] * ux[id[j]]; sy += wt[j] * uy[id[j]];
        svx += wt[j] * vx[id[j]]; svy += wt[j] * vy[id[j]];
        ww += wt[j] * wt[j];
      }
      if (ww > 1e-4) for (j = 0; j < 4; j++) {
        if (id[j] % N === pin) continue;
        k = wt[j] / ww;
        ux[id[j]] += (gb.x - sx) * k; uy[id[j]] += (gb.y - sy) * k;
        vx[id[j]] -= svx * k; vy[id[j]] -= svy * k;
      }
    }
    if (pin >= 0) {
      ux[pin] = uy[pin] = vx[pin] = vy[pin] = 0;
      ux[N + pin] = uy[N + pin] = vx[N + pin] = vy[N + pin] = 0;
    }
  };

  Word.prototype.quiet = function () {
    var ux = this.ux, uy = this.uy, vx = this.vx, vy = this.vy, i;
    if (this.torn) {
      if (this.torn.t < FLIGHT && !REDUCED) return false;
      for (i = 0; i < this.torn.b.length; i++) {
        var p = this.torn.b[i];
        if (Math.abs(p.x) > 0.4 || Math.abs(p.y) > 0.4 || Math.abs(p.a) > 0.01 || Math.abs(p.vx) > 4 || Math.abs(p.vy) > 4) return false;
      }
      return true;
    }
    for (i = 0; i < ux.length; i++) {
      if (Math.abs(ux[i]) > 0.08 || Math.abs(uy[i]) > 0.08 || Math.abs(vx[i]) > 3 || Math.abs(vy[i]) > 3) return false;
    }
    return true;
  };

  Word.prototype.draw = function () {
    var n = this.n, N = n + 1, X = this.X, h = this.h, ux = this.ux, uy = this.uy, g = this.g,
        i, w, a, b, c, d, len, cos, sin, rx, ry, lx, ly, thin, tx, ty;
    if (this.torn) {
      for (i = 0; i < n; i++) {
        var p = this.torn.b[i];
        g[i].style.transform = 'translate(' + p.x.toFixed(1) + 'px,' + p.y.toFixed(1) + 'px) rotate(' + p.a.toFixed(3) + 'rad)';
      }
      return;
    }
    for (i = 0; i < n; i++) {
      w = X[i + 1] - X[i];
      // x axis of the glyph: its centre line, from column i to column i+1
      a = 1 + (ux[i + 1] - ux[i] + ux[N + i + 1] - ux[N + i]) / (2 * w);
      b =     (uy[i + 1] - uy[i] + uy[N + i + 1] - uy[N + i]) / (2 * w);
      len = Math.sqrt(a * a + b * b) + 1e-4;
      cos = a / len; sin = b / len;
      // y axis: the glyph rides the rubber, so it starts as the normal of the centre line, thinned
      // across the pull (rubber keeps its volume) …
      thin = clamp(1 / Math.sqrt(len), THIN, 1.4);
      // … then the offset between bottom and top edge, read in the glyph's own frame, adds
      // lean (along the line) and height (across it)
      rx = (ux[N + i] - ux[i] + ux[N + i + 1] - ux[i + 1]) / (2 * h);
      ry = (uy[N + i] - uy[i] + uy[N + i + 1] - uy[i + 1]) / (2 * h);
      lx = (rx * cos + ry * sin) * thin;
      ly = thin + (ry * cos - rx * sin);
      c = lx * cos - ly * sin;
      d = lx * sin + ly * cos;
      tx = (ux[i] + ux[i + 1] + ux[N + i] + ux[N + i + 1]) / 4;
      ty = (uy[i] + uy[i + 1] + uy[N + i] + uy[N + i + 1]) / 4;
      g[i].style.transform = 'matrix(' + a.toFixed(3) + ',' + b.toFixed(3) + ',' + c.toFixed(3) + ',' +
                             d.toFixed(3) + ',' + tx.toFixed(1) + ',' + ty.toFixed(1) + ')';
    }
  };

  // add velocity around column position cf (fractional), falling off like a bell
  Word.prototype.kick = function (cf, dvx, dvy) {
    var N = this.n + 1, cap = 8 * this.h, c, f;
    for (c = 0; c < N; c++) {
      f = Math.exp(-(c - cf) * (c - cf) / 3.4);
      if (f < 0.01) continue;
      this.vx[c] = clamp(this.vx[c] + dvx * f, -cap, cap); this.vx[N + c] = clamp(this.vx[N + c] + dvx * f, -cap, cap);
      this.vy[c] = clamp(this.vy[c] + dvy * f, -cap, cap); this.vy[N + c] = clamp(this.vy[N + c] + dvy * f, -cap, cap);
    }
  };

  // add velocity to the whole word at once: it sways on its home springs (~5 Hz) and settles.
  // lean > 0 gives the top edge more of it than the bottom edge, so the word also tips over.
  Word.prototype.shove = function (dvx, dvy, lean) {
    if (this.torn) return;
    var N = this.n + 1, i, f;
    for (i = 0; i < 2 * N; i++) {
      f = lean ? (i < N ? 1 + lean : 1 - lean) : 1;
      this.vx[i] += dvx * f; this.vy[i] += dvy * f;
    }
  };

  // viewport point -> {k: glyph, f: 0..1 across it, gy: 0..1 down the line, cf: fractional column}
  Word.prototype.locate = function (x, y) {
    var r = this.el.getBoundingClientRect(), X = this.X, n = this.n, px = x - r.left, k = 0;
    while (k < n - 1 && px > X[k + 1]) k++;
    var f = clamp((px - X[k]) / (X[k + 1] - X[k]), 0, 1);
    return { k: k, f: f, gy: clamp((y - r.top) / this.h, 0, 1), cf: k + f, far: px > (X[0] + X[n]) / 2 ? 0 : n };
  };

  function tick(t) {
    var dt = Math.min((t - lastT) / 1000, 1 / 30), i, s, w, steps;
    lastT = t;
    if (dt > 0) for (i = live.length - 1; i >= 0; i--) {
      w = live[i];
      if (w.torn) w.fly(dt);
      else { steps = Math.ceil(dt / SUB); for (s = 0; s < steps; s++) w.step(dt / steps); }
      if (!w.grab && w.quiet()) { w.sleep(); live.splice(i, 1); } else w.draw();
    }
    raf = live.length ? requestAnimationFrame(tick) : 0;
  }

  /* --- text into glyphs ------------------------------------------------------------------------------
     <a>Haptic Revolver</a> becomes, per word,
        <span class="rw"><span class="rs">Haptic</span><span class="rl" aria-hidden="true"><span class="rg">H</span>…</span></span>
     .rs is the real word, visually hidden, for screen readers and find-in-page; the glyph spans are the
     picture. Splitting a word into inline-blocks would lose its kerning, so the natural advance of every
     character is measured first (Range rects) and written back as a margin in em. */

  function splitAll(targets) {
    var jobs = [], range = doc.createRange();

    targets.forEach(function (t) {                                   // read: natural character positions
      var walker = doc.createTreeWalker(t, NodeFilter.SHOW_TEXT, null), node;
      while ((node = walker.nextNode())) {
        var parent = node.parentNode;
        if (!node.nodeValue.trim() || parent.closest('.rw, script, style, noscript, [data-rubber-off]')) continue;
        var chars = Array.from(node.nodeValue), lefts = [], off = 0;
        chars.forEach(function (ch) {
          if (/\s/.test(ch)) lefts.push(null);
          else {
            range.setStart(node, off); range.setEnd(node, off + ch.length);
            var r = range.getBoundingClientRect();
            lefts.push({ x: r.left, y: r.top });
          }
          off += ch.length;
        });
        jobs.push({ node: node, chars: chars, lefts: lefts, glyphs: [] });
      }
    });

    jobs.forEach(function (job) {                                    // write: the spans
      var frag = doc.createDocumentFragment(), i = 0, chars = job.chars;
      job.node.nodeValue.split(/(\s+)/).forEach(function (tok) {
        if (!tok) return;
        if (/^\s+$/.test(tok)) { frag.appendChild(doc.createTextNode(tok)); i += Array.from(tok).length; return; }
        chunks(tok).forEach(function (piece) {
          var list = Array.from(piece);
          if (list.length > MAXLEN) { frag.appendChild(doc.createTextNode(piece)); i += list.length; return; }
          var word = el('span', 'rw'), line = el('span', 'rl');
          word.appendChild(el('span', 'rs', piece));
          line.setAttribute('aria-hidden', 'true');
          list.forEach(function (ch, j) {
            var gl = el('span', 'rg', ch), here = job.lefts[i + j], next = j < list.length - 1 ? job.lefts[i + j + 1] : null;
            line.appendChild(gl);
            job.glyphs.push({ el: gl, adv: here && next && Math.abs(next.y - here.y) < 2 ? next.x - here.x : null });
          });
          word.appendChild(line);
          frag.appendChild(word);
          i += list.length;
        });
      });
      job.node.parentNode.replaceChild(frag, job.node);
    });

    jobs.forEach(function (job) {                                    // read: widths once split
      job.glyphs.forEach(function (gl) {
        if (gl.adv == null) return;
        gl.kern = gl.adv - gl.el.getBoundingClientRect().width;
        gl.size = gl.size || parseFloat(getComputedStyle(gl.el).fontSize) || 16;
      });
    });
    jobs.forEach(function (job) {                                    // write: kerning back
      job.glyphs.forEach(function (gl) {
        if (gl.kern && Math.abs(gl.kern) > 0.02 && Math.abs(gl.kern) < gl.size * 0.3) {
          gl.el.style.marginRight = (gl.kern / gl.size).toFixed(4) + 'em';
        }
      });
    });
  }

  /* --- pointer --------------------------------------------------------------------------------------- */

  var press = null;       // {word, x, y, t, touch, drag, done, peak}
  var ateClick = 0;       // time of the last drag end: the click that follows it is not a click
  var hover = null;       // last mouse sample, for the nudge

  function wordOf(target) {
    var node = target && target.closest ? target.closest('.rw') : null;
    if (!node) return null;
    return node.rbWord || (node.rbWord = new Word(node));
  }

  function hold(p) {                       // a press becomes a stretch
    var w = p.word;
    if (!w.wake() || w.torn) { p.done = true; return; }      // nothing to hold while its letters are in the air
    var at = w.locate(p.x, p.y);
    w.pin = at.far;                        // anchored at the far end of the word
    w.grab = { k: at.k, f: at.f, gy: at.gy, x: 0, y: 0 };
    p.drag = true;
    w.el.classList.add('rb-held');
    root.classList.add('rb-grabbing');
  }

  function tearAt() { return clamp(0.8 * Math.min(innerWidth, innerHeight), 240, 700); }

  function pull(p, x, y) {
    var dx = x - p.x, dy = y - p.y, dist = Math.sqrt(dx * dx + dy * dy), limit = tearAt();
    // Pulled too far, the word tears.
    if (dist > limit) {                    // reduced motion: nothing flies; it slips out of your fingers and walks home
      if (REDUCED) { letGo(p); p.done = true; } else rip(p, x, y);
      return;
    }
    var soft = 1 / (1 + dist / RESIST);    // diminishing returns: it resists (a little)
    // The last quarter of the way it trembles: the hand feels what is about to happen.
    var strain = clamp((dist / limit - 0.72) / 0.28, 0, 1), shake = REDUCED ? 0 : strain * strain * 7;
    p.word.grab.x = dx * soft + (Math.random() - 0.5) * shake;
    p.word.grab.y = dy * soft + (Math.random() - 0.5) * shake;
    p.peak = Math.max(p.peak, dist * soft);
  }

  function rip(p, x, y) {
    var w = p.word;
    p.drag = false; p.done = true;
    w.tear();
    w.el.classList.remove('rb-held');
    root.classList.remove('rb-grabbing');
    ateClick = RB.lastGrab = Date.now();
    shock(w, x, y, p.peak * 1.7);
  }

  function letGo(p) {
    if (!p.drag) return;
    p.drag = false;
    p.word.grab = null;
    p.word.el.classList.remove('rb-held');
    root.classList.remove('rb-grabbing');
    ateClick = RB.lastGrab = Date.now();
    var r = p.word.el.getBoundingClientRect();
    shock(p.word, r.left + r.width / 2, r.top + r.height / 2, p.peak);
  }

  /* The page feels it. From (cx, cy) a ring spreads at WAVE px/s; every other word it reaches (on this
     screen) is pushed outwards and tips, weaker with distance. power is the length of the pull in px. */
  function shock(from, cx, cy, power) {
    if (REDUCED || power < 24) return;
    var reach = 160 + power * 1.9;
    Array.prototype.forEach.call(doc.querySelectorAll('.rw'), function (node) {
      if (node === from.el) return;
      var r = node.getBoundingClientRect();
      if (!r.width || r.right < 0 || r.left > innerWidth || r.bottom < 0 || r.top > innerHeight) return;
      var dx = r.left + r.width / 2 - cx, dy = r.top + r.height / 2 - cy, d = Math.sqrt(dx * dx + dy * dy) + 1;
      if (d > reach) return;
      var gain = Math.min(power, 700) * 2.6 * (1 - d / reach) / (1 + d / 260);          // px/s
      setTimeout(function () {
        var w = wordOf(node);
        if (!w || w.grab || !w.wake()) return;
        w.shove(dx / d * gain, dy / d * gain * 0.7, 0.45);
      }, d / WAVE * 1000);
    });
  }

  function poke(w, x, y, strength) {       // a small dent where it was touched
    if (REDUCED || !w.wake()) return;
    w.kick(w.locate(x, y).cf, 0, w.h * strength);
  }

  doc.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'touch' || e.button !== 0) return;
    var w = wordOf(e.target);
    if (!w) return;
    press = { word: w, x: e.clientX, y: e.clientY, drag: false, done: false, peak: 0 };
    poke(w, e.clientX, e.clientY, 2.2);
  });

  doc.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'touch') return;
    if (press && !press.touch) {
      if (!press.drag && !press.done && Math.abs(e.clientX - press.x) + Math.abs(e.clientY - press.y) > SLOP) hold(press);
      if (press.drag) pull(press, e.clientX, e.clientY);
      return;
    }
    if (REDUCED || e.buttons) return;

    // Hover: a quick pass shoves the letters it crosses; slow, careful pointing does not.
    var w = wordOf(e.target), now = e.timeStamp;
    if (w && hover && now - hover.t < 80 && now > hover.t) {
      var mx = clamp(e.clientX - hover.x, -40, 40), my = clamp(e.clientY - hover.y, -40, 40);
      var speed = Math.sqrt(mx * mx + my * my) / (now - hover.t) * 1000;       // px/s
      var gain = clamp((speed - 150) / 500, 0, 1.2);
      if (gain > 0 && w.wake()) {
        gain *= 6 * w.h / w.mean;             // crossing one glyph briskly leaves it moving at ~6 line-heights/s
        w.kick(w.locate(e.clientX, e.clientY).cf, mx * gain, my * gain);
      }
    }
    hover = { x: e.clientX, y: e.clientY, t: now };
  });

  function release() { if (press && !press.touch) { letGo(press); press = null; } }
  window.addEventListener('pointerup', function (e) { if (e.pointerType !== 'touch') release(); });
  window.addEventListener('pointercancel', function (e) { if (e.pointerType !== 'touch') release(); });
  window.addEventListener('blur', function () { if (press) { letGo(press); press = null; } });

  // After a drag the browser still reports a click on the link underneath. It was not one.
  window.addEventListener('click', function (e) {
    if (Date.now() - ateClick < 60) { e.preventDefault(); e.stopPropagation(); }
  }, true);
  // Links must not start a native drag-and-drop, and a held word must not open the touch context menu.
  // (dragstart is reported on the <a>, not on the glyph that was pressed.)
  doc.addEventListener('dragstart', function (e) {
    var t = e.target;
    if (press || wordOf(t) || (t.querySelector && t.querySelector('.rw'))) e.preventDefault();
  });
  doc.addEventListener('contextmenu', function (e) { if (press && press.touch) e.preventDefault(); });

  /* Touch. A word must not steal the scroll, so the first movement decides: sideways, or any direction
     after a short hold, stretches (and from then on the page does not scroll); a plain vertical swipe is
     left to the browser. */
  function touchMove(e) {
    var p = press, t = e.touches[0];
    if (!p || !p.touch || !t || p.done) return;
    if (!p.drag) {
      var dx = Math.abs(t.clientX - p.x), dy = Math.abs(t.clientY - p.y);
      if (dx + dy < SLOP) return;
      if (e.timeStamp - p.t > HOLD || dx > dy) hold(p); else p.done = true;
      if (!p.drag) return;
    }
    if (e.cancelable) e.preventDefault();
    pull(p, t.clientX, t.clientY);
  }
  function touchEnd(e) {
    var p = press;
    if (!p || !p.touch) return;
    p.node.removeEventListener('touchmove', touchMove);
    p.node.removeEventListener('touchend', touchEnd);
    p.node.removeEventListener('touchcancel', touchEnd);
    if (p.drag) { letGo(p); if (e.cancelable) e.preventDefault(); }
    else if (!p.done && e.type === 'touchend') poke(p.word, p.x, p.y, 6);     // a tap pokes it
    press = null;
  }
  doc.addEventListener('touchstart', function (e) {
    if (press && press.touch) touchEnd(e);
    var w = e.touches.length === 1 ? wordOf(e.target) : null, t = e.touches[0];
    if (!w) return;
    press = { word: w, x: t.clientX, y: t.clientY, t: e.timeStamp, touch: true, node: e.target, drag: false, done: false, peak: 0 };
    e.target.addEventListener('touchmove', touchMove, { passive: false });
    e.target.addEventListener('touchend', touchEnd);
    e.target.addEventListener('touchcancel', touchEnd);
  }, { passive: true });

  // Keyboard users get the hint too: a link that receives focus from the keyboard gives a small hop.
  doc.addEventListener('focusin', function (e) {
    var t = e.target;
    if (REDUCED || !t.matches || !t.matches(':focus-visible')) return;
    Array.prototype.forEach.call(t.querySelectorAll('.rw'), function (node) {
      var w = wordOf(node);
      if (w && w.wake()) w.kick(w.n / 2, 0, -w.h * 5);
    });
  });

  /* --------------------------------------------------------------------- go */

  // The other files, in order, after this one. (An unlocked post re-writes the document and runs this
  // file again; each of them copes with that.)
  function load(names) {
    var me = doc.getElementById('design-theme-js') || doc.currentScript,
        base = me && me.src ? me.src.replace(/[^\/]*$/, '') : '/design/';
    names.forEach(function (name) {
      var sc = doc.createElement('script');
      sc.src = base + name;
      sc.async = false;
      doc.head.appendChild(sc);
    });
  }

  try {
    if (!HOME) { buildMasthead(); if (LOCK) lockScreen(); repairPage(); }
    switcher();
    buildBar();
    var targets = doc.querySelectorAll(
      '[data-rubber], .rb-mast-id a, .rb-index button, .rb-index a, h1:not(.rb-title), h2.wp-block-post-title a, ' +
      '.entry-content h2, .entry-content h3, .rb-lede, .rb-ix td.n a, .rb-tree a, .rb-cols a, body.cafo-protected a.home');
    splitAll(Array.prototype.slice.call(targets));
  } catch (err) {
    if (window.console) console.warn('theme.js', err);
  }
  load(['pages.js', 'strings.js', 'sort.js', 'play.js']);
  if (body.classList.contains('rb-404')) setTimeout(function () { if (RB.strum) RB.strum(); }, 1100);
})();
