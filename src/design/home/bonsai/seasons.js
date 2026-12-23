/* bonsai/seasons.js — a bonsai typed out, after bonsai.sh (wood in / | \ _ ~, leaves in &, a pot of type), but a tree that
 * keeps the year: the wood stays and grows a little every summer, the leaves come and go. Drag the line of days and a
 * year goes by: buds, leaves, the leaves turning and falling, snow on the bare branches; and every year a little taller.
 *
 *   the plan    from the fixed seed alone: the line of the trunk (42 rows when grown, in bends) and the pads it will
 *               carry: one at a height, to this side and then the other, wide low down and smaller going up, and three
 *               late ones closer in.
 *   the wood    grows in the growing season only (late March to late August), and stays. Each season the trunk climbs
 *               to the height of its years (14 rows the first summer, 22, 27, 31, …, slower and slower: 40 at ten), and
 *               gets a stroke thicker at the foot. When it passes a pad's height a branch sets out for it. Each summer
 *               a branch walks on to where its pad is now (a pad moves out and gets bigger with its age), and forks
 *               when it gets there; the twigs in a pad take a step or three and fork now and then, never out of it.
 *               The top of the trunk throws a fan of twigs each summer: last year's top is this year's twigs. The
 *               steps of a season are spread over its days, most of them in spring; the wood of a day is the wood of
 *               the day before and what grew that day, the same for everyone. It is a seeded random walk, run season
 *               by season from day 0 (a stick in the pot, in the snow).
 *   the leaves  each year anew: in a cloud around the twigs (flat underneath, more above). Every leaf has its days:
 *               a bud '.' from late March, unfolding '*', a leaf '&' from April (on wood that grew this year, when it
 *               has grown); a summer's flush of more leaves in June; turning '%' from mid September, the crown three
 *               weeks before the low pads, ',' as it dries, falling by the end of November. Most come down by the pot
 *               and lie there, on the soil, the floor and in small heaps, all winter, till spring sweeps them away.
 *   spring      the old wood flowers before the leaves: 'o' opening, '@' in bloom, from late March into May; petals
 *               drift off. Butterflies (one to three, '}{' ')(' '||') wander about the crown, rest on a flower, go and
 *               come back; a bee or two ('8') zig-zags from flower to flower.
 *   summer      the fullest crown.
 *   the sky     Taipei's, day by day (b.sky, Open-Meteo), all year: a day of 1 mm or more it rains, 25 mm or a gale
 *               (40 km/h) a storm: streaks with the wind, over the line of days and a little either side, a splash
 *               where they land, puddles '~' on the floor after a second day of it. A day under 10 °C it snows instead (more the colder), and the snow thaws in a few
 *               days. The day's wind sets how hard the breeze blows. Today it is the last quarter hour's. In the rain
 *               and the snow no butterflies, bees or birds. Until the sky comes (or if it never does) the tree keeps
 *               a weather of its own: a summer rain about one day in three, snowfalls and thaws all winter.
 *   autumn      the turning, top first; the leaves come down all the time, more as November nears; now and then a
 *               few birds 'v' cross high up.
 *   winter      bare wood, and on a cold day snow: a dot on top of the wood wherever nothing is above it, snow on the soil, the rim and the floor, the dead leaves
 *               showing through, and flakes in the air.
 *   the weather and who comes by depend on the shown day alone (how many, which); only how they move is live.
 *   another day b.travel: the tree is redrawn as it was that day, from the wood with its days and the leaves with
 *               theirs: nothing is grown again. Its size is today's, so it does not jump as you drag; going forward
 *               slowly through an autumn, the leaves of each day drop off and fall to where they will lie.
 *   the size    11 px type: smaller a pixel at a time only if today's tree does not fit the box. A bonsai
 *               is pruned: after ten years it hardly grows.
 *   the wind    the pot, the trunk and the main branches do not move. The twigs and their leaves sway, slowly and a
 *               little (a character's width at most): each row by whole pixels, more the higher it is and late, the
 *               wind of the last second averaged; now and then a leaf twitches. In a gust (or the pointer swept
 *               across) green leaves come off and drift away (back in a minute), dry ones fall and lie on the floor a
 *               while, and snow drops off the branches.
 */
BONSAI.grow(function (b) {
  'use strict';
  var FONT = 11, INK = '#0a0a0a', TF = 42, PW = 36;          // the type; the trunk's rows when grown; the pot's width
  var FLICK = ['%', '*', '&', '@', '%'], TUMBLE = ['&', '%', '*', '`', '&', '\'', '*', ','], DRY = ['%', ',', '%', '`', ',', '\'', '%', '.'];
  var Y1 = b.start.getFullYear();                           // the year it was planted: season s is the summer of Y1 + s
  function dayOf(y, m, d) { return Math.round((new Date(y, m - 1, d) - b.start) / 864e5); }
  function hash(a, c) { var s = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(c + 0x7f4a7c15, 0xc2b2ae35); s ^= s >>> 13; s = Math.imul(s, 0x27d4eb2d); return ((s ^ s >>> 15) >>> 0) / 4294967296; }
  function key(x, h) { return x < -127 || x > 127 || h < 0 || h > 127 ? 0 : h * 256 + x + 128; }   // the grid: 0 is off it
  function glyph(dx, dh, hz) { return dh > 0 ? (dx < 0 ? '\\' : dx > 0 ? '/' : '|') : dh < 0 ? (dx < 0 ? '/' : '\\') : hz; }
  var SLOW = 0.4;                                            // how fast it grows: a summer is 0.4 of a year of growth
  function age(s) { return s * SLOW; }
  function height(s) { return s <= 0 ? 2 : Math.round(4 + (TF - 4) * (1 - Math.exp(-age(s) / 3.2))); }   // the trunk, by its summers
  var S = Math.max(0, b.date(b.days).getFullYear() - Y1);   // the summers up to today's year

  // ---- the plan: the line of the trunk and the pads it will carry, from the seed alone -------------------------------
  var tx = [0], pads = [];
  (function () {
    var r = b.rand(b.seed ^ 0x5ea5), x = 0, lean = r() < 0.5 ? -1 : 1, run = 3 + Math.floor(r() * 3), h, k, side;
    for (h = 1; h <= TF + 8; h++) {                          // in bends: a few rows one way, then the other
      if (--run <= 0) { lean = lean ? (r() < 0.25 ? 0 : -lean) : (x > 1 ? -1 : x < -1 ? 1 : r() < 0.5 ? -1 : 1); run = 3 + Math.floor(r() * 5); }
      var dx = h > 3 && r() < 0.65 ? lean : 0; if (Math.abs(x + dx) > 6) dx = 0;
      x += dx; tx.push(x);
    }
    function pad(o) { o.b = [r() * 0.16, r() * 6.3, r() * 0.1, r() * 6.3]; o.open = 0; pads.push(o); }
    for (side = r() < 0.5 ? -1 : 1, h = Math.round(TF * (0.24 + r() * 0.04)); h < TF * 0.82; h += Math.round(TF * (0.11 + r() * 0.04)), side = -side) {
      var f = h / TF;
      pad({ oh: h, side: side, L: (1 - f) * 17 + 5 + r() * 3, dy: 2 + r() * 2, rx: 8 + (1 - f) * 6 + r() * 2, ry: 3.4 + r() * 1.2 });
    }
    for (k = 0; k < 3; k++) {                                // later, smaller ones close in, between the others
      h = Math.round(TF * (0.4 + 0.4 * r())); side = r() < 0.5 ? -1 : 1;
      pad({ oh: h, side: side, L: 3 + r() * 6, dy: 2, rx: 5 + r() * 3, ry: 2.4 + r(), late: 5 + 2 * k });
    }
  })();
  function grownPad(p, s) {                                  // a pad in its summer s: further out and bigger every year
    var k = 1 - Math.exp(-age(s - p.open + 1) / 1.6), m = 0.4 + 0.6 * k;
    p.e = { cx: tx[p.oh] + p.side * p.L * m, cy: p.oh + p.dy * (0.5 + 0.5 * k), rx: p.rx * m, ry: p.ry * (0.5 + 0.5 * k), b: p.b };
  }
  function within(e, x, h, s) {                              // in the pad (an ellipse, flat underneath, a bumpy edge)
    var u = (x - e.cx) / (e.rx * s + 0.5), v = (h - e.cy) / (e.ry * s + 0.5); if (v < 0) v /= 0.35;
    var a = Math.atan2(v, u), q = 1 + e.b[0] * Math.sin(3 * a + e.b[1]) + e.b[2] * Math.sin(5 * a + e.b[3]);
    return u * u + v * v <= q * q;
  }

  // ---- the wood: season by season, every glyph with the day it grew ---------------------------------------------------
  var EX = [], EH = [], EC = [], ET = [], EB = [], grid = new Int32Array(256 * 128);   // x, row, glyph, kind, day
  var r = b.rand(b.seed), trunk = [], width = [], tips = [], twigs = [], H = 0, cur = [];
  function put(x, h, ch, kind) {                             // wood goes where there is none yet, and stays
    var k = key(x, h); if (!k || h < 1 || grid[k]) return false;
    EX.push(x); EH.push(h); EC.push(ch); ET.push(kind); EB.push(0); grid[k] = EX.length; cur.push(EX.length - 1); if (kind === 2) twigs.push(EX.length - 1); return true;
  }
  function rise() {                                          // the trunk a row higher (kind 0)
    H++; var dx = tx[H] - tx[H - 1], ch = dx < 0 ? '\\' : dx > 0 ? '/' : '|';
    put(tx[H], H, ch, 0); trunk.push({ x: tx[H], h: H, ch: ch }); width.push([0, 0]);
  }
  function thicken(want) {                                   // a stroke of bark (kind 4), the lowest that wants one
    for (var j = 0; j < trunk.length; j++) {
      var w = Math.floor(want * Math.pow(Math.max(0, 1 - j / Math.max(8, trunk.length * 0.7)), 1.6) + (j === 0 ? 1 : 0));
      var s = width[j], side = s[0] <= s[1] ? 0 : 1;
      if (s[side] >= w) continue;
      var o = trunk[j], d = s[side] + 1, ch = o.ch;
      if (j === 0) ch = d > 1 ? '_' : side ? '\\' : '/';
      else if (j === 1 && o.ch === '|') ch = side ? '\\' : '/';
      s[side] = d; put(o.x + (side ? d : -d), o.h, ch, 4); return true;
    }
    return false;
  }
  function twig(x, h, p, side, left, up) { tips.push({ kind: 2, x: x, h: h, p: p, side: side, left: left, up: up, stuck: 0, hz: r() < 0.5 ? '~' : '_' }); }
  function open(p, s) { p.open = s; grownPad(p, s); tips.push({ kind: 1, x: tx[p.oh], h: p.oh, p: p, hz: r() < 0.5 ? '~' : '_', n: 0, rest: 0, forked: 0 }); }
  function crown(s) {                                        // the top's fan of twigs, in a cloud of its own, kept
    var g = 1 - Math.exp(-s / 3.2), c = { e: { cx: tx[H], cy: H + 1.2, rx: 3.5 + 5 * g, ry: 1.6 + 1.6 * g, b: [r() * 0.16, r() * 6.3, r() * 0.1, r() * 6.3] } };
    for (var k = 0, m = 2 + (r() < 0.5 ? 1 : 0); k < m; k++) twig(tx[H], H, c, k % 2 ? 1 : -1, 2 + Math.floor(r() * 3), 0.3 + r() * 0.3);
  }
  function step(t) {                                         // one step of a branch or a twig; false: done this season
    var dx, dh, e = t.p.e;
    if (t.kind === 1) {                                      // a branch (kind 1): out to where its pad is now
      if (t.rest || t.n >= 16) return false; t.n++;
      var ex = Math.round(e.cx) - t.x, eh = Math.round(e.cy) - 1 - t.h;
      if (Math.abs(ex) <= Math.max(1, e.rx * 0.3) && Math.abs(eh) <= 1) {          // there: it forks into the pad
        for (var k = 0, m = t.forked ? 2 : 3 + Math.floor(r() * 3); k < m; k++) twig(t.x, t.h, t.p, k % 2 ? -1 : 1, t.forked ? 2 : 3 + Math.floor(r() * 3), 0.15 + r() * 0.4);
        t.forked = 1; t.rest = 1; return true;
      }
      dx = ex && r() < 0.85 ? (ex > 0 ? 1 : -1) : 0;
      dh = eh > 0 && r() < Math.min(0.9, eh / (Math.abs(ex) + 1) * 1.3 + 0.06) ? 1 : r() < 0.06 ? -1 : 0;
      if (t.h + dh < 2) dh = 0;
      if (!dx && !dh) { if (eh > 0) dh = 1; else dx = t.p.side || 1; }
      t.x += dx; t.h += dh; put(t.x, t.h, glyph(dx, dh, t.hz), 1);
      if (r() < 0.06) twig(t.x, t.h, t.p, r() < 0.5 ? -1 : 1, 1 + Math.floor(r() * 2), 0.6);
      return true;
    }
    if (t.kind !== 2 || t.left <= 0) return false;           // a twig (kind 2): a step, in its pad
    t.left--;
    dx = r() < 0.8 ? t.side : 0; dh = r() < t.up ? 1 : r() < 0.08 ? -1 : 0;
    if (!dx && !dh) dx = t.side;
    if (!within(e, t.x + dx, t.h + dh, 1.1)) { if (++t.stuck > 5) t.kind = 3; return true; }
    t.x += dx; t.h += dh; put(t.x, t.h, glyph(dx, dh, t.hz), 2);
    if (r() < 0.2) twig(t.x, t.h, t.p, r() < 0.6 ? t.side : -t.side, 1 + Math.floor(r() * 2), t.up);
    return true;
  }

  rise(); rise(); cur = [];                                  // day 0: a stick in the pot
  var seasons = [];
  for (var s = 1; s <= S; s++) {
    var Hs = height(s), want = Math.min(6, 1 + 0.9 * age(s)), bark = true, busy = true, guard = 0, i;
    pads.forEach(function (p) { if (p.open) grownPad(p, s); });
    tips = tips.filter(function (t) { return t.kind < 3; });
    tips.forEach(function (t) { if (t.kind === 1) { t.rest = 0; t.n = 0; } else if (t.kind === 2) t.left = 2 + Math.floor(r() * 3); });
    pads.forEach(function (p) { if (p.late && age(s) >= p.late && !p.open && H >= p.oh + 2) open(p, s); });
    while (busy && guard++ < 100) {                          // in rounds: everything that grows takes a step
      busy = false;
      if (H < Hs) {
        rise(); busy = true;
        pads.forEach(function (p) { if (!p.late && !p.open && H === p.oh + 2) open(p, s); });
        if (H === Hs) crown(s);
      }
      if (bark) { busy = true; if (r() < 0.4) bark = thicken(want); }
      for (i = 0; i < tips.length; i++) if (step(tips[i])) busy = true;
    }
    var a = dayOf(Y1 + s, 3, 20), z = dayOf(Y1 + s, 8, 10);   // its days: most of it in spring
    for (i = 0; i < cur.length; i++) EB[cur[i]] = a + Math.floor((z - a) * Math.pow((i + 0.5) / cur.length, 2));
    cur = [];
    seasons[s] = leaves(s);
  }

  // ---- the leaves of a year: where, and their days -------------------------------------------------------------------
  function leaves(s) {
    var lr = b.rand(b.seed + s * 7919), Y = Y1 + s, cand = {}, out = [], ground = {}, i, j, dx, dh, x, h, k, c;
    var b0 = dayOf(Y, 3, 24), t0 = dayOf(Y, 9, 14), f0 = dayOf(Y, 3, 22), sweep = dayOf(Y + 1, 3, 5), drift = lr() < 0.5 ? -2 : 2;
    for (j = 0; j < twigs.length; j++) {
      i = twigs[j];
      for (dh = -1; dh <= 2; dh++) for (dx = -4; dx <= 4; dx++) {
        var q = dx * dx / 15 + dh * dh / (dh > 0 ? 5 : 1.6); if (q > 1) continue;
        x = EX[i] + dx; h = EH[i] + dh; k = key(x, h); if (!k || h < 2 || grid[k]) continue;
        c = cand[k]; if (!c) cand[k] = { x: x, h: h, q: q, w: EB[i] }; else { if (q < c.q) c.q = q; if (EB[i] < c.w) c.w = EB[i]; }
      }
    }
    Object.keys(cand).forEach(function (k) {
      var c = cand[k], l, top = c.h / TF;
      if (lr() > (c.q < 0.5 ? 0.9 : 0.6)) {                  // the summer's flush: a few more, June to the first of autumn
        var sb = dayOf(Y, 5, 28) + Math.floor(lr() * 22);
        if (lr() > 0.75 || c.w > sb - 4) return;
        l = { x: c.x, h: c.h, bud: sb, mid: sb + 3, open: sb + 7, turn: t0 - 6 + Math.floor(lr() * 12), gy: -1 };
        l.dry = l.turn + 6 + Math.floor(lr() * 8); l.fall = l.dry + 2 + Math.floor(lr() * 6);
      } else {
        var bud = Math.max(b0 + Math.floor(lr() * 28), c.w + 4 + Math.floor(lr() * 6)), open = bud + 9 + Math.floor(lr() * 14);
        // autumn from the top down: the crown turns some three weeks before the low pads
        var turn = Math.max(open + 20, t0 + Math.floor(lr() * 22) + Math.round(22 * (1 - top))), dry = turn + 10 + Math.floor(lr() * 14);
        var fall = lr() < 0.25 ? dry - Math.floor(lr() * 6) : dry + 3 + Math.floor(lr() * 12);
        l = { x: c.x, h: c.h, bud: bud, mid: bud + Math.floor((open - bud) * 0.45), open: open, turn: turn, dry: dry, fall: fall, gy: -1 };
        if (c.w < f0 && lr() < 0.6) { l.fl = f0 + Math.floor(lr() * 18); l.fo = l.fl + 18 + Math.floor(lr() * 14); }   // in flower
      }
      if (lr() < 0.72) {                                     // most come down by the pot, and lie there till spring
        var gx = Math.round(c.x + drift + (lr() - 0.5) * 14), gy = Math.abs(gx) <= PW / 2 - 3 ? 0 : 4;
        if (ground[gx + ',' + gy] && gy === 4 && Math.abs(gx) > PW / 2 && !ground[gx + ',3'] && lr() < 0.6) gy = 3;   // a heap
        if (Math.abs(gx) <= PW / 2 + 14 && !ground[gx + ',' + gy]) {
          ground[gx + ',' + gy] = 1; l.gx = gx; l.gy = gy; l.lie = Math.max(l.fall + 25, sweep + Math.floor(lr() * 40));
          l.gc = [',', '%', '.', ',', '%', '\''][Math.floor(lr() * 6)];
        }
      }
      out.push(l);
    });
    return out;
  }
  function stage(l, d) {
    if (l.fl && d >= l.fl && d < l.fo) return d < l.fl + 3 || d >= l.fo - 4 ? 'o' : '@';        // a blossom
    return d < l.mid ? '.' : d < l.open ? '*' : d < l.turn ? '&' : d < l.dry ? '%' : ',';
  }

  // ---- snow: how much lies, on a day (a winter is Nov 20 to mid March: snowfalls and thaws, the same every visit) ----
  function winter(d) { var t = b.date(d); return t.getMonth() >= 10 ? t.getFullYear() : t.getFullYear() - 1; }
  var cold = null;                                           // with Taipei's sky: how much lies, day by day
  function melt() {                                          // a day under 10 °C it snows (more the colder), then it thaws
    var c = 0, d, s; cold = [];
    for (d = 0; d <= b.days; d++) {
      s = b.sky(d); c *= 0.55;
      if (s && freezing(s)) c = Math.min(1, c + 0.45 + 0.12 * (10 - Math.min(s.low, s.now ? s.now.temp : 99)));
      cold[d] = c < 0.03 ? 0 : c;
    }
  }
  function freezing(s) { return s.now ? s.now.temp < 10 || s.low < 10 : s.low < 10; }
  function cover(d) {
    if (cold) return cold[d] || 0;
    var wy = winter(d), w = d - dayOf(wy, 11, 20);
    if (w <= 8 || w >= 118) return 0;
    var base = w < 34 ? (w - 8) / 26 : w < 88 ? 1 : (118 - w) / 30;
    return Math.max(0, Math.min(1, 0.72 * base * (1 + 0.38 * Math.sin(w * 0.23 + hash(wy, 1) * 6.3) + 0.22 * Math.sin(w * 0.67 + hash(wy, 2) * 6.3))));
  }

  // ---- the pot: type that does not move ----------------------------------------------------------------------------
  var pot = [], soil = {};                                   // [x, y, char]; y 0 is the soil, the tree is above it
  (function () {
    var r = b.rand(b.seed + 7), x, dirt = '.,:;\'.:,.`', a = -PW / 2;
    for (x = -PW / 2 + 3; x <= PW / 2 - 3; x++) if (r() < 0.55 && x) soil[x] = dirt[Math.floor(r() * dirt.length)];
    function row(y, x0, s) { for (var i = 0; i < s.length; i++) if (s[i] !== ' ') pot.push([x0 + i, y, s[i]]); }
    row(1, a, '[' + new Array(PW).join('=') + ']');
    row(2, a + 1, '\\' + new Array(PW - 2).join(' ') + '/');
    row(3, a + 2, '\\' + new Array(PW - 4).join('_') + '/');
    row(4, a + 3, '"'); row(4, -a - 3, '"');
  })();

  // ---- a day: what is on the tree, on the soil and in the air, and where ----------------------------------------------
  var M = EX.length * 2 + 64; seasons.forEach(function (L) { M += L.length; });
  var n = 0, sx = new Int16Array(M), sh = new Int16Array(M), sk = new Uint8Array(M), sc = [], bx = new Float32Array(M), by = new Float32Array(M);
  var mv = new Uint8Array(M), bob = new Float32Array(M), hid = new Float32Array(M), occ = new Int32Array(256 * 128), gen = 0;
  var calm = false, low = [], lowXY = [], cov = 0, snowing = false, day = -1, sides = {}, blooms = [], greens = [], drys = [], trickle = 0, wet = 0;

  // the size: today's tree decides it, so it does not jump on another day
  var minX = -PW / 2 - 1, maxX = PW / 2 + 1, top = -1, j;
  for (j = 0; j < EX.length && EB[j] <= b.days; j++) { minX = Math.min(minX, EX[j]); maxX = Math.max(maxX, EX[j]); top = Math.min(top, -EH[j] - 1); }
  seasons.forEach(function (L) { L.forEach(function (l) {
    if (l.bud <= b.days) { minX = Math.min(minX, l.x); maxX = Math.max(maxX, l.x); top = Math.min(top, -l.h); }
    if (l.gy >= 0 && l.fall <= b.days) { minX = Math.min(minX, l.gx); maxX = Math.max(maxX, l.gx); }
  }); });
  var half = Math.max(-minX, maxX) + 1, rows = -top + 6, HH = Math.max(4, -top);
  var cv = b.canvas(), F = FONT, CW = FONT * 0.6, CH = FONT, X0 = 0, Y0 = 0, font = '', dp = 1;
  function px(v) { return Math.round(v * dp) / dp; }         // on the device's pixels, a small type evenly set

  function add(x, h, ch, kind, moves) {                     // moves: 0 the trunk and the main branches (they stand still)
    sx[n] = x; sh[n] = h; sc[n] = ch; sk[n] = kind; mv[n] = moves; hid[n] = 0; occ[key(x, h)] = gen;
    bob[n] = Math.min(1, Math.abs(x - tx[Math.min(h, tx.length - 1)]) / (0.9 * HH)); n++;
  }
  function build(d) {                                        // kind 0 wood, 1 a leaf, 2 snow
    var i, s, L, k, t = b.date(d), ys = t.getFullYear() - Y1, wy = winter(d), lie = {}, soon = 0;
    gen++; n = 0; day = d; sides = {}; blooms = []; greens = []; drys = [];
    for (i = 0; i < EX.length && EB[i] <= d; i++) add(EX[i], EH[i], EC[i], 0, ET[i] === 2 ? 1 : 0);   // only twigs give
    var wood = n;
    for (s = ys - 1; s <= ys; s++) {
      L = seasons[s]; if (!L) continue;
      for (i = 0; i < L.length; i++) {
        var l = L[i];
        if ((d >= l.bud || l.fl && d >= l.fl) && d < l.fall) {
          if (occ[key(l.x, l.h)] === gen) continue;
          var c = stage(l, d); add(l.x, l.h, c, 1, 1);
          (c === '@' || c === 'o' ? blooms : c === '&' ? greens : c === '.' || c === '*' ? [] : drys).push(n - 1);
          if (l.fall < d + 6) soon++;
        }
        else if (l.gy >= 0 && d >= l.fall && d < l.lie) lie[l.gx + ',' + l.gy] = l;
      }
    }
    calm = b.growing();                                      // growing up in two seconds: no weather, only the tree
    cov = calm ? 0 : cover(d); var sk = calm ? null : b.sky(d);
    snowing = sk ? (sk.now ? sk.now.temp < 10 : sk.low < 10) && cov > 0 : cov > 0.05 && cov > cover(d - 1) + 0.004;
    b.gale(sk ? Math.max(0.5, Math.min(1.8, 0.55 + (sk.now ? sk.now.wind : sk.wind) / 28)) : 1);
    if (cov > 0) for (i = 0; i < wood; i++) {               // snow on the wood where nothing is above it, more on the level
      k = key(sx[i], sh[i] + 1); if (ET[i] === 4 && EC[i] !== '_') continue;   // (not on the bark)
      if (k && occ[k] !== gen && hash(k, wy) < cov * (EC[i] === '_' || EC[i] === '~' ? 1.7 : EC[i] === '|' ? 0.6 : 1.1)) add(sx[i], sh[i] + 1, '.', 2, mv[i]);
    }
    trickle = t.getMonth() >= 8 && t.getMonth() <= 10 ? Math.min(1.2, soon / 6 / 15) : 0;   // leaves a second, coming down
    wet = calm ? 0 : rain(d); var puddle = wet && (rain(d - 1) || wet > 1);

    // the pot, the soil, the floor and what lies on them: dead leaves (some through the snow), snow, puddles
    low = pot.map(function (p) { return [p[0], p[1], p[2], null]; });
    function ground(x, y, c, snowy) {
      var on = lie[x + ',' + y] || null;
      if (on && (!snowy || hash(x * 7 + y, wy + 900) < 0.45)) c = on.gc; else { on = null; if (snowy) c = '.'; }
      if (c) low.push([x, y, c, on]);
    }
    for (var x = -PW / 2 - 14; x <= PW / 2 + 14; x++) {
      var ax = Math.abs(x);
      if (ax <= PW / 2 - 3) { ground(x, 0, soil[x], cov > 0 && hash(x + 300, wy) < cov * 1.4); continue; }
      if (ax <= PW / 2 && cov > 0.2) low.push([x, 0, '.', null]);                               // snow on the rim
      if (ax < PW / 2 - 2) continue;                                                          // (under the pot)
      var c = puddle && ax > PW / 2 + 1 && hash(x, ys * 31 + 5) < 0.45 ? '~' : null;
      ground(x, 4, c, ax > PW / 2 && cov > 0.15 && hash(x + 500, wy) < cov * 0.8);
      ground(x, 3, null, false);
    }
    weather();
    lay();
  }
  function lay() {                                           // to pixels (at a day, and when the box changes)
    for (var i = 0; i < n; i++) { bx[i] = px(X0 + sx[i] * CW); by[i] = px(Y0 - sh[i] * CH); }
    lowXY = low.map(function (p) { return [px(X0 + p[0] * CW), px(Y0 + p[1] * CH), p[2], p[3]]; });
  }
  b.fit(function (w, h) {
    for (F = FONT; F > 5; F--) { CW = F * 0.6; CH = F; if (half * 2 * CW <= w - 4 && rows * CH <= h - 2) break; }
    font = F + 'px "Courier New", Courier, monospace'; dp = cv.k;
    X0 = Math.round(b.corner() ? w - (maxX + 1) * CW : w / 2); Y0 = Math.round(h - 5 * CH);    // the middle of the soil row, the pot under it
    lay(); land(); flakes = []; live = []; band(); ask();
  });
  var RL, RR;                                                // where it rains (set by a fit, perhaps before this line): over the line of days, a little either side
  function band() {
    var c = cv.cv.getBoundingClientRect(), w = b.box.parentNode.querySelector('.when'), t = w && w.querySelector('.track'), d = w && w.querySelector('.date');
    RL = 0; RR = cv.w; if (!t || !d || !c.width) return;
    RL = Math.max(0, t.getBoundingClientRect().left - c.left - 3 * CW); RR = Math.min(cv.w, d.getBoundingClientRect().right - c.left + 3 * CW);
    drops = [];
  }
  function inBand() { return RL + Math.random() * (RR - RL); }

  // ---- the wind ----------------------------------------------------------------------------------------------------
  var hist = new Float32Array(64), frame = 0, flying = [], flakes = [], live = [], off = [], lastT = 0, lastW = 0, still = b.reduced;
  function draw(t, wind) {
    var g = cv.g, i, j, p, c, x, y;
    g.setTransform(cv.k, 0, 0, cv.k, 0, 0); g.clearRect(0, 0, cv.w, cv.h);
    g.fillStyle = INK; g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (i = 0; i < lowXY.length; i++) { p = lowXY[i]; if (!(p[3] && p[3].wait)) g.fillText(p[2], p[0], p[1]); }
    for (i = 0; i < live.length; i++) { p = live[i]; g.fillText(p.c, p.x, p.y); }

    // The trunk and the main branches stand still. The twigs and the leaves sway, a little (a character's width at
    // most, so the leaves stay on their twigs) and slowly: each row takes the wind of the last second, averaged, and
    // late (up to a second at the top), more the higher it is.
    var A = CW * 0.8;
    for (y = 0; y <= HH + 2; y++) {
      var f = Math.min(1, y / HH), lag = Math.round(f * 12), sum = 0;
      for (j = 0; j < 8; j++) sum += hist[(frame - lag - j) & 63];
      off[y] = Math.round(sum / 8 * A * Math.pow(f, 1.2));
    }
    var aw = Math.abs(wind), gust = Math.max(0, aw - 0.5), B = CH * 0.12 * Math.min(1.3, aw + 0.3), slow = Math.floor(frame / 4);
    for (i = 0; i < n; i++) {
      if (hid[i] > t) continue;
      c = sc[i]; x = bx[i]; y = by[i];
      if (mv[i]) {
        x += off[sh[i]];
        if (!still) {
          if (bob[i] > 0.12) y += Math.round(Math.sin(t * 1.1 + sx[i] * 0.33 - sh[i] * 0.21) * B * bob[i]);
          if (sk[i] === 1 && c !== '.') {                   // the leaves: now and then a twitch, in a gust another glyph
            var z = hash(i, slow);
            if (z < 0.001 + gust * 0.05) c = c === '&' ? FLICK[Math.floor(z * 9973) % FLICK.length] : DRY[Math.floor(z * 9973) % DRY.length];
            if (hash(slow, i) < 0.012 + aw * 0.06) x += hash(i, slow + 7) < 0.5 ? -1 : 1;
          }
        }
      }
      g.fillText(c, x, y);
    }
    for (i = 0; i < flying.length; i++) { p = flying[i]; g.fillText(p.g[p.s % p.g.length], Math.round(p.x), Math.round(p.y)); }
    for (i = 0; i < flakes.length; i++) { p = flakes[i]; g.fillText(p.c, Math.round(p.x), Math.round(p.y)); }
    for (i = 0; i < drops.length; i++) {                     // a streak is two strokes long
      p = drops[i]; if (!p.g) continue; x = Math.round(p.x); y = Math.round(p.y); g.fillText(p.g, x, y);
      if (p.s) g.fillText(p.g, x - (p.g === '\\' ? CW * 0.6 : p.g === '/' ? -CW * 0.6 : 0), y - CH * 0.9);
    }
    if (still) stillLife(g); else critters(g, t);
    visitor(g, t);
  }
  function fly(x, y, kind, wind) {                           // 1 a green leaf, 2 a pinch of snow, 3 a dry leaf
    var o = { x: x, y: y, vx: wind * CW * 0.3, vy: -0.5 - Math.random() * 1.5, s: Math.floor(Math.random() * 8), ph: Math.random() * 6, kind: kind, g: TUMBLE };
    if (kind === 2) { o.g = ['.']; o.vy = 0.5; o.vx *= 0.5; } else if (kind === 3) { o.g = DRY; o.vy = -0.5 - Math.random(); o.vx *= 0.6; }
    flying.push(o); return o;
  }
  function land(keep) {                                      // what is in the air is gone (but what it keeps): put it down
    flying = (flying || []).filter(function (p) { if (keep && keep(p)) return true; if (p.to) p.to.l.wait = 0; return false; });
  }
  function floor(x) { var gx = Math.round((x - X0) / CW); return Math.abs(gx) <= PW / 2 - 3 ? 0 : Math.abs(gx) <= PW / 2 ? 1 : 4; }
  function edges(dir) {                                      // leaves with nothing beside them on the side the wind goes, snow
    if (sides[dir]) return sides[dir];
    var e = [];
    for (var j = 0; j < n; j++) if (sk[j] === 2 || (sk[j] === 1 && sc[j] !== '.' && occ[key(sx[j] + dir, sh[j])] !== gen && occ[key(sx[j] + 2 * dir, sh[j])] !== gen)) e.push(j);
    return (sides[dir] = e);
  }
  function blow(t, wind) {
    var i, k, p, aw = Math.abs(wind), gust = Math.max(0, aw - 0.5);
    // in a gust: green leaves on the open side come off and tumble away, dry ones fall, snow drops off
    if (gust > 0.15 && flying.length < 50) {
      var edge = edges(wind < 0 ? -1 : 1);
      for (k = 0; k < 3 && edge.length; k++) {
        if (Math.random() > gust * 0.8) continue;
        i = edge[Math.floor(Math.random() * edge.length)];
        var dry = sk[i] === 1 && sc[i] !== '&' && sc[i] !== '*';
        if (hid[i] > t || (sk[i] === 1 && !dry && gust < 0.25)) continue;
        hid[i] = t + (dry ? 1e6 : sk[i] === 2 ? 60 + Math.random() * 60 : 30 + Math.random() * 60);
        fly(bx[i] + (mv[i] && off[sh[i]] || 0), by[i], dry ? 3 : sk[i], wind);
      }
    }
    for (k = flying.length - 1; k >= 0; k--) {
      p = flying[k];
      // (slowly: a leaf drifts, it does not shoot off)
      if (p.kind === 1) { p.vx += (wind * CW * 0.45 - p.vx) * 0.12; p.vy = Math.min(CH * 0.12, p.vy + 0.22); }
      else if (p.kind === 2) { p.vx += (wind * CW * 0.3 - p.vx) * 0.3; p.vy = Math.min(CH * 0.35, p.vy + 0.6); }
      else { p.vx += (wind * CW * 0.25 - p.vx) * 0.15; p.vy = Math.min(CH * 0.09, p.vy + 0.15); }
      p.x += p.vx; p.y += p.vy + (p.kind === 2 ? 0 : Math.sin(t * 2.6 + p.ph) * 1.2); if (p.kind === 2 || frame % 2) p.s++;
      if (p.to) p.x += (p.to.x - p.x) * Math.min(1, 0.6 * CH / Math.max(CH, p.to.y - p.y));   // (to where it will lie)
      if (p.kind === 3) {                                    // a dry leaf comes to lie on the floor, or in the pot
        var fy = p.to ? p.to.y : Y0 + floor(p.x) * CH;
        if (p.y >= fy) {
          if (p.to) p.to.l.wait = 0;
          else if (floor(p.x) !== 1 && !p.petal) live.push({ x: px(X0 + Math.round((p.x - X0) / CW) * CW), y: px(fy), c: [',', '%', '.'][p.s % 3], until: t + 40 + Math.random() * 50 });
          flying.splice(k, 1); continue;
        }
      }
      if (p.x < -CW || p.x > cv.w + CW || p.y > cv.h + CH || (p.kind === 2 && p.y > Y0)) flying.splice(k, 1);
    }
    for (k = live.length - 1; k >= 0; k--) if (live[k].until < t) live.splice(k, 1);
  }
  var seeded = false;
  function snow(t, wind) {                                   // flakes in the air, in winter: more while it snows
    var want = cov > 0 ? Math.round(3 + 8 * cov + (snowing ? 16 : 0)) : 0, k, p, W = half * CW + CW * 6, top = Y0 - (rows - 5) * CH;
    while (flakes.length < want) flakes.push({ x: X0 + (Math.random() * 2 - 1) * W, y: seeded ? top - Math.random() * CH * 3 : top + Math.random() * (Y0 - top), c: Math.random() < 0.25 ? '*' : '.', ph: Math.random() * 6, v: 0.6 + Math.random() * 0.6 });
    seeded = true;
    for (k = flakes.length - 1; k >= 0; k--) {
      p = flakes[k];
      p.x += wind * CW * 0.35 * p.v + Math.sin(t * 1.3 + p.ph) * 0.6; p.y += CH * 0.11 * p.v;
      if (p.y > Y0 + CH * 0.3 || k >= want) flakes.splice(k, 1);
      else if (p.x < X0 - W) p.x += 2 * W; else if (p.x > X0 + W) p.x -= 2 * W;
    }
  }

  // ---- the weather, and who comes by: from the shown day alone (how many, which), live only in how they move ---------
  function rain(d) {                                         // Taipei's: 1 mm in a day is rain, 25 mm or a gale a storm
    var sk = b.sky(d);                                       // (today, the last quarter hour); none while it snows
    if (sk) {
      if (sk.now) return sk.now.temp < 10 ? 0 : sk.now.rain >= 1 || sk.now.wind >= 40 ? 2 : sk.now.rain > 0 ? 1 : 0;
      return sk.low < 10 ? 0 : sk.rain >= 25 || sk.wind >= 40 ? 2 : sk.rain >= 1 ? 1 : 0;
    }
    // without it, the tree's own: in summer about one day in three wet, a storm now and then
    var m = b.date(d).getMonth(); if (m < 5 || m > 7) return 0;
    return hash(d, 0x7a1) < 0.33 ? (hash(d, 0x570) < 0.25 ? 2 : 1) : 0;
  }
  var drops = [], splash = [], flies = [], bees = [], birds = [], fall = false, rained = false;
  var FLAP = ['}{', ')(', '||', ')('];
  function weather() {
    var t = b.date(day), md = (t.getMonth() + 1) * 100 + t.getDate();
    var nf = md >= 325 && md <= 615 ? (md < 405 || md > 605 ? (hash(day, 21) < 0.5 ? 1 : 0) : 1 + Math.floor(hash(day, 21) * 3)) : 0;   // butterflies
    var ne = blooms.length > 5 ? 1 + (hash(day, 22) < 0.5 ? 1 : 0) : md >= 405 && md <= 531 && hash(day, 23) < 0.5 ? 1 : 0;      // bees
    if (wet || snowing || calm) nf = ne = 0;                          // in the rain and the snow nobody comes by
    while (flies.length > nf) flies.pop(); while (flies.length < nf) flies.push({ ph: hash(day, flies.length + 40) * 6, f: 0 });
    while (bees.length > ne) bees.pop(); while (bees.length < ne) bees.push({ ph: flies.length + bees.length, f: 0 });
    fall = md >= 910 && md <= 1125 && !wet && !calm; if (!fall) birds = [];
    if (!wet) splash = [];
  }
  function meadow() {                                        // where the tree is, in pixels: the butterflies' meadow
    return { l: X0 - half * CW * 0.85, r: X0 + half * CW * 0.85, t: Y0 - (rows - 5) * CH, b: Y0 - HH * CH * 0.3 };
  }
  function perch(list) { var i = list[Math.floor(Math.random() * list.length)]; return { x: bx[i] + (mv[i] && off[sh[i]] || 0), y: by[i] - CH * 0.75 }; }
  function wander(o, t) {                                    // a butterfly: drifts about the crown, rests, goes, comes back
    var R = meadow(), dx, dy, d, u;
    if (o.x == null) { o.x = R.l + Math.random() * (R.r - R.l); o.y = R.t + Math.random() * (R.b - R.t); o.mode = 0; }
    if (o.mode === 2 || o.mode === 3) {
      if (t < o.until) { o.g = o.mode === 2 ? (Math.floor(t * 0.7 + o.ph) % 3 ? '||' : '}{') : ''; return; }
      if (o.mode === 3) { o.x = Math.random() < 0.5 ? -CW * 2 : cv.w + CW * 2; o.y = R.t + Math.random() * (R.b - R.t); }
      o.mode = 0;
    }
    if (!o.mode) {                                           // where to now
      u = Math.random(); o.mode = 1; o.goal = 0;
      if (u < 0.35 && blooms.length + greens.length) { var p = perch(blooms.length && (Math.random() < 0.7 || !greens.length) ? blooms : greens); o.tx = p.x; o.ty = p.y; o.goal = 2; }
      else if (u < 0.45) { o.tx = Math.random() < 0.5 ? -CW * 3 : cv.w + CW * 3; o.ty = R.t + Math.random() * (R.b - R.t); o.goal = 3; }
      else { o.tx = R.l + Math.random() * (R.r - R.l); o.ty = R.t - CH * 3 + Math.random() * (R.b - R.t + CH * 3); }
    }
    dx = o.tx - o.x; dy = o.ty - o.y; d = Math.sqrt(dx * dx + dy * dy); var sp = CW * 0.3;
    if (d < sp * 1.5) {
      o.x = o.tx; o.y = o.ty; o.mode = o.goal || 0;
      if (o.goal === 2) o.until = t + 3 + Math.random() * 6; else if (o.goal === 3) o.until = t + 5 + Math.random() * 12;
      return;
    }
    o.x += dx / d * sp + Math.sin(t * 1.9 + o.ph) * CW * 0.2; o.y += dy / d * sp + Math.sin(t * 4.7 + o.ph) * CH * 0.16;
    o.g = FLAP[(o.f++ >> 1) % 4];                            // a flap every other frame
  }
  function buzz(o, t) {                                      // a bee: small quick zig-zags, from flower to flower
    var R = meadow(), dx, dy, d;
    if (o.x == null) { o.x = R.l + Math.random() * (R.r - R.l); o.y = R.t + Math.random() * (R.b - R.t); o.until = 0; o.tx = null; }
    o.f++;
    if (o.tx == null || (o.at && t > o.until)) { var p = perch(blooms.length ? blooms : greens.length ? greens : [0]); o.tx = p.x; o.ty = p.y + CH * 0.2; o.at = false; }
    if (o.at) { o.dx = o.f % 2 ? 1 : -1; return; }           // on a flower, busy
    dx = o.tx - o.x; dy = o.ty - o.y; d = Math.sqrt(dx * dx + dy * dy); var sp = CW * 0.65, z = (o.f % 2 ? 1 : -1) * CW * 0.45;
    if (d < sp) { o.x = o.tx; o.y = o.ty; o.at = true; o.until = t + 0.8 + Math.random() * 2; o.dx = 0; return; }
    o.x += dx / d * sp - dy / d * z; o.y += dy / d * sp + dx / d * z; o.dx = 0;
  }
  function flock(t) {                                        // autumn: now and then a few birds cross, high up
    if (!birds.length) {
      if (!fall || Math.random() > 1 / (12 * 25)) return;
      var m = 3 + Math.floor(Math.random() * 4), dir = Math.random() < 0.5 ? -1 : 1, y0 = Math.max(CH, meadow().t - CH * (2 + Math.random() * 4));
      for (var k = 0; k < m; k++) { var rank = Math.ceil(k / 2); birds.push({ x: (dir > 0 ? -CW * 4 : cv.w + CW * 4) - dir * rank * CW * 2, y: y0 + rank * CH * 0.7 * (k % 2 ? 1 : -0.4), dir: dir, k: k }); }
    }
    var out = true;
    birds.forEach(function (p) { p.x += p.dir * CW * 0.4; if (p.dir > 0 ? p.x < cv.w + CW * 3 : p.x > -CW * 3) out = false; });
    if (out) birds = [];
  }
  function pour(t, wind) {                                   // rain: streaks with the wind, a splash where they land
    var want = wet === 2 ? 120 : wet ? 80 : 0, sp = CH * (wet === 2 ? 1.1 : 0.85), vx = (wind * 0.45 + (wet === 2 ? 0.35 : 0)) * CW, k, p;
    while (drops.length < want) drops.push({ x: inBand(), y: rained ? -Math.random() * CH * 8 : Math.random() * cv.h, s: Math.random() < 0.85, c: Math.random() < 0.5 ? '`' : ',', v: 0.85 + Math.random() * 0.3 });
    rained = want > 0;
    for (k = drops.length - 1; k >= 0; k--) {
      p = drops[k]; p.x += vx * p.v; p.y += sp * p.v;
      if (p.x < RL || p.x > RR) { p.x = inBand(); p.y = -Math.random() * CH * 3; }   // out of the band: again from the top
      var gy = Y0 + floor(p.x) * CH;
      if (p.y >= gy || k >= want) {
        if (k < want) { splash.push({ x: px(X0 + Math.round((p.x - X0) / CW) * CW), y: gy - CH * 0.15, c: ['.', ',', '`', '.'][k % 4], f: frame + 2 }); p.x = inBand(); p.y = -Math.random() * CH * 3; }
        else drops.splice(k, 1);
      }
      p.g = p.s ? (Math.abs(vx) < 2.2 ? '|' : vx > 0 ? '\\' : '/') : p.c;
    }
    for (k = splash.length - 1; k >= 0; k--) if (splash[k].f < frame) splash.splice(k, 1);
    if (!wet) splash = [];
  }
  function spring(t, wind) {                                 // petals off the blossoms, and leaves coming down in autumn
    var i;
    if (blooms.length && flying.length < 40 && Math.random() < Math.min(0.2, blooms.length / 250) * (0.6 + Math.abs(wind))) {
      i = blooms[Math.floor(Math.random() * blooms.length)];
      var o = fly(bx[i] + (off[sh[i]] || 0), by[i], 3, wind); o.g = ['\'', '.', '`', '.']; o.petal = 1;
    }
    if (trickle && drys.length && flying.length < 40 && Math.random() < trickle / 12) {
      i = drys[Math.floor(Math.random() * drys.length)];
      if (hid[i] <= t) { hid[i] = 1e6; fly(bx[i] + (off[sh[i]] || 0), by[i], 3, wind); }
    }
  }
  function front(g, c, x, y) {                              // a creature in front of the tree: paper behind it
    x = Math.round(x); y = Math.round(y); var w = c.length * CW + 2;
    g.clearRect(x - w / 2, y - CH / 2, w, CH); g.fillText(c, x, y);
  }
  function critters(g, t) {                                  // drawn over everything
    var i, p;
    for (i = 0; i < splash.length; i++) { p = splash[i]; g.fillText(p.c, p.x, p.y); }
    for (i = 0; i < birds.length; i++) { p = birds[i]; front(g, ((frame + p.k * 3) >> 2) % 2 ? 'v' : '-', p.x, p.y); }
    for (i = 0; i < flies.length; i++) { p = flies[i]; if (p.g && p.x != null) front(g, p.g, p.x, p.y); }
    for (i = 0; i < bees.length; i++) { p = bees[i]; if (p.x != null) front(g, '8', p.x + (p.dx || 0), p.y); }
  }
  // ---- a note that day: a blue butterfly (the blue of a link) goes round the tree; a click opens the note -------------
  // Not while it grows up in two seconds, nor while the line of days is being dragged: 0.3 s after it stops.
  var notes, NOTE = '#0000ee', settled = 0;             // (notes: no value here, a fit may have asked for them already)
  var va = -0.6, vt = 0, hover = false, wait = 0;
  var hit = document.createElement('a'); hit.className = 'visitor'; hit.hidden = true; b.box.parentNode.appendChild(hit);   // (beside the picture, not in it: a link)
  hit.addEventListener('pointerenter', function () { hover = true; }); hit.addEventListener('pointerleave', function () { hover = false; });
  function ask() {                                           // the notes, once, the first time the bonsai is shown
    if (notes) return; notes = {};
    fetch('/design/home/bonsai/notes.json').then(function (r) { return r.ok ? r.json() : []; }).then(function (a) {
      a.forEach(function (n) { (notes[n.d] = notes[n.d] || []).push(n); }); redraw();
    }).catch(function () {});
  }
  function noteOf(d) { var l = notes && notes[b.iso(d)]; return l ? l[0] : null; }
  function redraw() { if (cv.w) draw(lastT, still ? 0 : lastW); }
  function settle() { settled = performance.now() + 300; clearTimeout(wait); wait = setTimeout(redraw, 320); }
  function visitor(g, t) {
    var n = noteOf(day), on = !!n && !b.growing() && performance.now() >= settled;
    hit.hidden = !on; if (!on) { vt = t; return; }
    if (!still && !hover) va += Math.min(0.5, Math.max(0, t - vt)) * 0.45;   // round the crown, slowly
    vt = t;
    var m = meadow(), cx = (m.l + m.r) / 2, cy = (m.t + m.b) / 2, rx = (m.r - m.l) / 2 + CW * 2, ry = (m.b - m.t) / 2 + CH;
    var x = Math.round(cx + rx * Math.cos(va)), y = Math.round(cy + ry * 0.8 * Math.sin(va) + (still ? 0 : Math.sin(t * 2.3) * CH * 0.25));
    var c = still || hover ? '}{' : FLAP[(frame >> 1) % FLAP.length], f = Math.round(F * 1.6), w = c.length * f * 0.6 + 4;
    g.save(); g.font = f + 'px "Courier New", Courier, monospace'; g.clearRect(x - w / 2, y - f / 2, w, f);
    g.fillStyle = NOTE; g.fillText(c, x, y); g.restore();
    hit.href = n.u; hit.title = n.t; hit.setAttribute('aria-label', 'A note that day: ' + n.t);
    hit.style.left = x + 'px'; hit.style.top = y + 'px';
  }
  function stillLife(g) {                                    // reduced motion: the rain as a still texture, butterflies resting
    var i, p, L = blooms.length ? blooms : greens;
    if (wet) for (i = 0; i < (wet === 2 ? 90 : 40); i++) {
      var x = RL + hash(i, day) * (RR - RL), y = hash(i, day + 7) * (Y0 + 4 * CH);
      if (y < Y0 + floor(x) * CH) g.fillText(i % 3 ? '|' : '`', Math.round(x), Math.round(y));
    }
    for (i = 0; i < flies.length && L.length; i++) { p = L[Math.floor(hash(i, day + 3) * L.length)]; front(g, '}{', bx[p], by[p] - CH * 0.75); }
  }

  b.loop(function (t, wind) {
    if (t < lastT) { land(); live = []; }                    // (the clock starts again when the page comes back)
    lastT = t; lastW = wind; frame++; hist[frame & 63] = wind;
    if (!still) {
      blow(t, wind); snow(t, wind); pour(t, wind); spring(t, wind); flock(t);
      flies.forEach(function (o) { wander(o, t); }); bees.forEach(function (o) { buzz(o, t); });
    }
    draw(t, wind);
  });

  // ---- another day: redraw as it was; going forward slowly through an autumn, that day's leaves fall ------------------
  b.skied(function () { melt(); build(b.at()); if (cv.w) draw(lastT, still ? 0 : lastW); });
  build(b.at()); if (cv.w) draw(0, 0);                    // (with reduced motion the first frame came before the tree)
  b.travel(function (d) {
    var was = day, i, s, L, l; settle();
    land(function (p) { return (Math.abs(d - was) <= 6 || p.kind === 2) && (!p.to || (d >= p.to.l.fall && d < p.to.l.lie)); });
    build(d);
    if (!still && d > was && d - was <= 6) {
      for (s = b.date(d).getFullYear() - Y1 - 1; s <= b.date(d).getFullYear() - Y1; s++) {
        L = seasons[s]; if (!L) continue;
        for (i = 0; i < L.length && flying.length < 60; i++) {
          l = L[i]; if (l.fall <= was || l.fall > d) continue;
          var o = fly(px(X0 + l.x * CW) + (off[l.h] || 0), px(Y0 - l.h * CH), 3, lastW);
          if (l.gy >= 0 && d < l.lie) { o.to = { x: px(X0 + l.gx * CW), y: px(Y0 + l.gy * CH), l: l }; l.wait = 1; }
        }
      }
    }
    draw(lastT, still ? 0 : lastW);
  });
});
