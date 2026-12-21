/* 3-copier.js — click bare paper, or copy with nothing selected (Ctrl+C, Cmd+C), and the page goes through a
 * photocopier. A lamp sweeps down the window, and behind it the page comes out as a harsh 1-bit photocopy: the type gone
 * jagged, the boy a black and white cutout, a black edge down the side where the lid was not shut. The pointer is copied
 * too, as it was when the lamp went over it: hold still and it is a sharp arrow, move and it is a worm. Click the copy
 * (or copy it) and it is copied again, a generation worse each time. A double click and the page is back. On a phone:
 * tap bare paper to copy, tap the copy to copy it again, double-tap to go back; a finger on the glass while the lamp
 * passes is copied as a black fingertip (or hold a finger still on bare paper: that copies too).
 *   And the boy writes back, from 2002. On every copy he has written a short line in his child's hand, in toner, on the
 * empty paper near his photo, to whoever is copying him in their own year, once the lamp has gone: "it is 2002 here.
 * is it 2026 there?" The older lines are copied along, a generation worse each time. Copy after copy he turns around (copy 3), fades (6, 7), and is gone (8): the
 * bell rang. A double click brings him back. All of it is toner on the copy (1 bit, never text on the page), and it
 * rots when copied like the rest. The words are the one thing a toy prints: they exist only inside the copy.
 *
 *   1. the press   a click on bare paper (h.blank: no word, link, control or picture under it), held back 280 ms in
 *                  case it is the first of a double click (which then goes back to the original instead); while a
 *                  copy lies on the page, a click anywhere on it but a link or a control. Or the copy event with
 *                  nothing selected (a selection copies as it always does), or the key itself in a browser that sends
 *                  no copy event then. On a phone also a long press, 700 ms, on the same places.
 *   2. the glass   what lies on it: the window as it stands, one dot a CSS pixel (h.raster), with the snake's bites cut
 *                  out of it, and the last copy where it still lies on the page.
 *   3. the drum    1 bit, no grey. The page: a threshold; the photo is stretched first and cut at the middle (a copier
 *                  does not dither). A copy of a copy: blurred over 3 x 3 and cut again with a little noise, so corners
 *                  fill in, hairlines break and the eye of an e closes. Each copy lands 1 px down and to the right,
 *                  with toner specks and the lid's black edge.
 *   4. the lamp    600 px a second, in 4 px steps. Each row is taken as the lamp passes it, and so is the pointer, every
 *                  place it was while the lamp lay on it: the arrow, the hand over a link, the I-beam over a word; a
 *                  fingertip on a phone. Still, it is one sharp arrow; wiggled, a worm; carried down, a tail. The lamp
 *                  shows the page in negative, like the light seen through the glass. Under the lid the page takes no
 *                  clicks (a double click still goes back).
 *   5. the tray    the copy lies on the page (it scrolls with it). A click on it copies it again; a double click takes
 *                  it away; a click on a link or a control takes it away and does what it would do. While it lies there
 *                  no word is selected and a double tap does not zoom. The clipboard gets the page as text, signed with
 *                  his newest line (or the copy's number). A new visit starts from the original.
 *   6. the hand    the photo's board (the top rows that came out at least 85 % black; at most 30 % of the photo, at
 *                  least 22 px) is found on the first copy of a run and followed as each copy lands 1 px down and to
 *                  the right: the photo below it is what turns and fades. The line itself goes on empty paper: CHALK
 *                  below, 2 dots a CSS px where there is room, else 1; the place with room (16 px of paper all round,
 *                  nothing of the page or of older lines under it) that is nearest the photo; a little crooked,
 *                  climbing, skipping, with dust under it; stamped after the lamp is gone (at once under reduced
 *                  motion). No room anywhere: no line, but the story still moves on.
 *   7. the story   one step a copy, every line his 2002 against the visitor's now: 1 the year (or the hour, if it is
 *                  late; or, back again, that it is still 2002 here), 2 the years between (or the days since the last
 *                  visit), 3 the photo turns round, the visitor's clock, 4 5 their world, 6 7 he fades, reading the
 *                  page about himself, 8 he is gone, 9 how to bring him back, 10 11 goodbye; then nothing new. The
 *                  last visit is kept in h.store('copier'): { t, n copies, g deepest }.
 *   Review (localhost only): ?copies=N the first press makes N copies at once; ?clock=02:30 the visitor's clock;
 *   ?last=3d or ?last=5h a last visit that long ago; ?minutes=12 time already on the page.
 */
HOME.toy(function (h) {
  'use strict';
  var doc = document, root = doc.documentElement, css = getComputedStyle(root);
  var col = function (v, d) { var s = css.getPropertyValue(v).trim() || d, m = /^#?(\w)(\w)(\w)$/.exec(s); if (m) s = m[1] + m[1] + m[2] + m[2] + m[3] + m[3]; var n = parseInt(s.replace('#', ''), 16) || 0; return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  var INK = col('--ink', '#0a0a0a'), PAPER = col('--paper', '#fff');
  var SPEED = 600, STEP = 4, LAMP = 14, HOLD = 700, DBL = 280, BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  var CONTROL = 'a, button, input, textarea, select, label, summary, [contenteditable], [tabindex], iframe, .toy-switch';
  // The pointers as a 1-bit screen draws them: # ink, . paper, the rest clear; and where the hot spot is.
  var CURSOR = {
    arrow: [0, 0, ['#', '##', '#.#', '#..#', '#...#', '#....#', '#.....#', '#......#', '#.......#', '#........#', '#.........#',
      '#......#####', '#...#..#', '#..##..#', '#.# #..#', '##   #..#', '#    #..#', '      #..#', '       ##']],
    hand: [5, 0, ['     ##', '    #..#', '    #..#', '    #..#', '    #..###', '    #..#..###', '    #..#..#..##', ' ## #..#..#..#.#',
      '#..##..........#', '#...#..........#', ' #.............#', '  #............#', '  #...........#', '   #..........#', '   #.........#',
      '    #........#', '    #........#', '    ##########']],
    text: [3, 8, [' ## ## ', '   #   ', '   #   ', '   #   ', '   #   ', '   #   ', '   #   ', '   #   ', '   #   ', '   #   ', '   #   ',
      '   #   ', '   #   ', '   #   ', '   #   ', ' ## ## ']]
  };
  // The boy's chalk: a child's hand, one dot a pixel. A cell 5 x 9: rows 0-1 ascenders, 2-6 the x-height, 7-8 below.
  var CHALK = {
    a: ['', '', '.##.', '...#', '.###', '#..#', '.###'],          b: ['#...', '#...', '###.', '#..#', '#..#', '#..#', '###.'],
    c: ['', '', '.###', '#...', '#...', '#...', '.###'],          d: ['...#', '...#', '.###', '#..#', '#..#', '#..#', '.###'],
    e: ['', '', '.##.', '#..#', '####', '#...', '.###'],          f: ['.##', '#..', '###', '#..', '#..', '#..', '#..'],
    g: ['', '', '.###', '#..#', '#..#', '#..#', '.###', '...#', '###.'],
    h: ['#...', '#...', '###.', '#..#', '#..#', '#..#', '#..#'],  i: ['#', '', '#', '#', '#', '#', '#'],
    j: ['.#', '', '.#', '.#', '.#', '.#', '.#', '.#', '#.'],      k: ['#...', '#...', '#..#', '#.#.', '##..', '#.#.', '#..#'],
    l: ['#', '#', '#', '#', '#', '#', '#'],                       m: ['', '', '##.#.', '#.#.#', '#.#.#', '#.#.#', '#.#.#'],
    n: ['', '', '###.', '#..#', '#..#', '#..#', '#..#'],          o: ['', '', '.##.', '#..#', '#..#', '#..#', '.##.'],
    p: ['', '', '###.', '#..#', '#..#', '#..#', '###.', '#...', '#...'],
    q: ['', '', '.###', '#..#', '#..#', '#..#', '.###', '...#', '...#'],
    r: ['', '', '#.##', '##..', '#...', '#...', '#...'],          s: ['', '', '.###', '#...', '.##.', '...#', '###.'],
    t: ['', '#..', '###', '#..', '#..', '#..', '.##'],            u: ['', '', '#..#', '#..#', '#..#', '#..#', '.###'],
    v: ['', '', '#.#', '#.#', '#.#', '#.#', '.#.'],               w: ['', '', '#...#', '#...#', '#.#.#', '#.#.#', '.#.#.'],
    x: ['', '', '#..#', '#..#', '.##.', '#..#', '#..#'],          y: ['', '', '#..#', '#..#', '#..#', '#..#', '.###', '...#', '###.'],
    z: ['', '', '####', '...#', '.##.', '#...', '####'],
    0: ['.##.', '#..#', '#..#', '#..#', '#..#', '#..#', '.##.'],  1: ['.#.', '##.', '.#.', '.#.', '.#.', '.#.', '###'],
    2: ['.##.', '#..#', '...#', '..#.', '.#..', '#...', '####'],  3: ['###.', '...#', '...#', '.##.', '...#', '...#', '###.'],
    4: ['#..#', '#..#', '#..#', '####', '...#', '...#', '...#'],  5: ['####', '#...', '###.', '...#', '...#', '#..#', '.##.'],
    6: ['..#.', '.#..', '#...', '###.', '#..#', '#..#', '.##.'],  7: ['####', '...#', '..#.', '..#.', '.#..', '.#..', '.#..'],
    8: ['.##.', '#..#', '#..#', '.##.', '#..#', '#..#', '.##.'],  9: ['.##.', '#..#', '#..#', '.###', '...#', '...#', '.##.'],
    '.': ['', '', '', '', '', '', '#'],                           ',': ['', '', '', '', '', '', '.#', '#.'],
    '?': ['.##.', '#..#', '...#', '..#.', '.#..', '', '.#..'],    "'": ['#', '#'],
    ':': ['', '', '', '#', '', '', '#']
  };

  var DRUM = 0.12 + Math.random() * 0.76;                 // where this visit's copier has its scratch, across the window
  var gen = 0, sheet = null, run = null, raf = 0, pt = null, trail = [], pending = 0, wait = 0, last = null, hold = null, eatDown = false, eatUntil = 0, down = null, size = [innerWidth, innerHeight];
  function now() { return performance.now(); }
  // The story: its step (it moves on only when the board was on the glass), the runs back to the original this visit and
  // how deep the last one went, the board (fractions of the photo, found once a run), what he wrote last, the scratch.
  var step = 0, runs = 0, lastRunMax = 0, board = null, said = '', copies = 0, deepest = 0, scr = null, loadT = now(), prev = null, burst = 0;
  var LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  function q(k) { var m = LOCAL && new RegExp('[?&]' + k + '=([^&]*)').exec(location.search); return m ? decodeURIComponent(m[1]) : null; }
  try { prev = h.store('copier'); if (!prev || typeof prev.t !== 'number') prev = null; } catch (e) { prev = null; }
  (function () {                                           // the review shortcuts
    var m = /^(\d+)([dh])$/.exec(q('last') || ''); if (m) prev = { t: Date.now() - m[1] * (m[2] === 'd' ? 864e5 : 36e5), n: 1, g: 1 };
    if (/^\d+$/.test(q('minutes') || '')) loadT = now() - q('minutes') * 60000;
    burst = Math.max(0, Math.min(60, parseInt(q('copies'), 10) || 0));
  })();
  function clock() { var d = new Date(), m = /^(\d{1,2}):(\d{2})$/.exec(q('clock') || ''); if (m) d.setHours(+m[1], +m[2]); return d; }
  function rnd(n) { return Math.floor(Math.random() * n); }

  /* ---------------------------------------------------------------- 1. the press */

  function quiet() {                                       // nothing selected, no field in use, no snake, no copy coming out
    var a = doc.activeElement, s = getSelection();
    if (run || h.snaking() || (a && (/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) || a.isContentEditable))) return false;
    return !s || !s.rangeCount || s.isCollapsed;
  }
  doc.addEventListener('copy', function (e) {
    if (!quiet()) return;
    clearTimeout(pending); pending = 0;
    if (e.clipboardData) { e.clipboardData.setData('text/plain', text(gen + 1)); e.preventDefault(); }
    press();
  });
  doc.addEventListener('keydown', function (e) {          // a browser that sends no copy event when nothing is selected
    if (!(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey || e.repeat || !(e.key === 'c' || e.key === 'C' || e.code === 'KeyC') || !quiet()) return;
    clearTimeout(pending);
    pending = setTimeout(function () {
      pending = 0; if (!quiet()) return;
      try { var w = navigator.clipboard && navigator.clipboard.writeText(text(gen + 1)); if (w && w.catch) w.catch(function () {}); } catch (x) {}
      press();
    }, 80);
  });
  function onText(x, y) {                                  // a letter right under the point?
    var r = null, p;
    if (doc.caretRangeFromPoint) r = doc.caretRangeFromPoint(x, y);
    else if (doc.caretPositionFromPoint && (p = doc.caretPositionFromPoint(x, y))) { r = doc.createRange(); r.setStart(p.offsetNode, p.offset); }
    if (!r || r.startContainer.nodeType !== 3) return false;
    var t = r.startContainer, o = r.startOffset, q = doc.createRange();
    for (var k = Math.max(0, o - 1); k <= Math.min(t.length - 1, o); k++) {
      q.setStart(t, k); q.setEnd(t, k + 1); var b = q.getBoundingClientRect();
      if (b.width && x >= b.left - 1 && x <= b.right + 1 && y >= b.top && y <= b.bottom) return true;
    }
    return false;
  }
  // Where a click or a press makes a copy: on the page, bare paper; on a copy, anywhere but a link or a control.
  function spot(t, x, y) {
    if (!t || !t.closest) return false;
    return sheet ? !t.closest(CONTROL) : h.blank({ target: t, clientX: x, clientY: y });
  }
  function kind(n, x, y) {                                 // which pointer the browser shows there
    if (!n || n.nodeType !== 1) return 'arrow';
    var c = getComputedStyle(n).cursor;
    if (c === 'pointer') return 'hand';
    if (c === 'text' || c === 'vertical-text') return 'text';
    if (c !== 'auto') return 'arrow';
    return /^(INPUT|TEXTAREA)$/.test(n.tagName) || onText(x, y) ? 'text' : 'arrow';
  }

  // The pointer, all the time (only where it is), and while the lamp runs every move with its time: the trail.
  addEventListener('pointermove', function (e) {
    if (e.pointerType === 'touch') return;
    var k = run ? kind(e.target, e.clientX, e.clientY) : null, evs = run && e.getCoalescedEvents ? e.getCoalescedEvents() : [];
    if (!evs.length) evs = [e];
    evs.forEach(function (c) { pt = { t: c.timeStamp || e.timeStamp, x: c.clientX, y: c.clientY, k: k, n: e.target }; if (run) trail.push(pt); });
  }, { passive: true });
  root.addEventListener('mouseleave', function (e) { pt = { t: e.timeStamp, out: true }; if (run) trail.push(pt); });
  function finger(e, on) { var t = e.touches[0] || e.changedTouches[0]; return t ? { t: e.timeStamp, x: t.clientX, y: t.clientY, touch: true, down: on } : null; }

  // A long press where a click would copy. Its finger is copied, and its lift does nothing else (no click, no going back).
  doc.addEventListener('touchstart', function (e) {
    clearTimeout(hold && hold.timer); hold = null;
    if (run && !run.wait) { var t = finger(e, true); if (t) { pt = t; trail.push(t); } return; }   // a finger on the glass
    if (e.touches.length !== 1 || run || h.snaking()) return;
    var f = finger(e, true); if (!f || !spot(e.target, f.x, f.y)) return;
    hold = { x: f.x, y: f.y, timer: setTimeout(function () { if (!hold || !quiet()) return; hold.on = true; eatDown = true; pt = { t: now(), x: hold.x, y: hold.y, touch: true, down: true }; press(); }, HOLD) };
  }, { passive: true });
  doc.addEventListener('touchmove', function (e) {
    if (run) { if (e.cancelable) e.preventDefault(); var f = finger(e, true); if (f) { pt = f; trail.push(f); } return; }   // the lid is down: no scrolling under it
    if (hold && !hold.on) { var g = finger(e, true); if (!g || Math.abs(g.x - hold.x) > 10 || Math.abs(g.y - hold.y) > 10) { clearTimeout(hold.timer); hold = null; } }
  }, { passive: false });
  doc.addEventListener('touchend', function (e) {
    if ((hold && hold.on) || run) { if (e.cancelable) e.preventDefault(); var f = finger(e, false); if (f) { pt = f; if (run) trail.push(f); } }
    if (!e.touches.length) { clearTimeout(hold && hold.timer); hold = null; }
  }, { passive: false });
  doc.addEventListener('touchcancel', function () { clearTimeout(hold && hold.timer); hold = null; });
  doc.addEventListener('contextmenu', function (e) { if (run || (hold && hold.on)) e.preventDefault(); });
  function still(e) { e.preventDefault(); }
  function lid(on) { (on ? addEventListener : removeEventListener)('wheel', still, { passive: false }); }   // no scrolling while it copies

  /* ---------------------------------------------------------------- 2. the glass */

  // What is on the glass: { d: darkness 0..1 a dot, W, H, cov: where the last copy lies [x0, y0, x1, y1], pic: the photo }.
  function glass(done) {
    var W = Math.max(1, Math.round(innerWidth)), H = Math.max(1, Math.round(innerHeight)), box = { x: 0, y: 0, w: W, h: H };
    var c = h.raster({ box: box, scale: 1, roots: [doc.body], skip: '.t-copier, .toy-switch, script, style' }), g = c.getContext('2d');
    bites(W, H, function (cut) {
      var old = sheet && sheet.cv, cov = null, pic = null, b;
      if (cut) { g.globalCompositeOperation = 'destination-out'; g.drawImage(cut, 0, 0); g.globalCompositeOperation = 'source-over'; }
      if (old) {                                           // the last copy, where it lies now (a phone may have scrolled it)
        b = old.getBoundingClientRect(); g.imageSmoothingEnabled = false; g.drawImage(old, b.left, b.top, b.width, b.height);
        cov = clip([b.left, b.top, b.right, b.bottom], W, H);
      }
      if (h.img && h.img.complete && h.img.naturalWidth && getComputedStyle(h.img).visibility === 'visible') { b = h.img.getBoundingClientRect(); pic = clip([b.left, b.top, b.right, b.bottom], W, H); }
      var px = g.getImageData(0, 0, W, H).data, d = new Float32Array(W * H);
      for (var i = 0; i < d.length; i++) d[i] = px[i * 4 + 3] < 128 ? 0 : 1 - (px[i * 4] * 0.299 + px[i * 4 + 1] * 0.587 + px[i * 4 + 2] * 0.114) / 255;
      done({ d: d, W: W, H: H, cov: cov, pic: pic });
    });
  }
  function clip(r, W, H) {
    var a = [Math.max(0, Math.round(r[0])), Math.max(0, Math.round(r[1])), Math.min(W, Math.round(r[2])), Math.min(H, Math.round(r[3]))];
    return a[2] > a[0] && a[3] > a[1] ? a : null;
  }
  // The snake's bites are masks on the page's parts (snake.js, "ruins"): layers of holes from a part's top left, cut out
  // of the whole; a mask of nothing but a clear gradient means all of it was eaten. h.raster draws no masks: they are
  // cut out here, on a sheet of their own (null if there are none).
  function bites(W, H, done) {
    var parts = h.$$('main, main *').filter(function (n) { var s = n.style; return /url|gradient/.test(s.webkitMaskImage || s.maskImage || ''); });
    if (!parts.length) return done(null);
    var c = h.el('canvas'), g = c.getContext('2d'), left = 1; c.width = W; c.height = H;
    function one() { if (!--left) done(c); }
    parts.forEach(function (n) {
      var st = n.style, im = st.webkitMaskImage || st.maskImage, sizes = (st.webkitMaskSize || st.maskSize || '').split(','), r = n.getBoundingClientRect(), urls = [], m, re = /url\("?([^")]+)"?\)/g;
      while ((m = re.exec(im))) urls.push(m[1]);
      if (!urls.length) { g.fillRect(r.left, r.top, r.width, r.height); return; }
      urls.forEach(function (u, j) {
        var pic = new Image(), wh = (sizes[j] || '').trim().split(/\s+/).map(parseFloat); left++;
        pic.onload = pic.onerror = function () { if (pic.naturalWidth) g.drawImage(pic, r.left, r.top, wh[0] || pic.naturalWidth, wh[1] || pic.naturalHeight); one(); };
        pic.src = u;
      });
    });
    one();
  }

  /* ---------------------------------------------------------------- 3. the drum */

  function develop(G, drift) {                             // drift(B): what happens to the photo on this copy, before the specks
    var W = G.W, H = G.H, d = G.d, B = new Uint8Array(W * H), cov = G.cov, pic = G.pic, lo = 0, hi = 1, x, y, i, v, t, f = toner(W, H);
    if (pic) {                                             // the photo's levels, from 2 % to 98 %, where it is not under the last copy
      var hist = new Uint32Array(256), n = 0, a = 0;
      for (y = pic[1]; y < pic[3]; y++) for (x = pic[0]; x < pic[2]; x++) if (!inside(cov, x, y)) { hist[Math.min(255, d[y * W + x] * 255 | 0)]++; n++; }
      if (n) { while (lo < 254 && (a += hist[lo]) < n * 0.02) lo++; a = 0; hi = 255; while (hi > lo + 1 && (a += hist[hi]) < n * 0.02) hi--; lo /= 255; hi /= 255; }
    }
    for (y = 1; y < H; y++) for (x = 1; x < W; x++) {      // each dot from the one up and to the left of it: the copy lands 1 px off
      var sx = x - 1, sy = y - 1; i = sy * W + sx;
      if (inside(cov, sx, sy)) {                           // a copy of a copy: 1 2 1 / 2 4 2 / 1 2 1, and a little noise
        var u = sx ? i - 1 : i, r = sx < W - 1 ? i + 1 : i, up = sy ? -W : 0, dn = sy < H - 1 ? W : 0;
        v = (d[u + up] + 2 * d[i + up] + d[r + up] + 2 * d[u] + 4 * d[i] + 2 * d[r] + d[u + dn] + 2 * d[i + dn] + d[r + dn]) / 16;
        t = 0.38 + f[sy * W + sx] * 0.6 + (Math.random() - 0.5) * 0.36;
      } else if (inside(pic, sx, sy)) { v = (d[i] - lo) / (hi - lo || 1); t = 0.5 + f[sy * W + sx]; }
      else { v = d[i]; t = 0.36 + f[sy * W + sx]; }
      if (v > t) B[y * W + x] = 1;
    }
    if (drift) drift(B);
    for (i = Math.round(W * H * 0.00012); i > 0; i--) {    // toner specks, some of two or four dots
      var k = Math.floor(Math.random() * W * H), s = Math.random();
      B[k] = 1; if (s < 0.4 && k % W < W - 1) B[k + 1] = 1; if (s < 0.15 && k + W + 1 < B.length) B[k + W] = B[k + W + 1] = 1;
    }
    x = Math.round(DRUM * W); var on = Math.random() < 0.5, len = 0;   // the scratch on the drum: the same place on every copy
    scr = new Uint8Array(H);                               // (kept: chalk does not cover it)
    for (y = 0; y < H; y++) { if (--len < 0) { on = !on; len = on ? 10 + Math.random() * 120 : 10 + Math.random() * 160; } if (on && Math.random() < 0.6) B[y * W + x] = scr[y] = 1; }
    var w = 6;                                             // the lid was not shut: a ragged black edge on the right
    for (y = 0; y < H; y++) {
      if (Math.random() < 0.35) w = Math.max(3, Math.min(11, w + (Math.random() < 0.5 ? -1 : 1)));
      for (x = W - w; x < W; x++) B[y * W + x] = 1;
    }
    return B;
  }
  // How heavy the toner lies: a little more here, a little less there, smooth over some 200 px (a grid of random
  // levels, joined by straight lines). Added to the threshold: below 0 the type thickens, above it thins.
  function toner(W, H) {
    var S = 200, gw = Math.ceil(W / S) + 2, gh = Math.ceil(H / S) + 2, n = new Float32Array(gw * gh), f = new Float32Array(W * H), x, y;
    for (x = 0; x < n.length; x++) n[x] = (Math.random() - 0.5) * 0.2;
    for (y = 0; y < H; y++) {
      var gy = y / S, j = gy | 0, v = gy - j;
      for (x = 0; x < W; x++) {
        var gx = x / S, k = gx | 0, u = gx - k, a = n[j * gw + k], b = n[j * gw + k + 1], c = n[(j + 1) * gw + k], e = n[(j + 1) * gw + k + 1];
        f[y * W + x] = (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + e * u) * v;
      }
    }
    return f;
  }
  function inside(r, x, y) { return !!r && x >= r[0] && x < r[2] && y >= r[1] && y < r[3]; }

  /* ---------------------------------------------------------------- 4. the lamp */

  function press() {
    if (run || h.snaking()) return;
    run = { wait: true }; lid(true); root.classList.add('t-copier-on');
    glass(function (G) {
      if (!run || !run.wait) return;                       // the snake came first, or the window changed
      var s = make(G.W, G.H), P = plan(G), B;
      step = P.step;
      B = develop(G, P.on && board ? function (B) { drift(B, G.W, G.H, P); } : null);
      if (P.on && !board) P.box = measure(B, G.W, P.ph);
      P.write = step <= 11;
      s.shift = P.shift;
      run = { G: G, B: B, P: P, seen: [], s: s, im: s.g.createImageData(G.W, G.H), t0: now(), done: 0, lamp: 0, k: 0 };
      gen++; size = [innerWidth, innerHeight];
      trail = pt && !pt.out ? [Object.assign({}, pt, { t: Math.min(pt.t, run.t0), k: pt.k || (pt.touch ? null : kind(pt.n, pt.x, pt.y)) })] : [];
      if (h.reduced || burst) { mark(run, trail[0], null); rows(run.G.H, run.t0 + 1e9); return finish(); }
      raf = requestAnimationFrame(frame);
    });
  }
  function frame(t) {
    var R = run; if (!R || R.wait) return;
    var y = Math.floor((t - R.t0) * SPEED / 1000 / STEP) * STEP - LAMP / 2;   // the lamp's top: what is above it is copied
    if (y >= R.G.H) { rows(R.G.H, t); return finish(); }
    rows(Math.max(0, y), t); raf = requestAnimationFrame(frame);
  }
  // Rows up to `to` are taken; the lamp is drawn under them. The pointer is copied whole wherever it was while the lamp
  // lay on it: held still, one sharp arrow; moved, a worm of them; carried down with the lamp, a long tail.
  function rows(to, t) {
    var R = run, W = R.G.W, H = R.G.H, from = R.done, end = Math.min(H, to + LAMP), top = from, p = null;
    while (R.k < trail.length && trail[R.k].t <= t) { p = trail[R.k++]; top = Math.min(top, mark(R, p, to)); }
    p = trail[R.k - 1]; if (p) top = Math.min(top, mark(R, p, to));
    paint(R, top, to, false); paint(R, to, end, true);
    R.done = to; R.lamp = end;
    R.s.g.putImageData(R.im, 0, 0, 0, top, W, Math.max(1, end - top));
  }
  function paint(R, a, b, lamp) {                          // rows a..b of the copy into the picture; under the lamp, in negative
    var B = R.B, p = R.im.data, W = R.G.W;
    for (var i = a * W; i < b * W; i++) { var c = B[i] ? (lamp ? PAPER : INK) : (lamp ? INK : PAPER); p[i * 4] = c[0]; p[i * 4 + 1] = c[1]; p[i * 4 + 2] = c[2]; p[i * 4 + 3] = 255; }
  }
  // The pointer p onto the copy, if the lamp (its top at `to`; null: anywhere) is on it. Returns the first row it touched.
  function mark(R, p, to) {
    if (!p || p.out || (p.touch && !p.down)) return Infinity;
    var B = R.B, W = R.G.W, H = R.G.H, x, y, i, c = CURSOR[p.k] || CURSOR.arrow;
    var y0 = p.touch ? Math.round(p.y - 26) : Math.round(p.y) - c[1], y1 = p.touch ? y0 + 52 : y0 + c[2].length;
    if (to != null && (y1 < to - 2 || y0 > to + LAMP + 2)) return Infinity;
    for (y = Math.max(0, y0); y < Math.min(H, y1); y++) {
      if (p.touch) {                                       // a fingertip, 40 x 52, its edge dithered
        var dy = (y - p.y) / 26;
        for (x = Math.max(0, Math.floor(p.x - 20)); x < Math.min(W, Math.ceil(p.x + 20)); x++) {
          var dx = (x - p.x) / 20, q = Math.sqrt(dx * dx + dy * dy);
          if (q < 1 && (q < 0.72 || BAYER[(y & 3) * 4 + (x & 3)] < (1 - q) / 0.28 * 16)) B[y * W + x] = 1;
        }
        continue;
      }
      var line = c[2][y - y0];
      for (i = 0; i < line.length; i++) { x = Math.round(p.x) - c[0] + i; if (x >= 0 && x < W && line[i] !== ' ') B[y * W + x] = line[i] === '#' ? 1 : 0; }
    }
    if (R.seen) R.seen.push(p);                            // what the lamp caught, for the story (step 4)
    return Math.max(0, y0);
  }
  // The lamp has gone: he has written on the paper, while nobody looked.
  function finish() {
    var R = run; cancelAnimationFrame(raf); run = null; trail = []; lid(false);
    if (R.P.write) { var l = story(R); if (l && note(R.B, R.G, R.P, l)) said = l; }
    paint(R, 0, R.G.H, false); R.s.g.putImageData(R.im, 0, 0);
    if (sheet) sheet.el.remove();
    sheet = R.s; copies++; deepest = Math.max(deepest, gen);
    try { h.store('copier', { t: Date.now(), n: copies, g: deepest }); } catch (e) {}
    if (burst && --burst) setTimeout(press, 0);
  }

  /* ---------------------------------------------------------------- 5. the tray */

  function make(W, H) {                                    // a sheet the size of the window, where the window is on the page
    var cv = h.el('canvas'), el = h.el('div', 't-copier', [cv]);
    cv.width = W; cv.height = H; cv.setAttribute('aria-hidden', 'true');
    el.style.width = W + 'px'; el.style.height = H + 'px'; el.style.left = scrollX + 'px'; el.style.top = scrollY + 'px';
    doc.body.appendChild(el);
    var b = el.getBoundingClientRect();                    // in case the page is not where the window starts
    if (Math.abs(b.left) > 0.5 || Math.abs(b.top) > 0.5) { el.style.left = scrollX - b.left + 'px'; el.style.top = scrollY - b.top + 'px'; }
    return { el: el, cv: cv, g: cv.getContext('2d') };
  }
  function away() {                                        // the original, at once: him in it, the board clean
    cancelAnimationFrame(raf); clearTimeout(wait); wait = 0; root.classList.remove('t-copier-on');
    if (run && run.s) run.s.el.remove();
    if (gen >= 1) { runs++; lastRunMax = step; }
    run = null; trail = []; gen = 0; step = 0; board = null; said = ''; burst = 0;
    if (sheet) { var f = sheet.el.contains(doc.activeElement); sheet.el.remove(); sheet = null; if (f) doc.activeElement.blur(); }
    lid(false);
  }

  // While the lamp runs the page is under the lid: a press does nothing, and its click is lost (but a double click still
  // goes back). After, a click (not a drag) is counted: one copies, after DBL ms if no second comes; two go back.
  addEventListener('pointerdown', function (e) {
    if (run) { e.preventDefault(); eatDown = true; down = null; return; }
    eatDown = false; down = [e.clientX, e.clientY];
  }, true);
  addEventListener('mousedown', function (e) {            // on the copy no word is selected, nothing takes the focus
    if (sheet && !run && e.target.closest && !e.target.closest(CONTROL)) e.preventDefault();
  }, true);
  addEventListener('pointercancel', function () { if (eatDown) { eatDown = false; eatUntil = now() + 600; } down = null; }, true);
  addEventListener('pointerup', function (e) {
    if (eatDown) { eatDown = false; eatUntil = now() + 600; down = null; }
  }, true);
  function count(e) {                                      // the click's number in a run of them (a tap may carry no detail)
    var t = now(), c = last && t - last.t < DBL + 120 && Math.abs(e.clientX - last.x) < 24 && Math.abs(e.clientY - last.y) < 24 ? last.c + 1 : 1;
    last = { t: t, x: e.clientX, y: e.clientY, c: c };
    return Math.max(c, e.detail || 0);
  }
  addEventListener('click', function (e) {
    var n = count(e), d = down; down = null;
    if (run || now() < eatUntil) {
      eatUntil = 0; e.preventDefault(); e.stopPropagation();
      if (n === 2 && run && !(hold && hold.on)) away();
      return;
    }
    if (d && (Math.abs(e.clientX - d[0]) > 8 || Math.abs(e.clientY - d[1]) > 8)) return;   // a drag, not a click
    if (n >= 2) {                                          // a double click: the copy that was coming is not made
      clearTimeout(wait); wait = 0;
      if (sheet && n === 2) { e.preventDefault(); away(); }
      return;
    }
    if (h.snaking()) return;
    if (!spot(e.target, e.clientX, e.clientY)) { if (sheet && e.target.closest && e.target.closest(CONTROL)) away(); return; }
    if (sheet) e.preventDefault();
    clearTimeout(wait);
    wait = setTimeout(function () { wait = 0; if (quiet()) press(); }, DBL);
  }, true);
  addEventListener('resize', function () {                 // another window, another page under it
    if ((sheet || run) && (innerWidth !== size[0] || Math.abs(innerHeight - size[1]) > (h.coarse ? 160 : 0))) away();
  });
  h.snake(function (on) { if (on) { clearTimeout(pending); pending = 0; clearTimeout(wait); wait = 0; clearTimeout(hold && hold.timer); hold = null; away(); } });

  // The page as text: the statement, the tree as tree(1) draws it, in the order it is sorted now, and a signature.
  function text(n) {
    var say = h.say ? Array.prototype.map.call(h.say.childNodes, function (c) { return c.nodeName === 'BR' ? '\n' : c.textContent; }).join('') : '';
    var out = say.split('\n').map(function (l) { return l.replace(/\s+/g, ' ').trim(); }).filter(Boolean);
    var top = h.tree && h.tree.querySelector('.root'), dirs = h.tree ? h.$$('.tree > ul > li') : [];
    if (top) out.push('', top.textContent.trim());
    dirs.forEach(function (li, i) {
      var last = i === dirs.length - 1, s = li.querySelector('summary'), kids = Array.prototype.filter.call(li.querySelectorAll('ul > li'), function (k) { return k.closest('ul').closest('li') === li; });
      out.push((last ? '└── ' : '├── ') + (s ? s.textContent.trim() : ''));
      kids.forEach(function (k, j) {
        var a = k.querySelector('a'), lock = k.querySelector('small');
        out.push((last ? '    ' : '│   ') + (j === kids.length - 1 ? '└── ' : '├── ') + (a ? a.textContent.trim() : '') + (lock ? ' ' + lock.textContent.trim() : ''));
      });
    });
    var c = doc.querySelector('link[rel="canonical"]'), url = c ? c.href : location.origin + '/';
    return out.join('\n') + '\n\n-- \n' + (said.replace(/\u00a0/g, ' ') || 'copy ' + n + ' of ' + url) + '\n';
  }

  /* ---------------------------------------------------------------- 6. the board */

  // Where the photo lies on this copy (each copy lands 1 px down and right of the one it was made from), where its board
  // is, and whether that is whole on the glass: then this copy is the story's next step.
  function plan(G) {
    var P = { shift: 1, on: false, step: step + 1 };
    if (!G.pic || !h.img) return P;
    var b = h.img.getBoundingClientRect(), W = G.W, H = G.H;
    if (sheet && sheet.shift && inside(G.cov, b.left + b.width / 2, b.top + b.height / 2)) P.shift = sheet.shift + 1;
    var ph = P.ph = [Math.round(b.left) + P.shift, Math.round(b.top) + P.shift, Math.round(b.right) + P.shift, Math.round(b.bottom) + P.shift], w = ph[2] - ph[0], hh = ph[3] - ph[1];
    var box = P.box = board ? [Math.round(ph[0] + board[0] * w), Math.round(ph[1] + board[1] * hh), Math.round(ph[0] + board[2] * w), Math.round(ph[1] + board[3] * hh)]
      : [ph[0], ph[1], ph[2], ph[1] + Math.ceil(hh * 0.3)];   // not found yet: what must be on the glass to find it
    P.on = w > 20 && hh > 20 && box[0] >= 0 && box[1] >= 0 && box[2] <= W && box[3] <= H;
    return P;
  }
  function measure(B, W, ph) {                             // the rows from the top that came out (nearly) all black
    var w = ph[2] - ph[0], hh = ph[3] - ph[1], cap = Math.floor(hh * 0.3), n = 0, x, y, s;
    for (y = ph[1]; y < ph[1] + cap; y++) { for (s = 0, x = ph[0]; x < ph[2]; x++) s += B[y * W + x]; if (s < 0.85 * w) break; n++; }
    if (n < 22) n = Math.round(hh * 0.22);
    var box = [ph[0] + 3, ph[1] + 3, ph[2] - 3, ph[1] + n - 2];
    board = [(box[0] - ph[0]) / w, (box[1] - ph[1]) / hh, (box[2] - ph[0]) / w, (box[3] - ph[1]) / hh];
    return box;
  }
  // The photo, board and all: turned round on step 3, faded on 6 and 7, gone on 8. The drum's scratch is left alone.
  function drift(B, W, H, P) {
    var k = P.step, ph = P.ph, dc = Math.round(DRUM * W), y1 = Math.min(H, ph[3]), x, y, a, b, t;
    if (k === 3) for (y = Math.max(0, ph[1]); y < y1; y++) for (a = ph[0], b = ph[2] - 1; a < b; a++, b--) {
      if (a < 0 || b >= W || a === dc || b === dc) continue;
      t = B[y * W + a]; B[y * W + a] = B[y * W + b]; B[y * W + b] = t;
    }
    var keep = { 6: 0.45, 7: 0.2, 8: 0 }[k];
    if (keep != null) for (y = Math.max(0, ph[1]); y < y1; y++) for (x = Math.max(0, ph[0]); x < Math.min(W, ph[2]); x++) {
      if (x !== dc && B[y * W + x] && Math.random() >= keep) B[y * W + x] = 0;
    }
  }
  // The line, written in his hand in toner on the empty paper of the copy, never on the page's own things: big (2 dots a
  // pixel) if it finds room so, else small. Room: 8 px cells of the copy with at most 1 dark dot (the drum's scratch not
  // counted, the lid's strip never), the line with 16 px of paper all round; of all the places with room, the one nearest
  // the photo. Crooked, climbing, skipping, dusty. False if there is no room anywhere.
  function note(B, G, P, msg) {
    var W = G.W, H = G.H, S = 8, cw = Math.floor(W / S), chh = Math.floor(H / S), dc = Math.round(DRUM * W), x, y, i, j;
    var full = new Int32Array((cw + 1) * (chh + 1));         // summed table of the cells that are not empty
    for (j = 0; j < chh; j++) for (i = 0; i < cw; i++) {
      var dk = i * S + S > W - 14 ? 9 : 0;
      for (y = j * S; y < j * S + S && dk <= 1; y++) for (x = i * S; x < i * S + S; x++) if (x !== dc && B[y * W + x]) dk++;
      full[(j + 1) * (cw + 1) + i + 1] = (dk > 1 ? 1 : 0) + full[j * (cw + 1) + i + 1] + full[(j + 1) * (cw + 1) + i] - full[j * (cw + 1) + i];
    }
    var ph = P.ph || [W / 2, H / 2, W / 2, H / 2], cx = (ph[0] + ph[2]) / 2, cy = (ph[1] + ph[3]) / 2, narrow = W < 600;
    var tries = narrow ? [[2, W - 48], [1, W - 48]] : [[2, 380], [2, 240], [1, 300]];
    for (var t = 0; t < tries.length; t++) {
      var s = tries[t][0], ind = rnd(4), L = fit(msg, tries[t][1], 1e4, s, ind); if (!L.all) continue;
      var bw = 2 + s * L.lines.reduce(function (m, l, k) { for (var w = (k ? 0 : ind), n = 0; n < l.length; n++) w += adv(l[n]); return Math.max(m, w); }, 0);
      var bh = 2 + L.top + (11 * (L.lines.length - 1) + 9) * s + 6, nw = Math.ceil((bw + 32) / S), nh = Math.ceil((bh + 32) / S), best = null;
      for (j = 0; j + nh <= chh; j++) for (i = 0; i + nw <= cw; i++) {
        var a = (j + nh) * (cw + 1), b = j * (cw + 1);
        if (full[a + i + nw] - full[b + i + nw] - full[a + i] + full[b + i]) continue;
        var px = i * S + (nw * S - bw) / 2, py = j * S + (nh * S - bh) / 2, d = Math.hypot(px + bw / 2 - cx, py + bh / 2 - cy) + Math.random() * 40;
        if (!best || d < best.d) best = { d: d, x: Math.round(px), y: Math.round(py) };
      }
      if (best) { ink(B, W, [best.x, best.y, best.x + bw, best.y + bh], L, ind, dc); return true; }
    }
    return false;
  }
  function ink(B, W, box, L, ind, dc) {
    var s = L.s;
    function dot(x, y, one) {                              // one: a grain of dust; else 1 pixel in 10 skipped, as a pencil does
      for (var j = y; j < y + (one ? 1 : s); j++) for (var i = x; i < x + (one ? 1 : s); i++)
        if ((one || Math.random() >= 0.1) && i >= box[0] && i < box[2] && j >= box[1] && j < box[3] && i !== dc) B[j * W + i] = 1;
    }
    L.lines.forEach(function (l, k) {
      var x = box[0] + 1 + (k ? 0 : ind) * s, top = box[1] + 1 + L.top + 11 * s * k, x0 = x;
      for (var i = 0; i < l.length; i++) {
        if (l[i] === ' ' || l[i] === '\u00a0') { x += 3 * s; continue; }
        var g = CHALK[l[i]]; if (!g) continue;
        var gy = top + rnd(3) - 1 - Math.floor(i / 5);      // a pixel high or low, and up a pixel every 5 letters, at any size
        g.forEach(function (row, r) { for (var c = 0; c < row.length; c++) if (row[c] === '#') dot(x + c * s, gy + r * s); });
        x += (wide(g) + 1) * s;
      }
      for (var n = 1 + rnd(3); n > 0; n--) dot(x0 + rnd(Math.max(1, x - x0)), top + 7 * s + rnd(4), true);   // dust, under the line
    });
  }
  function wide(g) { return g.reduce(function (m, r) { return Math.max(m, r.length); }, 0); }
  function adv(ch) { return ch === ' ' || ch === '\u00a0' ? 3 : CHALK[ch] ? wide(CHALK[ch]) + 1 : 0; }
  // Words into lines, in dots of s pixels: the board's width less 1 px each side, the first line indented. Each line
  // climbs a pixel every 5 letters and a letter may sit a pixel high or low: `top` (px) leaves room for that.
  function fit(msg, bw, bh, s, ind) {
    var Wd = Math.floor((bw - 2) / s), words = msg.split(' '), lines = [], cur = '', used = 0, i;
    function len(t) { for (var w = 0, j = 0; j < t.length; j++) w += adv(t[j]); return w - 1; }
    function top(ls) { return ls.reduce(function (m, l, k) { return Math.max(m, Math.floor((l.length - 1) / 5) + 1 - 11 * s * k); }, 1); }
    function fits(ls) { return top(ls) + (11 * (ls.length - 1) + 9) * s + 1 <= bh - 2; }
    for (i = 0; i < words.length; i++) {
      var t = cur ? cur + ' ' + words[i] : words[i];
      if (len(t) <= Wd - (lines.length ? 0 : ind)) { if (!fits(lines.concat([t]))) break; cur = t; used++; continue; }
      if (!cur) break;                                     // a word wider than the board
      lines.push(cur); cur = ''; i--;
    }
    if (cur) lines.push(cur);
    return { lines: lines, all: used === words.length, s: s, top: top(lines) };
  }

  /* ---------------------------------------------------------------- 7. the story */

  function story(R) {
    var k = R.P.step, c = clock(), hr = c.getHours(), yr = c.getFullYear();
    function hm(d) { var x = d.getHours(), m = d.getMinutes(); return (x % 12 || 12) + ':' + (m < 10 ? '0' : '') + m + '\u00a0' + (x < 12 ? 'am' : 'pm'); }   // (one word: not parted at the edge)
    var year = hr < 5 ? 'it is 2002 here. ' + (hr % 12 || 12) + ' am there. go to bed.' : 'it is 2002 here. is it ' + yr + ' there?';
    if (k === 1) return runs ? (lastRunMax >= 8 ? 'it is 2002 again.' : 'still 2002 here.') : prev ? 'you came back. it is still 2002 here.' : year;
    if (k === 2) {
      if (runs) return year;
      if (prev) { var d = Math.floor((Date.now() - prev.t) / 864e5); return d >= 1 ? d + (d === 1 ? ' day' : ' days') + ' there. not one minute here.' : 'last time it was ' + hm(new Date(prev.t)) + ' there.'; }
      return (yr - 2002) + ' years between us.';
    }
    return {
      3: hm(c) + ' there. morning here.', 4: 'is the internet still slow there?', 5: 'do you still write on blackboards there?',
      6: 'the page says i make devices. do i?', 7: 'do i still collect toys there?', 8: 'the bell rang here. i have to go.',
      9: (h.coarse ? 'tap' : 'click') + ' twice and it is 2002 again.', 10: 'see you in ' + yr + '.', 11: 'bye.'
    }[k] || null;
  }
});
