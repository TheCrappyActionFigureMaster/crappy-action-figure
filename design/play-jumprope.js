/* play-jumprope.js — ▶ hands the timeline to two kids you cannot see. They start turning it.
 *
 * Press ▶ (or grab the timeline): the two ends of the line lift off the bar, held by invisible hands, and
 * the line becomes a jump rope turning around the axis between them. The mascot drops in (on the home
 * page it jumps down out of its own portrait) and stands in the middle. Space, ↑, a click or a tap
 * anywhere that is not a link: it jumps. Rope under the feet while they are on the floor: tangled, over
 * it goes, the motion capture loses it, and it is put back. Every clean jump turns the rope a little
 * faster. The clock keeps score: streak / best (best is kept in this browser). ▶ again, or Escape:
 * the kids drop the rope, it falls flat into the bar, and the figure walks off.
 *
 * How:
 *   the rope   a curve between two hands that each turn a small circle. Its bulge is A·sin(πs) along the
 *              rope, rotated by θ around the axis between the hands; the middle lags behind the ends
 *              (more at speed), so it twists through the turn. Projected with the camera a little above:
 *              the half in front is drawn after the figure, thick and black; the half behind before it,
 *              thin and grey. A jump is judged where the middle of the rope crosses the figure's plane.
 *   the figure the site's own GIF (Mail-Signature.gif: a 100 × 100 pixel figure in motion capture, scaled
 *              up ten times). It is fetched and decoded here — a small LZW decoder — so that single poses
 *              can be picked: standing, tucked, walking, lying down, and the GIF's own ending, in which it
 *              falls over and the capture reports NO TRACK ERROR.
 *
 * Owns: .rb-play, .rb-seek, .rb-clock in the bar (restored when it stops), RB.status('play').
 */
(function () {
  'use strict';

  var RB = window.RB, doc = document, root = doc.documentElement;
  if (!RB || !RB.bar || RB.bar.rbJumprope) return;
  var bar = RB.bar,
      btn = bar.querySelector('.rb-play'), seek = bar.querySelector('.rb-seek'),
      clock = bar.querySelector('.rb-clock'), knob = bar.querySelector('.rb-knob');
  if (!btn || !seek || !clock) return;
  bar.rbJumprope = true;

  var REDUCED = !!RB.reduced, PI = Math.PI, TAU = 2 * PI;
  var GIF = '/wp-content/uploads/2024/08/Mail-Signature.gif';
  var BEST_KEY = 'rb-jumprope-best';

  var A = 52;                       // px: how far the middle of the rope swings from the axis
  var PHI = 0.4, CP = Math.cos(PHI), SP = Math.sin(PHI);   // the camera looks down on the rope a little
  var G = 2600;                     // px/s², the same gravity as the torn letters in theme.js
  var W0 = TAU / 1.3;               // first turn: 1.3 s
  var WMAX = TAU / 0.5;             // at full speed: 0.5 s
  var WCALM = TAU / 1.6;            // reduced motion: always 1.6 s
  var CLEAR = 3;                    // px of air under the feet that count as a jump
  var SEGS = 40;

  // poses: frames of the GIF
  var F = { STAND: [0, 1, 2, 1], TUCK: 4, WALK: [6, 7, 8, 9], LEAP: 24, LIE: 28, SWEAT: 29, GONE: [30, 31], ERR: 32 };
  var WANT = [0, 1, 2, 4, 6, 7, 8, 9, 24, 28, 29, 30, 31, 32];

  var clamp = RB.clamp || function (v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; };
  function lerp(a, b, t) { return a + (b - a) * t; }
  function backOut(u) { var c = 1.3, v = u - 1; return 1 + (c + 1) * v * v * v + c * v * v; }

  /* ------------------------------------------------------------ the GIF, frame by frame */

  var frames = {}, framesState = 0, gifBytes = null, fallback = null;    // state: 0 not asked, 1 loading, 2 ready, -1 use the <img>

  function scanGif(u) {
    if (u[0] !== 71 || u[1] !== 73 || u[2] !== 70) throw new Error('not a GIF');
    var w = u[6] | u[7] << 8, h = u[8] | u[9] << 8, pk = u[10], p = 13, gct = null, list = [], trans = -1, n;
    if (pk & 128) { n = 3 << ((pk & 7) + 1); gct = u.subarray(p, p + n); p += n; }
    while (p < u.length) {
      var c = u[p++];
      if (c === 0x3B) break;
      if (c === 0x21) {                                        // extension: only the transparency index matters
        var label = u[p++];
        if (label === 0xF9 && u[p] >= 4) trans = (u[p + 1] & 1) ? u[p + 4] : -1;
        while (u[p]) p += u[p] + 1;
        p++;
      } else if (c === 0x2C) {                                 // an image
        var f = { x: u[p] | u[p + 1] << 8, y: u[p + 2] | u[p + 3] << 8, w: u[p + 4] | u[p + 5] << 8, h: u[p + 6] | u[p + 7] << 8,
                  pal: gct, trans: trans, lace: !!(u[p + 8] & 64), blocks: [] }, ipk = u[p + 8];
        p += 9;
        if (ipk & 128) { n = 3 << ((ipk & 7) + 1); f.pal = u.subarray(p, p + n); p += n; }
        f.min = u[p++];
        while (u[p]) { f.blocks.push(p + 1, u[p]); p += u[p] + 1; }
        p++;
        list.push(f);
        trans = -1;
      } else break;
    }
    return { w: w, h: h, frames: list };
  }

  function lzw(min, data, n) {
    var out = new Uint8Array(n), clear = 1 << min, eoi = clear + 1, size = min + 1, mask = (1 << size) - 1,
        avail = clear + 2, old = -1, first = 0, top = 0, datum = 0, bits = 0, pi = 0, op = 0, code, inCode, i,
        prefix = new Uint16Array(4096), suffix = new Uint8Array(4096), stack = new Uint8Array(4097);
    for (i = 0; i < clear; i++) suffix[i] = i;
    while (op < n) {
      if (top === 0) {
        while (bits < size) { if (pi >= data.length) return out; datum |= data[pi++] << bits; bits += 8; }
        code = datum & mask; datum >>= size; bits -= size;
        if (code === clear) { size = min + 1; mask = (1 << size) - 1; avail = clear + 2; old = -1; continue; }
        if (code === eoi) break;
        if (old === -1) { out[op++] = suffix[code]; old = first = code; continue; }
        inCode = code;
        if (code >= avail) { stack[top++] = first; code = old; }
        while (code >= clear) { stack[top++] = suffix[code]; code = prefix[code]; }
        first = suffix[code];
        stack[top++] = first;
        if (avail < 4096) {
          prefix[avail] = old; suffix[avail] = first; avail++;
          if ((avail & mask) === 0 && avail < 4096) { size++; mask += avail; }
        }
        old = inCode;
      }
      out[op++] = stack[--top];
    }
    return out;
  }

  /* One frame as a 100 × 100 sprite: the GIF is pixel art drawn ten times too big, so every tenth pixel
     is the picture. Holes inside the figure (eyes, the capture markers) are filled white, or the rope
     behind it would show through its face. */
  function render(gif, n) {
    var f = gif.frames[n], ART = 100, total = 0, i, o = 0, x, y;
    for (i = 1; i < f.blocks.length; i += 2) total += f.blocks[i];
    var data = new Uint8Array(total);
    for (i = 0; i < f.blocks.length; i += 2) { data.set(gifBytes.subarray(f.blocks[i], f.blocks[i] + f.blocks[i + 1]), o); o += f.blocks[i + 1]; }
    var px = lzw(f.min, data, f.w * f.h), row = null;
    if (f.lace) {
      row = new Int32Array(f.h); var r = 0;
      [[0, 8], [4, 8], [2, 4], [1, 2]].forEach(function (s) { for (var yy = s[0]; yy < f.h; yy += s[1]) row[yy] = r++; });
    }
    var m = new Uint8Array(ART * ART);            // 1 ink, 0 nothing, 2 outside
    for (y = 0; y < ART; y++) for (x = 0; x < ART; x++) {
      var X = Math.floor((x + 0.5) * gif.w / ART) - f.x, Y = Math.floor((y + 0.5) * gif.h / ART) - f.y;
      if (X < 0 || Y < 0 || X >= f.w || Y >= f.h) continue;
      var k = px[(row ? row[Y] : Y) * f.w + X];
      if (k !== f.trans && f.pal && f.pal[k * 3] + f.pal[k * 3 + 1] + f.pal[k * 3 + 2] < 384) m[y * ART + x] = 1;
    }
    var q = [], j, t;
    for (i = 0; i < ART; i++) q.push(i, (ART - 1) * ART + i, i * ART, i * ART + ART - 1);
    while (q.length) {
      j = q.pop();
      if (m[j]) continue;
      m[j] = 2; x = j % ART; y = (j - x) / ART;
      if (x > 0) q.push(j - 1); if (x < ART - 1) q.push(j + 1);
      if (y > 0) q.push(j - ART); if (y < ART - 1) q.push(j + ART);
    }
    var c = doc.createElement('canvas'); c.width = c.height = ART;
    var g = c.getContext('2d'), im = g.createImageData(ART, ART), d = im.data, l = ART, rr = -1, tp = ART, bt = -1;
    for (j = 0; j < ART * ART; j++) {
      t = m[j];
      if (t === 2) continue;
      d[j * 4] = d[j * 4 + 1] = d[j * 4 + 2] = t === 1 ? 10 : 255; d[j * 4 + 3] = 255;
      if (t === 1) { x = j % ART; y = (j - x) / ART; if (x < l) l = x; if (x > rr) rr = x; if (y < tp) tp = y; if (y > bt) bt = y; }
    }
    g.putImageData(im, 0, 0);
    return bt < 0 ? null : { c: c, l: l, r: rr + 1, top: tp, bottom: bt + 1 };
  }

  function loadFrames() {
    if (framesState) return;
    framesState = 1;
    fallback = new Image();
    fallback.src = GIF;
    if (!window.fetch || !window.Uint8Array) { framesState = -1; return; }
    fetch(GIF).then(function (res) {
      if (!res.ok) throw new Error(res.status);
      return res.arrayBuffer();
    }).then(function (buf) {
      gifBytes = new Uint8Array(buf);
      var gif = scanGif(gifBytes);
      if (gif.frames.length <= F.ERR) throw new Error('a different GIF');      // not the figure this was made for
      var i = 0;
      (function next() {                                                       // one frame per task: no long freeze
        try {
          var n = WANT[i++], fr = render(gif, n);
          if (fr) frames[n] = fr;
          if (i < WANT.length) setTimeout(next, 0);
          else { framesState = frames[0] ? 2 : -1; gifBytes = null; }
        } catch (e) { framesState = -1; }
      })();
    }).catch(function () { framesState = -1; });
  }

  /* ------------------------------------------------------------ state */

  var state = 'idle';               // idle | intro | play | tangle | outro
  var raf = 0, last = 0, now = 0, cv = null, ctx = null, dpr = 1, vw = 0, vh = 0;
  var geo = null, rope = null, dog = null, tg = null, outro = null;
  var streak = 0, best = 0, fails = 0, total = 0, toBeat = 0, jumped = false, spaceEaten = false;
  var clockHTML = null, sayTimer = 0, ink = '#0a0a0a', red = '#e2001a';
  var portrait = null;              // the mascot <img> the figure left, if it came out of one
  var coarse = !!(window.matchMedia && matchMedia('(pointer: coarse)').matches);

  try { best = parseInt(localStorage.getItem(BEST_KEY), 10) || 0; } catch (e) {}

  // (a password-locked post rewrites the whole document: this copy then goes quiet, the new one takes over)
  function running() { return (state === 'intro' || state === 'play' || state === 'tangle') && bar.isConnected; }

  function say(text, ms) {
    clearTimeout(sayTimer);
    RB.status('play', text);
    sayTimer = setTimeout(function () { RB.status('play', null); }, ms || 2800);
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function showClock() { clock.innerHTML = pad(streak) + '<span> / ' + pad(best) + '</span>'; }

  function measure() {
    var r = seek.getBoundingClientRect();
    geo = { L: r.left, R: r.right, cy: Math.round(r.top + r.height / 2), ks: (knob && knob.offsetWidth) || 10 };
    geo.cx = Math.round((geo.L + geo.R) / 2);
    if (cv && (vw !== innerWidth || vh !== innerHeight || dpr !== Math.min(window.devicePixelRatio || 1, 3))) {
      vw = innerWidth; vh = innerHeight; dpr = Math.min(window.devicePixelRatio || 1, 3);
      cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr);
      cv.style.width = vw + 'px'; cv.style.height = vh + 'px';
    }
  }

  /* If the mascot is on screen somewhere (a page may show the GIF), the figure jumps down out of it and,
     at the end, back into it. Otherwise it falls from the sky and walks off. */
  function portraitBox() {
    if (portrait && portrait.style.visibility === 'hidden' && portrait.isConnected) return box(portrait);
    portrait = null;
    var list = doc.querySelectorAll('img[src*="Mail-Signature"]'), i, r;
    for (i = 0; i < list.length; i++) {
      if (list[i].closest('.rb-old') || !(r = box(list[i]))) continue;
      portrait = list[i];
      return r;
    }
    return null;
  }
  function box(im) {
    var r = im.getBoundingClientRect();
    return r.width > 20 && Math.abs(r.width - r.height) < 4 && r.right > 0 && r.left < innerWidth && r.bottom > 0 && r.top < innerHeight - 60 ? r : null;
  }

  /* ------------------------------------------------------------ start, stop */

  function start() {
    if (running()) return;
    try {
      loadFrames();
      var cs = getComputedStyle(root);
      ink = cs.getPropertyValue('--ink').trim() || ink;
      red = cs.getPropertyValue('--red').trim() || red;
      if (!cv) {
        cv = doc.createElement('canvas');
        cv.className = 'rb-jr-cv';
        cv.setAttribute('aria-hidden', 'true');
        ctx = cv.getContext('2d');
        vw = vh = 0;
        doc.body.appendChild(cv);
      }
      measure();
      var wasOutro = state === 'outro';
      if (!wasOutro) clockHTML = clock.innerHTML;
      state = 'intro';
      tg = null; outro = null;
      streak = 0; toBeat = best; jumped = false;
      showClock();
      bar.classList.add('rb-jr-on', 'rb-jr-run');
      root.classList.add('rb-jr-run');
      btn.setAttribute('aria-label', 'Stop');

      // the kids pick up the ends (if they had just dropped them, from where they are)
      var lift = 0;
      if (wasOutro && rope && !rope.flat) lift = clamp((geo.cy - (rope.hy[0] + rope.hy[1]) / 2) / (A * CP), 0, 1);
      rope = { mode: 'up', t: lift * 0.45, lift: lift, a: A * lift, th: PI, w: 0, target: REDUCED ? WCALM : W0, lag: 0,
               rh: 0, pull: 0, kb: 0, kt: 0, hs: [wasOutro && rope ? rope.hs[0] : 0, geo.ks], hy: [geo.cy, geo.cy], hv: [0, 0],
               windT: 0, swing: 0, flat: false };

      // the figure arrives
      if (wasOutro && dog && dog.mode !== 'gone') {
        if (dog.mode === 'home') { dog.mode = 'fall'; dog.vh = 0; }
        else if (dog.mode === 'walk') dog.mode = 'return';
      } else {
        dog = { mode: 'stand', x: geo.cx, h: 0, vh: 0, sq: 0, sqv: 0, rot: 0, rotv: 0, piv: 0, k: 1, flip: 1, t: 0, air: null, queued: false, lp: null };
        var pb = portraitBox();
        if (pb) portrait.style.visibility = 'hidden';
        if (REDUCED) { /* it is simply there */ }
        else if (pb) leapFrom(pb);
        else { dog.mode = 'fall'; dog.h = geo.cy + 110; dog.vh = 0; }
      }
      say(coarse ? 'Tap to jump.' : 'Space to jump.', 3200);
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
    } catch (e) {
      if (window.console) console.warn('play-jumprope', e);
      finish();
    }
  }

  function leapFrom(r) {
    var k0 = r.width / 100, fr = frames[F.LEAP], bottom = fr ? fr.bottom : 89;
    dog.mode = 'leap'; dog.t = 0;
    dog.lp = { x0: r.left + 50 * k0, y0: r.top + bottom * k0, k0: k0, x1: geo.cx, y1: geo.cy, D: 0.75, back: false };
    dog.lp.arc = 90 + 0.12 * Math.abs(dog.lp.x1 - dog.lp.x0);
    dog.k = k0; dog.x = dog.lp.x0; dog.h = geo.cy - dog.lp.y0;
  }

  function stop() {
    if (!running()) return;
    state = 'outro';
    outro = { t: 0 };
    var hands = handPos();
    rope.mode = 'drop';
    rope.hy = [hands[0].y, hands[1].y]; rope.hv = [0, 0];
    rope.thT = PI + Math.round((rope.th - PI) / TAU) * TAU;
    rope.w = 0;
    if (tg || dog.mode === 'tip' || dog.mode === 'lie') { dog.mode = 'stand'; dog.rot = 0; dog.rotv = 0; dog.h = 0; dog.t = 0; dog.x = geo.cx; dog.sq = 0.3; }
    dog.queued = false;
    tg = null;
    bar.classList.remove('rb-jr-run');
    root.classList.remove('rb-jr-run');
    btn.setAttribute('aria-label', 'Play');
    if (clockHTML != null) clock.innerHTML = clockHTML;
    say('The kids went home.', 2000);
  }

  // everything back as it was
  function finish() {
    state = 'idle';
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    if (cv && cv.parentNode) cv.parentNode.removeChild(cv);
    cv = ctx = null;
    bar.classList.remove('rb-jr-on', 'rb-jr-run');
    root.classList.remove('rb-jr-run');
    btn.setAttribute('aria-label', 'Play');
    if (clockHTML != null && clock.isConnected) clock.innerHTML = clockHTML;
    if (portrait) portrait.style.visibility = '';
    portrait = rope = dog = tg = outro = null;
  }

  /* ------------------------------------------------------------ the game */

  function jump() {
    if (!dog || state === 'tangle') return;
    jumped = true;
    if (dog.mode === 'stand') takeOff();
    else if (dog.mode === 'air' && dog.air.T - dog.air.t < 0.11) dog.queued = true;      // pressed just before landing: it counts
  }

  function takeOff() {
    var P = TAU / Math.max(rope && rope.mode === 'turn' ? Math.max(rope.w, rope.target) : W0, 0.1),
        T = clamp(0.42 * P, 0.27, 0.5);
    dog.mode = 'air'; dog.t = 0;
    dog.air = { t: 0, T: T, H: REDUCED ? 36 : clamp(95 * T, 26, 46) };
    dog.sq = 0; dog.sqv = 0;
  }

  function land(v) {
    dog.mode = 'stand'; dog.h = 0; dog.vh = 0; dog.t = 0;
    if (!REDUCED) dog.sqv = -Math.min(6.5, Math.abs(v) * 0.007);
    if (Math.abs(dog.x - geo.cx) > 2) { dog.mode = 'return'; return; }
    if (dog.queued) { dog.queued = false; if (running()) takeOff(); }
  }

  function success() {
    streak++; total++;
    if (!REDUCED) rope.target = Math.min(WMAX, rope.target * 1.04);
    if (streak > best) { best = streak; try { localStorage.setItem(BEST_KEY, String(best)); } catch (e) {} }
    showClock();
    if (toBeat >= 3 && streak === toBeat + 1) say('Personal best. Nobody saw it.');
    else if (streak === 5) say('Five. The kids are impressed. You cannot tell.');
    else if (streak === 10) say('Ten. They speed up. They always do.');
    else if (streak === 20) say('Twenty. The kids would like a turn. Ignore them.');
    else if (streak === 30) say('Thirty. Double Dutch is next year.');
    else if (streak === 50) say('Fifty. Go outside.');
    else if (streak === 100) say('A hundred. The kids went home an hour ago. Nobody is turning the rope.');
  }

  var FEET_LINES = [
    'Tangled.',
    'No knee articulation. That is the excuse.',
    'Lost tracking.',
    null,                             // the score
    'It came with the rope. Assembly required.'
  ];

  function fail(kind) {
    var lost = streak;
    fails++;
    streak = 0; toBeat = best;
    showClock();
    state = 'tangle';
    rope.mode = 'tangle';
    tg = { t: 0, kind: kind, dir: Math.random() < 0.5 ? -1 : 1, coils: 0, released: false };
    var fr = frames[F.STAND[0]];
    dog.mode = 'tip'; dog.t = 0; dog.queued = false;
    dog.piv = tg.dir > 0 ? (fr ? fr.r : 77) - 50 : (fr ? fr.l : 22) - 50;
    dog.rot = 0; dog.rotv = REDUCED ? 0 : tg.dir * 1.2;
    var line;
    if (kind === 'head') line = fails % 2 ? 'Jumped into it. Bold.' : 'Wrong half of the rope.';
    else if (!jumped) line = 'It is a jump rope. You jump over it.';
    else if (lost >= 10) line = 'That was ' + lost + '. It is 0 now.';
    else {
      line = FEET_LINES[fails % FEET_LINES.length];
      if (!line) line = 'Rope ' + fails + ', you ' + total + '.';
    }
    say(line, 2600);
  }

  function respawn() {
    tg = null;
    dog.mode = 'stand'; dog.t = 0; dog.rot = 0; dog.rotv = 0; dog.h = 0; dog.x = geo.cx; dog.piv = 0;
    dog.sq = REDUCED ? 0 : 0.32; dog.sqv = 0;                 // put back with a boing
    state = 'play';
    rope.mode = 'turn'; rope.th = PI; rope.w = 0; rope.windT = 0; rope.lag = 0; rope.kb = 0; rope.kt = 0;
    rope.target = REDUCED ? WCALM : W0;
  }

  // the two hands: each turns a small circle, in step with the rope; a tangle pulls them in
  function handPos() {
    var r = rope, out = [], i, ax = geo.cy - r.lift * A * CP;
    for (i = 0; i < 2; i++) {
      var x = (i ? geo.R : geo.L) + (i ? -1 : 1) * 18 * r.pull, y, z;
      if (r.mode === 'drop') { y = r.hy[i]; z = 0; }
      else {
        y = ax - r.rh * Math.cos(r.th) * CP + r.rh * Math.sin(r.th) * SP;
        z = r.rh * Math.sin(r.th);
      }
      out.push({ x: x, y: y, z: z });
    }
    return out;
  }

  function updateRope(dt) {
    var r = rope, i;
    if (r.mode === 'up') {
      r.t += dt;
      var u = Math.min(1, r.t / (REDUCED ? 0.25 : 0.45));
      r.lift = REDUCED ? u : backOut(u);
      r.a = A * r.lift;
      r.rh = 3 * u;
      r.hs[0] = Math.max(r.hs[0], geo.ks * u); r.hs[1] = geo.ks;
      r.th = PI + (REDUCED ? 0 : 0.18 * Math.sin(r.t * 7) * Math.exp(-r.t * 3) * u);
    } else if (r.mode === 'turn' || r.mode === 'tangle') {
      if (r.mode === 'turn') {
        r.windT += dt;
        var wind = Math.min(1, r.windT / 0.7);
        r.w = r.target * wind * (2 - wind);
      } else r.w *= Math.exp(-4.5 * dt);                     // they keep turning a moment: they have not noticed
      r.th += r.w * dt;
      var frac = clamp((r.w - W0) / (WMAX - W0), 0, 1);
      r.lag = REDUCED ? 0 : 0.1 * Math.min(1, r.w / W0) + 0.45 * frac;
      r.rh = REDUCED ? 3 : 3 + 5 * frac;
      r.lift = 1; r.a = A; r.hs[0] = r.hs[1] = geo.ks;
      r.pull = r.mode === 'tangle' && tg && !tg.released ? Math.min(1, r.pull + dt * 9) : Math.max(0, r.pull - dt * 4);
    } else if (r.mode === 'hang') {                           // let go of the figure: the rope swings to rest
      r.t += dt;
      r.th = PI + r.swing * Math.exp(-3.2 * r.t) * Math.cos(8 * r.t);
      r.lag *= Math.exp(-6 * dt); r.w = 0;
      r.pull = Math.max(0, r.pull - dt * 4);
    } else if (r.mode === 'drop') {                           // the kids let go
      for (i = 0; i < 2; i++) {
        r.hv[i] += G * dt; r.hy[i] += r.hv[i] * dt;
        if (r.hy[i] >= geo.cy) { r.hy[i] = geo.cy; r.hv[i] = Math.abs(r.hv[i]) > 140 ? -r.hv[i] * 0.3 : 0; }
      }
      r.th += (r.thT - r.th) * Math.min(1, dt * 12);
      r.lag *= Math.exp(-12 * dt);
      r.pull = Math.max(0, r.pull - dt * 6);
      r.hs[0] = Math.max(0, r.hs[0] - geo.ks * dt * 3);
      r.hs[1] = geo.ks;
      if (REDUCED) { r.hy[0] = r.hy[1] = geo.cy; r.hv[0] = r.hv[1] = 0; r.th = r.thT; r.lag = 0; r.hs[0] = 0; }
      if (!r.flat && r.hy[0] === geo.cy && r.hy[1] === geo.cy && !r.hv[0] && !r.hv[1] && Math.abs(r.th - r.thT) < 0.004 && r.hs[0] === 0 && r.pull === 0) {
        r.flat = true;                                        // flat in the bar: the real line takes over
        bar.classList.remove('rb-jr-on');
      }
    }
  }

  function topOf(n) { var f = frames[n]; return f ? f.bottom - f.top : 81; }

  function updateDog(dt) {
    var d = dog, u, lp;
    d.t += dt;
    if (d.mode === 'stand' || d.mode === 'air' || d.mode === 'tip') d.x = geo.cx;
    if (d.mode === 'fall') {
      d.vh -= G * dt; d.h += d.vh * dt;
      if (d.h <= 0) land(d.vh);
    } else if (d.mode === 'leap' || d.mode === 'home') {
      lp = d.lp; u = Math.min(1, d.t / lp.D);
      d.x = lerp(lp.x0, lp.x1, u);
      d.h = geo.cy - (lerp(lp.y0, lp.y1, u) - lp.arc * 4 * u * (1 - u));
      d.k = lerp(lp.k0, lp.k1 == null ? 1 : lp.k1, u);
      d.flip = lp.x1 < lp.x0 ? -1 : 1;
      if (u >= 1) {
        d.k = 1; d.flip = 1;
        if (d.mode === 'home') { d.mode = 'gone'; if (portrait) portrait.style.visibility = ''; }
        else land(900);
      }
    } else if (d.mode === 'air') {
      var a = d.air; a.t += dt; u = a.t / a.T;
      if (u >= 1) land(4 * a.H / a.T);
      else { d.h = 4 * a.H * u * (1 - u); d.vh = 4 * a.H * (1 - 2 * u) / a.T; }
    } else if (d.mode === 'tip') {
      if (d.h > 0) { d.vh -= G * dt; d.h = Math.max(0, d.h + d.vh * dt); }
      if (REDUCED) { if (tg && tg.t > 0.15) d.rot = tg.dir * PI / 2; }
      else if (tg && tg.t > 0.1 && d.rotv !== 0) {
        d.rotv += 26 * Math.sin(d.rot) * dt;
        d.rot += d.rotv * dt;
        if (Math.abs(d.rot) >= PI / 2) {
          d.rot = tg.dir * PI / 2;
          d.rotv = Math.abs(d.rotv) > 0.9 ? -d.rotv * 0.3 : 0;
        }
      }
    } else if (d.mode === 'walk' || d.mode === 'return') {
      var to = d.mode === 'return' ? geo.cx : -80, dir = to < d.x ? -1 : 1;
      d.flip = dir;
      d.x += dir * (REDUCED ? 200 : 115) * dt;
      if ((dir < 0 && d.x <= to) || (dir > 0 && d.x >= to)) {
        d.x = to; d.flip = 1;
        if (d.mode === 'walk') d.mode = 'gone';
        else { d.mode = 'stand'; d.t = 0; }
      }
    }
    if (REDUCED) d.sq = 0;
    else { d.sqv += (-320 * d.sq - 13 * d.sqv) * dt; d.sq += d.sqv * dt; }
  }

  function updateTangle(dt) {
    var d = dog;
    tg.t += dt;
    tg.coils = REDUCED ? (tg.t > 0.15 ? 2 : 0) : Math.min(tg.kind === 'head' ? 2 : 3, Math.floor(tg.t / 0.075) + 1);
    var R = REDUCED ? 1.0 : 1.25;
    if (!tg.released && tg.t >= R) {                         // it has lain there long enough
      tg.released = true;
      var fr = frames[F.STAND[0]], body = (fr ? fr.bottom - fr.top : 81) / 2;
      d.mode = 'lie'; d.lieX = geo.cx + dog.piv + tg.dir * body; d.rot = 0; d.h = 0;
      rope.mode = 'hang'; rope.t = 0; rope.swing = REDUCED ? 0 : 0.7 * (Math.random() < 0.5 ? -1 : 1);
    }
    var end = REDUCED ? 1.45 : 2.72;
    if (tg.t >= end) respawn();
  }

  // the pose the GIF gives at the moment, and where its feet are
  function pose() {
    var d = dog, n;
    switch (d.mode) {
      case 'fall': return F.TUCK;
      case 'leap': case 'home': return F.LEAP;
      case 'air': var u = d.air.t / d.air.T; return u > 0.14 && u < 0.86 ? F.TUCK : F.STAND[0];
      case 'tip': return F.STAND[0];
      case 'walk': case 'return': return F.WALK[Math.floor(d.t / 0.1) % F.WALK.length];
      case 'lie':
        var t = tg ? tg.t - (REDUCED ? 1.0 : 1.25) : 9;
        if (REDUCED) return t < 0.22 ? F.LIE : F.ERR;
        if (t < 0.35) return F.LIE;
        if (t < 0.7) return F.SWEAT;
        if (t < 0.79) return F.GONE[0];
        if (t < 0.88) return F.GONE[1];
        return (t > 1.2 && t < 1.28) || t > 1.4 ? -1 : F.ERR;           // NO TRACK ERROR (and one flicker)
      default:
        n = REDUCED ? 0 : Math.floor(now / 140) % F.STAND.length;      // a little fidget on the spot
        return F.STAND[n];
    }
  }

  function crossings() {
    var mid = rope.th - rope.lag, kb = Math.floor((mid - PI) / TAU), kt = Math.floor(mid / TAU);
    if (kt > rope.kt) {                                       // the rope goes over the top
      rope.kt = kt;
      if (dog.mode === 'air' && dog.h + topOf(F.TUCK) > 2 * A * CP - 4) { fail('head'); return; }
    }
    if (kb > rope.kb) {                                       // … and under the feet
      rope.kb = kb;
      if (dog.mode === 'air' && dog.h > CLEAR) success();
      else fail('feet');
    }
  }

  /* ------------------------------------------------------------ drawing */

  var PX = new Float32Array(SEGS + 1), PY = new Float32Array(SEGS + 1), PZ = new Float32Array(SEGS + 1);

  function computeRope(h) {
    var r = rope, i, s, th, b, up, tw, x, y, z, floor = r.mode === 'drop';
    for (i = 0; i <= SEGS; i++) {
      s = i / SEGS;
      th = r.th - r.lag * Math.sin(PI * s);
      b = r.a * Math.sin(PI * s);
      up = b * Math.cos(th); tw = b * Math.sin(th);
      x = h[0].x + (h[1].x - h[0].x) * s;
      y = h[0].y + (h[1].y - h[0].y) * s - up * CP + tw * SP;
      z = h[0].z + (h[1].z - h[0].z) * s + tw;
      if (floor && y > geo.cy) { y = geo.cy; z *= 0.5; }       // dropped: it lies on the bar
      PX[i] = x; PY[i] = y; PZ[i] = z;
    }
  }

  // front: z >= 0, drawn over the figure, thick and black. back: thin and grey, under it.
  function drawRope(front) {
    ctx.lineCap = 'round';
    for (var i = 0; i < SEGS; i++) {
      var z = (PZ[i] + PZ[i + 1]) / 2;
      if ((z >= -0.5) !== front) continue;
      var d = clamp(z / A, -1, 1), g = d < 0 ? Math.round(10 - d * 170) : 10;
      ctx.lineWidth = 3 + d * (d > 0 ? 1.3 : 1.7);
      ctx.strokeStyle = g === 10 ? ink : 'rgb(' + g + ',' + g + ',' + g + ')';
      ctx.beginPath(); ctx.moveTo(PX[i], PY[i]); ctx.lineTo(PX[i + 1], PY[i + 1]); ctx.stroke();
    }
  }

  function drawHands(h) {
    for (var i = 0; i < 2; i++) {
      var s = rope.hs[i];
      if (s < 0.5) continue;
      ctx.save();
      ctx.translate(h[i].x, h[i].y);
      ctx.rotate(rope.th);
      ctx.fillStyle = i ? red : ink;
      ctx.fillRect(-s / 2, -s / 2, s, s);
      ctx.restore();
    }
  }

  // the figure's own frame: origin at the pivot on the floor, units = sprite pixels
  function dogFrame(n) {
    var d = dog, fr = frames[n], bottom = fr ? fr.bottom : 89, sy = 1, sx = 1;
    if (!REDUCED) {
      if (d.mode === 'air') sy = 1 + Math.min(Math.abs(d.vh) * 0.00042, 0.17);
      else if (d.mode === 'fall') sy = 1 + Math.min(Math.abs(d.vh) * 0.0001, 0.2);
      else sy = 1 + d.sq;
      sx = 1 - (sy - 1) * 0.6;
    }
    var x = d.mode === 'lie' ? d.lieX : d.x, piv = d.mode === 'tip' ? d.piv : 0;
    return { x: x + piv * d.k, y: geo.cy - d.h, rot: d.rot, sx: sx * d.k, sy: sy * d.k, piv: piv, bottom: bottom, fr: fr,
             flip: d.mode === 'lie' ? tg ? tg.dir : 1 : d.flip };
  }

  function drawDog(n) {
    if (n < 0) return;
    var m = dogFrame(n), still = !m.rot && m.sx === 1 && m.sy === 1;
    ctx.save();
    ctx.translate(still ? Math.round(m.x) : m.x, still ? Math.round(m.y) : m.y);
    if (m.rot) ctx.rotate(m.rot);
    ctx.scale(m.sx * m.flip, m.sy);
    ctx.imageSmoothingEnabled = false;
    if (m.fr) ctx.drawImage(m.fr.c, -(50 + m.piv * m.flip), -m.bottom);
    else if (fallback && fallback.complete && fallback.naturalWidth) ctx.drawImage(fallback, -(50 + m.piv * m.flip), -89, 100, 100);
    ctx.restore();
  }

  function drawShadow() {
    var d = dog;
    if (!(d.mode === 'air' || d.mode === 'fall') || d.h < 2) return;
    var len = 44 * (1 - Math.min(0.75, d.h / 140));
    ctx.fillStyle = '#d2d2d2';
    ctx.fillRect(Math.round(geo.cx - len / 2), geo.cy - 1, Math.round(len), 2);
  }

  // tangled: the rope runs from both hands to the legs (or the neck) and round them, a few times
  function drawTangle(h) {
    var m = dogFrame(F.STAND[0]), fr = m.fr, top = fr ? fr.top : 8, bottom = m.bottom,
        head = tg.kind === 'head', py = head ? top + 25 : bottom - 5, rx = head ? 13 : 21, ry = 3.4,
        lx = 50 - (50 + m.piv), ly = py - bottom + ry,
        c = Math.cos(m.rot), s = Math.sin(m.rot),
        wx = m.x + c * lx * m.sx - s * ly * m.sy, wy = m.y + s * lx * m.sx + c * ly * m.sy, i;
    ctx.lineCap = 'round';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3;
    for (i = 0; i < 2; i++) {
      var mx = (h[i].x + wx) / 2, my = (h[i].y + wy) / 2 + 14 * (1 - 0.75 * rope.pull);
      ctx.beginPath(); ctx.moveTo(h[i].x, h[i].y); ctx.quadraticCurveTo(mx, my, wx, wy); ctx.stroke();
    }
    ctx.save();
    ctx.translate(m.x, m.y);
    ctx.rotate(m.rot);
    ctx.scale(m.sx, m.sy);
    ctx.lineWidth = 2.6;
    for (i = 0; i < tg.coils; i++) {
      ctx.beginPath();
      ctx.ellipse(lx, py - bottom - i * 4.5 * (head ? -1 : 1), rx - i, ry, 0, 0.05, PI - 0.05);
      ctx.stroke();
    }
    ctx.restore();
  }

  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, vw, vh);
    var n = dog && dog.mode !== 'gone' ? pose() : -1,
        showRope = rope && !rope.flat, tangled = tg && !tg.released && state === 'tangle',
        h = rope ? handPos() : null;
    if (showRope && !tangled) { computeRope(h); drawRope(false); }
    if (dog && dog.mode !== 'gone') { drawShadow(); drawDog(n); }
    if (tangled) drawTangle(h);
    else if (showRope) drawRope(true);
    if (showRope) drawHands(h);
  }

  function tick(t) {
    raf = 0;
    if (!cv || !cv.isConnected || !bar.isConnected) { state = 'idle'; return; }    // the document was rewritten under us
    try {
      var dt = Math.min((t - last) / 1000, 1 / 30);
      last = t; now = t;
      if (dt > 0) {
        updateRope(dt);
        if (dog) updateDog(dt);
        if (state === 'intro' && rope.t >= (REDUCED ? 0.25 : 0.45) && dog.mode === 'stand' && dog.t > 0.3) {
          state = 'play'; rope.mode = 'turn'; rope.windT = 0; rope.th = PI; rope.kb = rope.kt = 0;
        }
        if (state === 'play') crossings();
        if (state === 'tangle' && tg) updateTangle(dt);
        if (state === 'outro') {
          outro.t += dt;
          if (dog.mode === 'stand' && outro.t > 0.35) {
            var pb = portraitBox();
            if (REDUCED) dog.mode = 'gone';
            else if (pb) {
              var k1 = pb.width / 100, fr = frames[F.LEAP];
              dog.mode = 'home'; dog.t = 0;
              dog.lp = { x0: dog.x, y0: geo.cy, k0: 1, k1: k1, x1: pb.left + 50 * k1, y1: pb.top + (fr ? fr.bottom : 89) * k1, D: 0.7 };
              dog.lp.arc = 90 + 0.12 * Math.abs(dog.lp.x1 - dog.lp.x0);
            } else { dog.mode = 'walk'; dog.t = 0; }
          }
          if (rope.flat && dog.mode === 'gone') { finish(); return; }
        }
      }
      draw();
    } catch (e) {
      if (window.console) console.warn('play-jumprope', e);
      finish();
      return;
    }
    raf = requestAnimationFrame(tick);
  }

  /* ------------------------------------------------------------ input */

  btn.addEventListener('click', function () { if (running()) stop(); else start(); });

  function field(t) { return t && t.closest && t.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"]'); }
  function lightbox() { return !!doc.querySelector('.fbx-modal.fbx-show'); }

  // Space and ↑ jump (and do not turn the page) only while the game runs; Escape stops it.
  window.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var k = e.key;
    if (!running()) {
      if ((k === 'Enter' || k === ' ') && e.target === seek && state !== 'outro') { e.preventDefault(); e.stopPropagation(); start(); }
      return;
    }
    if (field(e.target) || lightbox()) return;
    if (k === 'Escape' || k === 'Esc') { stop(); return; }
    if (k === ' ' || k === 'Spacebar' || k === 'ArrowUp' || k === 'Up') {
      e.preventDefault(); e.stopPropagation();
      if (k !== 'ArrowUp' && k !== 'Up') spaceEaten = true;      // its keyup would press the focused ▶
      if (!e.repeat) jump();
    }
  }, true);
  window.addEventListener('keyup', function (e) {
    if (spaceEaten && (e.key === ' ' || e.key === 'Spacebar')) { spaceEaten = false; e.preventDefault(); e.stopPropagation(); }
  }, true);

  // a press anywhere that does something else (links, buttons, fields, the pager) is left alone
  var SKIP = 'a, button, input, select, textarea, label, summary, video, iframe, model-viewer, [contenteditable], .fbx-modal, .rb-index';
  doc.addEventListener('pointerdown', function (e) {
    if (e.button !== 0) return;
    var t = e.target;
    if (!running()) {
      if (t && t.closest && t.closest('.rb-seek') && bar.contains(t)) start();     // grabbing the line picks it up
      return;
    }
    if (!t || !t.closest || t.closest(SKIP) || lightbox()) return;
    jump();
  });

  function remeasure() { if (state !== 'idle' && cv) { try { measure(); } catch (e) {} } }
  window.addEventListener('resize', remeasure);
  RB.on('layout', remeasure);

  // for whoever is curious (and for testing): what the game is doing, read-only
  RB.jumprope = function () {
    return { state: state, angle: rope ? rope.th - rope.lag : null, speed: rope ? rope.w : 0, streak: streak, best: best,
             figure: dog ? dog.mode : null, height: dog ? dog.h : 0, frames: framesState };
  };
})();
