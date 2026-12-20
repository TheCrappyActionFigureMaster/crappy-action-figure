/* 2-loose-cursor.js — shake the mouse hard, the way people do to find their pointer, or click on bare paper, and the
 * pointer drops off. It falls from right where it was, as a thing: the arrow, the I-beam or the pointing hand,
 * whichever was showing, tumbles in steps of 15°, bounces on the letters, and lies where it lands. Your own pointer is
 * gone (cursor: none), but it still works: a ghost hand. Click anywhere and the cursor flies back to it like a magnet;
 * where it lands, your pointer is back. That click does nothing else.
 *
 *   1. the drop     a shake: four turns of the mouse's horizontal direction within 600 ms, each swing over 60 px. A
 *                   turn only counts after 8 px back the other way, so a trembling hand on a slow swipe is not a
 *                   shake; it snaps off with the hand's speed. Or a click on bare paper (h.blank): it just lets go.
 *                   Either way its hotspot starts on the pointer's, so it is the pointer that drops. Mouse and pen
 *                   only: a finger has no cursor to lose, so on a phone there is nothing.
 *   2. the sprites  three 1-bit cursors, the size of the real ones: Yaru's at 24 (the X11 default here), whose
 *                   glyphs are 12 x 19 (arrow), 7 x 17 (I-beam) and 17 x 18 (hand) px, and so are these, hotspots
 *                   where Yaru has them; Windows' and the Mac's are about as big. One pixel a CSS pixel, as the
 *                   pointer is the same size in CSS px on any screen (a 2x screen draws both twice as fine). Black,
 *                   white rim. Which one falls is the one the browser showed: the element's CSS cursor, or for
 *                   `auto`, an I-beam over text. Turned by nearest neighbour, so a turned cursor is still 1 bit,
 *                   jagged as it would have been.
 *   3. the ground   what it falls on is the ink of the page: h.raster() draws the page as it stands, and every pixel
 *                   that stands out from its paper (letters, rules, frames, the tree's twigs) is solid. The photo is a
 *                   solid block. A bite of the snake is a hole in it: a letter with a bite out has no ledge there.
 *                   It is drawn again when the tree is sorted, a folder folds, the guestbook changes or the window
 *                   is resized: what was under the cursor may be gone, and then it falls on.
 *   4. the fall     honest physics, 60 steps a second: gravity, a bounce that keeps 30% of the speed, friction on a
 *                   ledge, and a cursor whose middle is not over what holds it up tips over that edge, 15° at a
 *                   time, until it lies on something. Where its tip lands on a link, that link shows as pointed at.
 *   5. the ghost    the real pointer, unseen, still hovers. Near the cursor it makes it twitch 1 px; fast through
 *                   it, it kicks it along. Under the arrows, while it is off: cursor: none.
 *   6. the magnet   the next press anywhere (any button) is swallowed, its click too: no link is followed, nothing is
 *                   focused or selected. The cursor feels the pull (2 px toward the hand), then flies to it in steps
 *                   of 1/30 s, faster as it comes, turning upright 15° at a time, and lands with its hotspot on the
 *                   pointer's: then the real pointer is shown again in its place. A key (not an arrow, Escape or
 *                   a modifier) calls it back too, and lets the key through. The second press of the double click
 *                   that dropped it is only swallowed. A reload puts the pointer back.
 * With reduced motion it falls all the same, but you only see where it lies, and it comes back at once.
 */
HOME.toy(function (h) {
  'use strict';
  var doc = document, root = doc.documentElement;
  var STEP = Math.PI / 12, G = 2600, BOUNCE = 0.3, DT = 1 / 60;

  /* ---------------------------------------------------------------- 2. the sprites */

  // '#' ink, '.' paper, ' ' nothing. hot: the pixel that points, the one drawn on the pointer's own pixel. Measured off
  // /usr/share/icons/Yaru/cursors/{left_ptr,xterm,hand2} at nominal size 24 (glyph box, hotspot), and drawn 1-bit.
  var SPRITES = {
    arrow: { hot: [1, 1], rows: [                          // 12 x 19
      '.           ',
      '..          ',
      '.#.         ',
      '.##.        ',
      '.###.       ',
      '.####.      ',
      '.#####.     ',
      '.######.    ',
      '.#######.   ',
      '.########.  ',
      '.#########. ',
      '.######.....',
      '.###.##.    ',
      '.##..##.    ',
      '.#.  .##.   ',
      '..   .##.   ',
      '.     .##.  ',
      '      .##.  ',
      '       ..   '] },
    beam: { hot: [4, 9], rows: [                           // 7 x 17
      '.......',
      '.##.##.',
      '...#...',
      '  .#.  ',
      '  .#.  ',
      '  .#.  ',
      '  .#.  ',
      '  .#.  ',
      '  .#.  ',
      '  .#.  ',
      '  .#.  ',
      '  .#.  ',
      '  .#.  ',
      '  .#.  ',
      '...#...',
      '.##.##.',
      '.......'] },
    hand: { hot: [5, 3], rows: [                           // 17 x 18
      '     ..          ',
      '    .##.         ',
      '    .##.         ',
      '    .##.         ',
      '    .##.         ',
      '    .##...       ',
      '    .##.##...    ',
      '    .##.##.##... ',
      '    .##.##.##.##.',
      ' .. .###########.',
      '.##..###########.',
      '.###.###########.',
      '..##############.',
      ' ..#############.',
      '  .############. ',
      '   .##########.  ',
      '    .########.   ',
      '    ..........   '] }
  };
  Object.keys(SPRITES).forEach(function (k) {             // even sides, so that the hot pixel lands on a whole pixel
    var s = SPRITES[k], w = Math.max.apply(null, s.rows.map(function (r) { return r.length; }));
    s.w = w + w % 2; s.rows = s.rows.map(function (r) { return r.padEnd(s.w); }); if (s.rows.length % 2) s.rows.push(Array(s.w + 1).join(' '));
    s.h = s.rows.length; s.S = Math.ceil(Math.hypot(s.w, s.h) / 2) * 2 + 2; s.poses = [];
  });
  // One of 24 turns: the pixels it covers (offsets in its S x S square), what it looks like, its middle, its tip.
  // Each pixel is the one of the bitmap its middle turns back onto (nearest neighbour). Then its 1-bit edge is drawn
  // again, for a turned edge falls apart in steps: a rim of paper beside every pixel of ink (side by side, not corner
  // to corner, as the bitmaps have it: upright, a cursor is its bitmap as drawn).
  function pose(s, r) {
    if (s.poses[r]) return s.poses[r];
    var a = r * STEP, c = Math.cos(a), n = Math.sin(a), S = s.S, at = new Uint8Array(S * S), im = new ImageData(S, S), px = [], mx = 0, my = 0, i, j, k;
    for (j = 0; j < S; j++) for (i = 0; i < S; i++) {
      var u = i + 0.5 - S / 2, v = j + 0.5 - S / 2, si = Math.floor(c * u + n * v + s.w / 2 + 1e-6), sj = Math.floor(-n * u + c * v + s.h / 2 + 1e-6);   // a quarter turn lands on whole pixels
      var ch = si >= 0 && sj >= 0 && sj < s.h ? s.rows[sj].charAt(si) : ''; at[j * S + i] = ch === '#' ? 2 : ch === '.' ? 1 : 0;
    }
    var got = function (x, y, v) { return x >= 0 && y >= 0 && x < S && y < S && at[y * S + x] === v; };
    var edge = at.slice();
    for (j = 0; j < S; j++) for (i = 0; i < S; i++) if (!at[j * S + i] && (got(i - 1, j, 2) || got(i + 1, j, 2) || got(i, j - 1, 2) || got(i, j + 1, 2))) edge[j * S + i] = 1;
    for (k = 0; k < S * S; k++) if (edge[k]) {
      var v8 = edge[k] === 2 ? 10 : 255; im.data[k * 4] = im.data[k * 4 + 1] = im.data[k * 4 + 2] = v8; im.data[k * 4 + 3] = 255;
      px.push(k % S, Math.floor(k / S)); mx += k % S + 0.5; my += Math.floor(k / S) + 0.5;
    }
    var hx = s.hot[0] + 0.5 - s.w / 2, hy = s.hot[1] + 0.5 - s.h / 2;
    return (s.poses[r] = { im: im, px: px, mx: mx / (px.length / 2), my: my / (px.length / 2), tx: c * hx - n * hy, ty: n * hx + c * hy });
  }
  function which(t, x, y) {                                // the cursor the browser was showing at x, y (client px)
    if (!t || t.nodeType !== 1) return 'arrow';
    var c = getComputedStyle(t).cursor;
    if (c === 'pointer') return 'hand';
    if (/text/.test(c) || (c === 'auto' && /^(INPUT|TEXTAREA)$/.test(t.tagName)) || t.isContentEditable) return 'beam';
    if (c !== 'auto') return 'arrow';
    var p = doc.caretPositionFromPoint ? doc.caretPositionFromPoint(x, y) : null, r = doc.caretRangeFromPoint && !p ? doc.caretRangeFromPoint(x, y) : null;
    var node = p ? p.offsetNode : r && r.startContainer, off = p ? p.offset : r && r.startOffset;
    if (!node || node.nodeType !== 3) return 'arrow';
    var q = doc.createRange();
    for (var i = Math.max(0, off - 1); i <= Math.min(node.data.length - 1, off); i++) {
      q.setStart(node, i); q.setEnd(node, i + 1);
      var hit = Array.prototype.some.call(q.getClientRects(), function (b) { return x >= b.left && x <= b.right && y >= b.top && y <= b.bottom; });
      if (hit && node.data.charAt(i).trim()) return 'beam';
    }
    return 'arrow';
  }

  /* ---------------------------------------------------------------- 3. the ground */

  var map = null, W = 0, H = 0, origin = { x: 0, y: 0 }, cv = h.el('canvas', 't-lc'), g = cv.getContext('2d');
  cv.setAttribute('aria-hidden', 'true'); cv.hidden = true; doc.body.appendChild(cv);
  function lum(c) { var m = /rgba?\(([\d.]+), ([\d.]+), ([\d.]+)(?:, ([\d.]+))?/.exec(c); return !m || (m[4] !== undefined && +m[4] < 0.5) ? -1 : 0.299 * m[1] + 0.587 * m[2] + 0.114 * m[3]; }
  function ground() {
    var one = h.wide(), sx = scrollX, sy = scrollY;
    W = one ? innerWidth : Math.max(innerWidth, root.scrollWidth); H = one ? innerHeight : Math.min(8000, Math.max(innerHeight, root.scrollHeight));
    var c = h.raster({ box: { x: -sx, y: -sy, w: W, h: H }, scale: 1, skip: 'img, .toy-under' }), d = c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, W, H).data;
    // What is paper where: white unless something with a dark background is painted there (in page order).
    var dark = new Uint8Array(W * H), fill = function (a, b, v) {
      var x0 = Math.max(0, Math.floor(b.left + sx)), y0 = Math.max(0, Math.floor(b.top + sy)), x1 = Math.min(W, Math.ceil(b.right + sx)), y1 = Math.min(H, Math.ceil(b.bottom + sy));
      for (var y = y0; y < y1; y++) a.fill(v, y * W + x0, Math.max(y * W + x0, y * W + x1));
    };
    [root, doc.body].concat(h.$$('main, main *')).forEach(function (n) {
      var l = lum(getComputedStyle(n).backgroundColor); if (l < 0) return;
      var rs = n === root || n === doc.body ? [{ left: -sx, top: -sy, right: W - sx, bottom: H - sy }] : n.getClientRects();
      Array.prototype.forEach.call(rs, function (b) { fill(dark, b, l < 128 ? 1 : 0); });
    });
    map = new Uint8Array(W * H);
    for (var k = 0; k < W * H; k++) { var v = 0.299 * d[k * 4] + 0.587 * d[k * 4 + 1] + 0.114 * d[k * 4 + 2]; map[k] = dark[k] ? v > 70 : v < 200; }
    h.$$('main img').forEach(function (n) { if (getComputedStyle(n).visibility === 'visible') fill(map, n.getBoundingClientRect(), 1); });
    bites(sx, sy);
    var o = cv.style; o.left = o.top = '0px'; cv.hidden = false; var b = cv.getBoundingClientRect(); origin.x = b.left + sx; origin.y = b.top + sy;
  }
  // The snake's bites are masks on the parts it ate (snake.js, "ruins"): a layer of holes each, from the part's top
  // left, in device pixels. Where a layer is opaque, the part is gone, and so is its ledge.
  function bites(sx, sy) {
    h.$$('main *').forEach(function (n) {
      var im = n.style.maskImage || n.style.webkitMaskImage; if (!im) return;
      var b = n.getBoundingClientRect(), m = map, w = W, x0 = b.left + sx, y0 = b.top + sy;
      if (!/url\(/.test(im)) { if (/#0000/.test(im)) for (var y = Math.max(0, Math.floor(y0)); y < Math.min(H, Math.ceil(y0 + b.height)); y++) m.fill(0, y * w + Math.max(0, Math.floor(x0)), y * w + Math.max(0, Math.min(w, Math.ceil(x0 + b.width)))); return; }
      var urls = im.match(/url\("?[^")]+"?\)/g) || [], sizes = (n.style.maskSize || n.style.webkitMaskSize || '').split(',');
      urls.forEach(function (u, i) {
        var pic = new Image(), sz = (sizes[i] || '').trim().split(/\s+/).map(parseFloat);
        pic.onload = function () {
          if (map !== m) return;                           // drawn again since
          var cw = Math.ceil(sz[0] || pic.width), chh = Math.ceil(sz[1] || pic.height), c = h.el('canvas'), cg = c.getContext('2d', { willReadFrequently: true }); c.width = cw; c.height = chh;
          cg.imageSmoothingEnabled = false; cg.drawImage(pic, 0, 0, sz[0] || pic.width, sz[1] || pic.height);
          var a = cg.getImageData(0, 0, cw, chh).data;
          for (var j = 0; j < chh; j++) for (var i2 = 0; i2 < cw; i2++) {
            var X = Math.round(x0) + i2, Y = Math.round(y0) + j; if (a[(j * cw + i2) * 4 + 3] > 127 && X >= 0 && Y >= 0 && X < W && Y < H) m[Y * W + X] = 0;
          }
          wake();
        };
        pic.src = u.replace(/^url\("?|"?\)$/g, '');
      });
    });
  }

  /* ---------------------------------------------------------------- 4. the fall */

  var body = null, raf = 0, last = 0, acc = 0, pointed = null;
  function solid(X, Y) { return X < 0 || X >= W || Y >= H ? true : Y < 0 ? false : map[Y * W + X] === 1; }
  function fits(x, y, r, ghost) {                          // can the cursor be here, turned r, without going into something?
    var p = pose(body.s, r), ox = Math.round(x) - body.s.S / 2, oy = Math.round(y) - body.s.S / 2;
    for (var k = 0; k < p.px.length; k += 2) { var X = ox + p.px[k], Y = oy + p.px[k + 1]; if (ghost ? X < 0 || X >= W || Y >= H : solid(X, Y)) return false; }
    return true;
  }
  function under(x, y, r) {                                // the pixels of the cursor that rest on something: their x range
    var p = pose(body.s, r), ox = Math.round(x) - body.s.S / 2, oy = Math.round(y) - body.s.S / 2, lo = 1e9, hi = -1e9;
    for (var k = 0; k < p.px.length; k += 2) if (solid(ox + p.px[k], oy + p.px[k + 1] + 1)) { lo = Math.min(lo, p.px[k]); hi = Math.max(hi, p.px[k] + 1); }
    return hi < lo ? null : [lo, hi];
  }
  function turn(b, r) {                                    // to turn, it may have to step up or aside a pixel or three
    var tries = [[0, 0], [0, -1], [0, -2], [-1, 0], [1, 0], [0, -3], [-1, -1], [1, -1], [-2, -1], [2, -1], [0, -4]];
    for (var i = 0; i < tries.length; i++) if (fits(b.x + tries[i][0], b.y + tries[i][1], r, b.ghost)) { b.x += tries[i][0]; b.y += tries[i][1]; b.r = r; return true; }
    return false;
  }
  function tick() {                                        // one step of 1/60 s; true when it lies still
    var b = body, p, dy0 = b.vy;
    if (b.ghost && fits(b.x, b.y, b.r)) b.ghost = false;   // out of what it started in
    b.vy = Math.min(b.vy + G * DT, 2400); b.a += b.w * DT;
    var r = ((Math.round(b.a / STEP) % 24) + 24) % 24;
    if (r !== b.r && !turn(b, r)) { b.a = b.r * STEP; b.w *= -0.3; }
    var dx = b.vx * DT, dy = b.vy * DT, n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (var i = 0; i < n; i++) {
      if (dx) {
        if (fits(b.x + dx / n, b.y, b.r, b.ghost)) b.x += dx / n;
        else if (b.vy >= 0 && fits(b.x + dx / n, b.y - 1, b.r, b.ghost)) { b.x += dx / n; b.y -= 1; }   // a step up, as onto a serif
        else { b.vx = -b.vx * BOUNCE; dx = 0; b.w += -b.vx / 120; }
      }
      if (dy) {
        if (fits(b.x, b.y + dy / n, b.r, b.ghost)) b.y += dy / n;
        else {
          if (dy > 0) {                                    // it lands: a bounce, and a spin from where it hit
            p = pose(b.s, b.r); var u = under(b.x, b.y, b.r), lever = u ? p.mx - (u[0] + u[1]) / 2 : 0;
            b.w = Math.max(-14, Math.min(14, b.w * 0.5 + lever * Math.abs(dy0) * 0.0016));
            b.vy = Math.abs(b.vy) > 90 ? -b.vy * BOUNCE : 0; b.vx *= 0.75;
          } else b.vy = 0;
          dy = 0;
        }
      }
    }
    var on = !b.ghost && !fits(b.x, b.y + 1, b.r);
    if (!on) { b.still = 0; return false; }
    p = pose(b.s, b.r); var s = under(b.x, b.y, b.r);
    b.vx *= 0.86; if (Math.abs(b.vx) < 4) b.vx = 0;
    if (s && p.mx < s[0] - 0.25) { b.w = Math.max(-10, Math.min(b.w, 0) - 0.6); b.vx -= 8; b.still = 0; }      // its middle hangs over the edge: it tips
    else if (s && p.mx > s[1] + 0.25) { b.w = Math.min(10, Math.max(b.w, 0) + 0.6); b.vx += 8; b.still = 0; }
    else { b.w *= 0.4; if (Math.abs(b.w) < 0.8) { b.w = 0; b.a = b.r * STEP; } }
    if (!b.w && !b.vx && Math.abs(b.vy) < 1) b.still++; else b.still = 0;
    return b.still > 8 || ++b.age > 60 * 12;
  }
  function draw() {
    var b = body, p = pose(b.s, b.r), S = b.s.S;
    if (cv.width !== S) { cv.width = cv.height = S; cv.style.width = cv.style.height = S + 'px'; }
    g.putImageData(p.im, 0, 0);
    cv.style.left = Math.round(b.x) - S / 2 - origin.x + (b.nudge || 0) + 'px'; cv.style.top = Math.round(b.y) - S / 2 - origin.y + 'px';
  }
  function frame(t) {
    raf = 0; if (!body) return;
    acc += Math.min(0.1, (t - (last || t)) / 1000); last = t; var done = false;
    while (acc >= DT && !done) { acc -= DT; done = tick(); }
    draw(); if (done) rest(); else raf = requestAnimationFrame(frame);
  }
  function wake() {
    if (!body || body.fly) return; body.still = 0; body.age = 0; point(null);
    if (h.reduced) { for (var i = 0; i < 60 * 12 && !tick(); i++); draw(); return rest(); }   // straight to where it lies
    if (!raf) { last = 0; acc = 0; raf = requestAnimationFrame(frame); }
  }
  function rest() {                                        // it lies still: is its tip on a link?
    var b = body, p = pose(b.s, b.r), x = b.x + p.tx - scrollX, y = b.y + p.ty - scrollY;
    cv.style.pointerEvents = 'none'; var t = doc.elementFromPoint(x, y); cv.style.pointerEvents = '';
    point(b.s === SPRITES.beam || !t ? null : t.closest('main a, main button'));
  }
  function point(t) { if (pointed) pointed.classList.remove('t-lc-at'); pointed = t; if (t) t.classList.add('t-lc-at'); }

  /* ---------------------------------------------------------------- 1. the drop, 5. the ghost, 6. the magnet */

  var dir = 0, ext = 0, from = null, turns = [], trail = [], twitch = 0, snaking = false;
  var held = false, down = null, eat = 0, eatTill = -1, at = { x: 0, y: 0 };   // held: a button is down (a drag is no shake); eat: a press being swallowed
  var mouse = function (e) { return e.pointerType === 'mouse' || e.pointerType === 'pen'; };   // a finger has no cursor
  function loose(e, still) {                               // it comes off where its hotspot was: with the hand's speed, or just let go
    var s = SPRITES[which(e.target, e.clientX, e.clientY)], v = still ? [0, 0] : speed(), p, spin = (Math.random() < 0.5 ? -1 : 1) * (1.5 + Math.random() * 2);
    ground(); body = { s: s, r: 0, a: 0, w: still ? spin : Math.max(-9, Math.min(9, v[0] / 110)), vx: Math.max(-450, Math.min(450, v[0] * 0.5)), vy: still ? 0 : Math.max(-300, Math.min(300, v[1] * 0.5)) - 240, still: 0, age: 0, born: e.timeStamp, from: still ? [e.clientX, e.clientY] : null };
    p = pose(s, 0); body.x = e.clientX + scrollX - p.tx; body.y = e.clientY + scrollY - p.ty;
    body.ghost = !fits(body.x, body.y, 0);
    root.classList.add('t-lc-loose'); h.under.textContent = 'cursor: none'; draw(); wake();
  }
  function back() {                                        // the pointer is yours again, at once
    if (!body) return; body = null; map = null; cancelAnimationFrame(raf); raf = 0; clearTimeout(twitch); twitch = 0; point(null);
    cv.hidden = true; root.classList.remove('t-lc-loose'); if (h.under.textContent === 'cursor: none') h.under.textContent = '';
  }
  function home() {                                        // the magnet: it flies back to the hand
    var b = body; if (!b || b.fly) return;
    if (h.reduced) return back();
    cancelAnimationFrame(raf); raf = 0; clearTimeout(twitch); twitch = 0; b.nudge = 0; point(null);
    b.fly = { t: performance.now(), x: b.x, y: b.y, d: (b.r + 12) % 24 - 12, k: -1 };   // d: the short way upright, in turns of 15°
    raf = requestAnimationFrame(fly);
  }
  function fly(t) {                                        // one step of 1/30 s: the pull, then faster and faster, turning upright
    raf = 0; var b = body; if (!b || !b.fly) return;
    var f = b.fly, k = Math.floor((t - f.t) / 33); raf = requestAnimationFrame(fly); if (k === f.k) return; f.k = k;
    var p = pose(b.s, 0), X = at.x + scrollX - p.tx, Y = at.y + scrollY - p.ty, dx = X - f.x, dy = Y - f.y, l = Math.hypot(dx, dy) || 1;
    var n = Math.max(4, Math.min(10, Math.round(3 + l / 90)));   // steps of the flight: 4 near, 10 across the page
    if (k > n + 1) return back();                          // it has been home a step: the real pointer takes its place
    if (k === 0) { b.x = f.x + Math.min(2, l) * dx / l; b.y = f.y + Math.min(2, l) * dy / l; }   // it feels the pull
    else { var u = Math.min(1, k / n), e = u * u; b.x = f.x + dx * e; b.y = f.y + dy * e; b.r = ((Math.round(f.d * (1 - u)) % 24) + 24) % 24; b.a = b.r * STEP; }
    draw();
  }
  function speed() {                                       // px/s over the last 50 ms of the pointer's way
    var n = trail.length; if (n < 2) return [0, 0];
    var a = trail[n - 1], i = n - 2; while (i > 0 && a.t - trail[i].t < 50) i--;
    var b = trail[i], dt = Math.max(8, a.t - b.t) / 1000; return [(a.x - b.x) / dt, (a.y - b.y) / dt];
  }
  function shake(e) {                                      // a turn counts after 8 px back; a shake is 4 turns of swings over 60 px in 600 ms
    var x = e.clientX, t = e.timeStamp; if (from === null) from = x;
    if (!dir) { if (Math.abs(x - from) > 8) { dir = x > from ? 1 : -1; ext = x; } }
    else if ((x - ext) * dir > 0) ext = x;
    else if ((ext - x) * dir > 8) {
      if (Math.abs(ext - from) > 60) turns.push(t); else turns = [];
      from = ext; ext = x; dir = -dir;
      turns = turns.filter(function (u) { return t - u <= 600; });
      if (turns.length >= 4) { turns = []; dir = 0; from = x; return true; }
    }
    return false;
  }
  function ghost(e) {                                      // the unseen hand near the cursor: a twitch, or a kick
    var b = body; if (e.timeStamp - b.born < 450) return;   // the hand is still shaking: it did not mean to kick
    var p = pose(b.s, b.r), S = b.s.S, x = e.clientX + scrollX, y = e.clientY + scrollY, v = speed(), fast = Math.hypot(v[0], v[1]) > 700;
    var ox = Math.round(b.x) - S / 2, oy = Math.round(b.y) - S / 2, i = Math.floor(x - ox), j = Math.floor(y - oy), near = 1e9;
    for (var k = 0; k < p.px.length; k += 2) near = Math.min(near, Math.max(Math.abs(p.px[k] - i), Math.abs(p.px[k + 1] - j)));
    var prev = trail.length > 1 ? trail[trail.length - 2] : null, crossed = fast && prev && seg(prev.x + scrollX, prev.y + scrollY, x, y, ox - 2, oy - 2, ox + S + 2, oy + S + 2);
    if (crossed || (fast && near <= 3)) {                  // a kick: along the way the hand went, and up a little
      b.vx = Math.max(-1400, Math.min(1400, b.vx + v[0] * 0.7)); b.vy = Math.min(b.vy, 0) - 180 - Math.abs(v[1]) * 0.3; b.w += (v[0] > 0 ? 1 : -1) * 7; b.ghost = !fits(b.x, b.y, b.r);
      return wake();
    }
    if (near < 16 && !raf && !h.reduced && !twitch) {      // close: it twitches, one pixel away from the hand, and back
      b.nudge = x < b.x ? 1 : -1; draw(); twitch = setTimeout(function () { if (body && !body.fly) { body.nudge = 0; draw(); } twitch = setTimeout(function () { twitch = 0; }, 260); }, 70);
    }
  }
  function seg(x1, y1, x2, y2, l, t, r, bt) {              // does the segment cross the box? (a few samples are enough at 1 px)
    for (var k = 0, n = Math.ceil(Math.hypot(x2 - x1, y2 - y1)); k <= n; k++) { var x = x1 + (x2 - x1) * k / (n || 1), y = y1 + (y2 - y1) * k / (n || 1); if (x >= l && x <= r && y >= t && y <= bt) return true; }
    return false;
  }

  doc.addEventListener('pointermove', function (e) {
    if (!mouse(e)) return;
    at.x = e.clientX; at.y = e.clientY;
    trail.push({ x: e.clientX, y: e.clientY, t: e.timeStamp }); if (trail.length > 24) trail.shift();
    if (snaking || (body && body.fly)) return;
    if (body) return ghost(e);
    if (!held && shake(e)) loose(e);
  }, { passive: true });
  // While it is off, a press calls it home and is swallowed whole: the press, its release, its click (or middle click,
  // or menu), the double click, focus and selection. The second press of a double click that dropped it is only eaten.
  var eaten = function (e) { return eat || e.timeStamp <= eatTill; }, swallow = function (e) { if (eaten(e)) { e.preventDefault(); e.stopImmediatePropagation(); } };
  addEventListener('pointerdown', function (e) {
    eatTill = -1; down = null; if (!mouse(e)) return;
    held = true; at.x = e.clientX; at.y = e.clientY; down = { x: e.clientX, y: e.clientY };
    if (!body) return;
    eat = e.button + 1; swallow(e);
    var f = body.from; if (!f || e.timeStamp - body.born > 500 || Math.hypot(e.clientX - f[0], e.clientY - f[1]) > 6) home();   // else: the double click that dropped it
  }, true);
  addEventListener('pointerup', function (e) { held = false; if (eat) { swallow(e); eat = 0; eatTill = e.timeStamp + 500; } }, true);
  addEventListener('blur', function () { held = false; eat = 0; });
  ['mousedown', 'mouseup', 'auxclick', 'dblclick', 'contextmenu', 'selectstart', 'dragstart'].forEach(function (type) { addEventListener(type, swallow, true); });
  addEventListener('click', function (e) {
    if (eaten(e)) return swallow(e);
    if (body || snaking || !down || e.pointerType === 'touch' || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    if (Math.hypot(e.clientX - down.x, e.clientY - down.y) < 5 && !String(getSelection()).trim() && h.blank(e)) loose(e, true);   // on bare paper: it lets go
  }, true);
  doc.addEventListener('keydown', function (e) { if (body && !/^(Arrow|Escape$|Shift$|Control$|Alt|Meta$|OS$|CapsLock$|Fn)/.test(e.key) && !/^[[\]{}]$/.test(e.key)) home(); }, true);
  h.snake(function (on) { snaking = on; if (on) back(); dir = 0; turns = []; });

  var soon = 0;                                            // the page changed under it: draw the ground again
  function again() { if (!body || body.fly || soon) return; soon = setTimeout(function () { soon = 0; if (!body || body.fly) return; ground(); var b = body; if (!fits(b.x, b.y, b.r)) { if (!turn(b, b.r)) b.ghost = true; } draw(); wake(); }, 150); }
  new MutationObserver(again).observe(h.tree, { childList: true, subtree: true, attributes: true, attributeFilter: ['open', 'data-col'] });
  if (h.guest) new MutationObserver(again).observe(h.guest, { childList: true, subtree: true });
  addEventListener('resize', again);
  doc.addEventListener('scroll', function (e) { if (e.target !== doc) again(); }, true);   // a box that scrolls inside the page
});
