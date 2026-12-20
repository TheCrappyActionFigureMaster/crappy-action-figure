/* 3-copier.js — click bare paper, or copy with nothing selected (Ctrl+C, Cmd+C), and the page goes through a
 * photocopier. A lamp sweeps down the window, and behind it the page comes out as a harsh 1-bit photocopy: the type gone
 * jagged, the boy a black and white cutout, a black edge down the side where the lid was not shut. The pointer is copied
 * too, as it was when the lamp went over it: hold still and it is a sharp arrow, move and it is a worm. Click the copy
 * (or copy it) and it is copied again, a generation worse each time. A double click, or 'original', and the page is
 * back. On a phone: tap bare paper to copy, tap the copy to copy it again, double-tap to go back; a finger on the glass
 * while the lamp passes is copied as a black fingertip (or hold a finger still on bare paper: that copies too).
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
 *   5. the tray    the copy lies on the page (it scrolls with it). A click on it copies it again; a double click, or
 *                  'original', takes it away; a click on a link or a control takes it away and does what it would do.
 *                  While it lies there no word is selected and a double tap does not zoom. The clipboard gets the page
 *                  as text, signed with the copy's number. A new visit starts from the original.
 */
HOME.toy(function (h) {
  'use strict';
  var doc = document, root = doc.documentElement, css = getComputedStyle(root);
  var col = function (v, d) { var s = css.getPropertyValue(v).trim() || d, m = /^#?(\w)(\w)(\w)$/.exec(s); if (m) s = m[1] + m[1] + m[2] + m[2] + m[3] + m[3]; var n = parseInt(s.replace('#', ''), 16) || 0; return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  var INK = col('--ink', '#0a0a0a'), PAPER = col('--paper', '#fff');
  var SPEED = 600, STEP = 4, LAMP = 14, HOLD = 700, DBL = 280, BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  var CONTROL = 'a, button, input, textarea, select, label, summary, [contenteditable], [tabindex], iframe, .toy-switch, .t-copier-tag';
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

  var DRUM = 0.12 + Math.random() * 0.76;                 // where this visit's copier has its scratch, across the window
  var gen = 0, sheet = null, run = null, raf = 0, pt = null, trail = [], pending = 0, wait = 0, last = null, hold = null, eatDown = false, eatUntil = 0, down = null, size = [innerWidth, innerHeight];
  function now() { return performance.now(); }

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

  function develop(G) {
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
    for (i = Math.round(W * H * 0.00012); i > 0; i--) {    // toner specks, some of two or four dots
      var k = Math.floor(Math.random() * W * H), s = Math.random();
      B[k] = 1; if (s < 0.4 && k % W < W - 1) B[k + 1] = 1; if (s < 0.15 && k + W + 1 < B.length) B[k + W] = B[k + W + 1] = 1;
    }
    x = Math.round(DRUM * W); var on = Math.random() < 0.5, len = 0;   // the scratch on the drum: the same place on every copy
    for (y = 0; y < H; y++) { if (--len < 0) { on = !on; len = on ? 10 + Math.random() * 120 : 10 + Math.random() * 160; } if (on && Math.random() < 0.6) B[y * W + x] = 1; }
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
      var s = make(G.W, G.H);
      run = { G: G, B: develop(G), s: s, im: s.g.createImageData(G.W, G.H), t0: now(), done: 0, lamp: 0, k: 0 };
      gen++; size = [innerWidth, innerHeight];
      trail = pt && !pt.out ? [Object.assign({}, pt, { t: Math.min(pt.t, run.t0), k: pt.k || (pt.touch ? null : kind(pt.n, pt.x, pt.y)) })] : [];
      if (h.reduced) { mark(run, trail[0], null); rows(run.G.H, run.t0 + 1e9); return finish(); }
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
    return Math.max(0, y0);
  }
  function finish() {
    var R = run; cancelAnimationFrame(raf); run = null; trail = []; lid(false);
    paint(R, 0, R.G.H, false); R.s.g.putImageData(R.im, 0, 0);
    if (sheet) sheet.el.remove();
    sheet = R.s; sheet.tag.hidden = false;
  }

  /* ---------------------------------------------------------------- 5. the tray */

  function make(W, H) {                                    // a sheet the size of the window, where the window is on the page
    var cv = h.el('canvas'), back = h.el('button', '', 'original'), tag = h.el('p', 't-copier-tag', [h.el('span', '', gen ? 'copy ' + (gen + 1) + ' of copy ' + gen : 'copy 1'), back]), el = h.el('div', 't-copier', [cv, tag]);
    cv.width = W; cv.height = H; cv.setAttribute('aria-hidden', 'true'); tag.hidden = true; back.setAttribute('aria-label', 'Back to the original');
    back.addEventListener('click', function () { away(); });
    el.style.width = W + 'px'; el.style.height = H + 'px'; el.style.left = scrollX + 'px'; el.style.top = scrollY + 'px';
    doc.body.appendChild(el);
    var b = el.getBoundingClientRect();                    // in case the page is not where the window starts
    if (Math.abs(b.left) > 0.5 || Math.abs(b.top) > 0.5) { el.style.left = scrollX - b.left + 'px'; el.style.top = scrollY - b.top + 'px'; }
    var sw = doc.querySelector('.toy-switch');             // the review rows on localhost sit in that corner
    if (sw && sw.getBoundingClientRect().height) tag.style.bottom = Math.round(sw.getBoundingClientRect().height) + 12 + 'px';
    return { el: el, cv: cv, g: cv.getContext('2d'), tag: tag };
  }
  function away() {                                        // the original, at once
    cancelAnimationFrame(raf); clearTimeout(wait); wait = 0; root.classList.remove('t-copier-on');
    if (run && run.s) run.s.el.remove();
    run = null; trail = []; gen = 0;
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
    if (e.target.closest && e.target.closest('.t-copier-tag')) return;   // its button does its own work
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
    return out.join('\n') + '\n\n-- \ncopy ' + n + ' of ' + url + '\n';
  }
});
