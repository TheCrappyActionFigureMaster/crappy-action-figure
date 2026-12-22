/* 1-glow.js — the lights go out, and your pointer is a torch. Nothing shows while the light is on.
 *
 *   1. lights out   a click (a tap) on bare paper (h.blank: not a link, a control, the photo or a letter). Hard cut: the
 *                   page turns into its own negative, white ink on black paper, and a black sheet of 2 px dots is laid
 *                   over all of it. The page is dark.
 *   2. the torch    wherever the pointer is, the sheet opens in a pool of light like a real torch's: full in a core a fifth
 *                   of its radius, then falling off to nothing at its edge, ((1 - t) / 0.8)^1.4 of the way out (t: the
 *                   distance over the radius), in 16 levels shown through a 4 x 4 Bayer matrix (B. E. Bayer, 1973): of
 *                   every 16 dots of the sheet, as many are gone as the light is bright. About 270 px across on a
 *                   computer (in proportion to the window, 220 to 340 px) and 300 on a finger. There the ink glows, white
 *                   letters, twigs and rules, and the photo as itself (the boy in his white shirt), whole in the middle
 *                   and breaking up into dots towards the dark. On bare paper the beam shows too, in the same falloff,
 *                   on the 8 x 8 matrix so it thins out evenly: 11 white dots of 64 at full light, fewer as it dims.
 *                   Where the beam has just been it closes again at once, two of the 16 levels every 50 ms, so it leaves
 *                   a trail that tapers and dims behind it, gone in 0.4 s from the brightest. The way the pointer went
 *                   since the last frame is lit as one swath: each cell gets the level of its distance from that segment.
 *                   A pointer that stands still keeps its pool lit (and costs no frames). The light is kept in 4 px cells
 *                   of the page (page coordinates), so it stays on the paper when the paper scrolls under the pointer,
 *                   and only the lit span of each row of the sheet is redrawn.
 *                   On a phone a finger on the glass is the torch (the page does not scroll in the dark), and the light
 *                   stays where it was lifted.
 *   3. light on     another click (tap) on anything but a link or a control: one cut back to the page as it was. Links
 *                   and buttons work in the dark. Two clicks within 250 ms count as one (a double click is not a flash).
 * The snake comes first: if it starts, the light comes on before it looks at the page.
 */
HOME.toy(function (h) {
  'use strict';
  var doc = document, root = doc.documentElement;
  var CELL = 4, CORE = 0.2, FALL = 1.4, PAPER = 11, TICK = 50, DROP = 2, QUIET = 250;
  var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], BLACK = 0xff000000, WHITE = 0xffffffff;
  var B8 = new Uint8Array(64); for (var b = 0; b < 64; b++) B8[b] = 4 * BAYER[(b >> 3 & 3) * 4 + (b & 3)] + [0, 2, 3, 1][(b >> 5) * 2 + (b >> 2 & 1)];   // 8 x 8, the same recursion one step on
  var NOT_PAPER = 'a, button, input, textarea, select, label, summary, [contenteditable], [tabindex], .toy-switch';
  var R = 0, V = null;                                     // R: the pool's radius, CSS px; V[d]: its level d px from the middle
  var cols = 0, rows = 0, L = new Uint8Array(0), P = new Uint8Array(0), Q = new Float64Array(0), act = new Uint8Array(0), lo = new Int32Array(0), hi = new Int32Array(0), live = [];
  var dark = false, torch = null, prev = null, queued = 0, full = true, drawn = null, flipAt = -1e9, down = null;
  var A = h.el('canvas', 't-glow'), g = A.getContext('2d'), S = 2, im = null, buf = null, ci = null, wx = null;
  A.hidden = true; A.setAttribute('aria-hidden', 'true'); doc.body.appendChild(A);
  function now() { return performance.now(); }

  /* ---------------------------------------------------------------- the holes: levels 0..16 in 4 px cells of the page */

  function grow() {                                        // the map covers the whole page, and keeps its place when it grows
    var c = Math.max(cols, Math.ceil(Math.max(root.scrollWidth, innerWidth) / CELL) + 2), r = Math.max(rows, Math.ceil(Math.max(root.scrollHeight, innerHeight) / CELL) + 2);
    if (c === cols && r === rows) return;
    var L2 = new Uint8Array(c * r), P2 = new Uint8Array(c * r), Q2 = new Float64Array(c * r), A2 = new Uint8Array(c * r);
    for (var j = 0; j < rows; j++) { var s = j * cols, e = s + cols, d = j * c; L2.set(L.subarray(s, e), d); P2.set(P.subarray(s, e), d); Q2.set(Q.subarray(s, e), d); A2.set(act.subarray(s, e), d); }
    live = live.map(function (k) { return Math.floor(k / cols) * c + k % cols; });
    cols = c; rows = r; L = L2; P = P2; Q = Q2; act = A2; lo = new Int32Array(r); hi = new Int32Array(r);
  }
  function level(k, n) { return Math.max(0, P[k] - DROP * Math.floor((n - Q[k]) / TICK)); }   // it closes in hard steps
  function reach() {                                       // the pool: 300 px across on a phone, in proportion to the window on a computer
    var r = h.coarse ? 150 : Math.round(Math.max(110, Math.min(170, 0.094 * Math.min(innerWidth, innerHeight * 1.6))));
    if (r === R) return;
    R = r; V = new Uint8Array(R + 1);
    for (var d = 0; d < R; d++) { var t = d / R; V[d] = t <= CORE ? 16 : Math.round(16 * Math.pow((1 - t) / (1 - CORE), FALL)); }
  }
  // the beam swept from x0, y0 to x1, y1 (page px) since the last frame: as the light only falls with distance, the most a
  // cell got on the way is the level at its distance from the segment, so each cell is reckoned once, and the way is even
  function stamp(x0, y0, x1, y1, n) {
    if (Math.max(x0, x1) + R >= cols * CELL || Math.max(y0, y1) + R >= rows * CELL) grow();
    var ex = x1 - x0, ey = y1 - y0, ee = ex * ex + ey * ey, RR = R * R;
    var c0 = Math.max(0, Math.floor((Math.min(x0, x1) - R) / CELL)), c1 = Math.min(cols - 1, Math.floor((Math.max(x0, x1) + R) / CELL));
    var r0 = Math.max(0, Math.floor((Math.min(y0, y1) - R) / CELL)), r1 = Math.min(rows - 1, Math.floor((Math.max(y0, y1) + R) / CELL));
    for (var r = r0; r <= r1; r++) {
      var py = (r + 0.5) * CELL - y0, a = r * cols;
      for (var c = c0; c <= c1; c++) {
        var px = (c + 0.5) * CELL - x0, t = ee ? Math.max(0, Math.min(1, (px * ex + py * ey) / ee)) : 0, dx = px - t * ex, dy = py - t * ey, d2 = dx * dx + dy * dy;
        if (d2 >= RR) continue;
        var v = V[Math.sqrt(d2) | 0]; if (!v) continue;
        var k = a + c;
        if (v >= level(k, n)) { P[k] = v; Q[k] = n; if (!act[k]) { act[k] = 1; live.push(k); } }
      }
    }
  }

  /* ---------------------------------------------------------------- the sheet: one canvas of 2 px dots over the page */

  function size() {
    var q = devicePixelRatio || 1; S = Math.max(1, Math.round(2 * q)) / q;   // a dot is whole device pixels
    var w = Math.ceil(innerWidth / S) + 1, hh = Math.ceil(innerHeight / S) + 1;
    if (A.width === w && A.height === hh && im) return;
    A.width = w; A.height = hh; A.style.width = w * S + 'px'; A.style.height = hh * S + 'px';
    im = g.createImageData(w, hh); buf = new Uint32Array(im.data.buffer); ci = new Int32Array(w); wx = new Float32Array(w); full = true;
  }
  function later() { if (dark && !queued) queued = requestAnimationFrame(function () { queued = 0; frame(now()); }); }
  function frame(n) {
    if (!dark) return;
    var sx = scrollX, sy = scrollY, i, j, k;
    if (torch) {                                           // the beam, and the way it came since the last frame
      var x = torch[0] + sx, y = torch[1] + sy;
      stamp(prev ? prev[0] : x, prev ? prev[1] : y, x, y, n);
      prev = [x, y];
    }
    lo.fill(cols); hi.fill(-1);                           // lo[r]..hi[r]: the lit cells of row r
    var changed = full, fading = false, c0 = 1e9, c1 = -1, r0 = 1e9, r1 = -1, keep = [], tx = torch ? prev[0] : 0, ty = torch ? prev[1] : 0;
    for (i = 0; i < live.length; i++) {
      k = live[i]; var v = level(k, n);
      if (v !== L[k]) { L[k] = v; changed = true; }
      if (!v) { act[k] = 0; continue; }
      var c = k % cols, r = (k - c) / cols;
      // still closing: anything not under the beam where it stands now (the way it came this frame too, or a mouse gone)
      if (!fading && (Q[k] !== n || !torch || Math.hypot((c + 0.5) * CELL - tx, (r + 0.5) * CELL - ty) >= R)) fading = true;
      keep.push(k); if (c < lo[r]) lo[r] = c; if (c > hi[r]) hi[r] = c; if (c < c0) c0 = c; if (c > c1) c1 = c; if (r < r0) r0 = r; if (r > r1) r1 = r;
    }
    live = keep;
    if (changed) draw(sx, sy, c1 < 0 ? null : [c0 - 1, r0 - 1, c1 + 2, r1 + 2]);
    if (fading) later();                                  // a trail is still closing; a still beam needs no frames
  }
  function draw(sx, sy, cb) {                              // cb: the lit cells [c0, r0, c1, r1), page; only that and what was lit before is painted
    var w = A.width, hh = A.height, ox = Math.floor(sx / S), oy = Math.floor(sy / S), i, j, box = null;
    if (cb) box = [Math.max(0, Math.floor(cb[0] * CELL / S) - ox), Math.max(0, Math.floor(cb[1] * CELL / S) - oy), Math.min(w, Math.ceil(cb[2] * CELL / S) - ox), Math.min(hh, Math.ceil(cb[3] * CELL / S) - oy)];
    if (box && (box[2] <= box[0] || box[3] <= box[1])) box = null;
    if (full) { buf.fill(BLACK); A.style.transform = 'translate(' + (ox * S - sx) + 'px,' + (oy * S - sy) + 'px)'; }   // the dots stay on the paper when it scrolls
    else if (drawn) for (j = drawn[1]; j < drawn[3]; j++) buf.fill(BLACK, j * w + drawn[0], j * w + drawn[2]);
    if (box) {                                             // all of the sheet is black now; only the lit span of each row is painted
      for (i = box[0]; i < box[2]; i++) { var v = (ox + i + 0.5) * S / CELL - 0.5; ci[i] = Math.floor(v); wx[i] = v - ci[i]; }
      for (j = box[1]; j < box[3]; j++) {                  // the level between cell middles, against the Bayer matrix
        v = (oy + j + 0.5) * S / CELL - 0.5; var r = Math.floor(v), wy = v - r, a = r * cols, b = a + cols, by = ((oy + j) & 3) * 4, b8 = ((oy + j) & 7) * 8, row = j * w;
        if (r < 0 || r + 1 >= rows) continue;
        var s0 = Math.min(lo[r], lo[r + 1]), s1 = Math.max(hi[r], hi[r + 1]); if (s1 < 0) continue;
        var i0 = Math.max(box[0], Math.floor((s0 - 1) * CELL / S) - ox), i1 = Math.min(box[2], Math.ceil((s1 + 2) * CELL / S) - ox);
        for (i = i0; i < i1; i++) {
          var c = ci[i], q = 0;
          if (c >= 0 && c + 1 < cols) {
            var p0 = L[a + c], p1 = L[a + c + 1], p2 = L[b + c], p3 = L[b + c + 1];
            if (p0 || p1 || p2 || p3) { var u = wx[i]; q = (p0 + (p1 - p0) * u) * (1 - wy) + (p2 + (p3 - p2) * u) * wy; }
          }
          // a hole shows the glowing ink; the beam on bare paper is PAPER dots of 64 at full light and fewer as it dims, on a
          // finer matrix so they fall off as evenly as the light does (they are always dots of the hole: B8 < 4 q means BAYER < q)
          var t = BAYER[by + ((ox + i) & 3)];
          buf[row + i] = q > t ? (B8[b8 + ((ox + i) & 7)] * 16 < PAPER * q ? WHITE : 0) : BLACK;
        }
      }
    }
    if (full) g.putImageData(im, 0, 0);
    else {
      var u0 = box ? box : drawn, d = drawn || box;
      if (u0) { var x0 = Math.min(u0[0], d[0]), y0 = Math.min(u0[1], d[1]), x1 = Math.max(u0[2], d[2]), y1 = Math.max(u0[3], d[3]); g.putImageData(im, 0, 0, x0, y0, x1 - x0, y1 - y0); }
    }
    drawn = box; full = false;
  }

  /* ---------------------------------------------------------------- lights out, light on */

  function out(x, y) {
    if (dark || h.snaking()) return;
    reach(); grow(); dark = true; root.classList.add('t-glow-dark'); A.hidden = false; size(); full = true;
    torch = [x, y]; prev = null; frame(now());              // in the same frame as the class: no white moment
  }
  function on() {
    if (!dark) return;
    dark = false; torch = prev = drawn = null; cancelAnimationFrame(queued); queued = 0;
    for (var i = 0; i < live.length; i++) { var k = live[i]; act[k] = L[k] = P[k] = 0; } live = [];
    root.classList.remove('t-glow-dark'); A.hidden = true;
  }

  /* ---------------------------------------------------------------- the visitor */

  addEventListener('pointerdown', function (e) {
    down = [e.clientX, e.clientY];
    if (dark && e.pointerType === 'touch') { torch = [e.clientX, e.clientY]; prev = null; later(); }   // the finger is where the light is
  }, { passive: true });
  addEventListener('pointermove', function (e) { if (dark) { torch = [e.clientX, e.clientY]; later(); } }, { passive: true });
  doc.addEventListener('mouseout', function (e) { if (!e.relatedTarget && dark) { torch = prev = null; later(); } });   // the mouse left the window: the beam goes with it
  addEventListener('click', function (e) {
    var moved = down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 8, n = now(); down = null;
    if (moved || n - flipAt < QUIET) return;
    if (!dark) { if (h.blank(e) && !h.snaking()) { flipAt = n; out(e.clientX, e.clientY); } }
    else if (!(e.target && e.target.closest && e.target.closest(NOT_PAPER))) { flipAt = n; on(); }
  });
  addEventListener('scroll', function () { if (dark) { full = true; later(); } }, { passive: true });   // the paper moves under the beam
  addEventListener('resize', function () { if (dark) { reach(); grow(); size(); later(); } });

  h.snake(function (run) { if (run) on(); });              // the snake looks at the page as it is with the light on
});
