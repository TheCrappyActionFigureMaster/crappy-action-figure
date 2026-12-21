/* 2-balloon.js — your pointer is a balloon, and every click is a stroke of the pump. Nothing shows until a click.
 *
 *   1. the arrow    a click on the page (on paper, a letter or the photo; not on a link, a button, a field, a folder's
 *                   summary or the review rows; a drag, that is a selection, is no click) hides the real pointer
 *                   (cursor: none) and puts an arrow of ours in its place: Yaru's arrow at size 24, the X11 default
 *                   here, whose glyph is 12 x 19 px with its hotspot at 1, 1 (ARROW, measured off
 *                   /usr/share/icons/Yaru/cursors/left_ptr). It is drawn as a shape: a head and a stem, polygons
 *                   traced along the middle of the bitmap's steps, so at size 1 it rasterises back to that bitmap.
 *                   Its tip is always on the pointer's hotspot: it moves with the pointer, and the pointer still
 *                   works through it (links open, hover shows, fields take the caret).
 *   2. the pump     each further click is a stroke: the arrow grows away from its tip, 1.2 times the cursor after the
 *                   first, 7 times after the fourteenth, and it puffs: both polygons are pushed out by a rounding
 *                   radius (less near the tip, so it still points), each side bulges in a parabola from its middle,
 *                   and the head and the stem melt into one (a smooth minimum, so the notch fills in). It is drawn in
 *                   1 bit, one dot a CSS pixel: an ink outline (2 px while it is big and well), a white rim outside it,
 *                   and inside the rubber, lit from the upper left as a pillow and dithered through an 8 x 8 Bayer
 *                   matrix (Bayer, 1973): black and thick at first, like the cursor it was, thinner and paler with
 *                   every stroke, with a white shine where the light hits. At the end of the stem the neck is tied: a
 *                   knot and a curl of string. Each stroke is felt: stretched, squashed, round, 40 ms each.
 *   3. the strain   from the eleventh stroke the rubber is thin: the outline is down to 1 px, it trembles by a pixel,
 *                   and each stroke makes it creak, a twist of 3° one way, 2° back.
 *   4. the pop      the fifteenth stroke: one frame of a jagged burst where it was, the page jolts 2 px, and the rubber
 *                   flies apart in ragged shreds, black again (rubber shrinks back when it snaps), the knot among them,
 *                   and falls off the window, 25 steps a second. Your pointer is back as it was; the count starts over.
 *   5. the leak     left alone for 5 s it lets out air, one stroke every 1.2 s, down to nothing, and the pointer is
 *                   yours again.
 *   6. a phone      no pointer, so a tap on bare paper (h.blank) ties a small balloon where the finger is, tip on it;
 *                   it stays there on the page, and each further tap that is not on a link or a control pumps it. While
 *                   it is there taps do not zoom (touch-action: manipulation) and do not select.
 * The snake comes first: when it starts the balloon is gone at once. With reduced motion it does not wobble, tremble or
 * jolt, and the pop is the burst alone.
 */
HOME.toy(function (h) {
  'use strict';
  var doc = document, root = doc.documentElement;
  var POP = 15, STRAIN = 11, LEAK = 5000, HISS = 1200, DRAG = 8, BEAT = 40, G = 1500;
  var CONTROL = 'a, button, input, textarea, select, label, summary, [contenteditable], .toy-switch';

  /* ---------------------------------------------------------------- 1. the arrow */

  // Yaru's left_ptr at nominal size 24: '#' ink, '.' its white rim, hotspot [1, 1] (the 2-loose-cursor toy measured it).
  var ARROW = { hot: [1, 1], rows: [                       // 12 x 19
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
    '       ..   '] };
  // The ink of it as two polygons, in its own pixels (x right, y down), through the middle of every step: the head (the
  // left side x = 1, the slope x = y - 0.5, the wing's foot y = 11, the slope under the notch x = 16.5 - y) and the stem
  // (x = 5 + (y - 13) / 2, two wide). TIP is where the two sides of the head meet, POINT the way it points.
  var HEAD = [[1, 1.5], [10.5, 11], [7, 11], [7, 12], [4.5, 12], [1, 15.5]], STEM = [[4.2, 11.4], [6.2, 11.4], [9.5, 18], [7.5, 18]];
  var SHINE = [2.7, 6.2], TIP = [1, 1.5], POINT = [-0.383, -0.924], END = [8.5, 18], AXIS = [0.447, 0.894];
  void ARROW;

  var BAYER = (function () {                               // 8 x 8, 0..63
    var m = [0], n = 1;
    while (n < 8) {
      var o = []; for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) { var v = m[y * n + x] * 4; o[y * 2 * n + x] = v; o[y * 2 * n + x + n] = v + 2; o[(y + n) * 2 * n + x] = v + 3; o[(y + n) * 2 * n + x + n] = v + 1; }
      m = o; n *= 2;
    }
    return m;
  })();
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  // The signed distance to a polygon (I. Quilez), less a bulge: the nearest side pushed out at its middle, in a parabola.
  function sd(v, x, y, bulge) {
    var d = 1e9, s = 1, b = 0;
    for (var i = 0, j = v.length - 1; i < v.length; j = i++) {
      var ex = v[j][0] - v[i][0], ey = v[j][1] - v[i][1], wx = x - v[i][0], wy = y - v[i][1], l2 = ex * ex + ey * ey;
      var t = clamp((wx * ex + wy * ey) / l2, 0, 1), bx = wx - ex * t, by = wy - ey * t, dd = bx * bx + by * by;
      if (dd < d) { d = dd; b = bulge * Math.sqrt(l2) * 4 * t * (1 - t); }
      var c1 = y >= v[i][1], c2 = y < v[j][1], c3 = ex * wy > ey * wx;
      if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s;
    }
    return s * Math.sqrt(d) - b;
  }
  function smin(a, b, k) { if (k <= 0) return Math.min(a, b); var e = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - e * e * k / 4; }

  /* ---------------------------------------------------------------- 2. the pump: the balloon after n strokes */

  function size(n) { return 1 + 6 * Math.pow(n / 14, 1.3); }              // times the cursor: 1.19, 1.43, ... 4.87 (10), 7 (14)
  function puff(n) { return Math.pow(Math.min(n, 14) / 14, 0.85); }
  function rubber(n) { return 1 - 0.9 * Math.pow(Math.max(0, n - 1) / 13, 0.75); }   // how dark the rubber is: 1 thick, 0.1 thin
  var looks = {};
  // n strokes, stretched sx, sy and turned a (radians) about the tip: an ImageData, and where in it the tip is (hx, hy)
  // and the middle of the balloon (cx, cy).
  function shape(n, sx, sy, a) {
    var key = [n, sx, sy, a].join(' '); if (looks[key]) return looks[key];
    var s = size(n), p = puff(n), r = 0.2 + 0.7 * p, k = 0.15 + 1.6 * p, B = 0.06 * p, X = s * sx, Y = s * sy, co = Math.cos(a), si = Math.sin(a);
    var fwd = function (q) { var u = (q[0] - TIP[0]) * X, v = (q[1] - TIP[1]) * Y; return [co * u - si * v, si * u + co * v]; };
    var lo = [1e9, 1e9], hi = [-1e9, -1e9], m = (r + B * 14 + 0.6) * s + 3;
    var e = fwd(END), e2 = fwd([END[0] + AXIS[0], END[1] + AXIS[1]]), ux = e2[0] - e[0], uy = e2[1] - e[1], ul = Math.hypot(ux, uy); ux /= ul; uy /= ul;
    var neck = 1 + Math.round(s * 0.2), kh = 1 + Math.round(s * 0.3), kr = 0.6 + s * 0.28, tail = 2 + Math.round(s * 0.7), amp = 0.6 + s * 0.12;
    HEAD.concat(STEM).forEach(function (q) { var f = fwd(q); lo = [Math.min(lo[0], f[0] - m), Math.min(lo[1], f[1] - m)]; hi = [Math.max(hi[0], f[0] + m), Math.max(hi[1], f[1] + m)]; });
    var far = m + neck + kh + tail + 4; hi = [Math.max(hi[0], e[0] + ux * far + 4), Math.max(hi[1], e[1] + uy * far + 4)];
    var X0 = Math.floor(lo[0]), Y0 = Math.floor(lo[1]), W = Math.ceil(hi[0]) - X0, H = Math.ceil(hi[1]) - Y0, N = W * H;
    var F = new Float32Array(N), qq = new Float32Array(N * 2), M = new Uint8Array(N), K = new Uint8Array(N), i, j, q;
    for (j = 0; j < H; j++) for (i = 0; i < W; i++) {
      var x = X0 + i + 0.5, y = Y0 + j + 0.5, qx = TIP[0] + (co * x + si * y) / X, qy = TIP[1] + (-si * x + co * y) / Y;
      var f = smin(sd(HEAD, qx, qy, B), sd(STEM, qx, qy, B), k) - r * clamp(0.3 + Math.hypot(qx - TIP[0], qy - TIP[1]) / 4, 0.3, 1);
      F[j * W + i] = f; M[j * W + i] = f < 0 ? 1 : 0; qq[(j * W + i) * 2] = qx; qq[(j * W + i) * 2 + 1] = qy;
    }
    var at = function (x, y) { return Math.round(x - X0 - 0.5) + Math.round(y - Y0 - 0.5) * W; }, inside = function (x, y) { var c = at(x, y); return c >= 0 && c < N && M[c]; };
    // the neck, tied: from where the stem's end leaves the rubber, along the stem: a pinch, the knot (a little flared
    // lip, as balloons are tied), and a curl of string
    var t0 = 0; while (t0 < far && inside(e[0] + ux * t0, e[1] + uy * t0)) t0++;
    var bx = e[0] + ux * (t0 - 0.5), by = e[1] + uy * (t0 - 0.5), pinch = s >= 3.5 ? 1 : 0.5;
    for (j = 0; j < H; j++) for (i = 0; i < W; i++) {
      var ax = X0 + i + 0.5 - bx, ay = Y0 + j + 0.5 - by, al = ax * ux + ay * uy, ab = Math.abs(-ax * uy + ay * ux);
      if (al < -1.5 || al > neck + kh + tail + 0.5) continue;
      if (al < neck ? ab <= pinch : al <= neck + kh ? ab <= 0.6 + (al - neck) * kr / kh : Math.abs(-ax * uy + ay * ux - Math.sin((al - neck - kh) * 0.75) * amp) <= 0.55) K[j * W + i] = 1;
    }
    // the rubber: outline, rim, and the pillow inside, lit from the upper left
    var dark = rubber(n), thick = s >= 3 && n < STRAIN ? 2 : 1, hd = Math.max(2, s * 1.5), L = [-0.5, -0.66, 0.56], im = new ImageData(W, H), d = im.data, E = new Uint8Array(N);
    var out = function (c, x, y) { return x < 0 || y < 0 || x >= W || y >= H || !M[c]; };
    for (j = 0; j < H; j++) for (i = 0; i < W; i++) { var c = j * W + i; if (M[c] && (out(c - 1, i - 1, j) || out(c + 1, i + 1, j) || out(c - W, i, j - 1) || out(c + W, i, j + 1))) E[c] = 1; }
    if (thick > 1) for (j = 1; j < H - 1; j++) for (i = 1; i < W - 1; i++) { c = j * W + i; if (M[c] && !E[c] && (E[c - 1] === 1 || E[c + 1] === 1 || E[c - W] === 1 || E[c + W] === 1)) E[c] = 2; }
    var lx = Infinity, ly = Infinity, gx0 = -Infinity, gy0 = -Infinity, hot = -1, best = -1e9, px = co * POINT[0] - si * POINT[1], py = si * POINT[0] + co * POINT[1];
    for (j = 0; j < H; j++) for (i = 0; i < W; i++) {
      c = j * W + i; var ink = -1;
      if (M[c]) {
        lx = Math.min(lx, i); ly = Math.min(ly, j); gx0 = Math.max(gx0, i); gy0 = Math.max(gy0, j);
        var pr = (X0 + i + 0.5) * px + (Y0 + j + 0.5) * py; if (pr > best) { best = pr; hot = c; }
        if (E[c]) ink = 1;
        else {
          var gx = F[c + 1] - F[c - 1], gy = F[c + W] - F[c - W], gl = Math.hypot(gx, gy) || 1, u = Math.min(1, -F[c] * s / hd), z = Math.sqrt(1 - (1 - u) * (1 - u)), hc = Math.sqrt(1 - z * z);
          var lam = (gx / gl * hc) * L[0] + (gy / gl * hc) * L[1] + z * L[2], D = dark * (0.7 + 0.6 * (1 - lam)) + (1 - dark) * 0.65 * Math.max(0, 0.5 - lam);
          if (n > 1) {                                     // the shine: a long glint down the left, a dot under it, in the rubber's own units
            var hx2 = SHINE[0] - qq[c * 2], hy2 = SHINE[1] - qq[c * 2 + 1], ex2 = (hx2 * 0.94 + hy2 * 0.34) / 0.6, ey2 = (-hx2 * 0.34 + hy2 * 0.94) / 2.1, eg = ex2 * ex2 + ey2 * ey2;
            var dd2 = Math.hypot(SHINE[0] + 0.3 - qq[c * 2], SHINE[1] + 3.4 - qq[c * 2 + 1]) / 0.42; eg = Math.min(eg, dd2 * dd2);
            if (eg < 1) D = 0; else if (eg < 2.2) D *= (eg - 1) / 1.2;
          }
          ink = D * 64 > BAYER[(j & 7) * 8 + (i & 7)] + 0.5 ? 1 : 0;
        }
      } else if (K[c]) ink = 1;
      else {                                               // the rim: paper round all of it
        for (var dy = -1; dy <= 1 && ink < 0; dy++) for (var dx = -1; dx <= 1; dx++) { var x2 = i + dx, y2 = j + dy; if (x2 >= 0 && y2 >= 0 && x2 < W && y2 < H && (M[y2 * W + x2] || K[y2 * W + x2])) { ink = 0; break; } }
      }
      if (ink >= 0) { var v8 = ink ? 10 : 255; d[c * 4] = d[c * 4 + 1] = d[c * 4 + 2] = v8; d[c * 4 + 3] = 255; }
    }
    return (looks[key] = { im: im, w: W, h: H, hx: hot % W, hy: Math.floor(hot / W), cx: (lx + gx0 + 1) / 2, cy: (ly + gy0 + 1) / 2, r: Math.max(gx0 - lx, gy0 - ly) / 2 });
  }

  /* ---------------------------------------------------------------- the balloon on the page */

  var cv = h.el('canvas', 't-bl'), g = cv.getContext('2d'), sky = h.el('canvas', 't-bl-sky'), sg = sky.getContext('2d');
  [cv, sky].forEach(function (c) { c.hidden = true; c.setAttribute('aria-hidden', 'true'); doc.body.appendChild(c); });
  var n = 0, mode = '', look = null, at = { x: 0, y: 0 }, here = { x: 0, y: 0 }, origin = { x: 0, y: 0 }, jig = [0, 0], creak = 1;
  var beats = 0, leakT = 0, shiver = 0, busy = false, snaking = false;
  function paint() {
    if (cv.width !== look.w || cv.height !== look.h) { cv.width = look.w; cv.height = look.h; cv.style.width = look.w + 'px'; cv.style.height = look.h + 'px'; }
    g.putImageData(look.im, 0, 0); place();
  }
  function spot() {                                        // where the tip is: the pointer's hotspot, or where the finger left it on the page
    return mode === 'touch' ? { x: Math.round(here.x - origin.x), y: Math.round(here.y - origin.y) } : { x: Math.round(at.x), y: Math.round(at.y) };
  }
  function place() { if (!look) return; var p = spot(); cv.style.transform = 'translate(' + (p.x - look.hx + jig[0]) + 'px,' + (p.y - look.hy + jig[1]) + 'px)'; }
  function show(sx, sy, a) { look = shape(n, sx || 1, sy || 1, a || 0); paint(); }

  function start(e, touch) {
    mode = touch ? 'touch' : 'mouse'; at.x = e.clientX; at.y = e.clientY; here.x = e.clientX + scrollX; here.y = e.clientY + scrollY;
    cv.classList.toggle('t-bl-page', touch); cv.style.transform = 'none'; cv.hidden = false;
    if (touch) { var b = cv.getBoundingClientRect(); origin.x = b.left + scrollX; origin.y = b.top + scrollY; }
    root.classList.add('t-bl-up'); root.classList.toggle('t-bl-touch', touch);
    n = 0; pump();
  }
  function pump() {
    n++; clearTimeout(beats); clearTimeout(leakT);
    if (n >= POP) return pop();
    var strained = n >= STRAIN; creak = -creak;
    var steps = h.reduced ? [[1, 1, 0]] : strained ? [[0.95, 1.1, creak * 0.052], [1.05, 0.96, -creak * 0.035], [1, 1, 0]] : [[0.95, 1.1, 0], [1.05, 0.96, 0], [1, 1, 0]];
    (function step(k) { show(steps[k][0], steps[k][1], steps[k][2]); if (k + 1 < steps.length) beats = setTimeout(function () { step(k + 1); }, BEAT); })(0);
    tremble(); leakT = setTimeout(leak, LEAK);
  }
  function leak() { n--; if (n <= 0) return gone(); show(); tremble(); leakT = setTimeout(leak, HISS); }
  function tremble() {                                     // strained: it shivers a pixel this way and that
    var on = n >= STRAIN && !h.reduced;
    if (on && !shiver) shiver = setInterval(function () { var o = [[0, 0], [1, 0], [0, 1], [-1, 0], [0, -1], [1, 1]][Math.floor(Math.random() * 6)]; jig = o; place(); }, 70);
    if (!on && shiver) { clearInterval(shiver); shiver = 0; jig = [0, 0]; place(); }
  }
  function gone() {                                        // at once: no balloon, the pointer as it was
    n = 0; look = null; clearTimeout(beats); clearTimeout(leakT); clearInterval(shiver); shiver = 0; jig = [0, 0];
    cv.hidden = true; root.classList.remove('t-bl-up', 't-bl-touch');
  }

  /* ---------------------------------------------------------------- 4. the pop */

  var flying = 0, bits = [];
  function pop() {
    var lk = look || shape(14, 1, 1, 0), p = mode === 'touch' ? { x: here.x - scrollX, y: here.y - scrollY } : at;   // the tip, in the window
    var cx = Math.round(p.x) - lk.hx + lk.cx, cy = Math.round(p.y) - lk.hy + lk.cy, R = lk.r * 1.25 + 6, s = size(14);
    gone(); root.classList.add('t-bl-up'); busy = true;   // the pointer stays hidden for the burst
    stop(); sky.width = innerWidth; sky.height = innerHeight; sky.style.width = innerWidth + 'px'; sky.style.height = innerHeight + 'px'; sky.hidden = false;
    burst(cx, cy, R);
    if (!h.reduced) jolt();
    setTimeout(function () {
      busy = false; root.classList.remove('t-bl-up');
      sg.clearRect(0, 0, sky.width, sky.height);
      if (h.reduced || snaking) { sky.hidden = true; return; }
      shreds(cx, cy, R, s);
    }, h.reduced ? 160 : 90);
  }
  function poly(pts, x, y) {                               // even-odd: is x, y inside?
    for (var c = false, i = 0, j = pts.length - 1; i < pts.length; j = i++) if ((pts[i][1] > y) !== (pts[j][1] > y) && x < (pts[j][0] - pts[i][0]) * (y - pts[i][1]) / (pts[j][1] - pts[i][1]) + pts[i][0]) c = !c;
    return c;
  }
  function star(R, k, inner) {
    var pts = [], m = k * 2, a0 = Math.random() * Math.PI;
    for (var i = 0; i < m; i++) { var a = a0 + (i + (Math.random() - 0.5) * 0.5) * Math.PI * 2 / m, l = i % 2 ? R * (inner + Math.random() * 0.12) : R * (0.78 + Math.random() * 0.27); pts.push([Math.cos(a) * l, Math.sin(a) * l]); }
    return pts;
  }
  function burst(cx, cy, R) {                              // one frame: a jagged star of ink, a white one in it, specks round it
    var o = star(R, 11 + Math.floor(Math.random() * 5), 0.42), w = star(R * 0.5, 7 + Math.floor(Math.random() * 3), 0.5), S = Math.ceil(R * 1.4) + 3, Z = 2 * S, im = new ImageData(Z, Z), d = im.data;
    var specks = []; for (var k = 0; k < 7; k++) { var a = Math.random() * Math.PI * 2, l = R * (1.08 + Math.random() * 0.25); specks.push([Math.round(Math.cos(a) * l), Math.round(Math.sin(a) * l)]); }
    var set = function (i, j, v) { if (i < 0 || j < 0 || i >= Z || j >= Z) return; var c = (j * Z + i) * 4; d[c] = d[c + 1] = d[c + 2] = v; d[c + 3] = 255; };
    for (var j = 0; j < Z; j++) for (var i = 0; i < Z; i++) {
      var x = i - S + 0.5, y = j - S + 0.5;
      if (poly(o, x, y)) set(i, j, poly(w, x, y) ? 255 : 10);
      else for (var q = 0; q < 8; q++) if (poly(o, x + [1, -1, 0, 0, 1, 1, -1, -1][q], y + [0, 0, 1, -1, 1, -1, 1, -1][q])) { set(i, j, 255); break; }
    }
    specks.forEach(function (p) { for (var dy = -1; dy <= 2; dy++) for (var dx = -1; dx <= 2; dx++) set(p[0] + S + dx, p[1] + S + dy, dx >= 0 && dx < 2 && dy >= 0 && dy < 2 ? 10 : 255); });
    sg.putImageData(im, Math.round(cx) - S, Math.round(cy) - S);
  }
  function jolt() {                                        // the page feels it
    var m = h.main; if (!m || snaking) return;
    m.style.transform = 'translate(0, 2px)';
    setTimeout(function () { m.style.transform = 'translate(-1px, 0)'; setTimeout(function () { m.style.transform = ''; }, BEAT); }, BEAT);
  }
  function sprite(pts) {                                   // a shred, 1 bit with a white rim, in 8 turns of 45°
    var turns = [];
    for (var r = 0; r < 8; r++) {
      var a = r * Math.PI / 4, c = Math.cos(a), s = Math.sin(a), q = pts.map(function (p) { return [c * p[0] - s * p[1], s * p[0] + c * p[1]]; });
      var S = Math.ceil(Math.max.apply(null, q.map(function (p) { return Math.max(Math.abs(p[0]), Math.abs(p[1])); }))) + 2, Z = 2 * S, k = h.el('canvas'), kg = k.getContext('2d'), im = new ImageData(Z, Z), d = im.data, ins = new Uint8Array(Z * Z);
      k.width = k.height = Z;
      for (var j = 0; j < Z; j++) for (var i = 0; i < Z; i++) ins[j * Z + i] = poly(q, i - S + 0.5, j - S + 0.5) ? 1 : 0;
      for (j = 0; j < Z; j++) for (i = 0; i < Z; i++) {
        var v = ins[j * Z + i] ? 10 : -1;
        if (v < 0) for (var dy = -1; dy <= 1 && v < 0; dy++) for (var dx = -1; dx <= 1; dx++) { var x = i + dx, y = j + dy; if (x >= 0 && y >= 0 && x < Z && y < Z && ins[y * Z + x]) { v = 255; break; } }
        if (v >= 0) { var o = (j * Z + i) * 4; d[o] = d[o + 1] = d[o + 2] = v; d[o + 3] = 255; }
      }
      kg.putImageData(im, 0, 0); turns.push({ c: k, S: S });
    }
    return turns;
  }
  function shreds(cx, cy, R, s) {                          // ragged bits of rubber, and the knot, thrown out and falling
    bits = [];
    for (var i = 0; i < 9; i++) {
      var len = s * (1.3 + Math.random() * 1.3), wid = s * (0.45 + Math.random() * 0.45), pts = [], m = 8 + Math.floor(Math.random() * 4), tw = Math.random() * Math.PI;
      for (var k = 0; k < m; k++) { var a = k * Math.PI * 2 / m + (Math.random() - 0.5) * 0.6, l = k % 2 ? 0.4 + Math.random() * 0.4 : 0.8 + Math.random() * 0.4, x = Math.cos(a) * len * l, y = Math.sin(a) * wid * l; pts.push([x * Math.cos(tw) - y * Math.sin(tw), x * Math.sin(tw) + y * Math.cos(tw)]); }
      var dir = (i + Math.random() * 0.8) * Math.PI * 2 / 9, v = (260 + Math.random() * 320) * (0.7 + s / 14);
      bits.push({ k: sprite(pts), x: cx + Math.cos(dir) * R * 0.6, y: cy + Math.sin(dir) * R * 0.6, vx: Math.cos(dir) * v, vy: Math.sin(dir) * v - 300, r: Math.floor(Math.random() * 8), w: Math.random() < 0.5 ? -1 : 1, drag: 0.94 });
    }
    var kr = 1 + Math.round(s * 0.3);                      // the knot drops, near enough straight down
    bits.push({ k: sprite([[0, -kr * 1.6], [kr, 0], [0, kr * 1.1], [-kr, 0]]), x: cx + R * 0.35, y: cy + R * 0.7, vx: (Math.random() - 0.5) * 80, vy: -120, r: 0, w: 0, drag: 1 });
    var t0 = performance.now(), dt = BEAT / 1000;
    (function tick() {
      sg.clearRect(0, 0, sky.width, sky.height);
      var left = 0;
      bits.forEach(function (b) {
        b.vy = Math.min(b.vy + G * dt, 800); b.vx *= b.drag; b.x += b.vx * dt; b.y += b.vy * dt;
        if (b.w && b.vy > 200 && Math.random() < 0.4) b.vx += (Math.random() - 0.5) * 120;   // rubber flutters as it falls
        if (b.w && Math.random() < 0.7) b.r = (b.r + b.w + 8) % 8;
        var t = b.k[b.r]; if (b.y - t.S > sky.height || b.x + t.S < 0 || b.x - t.S > sky.width) return;
        left++; sg.drawImage(t.c, Math.round(b.x) - t.S, Math.round(b.y) - t.S);
      });
      if (left && performance.now() - t0 < 5000 && !snaking) flying = setTimeout(tick, BEAT); else stop();
    })();
  }
  function stop() { clearTimeout(flying); flying = 0; bits = []; sg.clearRect(0, 0, sky.width, sky.height); sky.hidden = true; }

  /* ---------------------------------------------------------------- the hand */

  var down = null, kind = 'mouse';
  addEventListener('pointerdown', function (e) { kind = e.pointerType; down = { x: e.clientX, y: e.clientY }; if (kind !== 'touch') { at.x = e.clientX; at.y = e.clientY; } }, true);
  addEventListener('pointermove', function (e) {
    if (e.pointerType === 'touch') return;
    at.x = e.clientX; at.y = e.clientY;
    if (n && mode === 'mouse') { if (cv.hidden && !snaking) cv.hidden = false; place(); }
  }, { capture: true, passive: true });
  doc.addEventListener('mouseout', function (e) { if (!e.relatedTarget && n && mode === 'mouse') cv.hidden = true; });   // off the window
  addEventListener('mousedown', function (e) {             // pumping fast is no double click: no word gets selected
    if (n && e.detail > 1 && !e.target.closest('input, textarea, [contenteditable]')) e.preventDefault();
  }, true);
  addEventListener('click', function (e) {
    if (snaking || busy || !e.detail || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    var t = e.target; if (!t || !t.closest || t.closest(CONTROL)) return;
    if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) > DRAG) return;   // that was a selection
    if (n) return pump();
    var touch = kind === 'touch';
    if (!touch || h.blank(e)) start(e, touch);
  }, true);
  h.snake(function (on) { snaking = on; if (on) { gone(); stop(); busy = false; } });
});
