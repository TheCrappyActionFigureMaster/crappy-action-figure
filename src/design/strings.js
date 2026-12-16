/* strings.js — every page's headline is strung.
 *
 * The old home page of this site spelled CHIU with lines that behaved like bowstrings: touch one with
 * the cursor and it is pulled along, pull too far and it slips off and twangs back. Those letters
 * were placed by hand, line by line. Here the same thing is done to any headline, in any script:
 *
 *   1. the headline is laid out by the browser as ordinary text (it stays in the page, invisible,
 *      for screen readers, selection and find-in-page);
 *   2. its glyphs are drawn once into an off-screen canvas, exactly where the browser put them;
 *   3. that picture is read column by column, every few pixels: each vertical run of ink becomes one
 *      string, tied at the top and the bottom of the stroke it was cut from;
 *   4. the strings are drawn instead of the letters. At rest they are a hatched headline.
 *
 * A string is three points: two fixed ends and a middle on a spring. The cursor picks the middle up
 * when it touches the string, carries it, and loses it past a distance that depends on the string's
 * length — long strings can be drawn further, and swing lower and slower when they go.
 */
(function () {
  'use strict';

  var RB = window.RB, doc = document;
  if (!RB) return;
  var titles = Array.prototype.slice.call(doc.querySelectorAll('h1.rb-title'));
  if (!titles.length || !doc.createElement('canvas').getContext) return;

  var DPR = Math.min(window.devicePixelRatio || 1, 2);
  var sets = [], raf = 0, last = 0, mouse = null;

  function Strung(h1) {
    this.h1 = h1;
    this.canvas = doc.createElement('canvas');
    this.canvas.setAttribute('aria-hidden', 'true');
    this.ctx = this.canvas.getContext('2d');
    this.strings = [];
    this.active = false;
    h1.appendChild(this.canvas);
  }

  /* Steps 1-3. */
  Strung.prototype.build = function () {
    var h1 = this.h1, box = h1.getBoundingClientRect(), cs = getComputedStyle(h1);
    var size = parseFloat(cs.fontSize) || 48, w = Math.ceil(box.width), h = Math.ceil(box.height);
    this.strings = [];
    h1.classList.remove('rb-strung');
    this.canvas.width = this.canvas.height = 0;
    // Below this size a few strings per stroke can no longer draw a letter: plain type it is.
    if (w < 8 || h < 8 || size < 34) return false;

    // where the browser put every character
    var range = doc.createRange(), walker = doc.createTreeWalker(h1, NodeFilter.SHOW_TEXT, null), node, chars = [];
    while ((node = walker.nextNode())) {
      var list = Array.from(node.nodeValue), off = 0;
      for (var i = 0; i < list.length; i++) {
        if (/\S/.test(list[i])) {
          range.setStart(node, off); range.setEnd(node, off + list[i].length);
          var r = range.getClientRects()[0];
          if (r && r.width) chars.push({ ch: list[i], x: r.left - box.left, top: r.top - box.top, bottom: r.bottom - box.top });
        }
        off += list[i].length;
      }
    }
    if (!chars.length) return false;

    // The baseline of the last line: where an empty inline-block sits. Lines above it are one line-height apart.
    var probe = doc.createElement('span');
    probe.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
    h1.insertBefore(probe, this.canvas);
    var lastBase = probe.getBoundingClientRect().top - box.top;
    h1.removeChild(probe);
    var lineH = parseFloat(cs.lineHeight) || size * 0.92;
    var lastTop = chars[chars.length - 1].top;

    // draw them once, off screen, in plain CSS pixels
    var pad = Math.ceil(size * 0.3), off2 = doc.createElement('canvas'), g = off2.getContext('2d', { willReadFrequently: true });
    off2.width = w + 2 * pad; off2.height = h + 2 * pad;
    g.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + size + 'px ' + cs.fontFamily;
    g.textBaseline = 'alphabetic';
    g.fillStyle = g.strokeStyle = '#000';
    // Light type has hairline strokes the columns below would miss: thicken the ink (not the type) first.
    g.lineWidth = Math.max(1, size / 28); g.lineJoin = 'round';
    chars.forEach(function (c) {
      var line = Math.round((lastTop - c.top) / lineH);
      var cy = pad + lastBase - line * lineH;
      g.fillText(c.ch, pad + c.x, cy);
      g.strokeText(c.ch, pad + c.x, cy);
    });

    // read it column by column: a vertical run of ink is a string
    var sp = this.sp = RB.clamp(Math.round(size / 17), 3, 9);
    var data = g.getImageData(0, 0, off2.width, off2.height).data, W = off2.width, H = off2.height, x, y, start;
    for (x = Math.floor(sp / 2); x < W; x += sp) {
      start = -1;
      for (y = 0; y <= H; y++) {
        var ink = y < H && data[(y * W + x) * 4 + 3] > 110;
        if (ink && start < 0) start = y;
        else if (!ink && start >= 0) {
          if (y - start >= 2) this.strings.push(new Str(x - pad, start - pad, y - pad, size));
          start = -1;
        }
      }
    }
    if (!this.strings.length) return false;

    // the visible canvas: the headline's box plus room for the strings to swing
    var room = this.room = Math.ceil(size * 0.6), cv = this.canvas;
    cv.width = Math.round((w + 2 * room) * DPR); cv.height = Math.round((h + 2 * room) * DPR);
    cv.style.width = (w + 2 * room) + 'px'; cv.style.height = (h + 2 * room) + 'px';
    cv.style.left = -room + 'px'; cv.style.top = -room + 'px';
    this.w = w; this.h = h;
    h1.classList.remove('rb-strung');
    this.ink = getComputedStyle(h1).color;               // read while the text is still visible
    this.draw();
    h1.classList.add('rb-strung');
    return true;
  };

  /* One string: fixed at (x, y0) and (x, y1); (mx, my) is where its middle is, as an offset from rest. */
  function Str(x, y0, y1, size) {
    this.x = x; this.y0 = y0; this.y1 = y1;
    this.cy = (y0 + y1) / 2;
    var len = y1 - y0;
    this.reach = RB.clamp(len * 0.55, size * 0.1, size * 0.5);        // how far it can be drawn before it slips
    this.k = RB.clamp(260 * 40 / Math.max(len, 12), 150, 900);        // short strings are stiff and quick
    this.mx = 0; this.my = 0; this.vx = 0; this.vy = 0;
    this.held = false;
  }

  Strung.prototype.draw = function () {
    var c = this.ctx, s = this.strings, room = this.room, i, t;
    c.setTransform(DPR, 0, 0, DPR, 0, 0);
    c.clearRect(0, 0, this.w + 2 * room, this.h + 2 * room);
    c.translate(room, room);
    c.strokeStyle = this.ink;
    c.lineWidth = Math.max(1.2, this.sp * 0.3);             // thin: strings, not bars
    c.lineCap = 'butt';
    c.beginPath();
    for (i = 0; i < s.length; i++) {
      t = s[i];
      c.moveTo(t.x, t.y0);
      if (t.mx || t.my) c.quadraticCurveTo(t.x + 2 * t.mx, t.cy + 2 * t.my, t.x, t.y1);      // control point twice out: the curve passes through the middle
      else c.lineTo(t.x, t.y1);
    }
    c.stroke();
  };

  /* The cursor, in the headline's own coordinates (or null). Returns true while anything moves. */
  Strung.prototype.step = function (dt, px, py) {
    var s = this.strings, moving = false, grab = Math.max(4, this.sp * 0.75), i, t, dx, dy, d;
    for (i = 0; i < s.length; i++) {
      t = s[i];
      if (px != null) {
        if (!t.held && py > t.y0 - grab && py < t.y1 + grab && Math.abs(px - t.x) < grab) t.held = true;      // touched: picked up
        if (t.held) {
          dx = px - t.x; dy = py - t.cy;
          d = Math.sqrt(dx * dx + dy * dy);
          if (d > t.reach) t.held = false;                                                                      // drawn too far: it slips
          else { t.vx = (dx - t.mx) / dt * 0.35; t.vy = (dy - t.my) / dt * 0.35; t.mx = dx; t.my = dy; moving = true; continue; }
        }
      } else t.held = false;
      if (t.mx || t.my || t.vx || t.vy) {
        t.vx += (-t.k * t.mx - 5.2 * t.vx) * dt; t.vy += (-t.k * t.my - 5.2 * t.vy) * dt;
        t.mx += t.vx * dt; t.my += t.vy * dt;
        if (Math.abs(t.mx) < 0.05 && Math.abs(t.my) < 0.05 && Math.abs(t.vx) < 2 && Math.abs(t.vy) < 2) t.mx = t.my = t.vx = t.vy = 0;
        else moving = true;
      }
    }
    return moving;
  };

  // a hand across all of them, left to right (the 404 and a wrong password do this)
  Strung.prototype.strum = function () {
    var self = this, w = this.w || 1;
    if (RB.reduced) return;
    this.strings.forEach(function (t) {
      setTimeout(function () { t.vx += (120 + Math.random() * 120) * (t.reach / 12); self.active = true; wake(); }, 40 + t.x / w * 520);
    });
  };

  function tick(now) {
    var dt = Math.min((now - last) / 1000, 1 / 30), any = false;
    last = now;
    sets.forEach(function (set) {
      if (!set.strings.length) return;
      var px = null, py = null, box;
      if (mouse) {
        box = set.h1.getBoundingClientRect();
        if (mouse.x > box.left - set.room && mouse.x < box.right + set.room && mouse.y > box.top - set.room && mouse.y < box.bottom + set.room) {
          px = mouse.x - box.left; py = mouse.y - box.top;
        }
      }
      if (px == null && !set.active) return;
      // two half steps: short strings are stiff
      var a = set.step(dt / 2, px, py), b = set.step(dt / 2, px, py);
      set.active = a || b;
      set.draw();
      if (set.active || px != null) any = true;
    });
    raf = any ? requestAnimationFrame(tick) : 0;
  }
  function wake() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }

  if (!RB.reduced) {
    doc.addEventListener('pointermove', function (e) { mouse = { x: e.clientX, y: e.clientY }; wake(); });
    doc.addEventListener('pointerdown', function (e) { mouse = { x: e.clientX, y: e.clientY }; wake(); });
    var gone = function () { mouse = null; wake(); };
    doc.documentElement.addEventListener('pointerleave', gone);
    doc.addEventListener('pointerup', function (e) { if (e.pointerType !== 'mouse') gone(); });
    doc.addEventListener('pointercancel', gone);
    window.addEventListener('blur', gone);
  }

  sets = titles.map(function (h1) { return new Strung(h1); });
  var pending = 0;
  function rebuild() {
    clearTimeout(pending);
    pending = setTimeout(function () {
      sets.forEach(function (set) { try { set.build(); } catch (e) { set.h1.classList.remove('rb-strung'); if (window.console) console.warn('strings.js', e); } });
    }, 30);
  }
  RB.on('layout', rebuild);
  RB.strum = function () { sets.forEach(function (set) { set.strum(); }); };
  rebuild();
})();
