/* play-blind.js — the red knob of the timeline is the pull cord of a roller blind, and the page is the blind.
 *
 * Grab the knob and pull (up, left, down: any way away from where it rests). It comes out of the bar on a
 * cord, and the page rolls up from the bottom, onto a roll, over what is behind it: the page's own source.
 *
 *   pull                  the blind rolls up as far as you pull, 1:1: the source shows underneath
 *   let go                there is no catch: the cord reels back in and the blind falls back down by
 *                         itself, and bounces on the bar. You can only read the source while you hold it.
 *   ▶                     a hidden hand gives the cord a short tug: up a little, and down again. A hint.
 *   Escape                down, now
 *
 * How:
 *   - the source is fetch(location.href) once (the HTML as it came from the server; if that fails, the DOM),
 *     wrapped to the width of the screen and tinted by a five-state tokenizer (text, tag, value, comment,
 *     script/style), drawn on a canvas in a fixed layer between the two lines. Only the rows on screen are drawn.
 *   - the page itself is never touched. The layer sits over it and is cut with clip-path: inset(top 0 0 0),
 *     so what you see of the page is exactly what is above the roll, and the links up there still work.
 *   - the roll: a roll of fabric thickness t wound on a core grows as R = sqrt(r0² + t·L/π) (area is
 *     conserved). It is drawn without any shading: horizontal stripes at equal angles around the axis,
 *     projected (y = R sin a), so they crowd at the top and bottom edges, and that alone reads as round.
 *     It turns by dL/R: rolling without slipping.
 *   - the cord: a Verlet rope of 14 segments, pinned at the knob's resting place, with gravity, slack and a
 *     floor (the bottom of the window). Let go, its length is reeled in exponentially and the knob swings home.
 */
(function () {
  'use strict';

  var RB = window.RB, doc = document, root = doc.documentElement, body = doc.body;
  if (!RB || !RB.bar || RB.blind || !body) return;      // RB is new in every document (theme.js), so this runs once per document
  var bar = RB.bar,
      player = bar.querySelector('.rb-player') || bar,
      playBtn = bar.querySelector('.rb-play'),
      seek = bar.querySelector('.rb-seek'),
      knob = bar.querySelector('.rb-knob'),
      clock = bar.querySelector('.rb-clock');
  if (!playBtn || !seek || !knob || !doc.createElement('canvas').getContext) return;
  RB.blind = { state: function () { return { mode: mode, r: r, held: !!held, rope: !!rope, raf: !!raf }; } };   // for the curious, and for tests

  var REDUCED = !!RB.reduced;
  var DPR = Math.min(window.devicePixelRatio || 1, 2);
  var INK = '#0a0a0a', RED = '#e2001a', PAPER = '#fff';
  var LOCKED = body.classList.contains('cafo-protected');
  var CLOCK_HTML = clock ? clock.innerHTML : '';
  var CLIP = 20 * 60 + 26;                              // the clip is 20:26 long

  var CORE = 2.5;          // px, radius of the bare roller
  var THICK = 1.6;         // px, thickness of the page as fabric
  var FALL = 3800;         // px/s², the blind coming down
  var NSEG = 14;           // cord segments

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function now() { return (window.performance && performance.now) ? performance.now() : Date.now(); }
  function warn(e) { try { if (window.console) console.warn('play-blind.js', e); } catch (_) {} }
  function safe(fn) {
    return function (a) { try { return fn.call(this, a); } catch (e) { warn(e); try { reset(); } catch (_) {} } };
  }

  /* ---------------------------------------------------------------- state */

  var G = { T: 0, B: 0, H: 1, W: 0, Rmax: 4, ax: 0, ay: 0, ks: 10 };   // geometry: top line, bar top, height, …, anchor
  var r = 0, vr = 0, theta = 0;           // rolled-up length (px), its speed, the roll's angle
  var mode = 'idle';                      // idle held drop tween
  var tween = null, shake = null, rope = null, held = null, dropSaid = false, upSaid = false;
  var layer = null, srcCv = null, srcCtx = null, rollCv = null, rollCtx = null, cordCv = null, cordCtx = null;
  var rollH = 0, raf = 0, last = 0, sayTimer = 0;
  var src = null, srcLines = 0, srcAsked = false, srcUnderLock = false;
  var rows = null, rowsCols = 0, sy = 0, fling = 0, srcDrag = null, srcDirty = false;
  var SF = { size: 12, lh: 16, cw: 7, pad: 0, gut: 0, font: '' };

  function radius(len) { return Math.sqrt(CORE * CORE + THICK * Math.max(len, 0) / Math.PI); }

  function measure() {
    var mast = doc.querySelector('.rb-mast');
    G.W = innerWidth;
    G.T = mast ? Math.round(mast.offsetHeight) : 0;
    G.B = innerHeight - (bar.offsetHeight || 44);
    G.H = Math.max(60, G.B - G.T);
    G.Rmax = radius(G.H);
    if (!rope) {
      var k = knob.getBoundingClientRect();
      G.ax = k.left + k.width / 2; G.ay = k.top + k.height / 2;
      G.ks = knob.offsetWidth || 10;
    }
  }

  // where the bottom of the roll is, and how thick the roll is, for a rolled-up length
  function rollBottom(len) { return G.B - len * (G.H - 2 * G.Rmax) / G.H; }

  /* ----------------------------------------------------------- the source */

  function getSource() {
    if (srcAsked) return;
    srcAsked = true;
    var fallback = function () { if (src == null) setSource('<!DOCTYPE html>\n' + root.outerHTML); };
    try {
      if (!window.fetch) { fallback(); return; }
      fetch(location.href, { credentials: 'same-origin' })
        .then(function (res) { return res.text(); })                 // a 404 page has a source too
        .then(function (t) { try { if (/<html/i.test(t)) setSource(t); else fallback(); } catch (e) { warn(e); fallback(); } }, fallback);
    } catch (e) { fallback(); }
  }

  function setSource(text) {
    src = String(text).replace(/\r\n?/g, '\n').replace(/\t/g, '  ');
    srcLines = (src.match(/\n/g) || []).length + 1;
    srcUnderLock = !LOCKED && /<body[^>]*class="[^"]*cafo-protected/.test(src);
    rows = null;
    if (layer) { srcDirty = true; wake(); }
    if (held && r > G.H * 0.6) say(upNote());                      // it arrived while the blind was up
  }

  // East Asian wide characters take two columns
  function wide(c) {
    return (c >= 0x1100 && c <= 0x115F) || (c >= 0x2E80 && c <= 0xA4CF) || (c >= 0xAC00 && c <= 0xD7A3) ||
           (c >= 0xF900 && c <= 0xFAFF) || (c >= 0xFE30 && c <= 0xFE4F) || (c >= 0xFF00 && c <= 0xFF60) || (c >= 0xFFE0 && c <= 0xFFE6);
  }

  /* A tokenizer of five states, one character at a time: 0 text, 1 tag, 2/3 a "double" / 'single' quoted
     value, 4 comment, 5/6 inside <script> / <style>. It sets tint (0 ink, 1 red, 2 faint) for the character. */
  var tint = 0;
  function adv(s, i, st) {
    var c = s.charCodeAt(i), d;
    switch (st) {
      case 0:
        if (c === 60) {
          d = s.charCodeAt(i + 1);
          if (d === 33 && s.charCodeAt(i + 2) === 45 && s.charCodeAt(i + 3) === 45) { tint = 2; return 4; }
          if ((d >= 65 && d <= 90) || (d >= 97 && d <= 122) || d === 47 || d === 33 || d === 63) { tint = 1; return 1; }
        }
        tint = 0; return 0;
      case 1:
        if (c === 34) { tint = 0; return 2; }
        if (c === 39) { tint = 0; return 3; }
        tint = 1;
        if (c === 62) {
          var m = /^<(script|style)[\s>]/i.exec(s.substr(s.lastIndexOf('<', i), 8));
          return m ? (m[1].toLowerCase() === 'script' ? 5 : 6) : 0;
        }
        return 1;
      case 2: tint = 0; return c === 34 ? 1 : 2;
      case 3: tint = 0; return c === 39 ? 1 : 3;
      case 4: tint = 2; return (c === 62 && s.charCodeAt(i - 1) === 45 && s.charCodeAt(i - 2) === 45) ? 0 : 4;
      default:
        if (c === 60 && s.charCodeAt(i + 1) === 47) {
          var name = st === 5 ? 'script' : 'style';
          if (s.substr(i + 2, name.length).toLowerCase() === name) { tint = 1; return 1; }
        }
        tint = 0; return st;
    }
  }

  // Wrap the whole text into rows of `cols` columns, noting for each row where it starts, its line number
  // (0 on a continuation) and the tokenizer's state at its start. One pass; ~150 KB takes a few ms.
  function wrap(cols) {
    var s = src, n = s.length, start = [0], line = [1], state = [0], st = 0, ln = 1, col = 0, i, c, w;
    for (i = 0; i < n; i++) {
      c = s.charCodeAt(i);
      if (c === 10) { ln++; start.push(i + 1); line.push(ln); state.push(st); col = 0; continue; }
      w = c >= 0x1100 && wide(c) ? 2 : 1;
      if (col + w > cols && col > 0) { start.push(i); line.push(0); state.push(st); col = 0; }
      col += w;
      st = adv(s, i, st);
    }
    start.push(n + 1);
    rows = { start: start, line: line, state: state, n: line.length };
    rowsCols = cols;
  }

  function srcFont() {
    var phone = G.W < 600;
    SF.size = phone ? 10.5 : 12;
    SF.lh = phone ? 14 : 16;
    SF.font = SF.size + 'px Consolas, "SF Mono", Menlo, "Courier New", "Microsoft JhengHei", monospace';
    srcCtx.font = SF.font;
    SF.cw = srcCtx.measureText('0000000000').width / 10 || SF.size * 0.55;
    var m = phone ? 12 : 18;
    SF.gut = m + SF.cw * (phone ? 5 : 6) + SF.cw * 1.5;        // line numbers, right-aligned, then a gap
    SF.pad = Math.ceil(2 * G.Rmax + (phone ? 8 : 12));       // the roll sits at the top when the blind is up
    SF.m = m;
    return Math.max(16, Math.floor((G.W - SF.gut - m) / SF.cw));
  }

  function maxScroll() { return rows ? Math.max(0, SF.pad + rows.n * SF.lh + SF.lh * 2 - G.H) : 0; }

  function drawSource() {
    srcDirty = false;
    if (!srcCtx) return;
    var c = srcCtx, W = G.W, H = G.H;
    c.setTransform(DPR, 0, 0, DPR, 0, 0);
    c.fillStyle = PAPER;
    c.fillRect(0, 0, W, H);
    if (src == null) return;
    var cols = srcFont();
    if (!rows || rowsCols !== cols) wrap(cols);
    sy = clamp(sy, 0, maxScroll());
    c.textBaseline = 'top';
    var s = src, first = Math.max(0, Math.floor((sy - SF.pad) / SF.lh)), y = SF.pad + first * SF.lh - sy + 1, i;
    for (i = first; i < rows.n && y < H; i++, y += SF.lh) {
      if (rows.line[i]) {                                   // line number, faint, right-aligned
        c.globalAlpha = 0.3; c.fillStyle = INK; c.textAlign = 'right';
        c.fillText(String(rows.line[i]), SF.gut - SF.cw * 1.5, y);
        c.textAlign = 'left'; c.globalAlpha = 1;
      }
      var a = rows.start[i], b = Math.min(rows.start[i + 1], s.length), st = rows.state[i], x = SF.gut, run = '', rt = -1, j;
      if (b > a && s.charCodeAt(b - 1) === 10) b--;
      for (j = a; j < b; j++) {
        st = adv(s, j, st);
        if (tint !== rt) { x = flush(c, run, rt, x, y); run = ''; rt = tint; }
        run += s.charAt(j);
      }
      flush(c, run, rt, x, y);
    }
  }
  function flush(c, run, t, x, y) {
    if (!run) return x;
    c.fillStyle = t === 1 ? RED : INK;
    c.globalAlpha = t === 2 ? 0.42 : 1;
    c.fillText(run, x, y);
    c.globalAlpha = 1;
    return x + c.measureText(run).width;
  }

  function scrollSrc(d) {
    var to = clamp(sy + d, 0, maxScroll());
    if (to !== sy) { sy = to; srcDirty = true; wake(); }
  }

  /* -------------------------------------------------------- the elements */

  function sizeCanvas(cv, w, h) {
    cv.width = Math.max(1, Math.round(w * DPR)); cv.height = Math.max(1, Math.round(h * DPR));
    cv.style.width = w + 'px'; cv.style.height = h + 'px';
  }

  function build() {
    if (layer) return;
    measure();
    layer = doc.createElement('div');
    layer.className = 'rbb-src';
    layer.setAttribute('aria-hidden', 'true');
    srcCv = doc.createElement('canvas');
    srcCtx = srcCv.getContext('2d');
    layer.appendChild(srcCv);
    rollCv = doc.createElement('canvas');
    rollCv.className = 'rbb-roll';
    rollCv.setAttribute('aria-hidden', 'true');
    rollCtx = rollCv.getContext('2d');
    body.appendChild(layer);
    body.appendChild(rollCv);
    layer.addEventListener('wheel', onWheel, { passive: false });
    layer.addEventListener('pointerdown', onSrcDown);
    layer.addEventListener('pointermove', onSrcMove);
    layer.addEventListener('pointerup', onSrcUp);
    layer.addEventListener('pointercancel', onSrcUp);
    ['touchstart', 'touchmove', 'touchend', 'touchcancel'].forEach(function (t) {
      layer.addEventListener(t, stopOnly, { passive: true });     // a swipe on the source is not a page turn
    });
    fit();
  }

  function fit() {
    if (!layer) return;
    layer.style.top = G.T + 'px';
    layer.style.height = G.H + 'px';
    sizeCanvas(srcCv, G.W, G.H);
    rollH = Math.ceil(2 * G.Rmax + 12);
    sizeCanvas(rollCv, G.W, rollH);
    srcDirty = true;
  }

  function cordCanvas() {
    if (cordCv) return;
    cordCv = doc.createElement('canvas');
    cordCv.className = 'rbb-cord';
    cordCv.setAttribute('aria-hidden', 'true');
    cordCtx = cordCv.getContext('2d');
    sizeCanvas(cordCv, innerWidth, innerHeight);
    body.appendChild(cordCv);
  }

  function stopOnly(e) { e.stopPropagation(); }

  /* -------------------------------------------------------------- the roll */

  function drawRoll(cy, R) {
    var c = rollCtx, W = G.W, top = cy - rollH / 2, off = shake ? -shake.off * 0.6 : 0, m = rollH / 2 + off, k, a0, lo, hi;
    rollCv.style.transform = 'translate3d(0,' + top.toFixed(2) + 'px,0)';
    c.setTransform(DPR, 0, 0, DPR, 0, 0);
    c.clearRect(0, 0, W, rollH);
    c.save();
    c.beginPath();
    c.rect(0, Math.max(0, G.T - top), W, rollH);                  // nothing above the top line
    c.clip();
    c.fillStyle = PAPER;
    c.fillRect(0, m - R, W, 2 * R);
    // the layers of the page around the roll: equal angles, projected
    var n = Math.max(4, 2 * Math.round(Math.PI * R / 4.2)), d = 2 * Math.PI / n, H2 = Math.PI / 2;
    c.fillStyle = INK;
    for (k = Math.floor((-H2 - theta) / d); ; k++) {
      a0 = theta + k * d;
      if (a0 > H2) break;
      if (((k % 2) + 2) % 2) continue;
      lo = Math.max(a0, -H2); hi = Math.min(a0 + d, H2);
      if (hi > lo) c.fillRect(0, m + R * Math.sin(lo), W, R * (Math.sin(hi) - Math.sin(lo)));
    }
    c.fillRect(0, m - R - 1, W, 2);                                // its two edges
    c.fillRect(0, m + R - 1, W, 2);
    c.restore();
  }

  /* --------------------------------------------------------------- the cord */

  function Rope(ax, ay) {
    this.p = [];
    for (var i = 0; i <= NSEG; i++) this.p.push({ x: ax, y: ay, ox: ax, oy: ay });
    this.len = 0; this.held = false; this.ex = ax; this.ey = ay; this.px = ax; this.py = ay; this.ghost = null;
  }
  Rope.prototype.step = function (h, f) {          // one substep of h seconds; f: 0..1 through the frame
    var p = this.p, i, q, vx, vy, g = 1700, floor = innerHeight - 1.5, e = p[NSEG];
    for (i = 1; i <= NSEG; i++) {
      q = p[i];
      if (i === NSEG && this.held) continue;
      vx = (q.x - q.ox) * 0.993; vy = (q.y - q.oy) * 0.993;
      q.ox = q.x; q.oy = q.y;
      q.x += vx; q.y += vy + g * h * h;
    }
    if (this.held) {                               // the end follows the hand, spread over the frame's substeps
      e.ox = e.x; e.oy = e.y;
      e.x = this.px + (this.ex - this.px) * f; e.y = this.py + (this.ey - this.py) * f;
    }
    var seg = this.len / NSEG, it, dx, dy, dd, diff, wa, wb;
    for (it = 0; it < 10; it++) {
      p[0].x = G.ax; p[0].y = G.ay;
      for (i = 0; i < NSEG; i++) {
        var a = p[i], b = p[i + 1];
        dx = b.x - a.x; dy = b.y - a.y; dd = Math.sqrt(dx * dx + dy * dy);
        if (dd <= seg || dd < 1e-6) continue;      // a cord can go slack, not stretch
        diff = (dd - seg) / dd;
        wa = i === 0 ? 0 : (i + 1 === NSEG && this.held) ? 1 : 0.5;
        wb = 1 - wa;
        a.x += dx * diff * wa; a.y += dy * diff * wa;
        b.x -= dx * diff * wb; b.y -= dy * diff * wb;
      }
      for (i = 1; i <= NSEG; i++) if (p[i].y > floor) p[i].y = floor;
    }
  };
  Rope.prototype.update = function (dt) {
    var g = this.ghost;
    if (g) {                                       // ▶: an invisible hand gives it a short tug
      g.t += dt;
      var u = clamp(g.t / 0.12, 0, 1), ease = 1 - (1 - u) * (1 - u);
      this.held = u < 1;
      this.ex = G.ax + g.dx * ease; this.ey = G.ay + g.dy * ease;
      this.len = Math.max(this.len, Math.sqrt(g.dx * g.dx * ease * ease + g.dy * g.dy * ease * ease) * 1.05);
      if (u >= 1) this.ghost = null;
    }
    if (this.held) {
      var dx = this.ex - G.ax, dy = this.ey - G.ay;
      this.len = Math.sqrt(dx * dx + dy * dy) * 1.05 + 3;
    } else {
      this.len = Math.max(0, this.len * Math.exp(-4.8 * dt) - 170 * dt);    // the reel winds it in
    }
    if (REDUCED) {                                 // no swinging: a straight cord, straight back
      var e = this.held ? { x: this.ex, y: this.ey } : null, i;
      if (!e) { this.len = 0; }
      for (i = 0; i <= NSEG; i++) {
        var t = i / NSEG, q = this.p[i];
        q.x = q.ox = G.ax + ((e ? e.x : G.ax) - G.ax) * t; q.y = q.oy = G.ay + ((e ? e.y : G.ay) - G.ay) * t;
      }
    } else {
      var n = Math.max(1, Math.ceil(dt / (1 / 240))), s;
      for (s = 1; s <= n; s++) this.step(dt / n, s / n);
    }
    this.px = this.ex; this.py = this.ey;
    if (!this.held && this.len < 0.6) {
      var end = this.p[NSEG];
      if (REDUCED || Math.abs(end.x - G.ax) + Math.abs(end.y - G.ay) < 3) return false;   // home
    }
    return true;
  };

  function drawCord() {
    var c = cordCtx, p = rope.p, i, W = innerWidth, H = innerHeight;
    c.setTransform(DPR, 0, 0, DPR, 0, 0);
    c.clearRect(0, 0, W, H);
    c.strokeStyle = INK; c.lineWidth = 1.5; c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath();
    c.moveTo(p[0].x, p[0].y);
    for (i = 1; i < NSEG; i++) c.quadraticCurveTo(p[i].x, p[i].y, (p[i].x + p[i + 1].x) / 2, (p[i].y + p[i + 1].y) / 2);
    c.lineTo(p[NSEG].x, p[NSEG].y);
    c.stroke();
    // the toggle at the end hangs along the cord
    var e = p[NSEG], b = p[NSEG - 1], ang = Math.atan2(e.y - b.y, e.x - b.x) - Math.PI / 2, s = G.ks * (rope.held ? 1.35 : 1.15);
    if (Math.abs(e.x - b.x) + Math.abs(e.y - b.y) < 0.5) ang = 0;
    c.translate(e.x, e.y); c.rotate(ang);
    c.fillStyle = RED;
    c.fillRect(-s / 2, -s / 2, s, s);
  }

  /* ----------------------------------------------------------- the bar */

  function say(text, ms) {
    clearTimeout(sayTimer);
    try { RB.status('play', text || null); } catch (e) {}
    if (text && ms) sayTimer = setTimeout(function () { try { RB.status('play', null); } catch (e) {} }, ms);
  }

  function upNote() {
    if (LOCKED) return 'Ciphertext. The password is not in here.';
    if (srcUnderLock) return 'Underneath, it is still locked. You know the word.';
    return 'View source, the hard way' + (srcLines ? ': ' + srcLines.toLocaleString('en-US') + ' lines.' : '.');
  }

  function showTime() {
    if (!clock) return;
    var t = Math.round(CLIP * (1 - clamp(r / G.H, 0, 1))), first = clock.firstChild;
    var txt = (t / 60 < 10 ? '0' : '') + Math.floor(t / 60) + ':' + (t % 60 < 10 ? '0' : '') + (t % 60);
    if (first && first.nodeType === 3) { if (first.nodeValue !== txt) first.nodeValue = txt; }
    var v = String(Math.round(100 * (1 - clamp(r / G.H, 0, 1))));
    if (seek.getAttribute('aria-valuenow') !== v) seek.setAttribute('aria-valuenow', v);
  }

  function setShake(amp) { if (!REDUCED) shake = { t: 0, amp: amp, off: 0 }; }

  /* ------------------------------------------------------------- moves */

  function begin() {
    build();
    getSource();
    bar.classList.add('rb-playing');
    playBtn.setAttribute('aria-label', 'Lower the blind');
    seek.setAttribute('aria-valuetext', 'blind');
  }

  function drop(v) {
    tween = null;
    if (r <= 0.01) { r = 0; done(); return; }
    if (REDUCED) { toTween(0, 320, done); return; }
    mode = 'drop';
    vr = Math.min(vr, 0) - (v || 160);
    say(null);
    wake();
  }

  function hint() {
    measure();
    begin();
    say('Not a player. A blind. Pull the cord.', 3200);
    if (REDUCED) { toTween(G.H * 0.14, 300, function () { toTween(0, 300, done); }); return; }
    if (!rope) rope = new Rope(G.ax, G.ay);
    rope.ghost = { t: 0, dx: -Math.min(26, G.ax - 8), dy: -46 };
    cordCanvas();
    knob.classList.add('rbb-away');
    mode = 'drop';
    vr = 950;
    wake();
  }

  function toTween(to, ms, then) {
    tween = { from: r, to: to, t: 0, dur: ms / 1000, then: then };
    mode = 'tween';
    wake();
  }

  function done() {                       // the blind is down: idle as soon as the cord is home too
    r = 0; vr = 0; mode = 'idle'; tween = null;
    bar.classList.remove('rb-playing');                 // the button says ▶ again at once, bounce or no bounce
    playBtn.setAttribute('aria-label', 'Play');
    wake();
  }

  /* ------------------------------------------------------------ the loop */

  function wake() { if (!raf) { last = now(); raf = requestAnimationFrame(tick); } }

  function tick(t) {
    raf = 0;
    if (!bar.isConnected) return;                       // the document was rewritten (an unlocked post)
    var dt = clamp((t - last) / 1000, 0, 1 / 30);
    last = t;
    try { update(dt); render(); } catch (e) { warn(e); reset(); return; }
    if (mode === 'idle' && !rope && !shake) { teardown(); return; }
    if (mode !== 'idle' || rope || shake || fling || srcDirty) raf = requestAnimationFrame(tick);
  }

  function update(dt) {
    var r0 = r, R = Math.max(radius(r), CORE);
    switch (mode) {
      case 'held':
        r += (held.target - r) * Math.min(1, dt * 30);
        if (Math.abs(held.target - r) < 0.2) r = held.target;
        vr = dt ? (r - r0) / dt : 0;
        break;
      case 'drop':
        vr -= FALL * dt;
        r += vr * dt;
        if (r > G.H) { r = G.H; vr = 0; }
        if (r <= 0) {
          r = 0;
          if (vr < -260) { vr = -vr * 0.3; setShake(Math.min(2.2, -vr / 260)); }   // it bounces on the bar
          else done();
        }
        break;
      case 'tween':
        var tw = tween;
        tw.t += dt;
        var u = clamp(tw.t / tw.dur, 0, 1), e = u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u);
        r = tw.from + (tw.to - tw.from) * e;
        if (u >= 1) { tween = null; mode = 'idle'; if (tw.then) tw.then(); }
        break;
    }
    {
      // rolling without slipping turns the roll by dL/R; the front of a roll climbing a wall moves up.
      // (Faster than a stripe per frame would strobe: the eye takes the turn at that cap as "fast".)
      var turn = (r - r0) / R, cap = 0.45 * 2 * Math.PI / Math.max(4, 2 * Math.round(Math.PI * R / 4.2));
      theta -= clamp(turn, -cap, cap);
    }
    if (rope && !rope.update(dt)) {
      rope = null;
      if (cordCv) { cordCv.parentNode && cordCv.parentNode.removeChild(cordCv); cordCv = cordCtx = null; }
      knob.classList.remove('rbb-away');
      if (!REDUCED) { knob.classList.add('rbb-boing'); setTimeout(function () { knob.classList.remove('rbb-boing'); }, 420); }
    }
    if (shake) {
      shake.t += dt;
      shake.off = shake.amp * Math.exp(-shake.t * 14) * Math.sin(shake.t * 2 * Math.PI * 22);
      if (shake.t > 0.4) { shake = null; bar.style.transform = ''; }
      else bar.style.transform = 'translate3d(0,' + shake.off.toFixed(2) + 'px,0)';
    }
    if (fling && !srcDrag) {
      scrollSrc(fling * dt);
      fling *= Math.exp(-4 * dt);
      if (Math.abs(fling) < 20) fling = 0;
    }
  }

  function render() {
    if (!layer) return;
    if (srcDirty) drawSource();
    var R = radius(r), rb = rollBottom(r), cy = rb - R;
    if (mode === 'idle' && r <= 0) {
      layer.style.clipPath = 'inset(100% 0 0 0)';
      rollCv.style.visibility = 'hidden';
    } else {
      layer.style.clipPath = 'inset(' + Math.max(0, cy - G.T).toFixed(1) + 'px 0 0 0)';
      rollCv.style.visibility = r > 0.3 ? '' : 'hidden';
      if (r > 0.3) drawRoll(cy, R);
    }
    if (rope && cordCtx) drawCord();
    showTime();
  }

  // Back to exactly what the page was: nothing of ours left in it.
  function teardown() {
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    [layer, rollCv, cordCv].forEach(function (n) { if (n && n.parentNode) n.parentNode.removeChild(n); });
    layer = srcCv = srcCtx = rollCv = rollCtx = cordCv = cordCtx = null;
    rope = null; shake = null; tween = null; held = null; fling = 0; srcDrag = null;
    r = 0; vr = 0; mode = 'idle'; sy = 0;
    bar.style.transform = '';
    bar.classList.remove('rb-playing');
    knob.classList.remove('rbb-away');
    root.classList.remove('rbb-pulling');
    playBtn.setAttribute('aria-label', 'Play');
    seek.setAttribute('aria-valuenow', '100');
    seek.removeAttribute('aria-valuetext');
    if (clock && clock.innerHTML !== CLOCK_HTML) clock.innerHTML = CLOCK_HTML;
    say(null);
  }

  function reset() {                                    // something went wrong: put everything back, quietly
    try { teardown(); } catch (e) {}
    try { knob.classList.remove('rbb-boing'); } catch (e) {}
  }

  /* ------------------------------------------------------- pulling the cord */

  function nearKnob(e) {
    var k = knob.getBoundingClientRect(), x = k.left + k.width / 2, y = k.top + k.height / 2,
        reach = e.pointerType === 'mouse' ? 20 : 40;
    return Math.abs(e.clientX - x) <= reach && Math.abs(e.clientY - y) <= Math.max(reach, 24);
  }

  player.addEventListener('pointerdown', safe(function (e) {
    if (held || (e.button !== 0 && e.pointerType === 'mouse') || !e.isPrimary) return;
    if (playBtn.contains(e.target) || !nearKnob(e)) return;
    e.preventDefault();
    if (mode === 'idle' && !rope) measure();
    begin();
    try { player.setPointerCapture(e.pointerId); } catch (_) {}
    // grab the knob where it is: if it is still flying home on its cord, that is where it is
    var ex = G.ax, ey = G.ay;
    if (rope) { ex = rope.p[NSEG].x; ey = rope.p[NSEG].y; }
    else rope = new Rope(G.ax, G.ay);
    rope.ghost = null;
    rope.held = true;
    rope.ex = rope.px = ex; rope.ey = rope.py = ey;
    held = { id: e.pointerId, sx: e.clientX, sy: e.clientY, ox: e.clientX - ex, oy: e.clientY - ey,
             start: r, d: 0, moved: false, target: r, s: [[now(), e.clientX, e.clientY]] };
    upSaid = false;
    mode = 'held'; vr = 0; tween = null;
    cordCanvas();
    knob.classList.add('rbb-away');
    root.classList.add('rbb-pulling');
    wake();
  }));

  // (on window, not the player: pointer capture is not to be relied on in a document that was rewritten)
  window.addEventListener('pointermove', safe(function (e) {
    var h = held;
    if (!h || e.pointerId !== h.id) return;
    var x = e.clientX, y = e.clientY, t = now();
    h.s.push([t, x, y]);
    while (h.s.length > 2 && t - h.s[0][0] > 140) h.s.shift();
    h.d = Math.sqrt((x - h.sx) * (x - h.sx) + (y - h.sy) * (y - h.sy));
    if (h.d > 4) h.moved = true;
    h.target = clamp(h.start + h.d, 0, G.H);
    if (!upSaid && h.target > G.H * 0.6) { upSaid = true; say(upNote()); }
    rope.ex = clamp(x - h.ox, 2, innerWidth - 2);
    rope.ey = clamp(y - h.oy, 2, innerHeight - 2);
    wake();
  }));

  function letGo(e, cancelled) {
    var h = held;
    if (!h || (e && e.pointerId !== h.id)) return;
    held = null;
    root.classList.remove('rbb-pulling');
    try { player.releasePointerCapture(h.id); } catch (_) {}
    if (rope) rope.held = false;
    // how fast the hand was going when it let go (over the last 90 ms; a hand that stopped first is not a tug)
    var t = now(), speed = 0, i, s0 = null, sN = h.s[h.s.length - 1];
    for (i = 0; i < h.s.length; i++) if (t - h.s[i][0] <= 90) { s0 = h.s[i]; break; }
    if (s0 && sN !== s0 && sN[0] > s0[0]) {
      speed = Math.sqrt((sN[1] - s0[1]) * (sN[1] - s0[1]) + (sN[2] - s0[2]) * (sN[2] - s0[2])) / ((Math.max(t, sN[0]) - s0[0]) / 1000);
    }
    if (!h.moved && r < 1) { r = 0; hint(); return; }              // a click on the cord is a little tug
    // No catch: let go and it comes down on its own. (A hand that was still moving up adds a moment of lift.)
    drop(Math.max(0, 160 - speed * 0.25));
    if (!dropSaid && r > G.H * 0.2) { dropSaid = true; say('No catch. Hold it if you want to read.', 2600); }
  }
  window.addEventListener('pointerup', safe(function (e) { letGo(e, false); }));
  window.addEventListener('pointercancel', safe(function (e) { letGo(e, true); }));
  window.addEventListener('blur', safe(function () { if (held) letGo(null, true); }));
  player.addEventListener('contextmenu', function (e) { if (held) e.preventDefault(); });

  // the cursor over the knob (and only there): a hand. The rest of the timeline keeps its own cursor.
  player.addEventListener('pointerenter', function () { try { getSource(); } catch (e) {} });

  /* ------------------------------------------------------ ▶, keys, the source */

  playBtn.addEventListener('click', safe(function () {
    if (held) return;
    if (r > 0.5) drop(); else hint();
  }));

  // The timeline is a focusable control: on it, any of the usual keys gives the cord a tug (it does not
  // stay up for a keyboard either).
  seek.addEventListener('keydown', safe(function (e) {
    var k = e.key;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (!/^(ArrowUp|ArrowLeft|ArrowDown|ArrowRight|PageUp|PageDown|Home|End|Enter| )$/.test(k)) return;
    e.preventDefault(); e.stopPropagation();
    if (held || mode === 'drop') return;
    if (r > 0.5) drop(); else hint();
  }));

  // Escape: down, whatever it is doing (unless the lightbox is open: Escape is for that).
  doc.addEventListener('keydown', safe(function (e) {
    if (e.key !== 'Escape' || (mode === 'idle' && !held) || doc.querySelector('.lightbox:not([hidden])')) return;
    e.preventDefault(); e.stopPropagation();
    if (held) { held = null; root.classList.remove('rbb-pulling'); if (rope) rope.held = false; }
    drop(600);
  }), true);

  function onWheel(e) {
    try {
      e.preventDefault(); e.stopPropagation();                    // the source scrolls; the page does not turn
      var d = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      scrollSrc(d * (e.deltaMode === 1 ? SF.lh : e.deltaMode === 2 ? G.H * 0.8 : 1));
    } catch (err) { warn(err); }
  }
  function onSrcDown(e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault();
    try { layer.setPointerCapture(e.pointerId); } catch (_) {}
    srcDrag = { id: e.pointerId, y: e.clientY, t: now(), v: 0 };
    fling = 0;
  }
  function onSrcMove(e) {
    var d = srcDrag;
    if (!d || e.pointerId !== d.id) return;
    var t = now(), dy = e.clientY - d.y;
    scrollSrc(-dy);
    if (t > d.t) d.v = d.v * 0.4 + (-dy / ((t - d.t) / 1000)) * 0.6;
    d.y = e.clientY; d.t = t;
  }
  function onSrcUp(e) {
    var d = srcDrag;
    if (!d || e.pointerId !== d.id) return;
    srcDrag = null;
    if (now() - d.t < 80) { fling = clamp(d.v, -5000, 5000); wake(); }
  }

  window.addEventListener('resize', safe(function () {
    if (mode === 'idle' && !layer) return;
    var frac = G.H ? r / G.H : 0, wasUp = r >= G.H - 0.5;
    measure();
    r = wasUp ? G.H : frac * G.H;
    if (tween) tween.to = Math.min(tween.to, G.H);
    fit();
    if (cordCv) sizeCanvas(cordCv, innerWidth, innerHeight);
    wake();
  }));
})();
