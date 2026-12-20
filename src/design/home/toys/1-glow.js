/* 1-glow.js — the lights go out, and your pointer is a torch. Nothing shows while the light is on.
 *
 *   1. lights out   a click (a tap) on bare paper (h.blank: not a link, a control, the photo or a letter). Hard cut: the
 *                   page turns into its own negative, white ink on black paper, and a black sheet of 2 px dots is laid
 *                   over all of it. The page is dark.
 *   2. the torch    wherever the pointer is, the sheet has a round hole, 88 px across on a mouse, 108 on a finger, its
 *                   last 14 px dithered: there the ink glows, white letters, twigs and rules, and the photo as itself (the
 *                   boy in his white shirt) on a sparse field of dots (1 in 16) that shows the beam on bare paper. Where
 *                   the beam has just been the hole closes again at once, two of its 16 levels every 50 ms through a
 *                   4 x 4 Bayer matrix (B. E. Bayer, 1973), so the beam leaves a short trail of fading dots, gone in
 *                   0.4 s. A pointer that stands still keeps its pool lit (and costs no frames). The holes are kept in
 *                   4 px cells of the page (page coordinates), so the light stays on the paper when it scrolls under
 *                   the pointer, and only the lit part of the sheet is redrawn.
 *                   On a phone a finger on the glass is the torch (the page does not scroll in the dark), and the light
 *                   stays where it was lifted.
 *   3. light on     another click (tap) on anything but a link or a control: one cut back to the page as it was. Links
 *                   and buttons work in the dark. Two clicks within 250 ms count as one (a double click is not a flash).
 * The snake comes first: if it starts, the light comes on before it looks at the page.
 */
HOME.toy(function (h) {
  'use strict';
  var doc = document, root = doc.documentElement;
  var CELL = 4, R = h.coarse ? 40 : 30, EDGE = 14, TICK = 50, DROP = 2, QUIET = 250;
  var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], BLACK = 0xff000000, WHITE = 0xffffffff;
  var NOT_PAPER = 'a, button, input, textarea, select, label, summary, [contenteditable], [tabindex], .toy-switch';
  R += EDGE;                                               // R: the whole pool, its dithered rim included
  var cols = 0, rows = 0, L = new Uint8Array(0), P = new Uint8Array(0), Q = new Float64Array(0), act = new Uint8Array(0), live = [];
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
    cols = c; rows = r; L = L2; P = P2; Q = Q2; act = A2;
  }
  function level(k, n) { return Math.max(0, P[k] - DROP * Math.floor((n - Q[k]) / TICK)); }   // it closes in hard steps
  function stamp(x, y, n) {                                // the beam at x, y (page px): full inside, a ramp over the rim
    if (x + R >= cols * CELL || y + R >= rows * CELL) grow();
    var c0 = Math.max(0, Math.floor((x - R) / CELL)), c1 = Math.min(cols - 1, Math.floor((x + R) / CELL)), r0 = Math.max(0, Math.floor((y - R) / CELL)), r1 = Math.min(rows - 1, Math.floor((y + R) / CELL));
    for (var r = r0; r <= r1; r++) for (var c = c0; c <= c1; c++) {
      var d = Math.hypot((c + 0.5) * CELL - x, (r + 0.5) * CELL - y); if (d >= R) continue;
      var k = r * cols + c, v = Math.min(16, Math.ceil(16 * (R - d) / EDGE));
      if (v >= level(k, n)) { P[k] = v; Q[k] = n; if (!act[k]) { act[k] = 1; live.push(k); } }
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
      if (prev) { var m = Math.max(1, Math.ceil(Math.hypot(x - prev[0], y - prev[1]) / (R / 3))); for (i = 1; i <= m; i++) stamp(prev[0] + (x - prev[0]) * i / m, prev[1] + (y - prev[1]) * i / m, n); }
      else stamp(x, y, n);
      prev = [x, y];
    }
    var changed = full, fading = false, c0 = 1e9, c1 = -1, r0 = 1e9, r1 = -1, keep = [], tx = torch ? prev[0] : 0, ty = torch ? prev[1] : 0;
    for (i = 0; i < live.length; i++) {
      k = live[i]; var v = level(k, n);
      if (v !== L[k]) { L[k] = v; changed = true; }
      if (!v) { act[k] = 0; continue; }
      var c = k % cols, r = (k - c) / cols;
      // still closing: anything not under the beam where it stands now (the way it came this frame too, or a mouse gone)
      if (!fading && (Q[k] !== n || !torch || Math.hypot((c + 0.5) * CELL - tx, (r + 0.5) * CELL - ty) >= R)) fading = true;
      keep.push(k); if (c < c0) c0 = c; if (c > c1) c1 = c; if (r < r0) r0 = r; if (r > r1) r1 = r;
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
    if (box) {
      for (i = box[0]; i < box[2]; i++) { var v = (ox + i + 0.5) * S / CELL - 0.5; ci[i] = Math.floor(v); wx[i] = v - ci[i]; }
      for (j = box[1]; j < box[3]; j++) {                  // the level between cell middles, against the Bayer matrix
        v = (oy + j + 0.5) * S / CELL - 0.5; var r = Math.floor(v), wy = v - r, a = r * cols, b = a + cols, by = ((oy + j) & 3) * 4, row = j * w, ok = r >= 0 && r + 1 < rows;
        for (i = box[0]; i < box[2]; i++) {
          var c = ci[i], q = 0;
          if (ok && c >= 0 && c + 1 < cols) {
            var p0 = L[a + c], p1 = L[a + c + 1], p2 = L[b + c], p3 = L[b + c + 1];
            if (p0 || p1 || p2 || p3) { var u = wx[i]; q = (p0 + (p1 - p0) * u) * (1 - wy) + (p2 + (p3 - p2) * u) * wy; }
          }
          var t = BAYER[by + ((ox + i) & 3)];
          buf[row + i] = q > t ? (t === 0 && q > 9 ? WHITE : 0) : BLACK;   // a hole shows the glowing ink; while bright, its first dot of 16 is the beam on bare paper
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
    grow(); dark = true; root.classList.add('t-glow-dark'); A.hidden = false; size(); full = true;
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
  addEventListener('resize', function () { if (dark) { grow(); size(); later(); } });

  h.snake(function (run) { if (run) on(); });              // the snake looks at the page as it is with the light on
});
