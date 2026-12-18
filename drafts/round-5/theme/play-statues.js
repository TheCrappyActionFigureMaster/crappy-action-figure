/* play-statues.js — ▶ starts a round of Red Light, Green Light (一二三木頭人).
 *
 * The owner once made a VR game of it ("Eyes Wide Shut") in which the statues only move while you are
 * not looking. Here the mouse is your eyes. Press ▶ and keep it still: the words on the screen (and the
 * dog) start to creep up on the cursor — never all at once. A handful at a time (a sixth of them at most)
 * scurry a few steps and stop dead, mid-stride; then others go. Those that have already gained ground are
 * the bold ones and go more often. Move the mouse, and whoever is walking freezes — each a little late
 * (0–260 ms). Anything still moving 120 ms after you looked is caught: it shakes its head and is sent
 * back to its place. If one of them reaches the cursor you are out: they all pounce. The clock (0:30)
 * only runs while you are not looking, so staring at them with a jiggling mouse wins nothing.
 *
 * How: every big word is already its own element (span.rw, see theme.js §4); each one gets a walker
 * with a home (measured once, re-measured every half second) and an offset, written as a transform on
 * the .rw itself (the rubber engine owns the glyphs inside it, so the two never fight). One rAF loop
 * runs only while a round is on or something is still walking home; it reads nothing per frame.
 * Phones: the cursor is the last touch point, a finger down is looking, and they creep while no finger
 * is down. Reduced motion: they hop in small teleports, nobody shakes, the screen does not quake.
 */
(function () {
  'use strict';

  var RB = window.RB, doc = document, root = doc.documentElement;
  if (!RB || !RB.bar || RB.statues) return;
  var bar = RB.bar,
      player = bar.querySelector('.rb-player') || bar,
      btn = bar.querySelector('.rb-play'),
      seek = bar.querySelector('.rb-seek'),
      clock = bar.querySelector('.rb-clock');
  if (!btn || !clock) return;
  RB.statues = { mode: 'statues' };

  var REDUCED = !!RB.reduced;
  var ROUND = 30;          // s of not looking to survive
  var STILL = 200;         // ms without movement: you have looked away
  var CATCH = 120;         // ms after you look: anything still moving now is caught
  var REACT = 260;         // ms, the slowest reaction of a word
  var REACH = 24;          // px between a word and the cursor: out
  var MAX = 140;           // walkers at most
  var MOVERS = 4;          // on the move at the same time, at least this many may be (more on a crowded screen: a sixth)
  var NEAR = 36;           // px: a word this close to the cursor when it would set off does not dare

  var idle = {
    clock: clock.innerHTML, label: btn.getAttribute('aria-label'),
    now: seek && seek.getAttribute('aria-valuenow'), text: seek && seek.getAttribute('aria-valuetext')
  };

  var game = null, walkers = [];
  var cursor = null, anchor = null, lastMove = -1e9, fingers = 0;
  var raf = 0, lastT = 0, measuredAt = 0, quakeUntil = 0;
  var statusTimer = 0, barTimer = 0;
  var TAU = Math.PI * 2;

  function rnd(a, b) { return a + Math.random() * (b - a); }
  function pick(list) { return list[Math.floor(Math.random() * list.length)]; }

  function say(text, clearAfter) {
    clearTimeout(statusTimer);
    try { RB.status('play', text || null); } catch (e) {}
    if (text && clearAfter) statusTimer = setTimeout(function () { try { RB.status('play', null); } catch (e) {} }, clearAfter);
  }

  function fmt(s) {
    s = Math.max(0, Math.ceil(s - 1e-6));
    return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2);
  }

  function defaultCursor() {
    var r = btn.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }

  /* ---------------------------------------------------------------- walkers */

  function Walker(el, dog) {
    this.el = el;
    this.dog = dog;
    var rs = dog ? null : el.querySelector('.rs');
    this.label = dog ? 'the dog' : ((rs || el).textContent || '').replace(/\s+/g, ' ').trim();
    this.orig = el.style.transform || '';
    this.origZ = el.style.zIndex || '';
    this.hx = this.hy = this.w = this.h = 0;
    this.ph = Math.random() * TAU;
    this.reset();
  }
  Walker.prototype.reset = function () {
    this.x = this.y = this.r = this.bob = this.jx = this.sq = 0;
    this.rx = this.ry = 0;
    this.flip = 1;
    this.st = 'home';
    this.catchAt = this.freezeAt = this.go = this.hopAt = 0;
    this.sheep = false;
    this.gone = false;
    this.str = null;
    this.el.style.transform = this.orig;
    this.el.style.zIndex = this.origZ;
    if (!this.el.getAttribute('style')) this.el.removeAttribute('style');
    this.el.classList.remove('rbs-w', 'rbs-dog', 'rbs-caught', 'rbs-ghost');
  };
  Walker.prototype.reroll = function () {
    this.sp = this.dog ? rnd(36, 70) : rnd(22, 62);       // px/s, before boldness
    this.fq = rnd(2.1, 3.6);                               // strides per second
  };
  // distance from the cursor to the word's box (rotation ignored: it is never more than a few degrees)
  Walker.prototype.gap = function () {
    var ex = Math.max(0, Math.abs(cursor.x - this.hx - this.x) - this.w / 2),
        ey = Math.max(0, Math.abs(cursor.y - this.hy - this.y) - this.h / 2);
    return Math.sqrt(ex * ex + ey * ey);
  };
  Walker.prototype.render = function () {
    var X = this.x + this.jx, Y = this.y + this.bob, s = '';
    if (Math.abs(X) > 0.05 || Math.abs(Y) > 0.05 || Math.abs(this.r) > 0.05 || this.flip < 0 || this.sq) {
      s = 'translate(' + X.toFixed(1) + 'px,' + Y.toFixed(1) + 'px) rotate(' + this.r.toFixed(2) + 'deg)' +
          (this.flip < 0 ? ' scaleX(-1)' : '') +
          (this.sq ? ' scale(' + (1 + this.sq).toFixed(3) + ',' + (1 - this.sq).toFixed(3) + ')' : '');
    }
    if (s !== this.str) { this.el.style.transform = s || this.orig; this.str = s; }
    this.rx = X; this.ry = Y;
  };
  Walker.prototype.home = function () { return this.st === 'home'; };

  /* Which words are on this screen, and where their homes are. Reads only (one layout), then nothing. */
  function gather() {
    var list = doc.querySelectorAll('.rw, img[src*="/assets/images/logo"]'), seen = [],
        right = innerWidth, bottom = innerHeight - (bar.offsetHeight || 0), i, el, r, w, cx, cy;
    for (i = 0; i < list.length && seen.length < MAX; i++) {
      el = list[i];
      if (bar.contains(el)) continue;
      r = el.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) continue;
      w = el.rbsW;
      cx = r.left + r.width / 2 - (w ? w.rx : 0);
      cy = r.top + r.height / 2 - (w ? w.ry : 0);
      if (cx < 0 || cx > right || cy < 0 || cy > bottom) continue;
      if (!w) w = el.rbsW = new Walker(el, el.tagName === 'IMG');
      w.hx = cx; w.hy = cy;
      w.w = el.offsetWidth || r.width; w.h = el.offsetHeight || r.height;
      w.gone = false;
      seen.push(w);
    }
    // the ones that are no longer on screen (the page was turned) are put back at once: nobody sees it
    walkers.forEach(function (w) { if (seen.indexOf(w) < 0) w.reset(); });
    seen.forEach(function (w) {
      if (walkers.indexOf(w) < 0 && w.st === 'home') { w.reroll(); w.ph = Math.random() * TAU; }
      w.el.classList.add(w.dog ? 'rbs-dog' : 'rbs-w');
    });
    walkers = seen;
    measuredAt = performance.now();
  }

  // Homes move (the index re-sorts, an image loads): look again now and then. Reads only.
  function measure(now) {
    measuredAt = now;
    for (var i = 0; i < walkers.length; i++) {
      var w = walkers[i], r = w.el.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) { w.gone = true; continue; }
      w.gone = false;
      w.hx = r.left + r.width / 2 - w.rx;
      w.hy = r.top + r.height / 2 - w.ry;
    }
  }

  /* ------------------------------------------------------------------- bar */

  var shown = '', shownAt = -1;
  function drawClock() {
    if (!game) return;
    var html = game.state === 'out' ? 'OUT<span> at ' + fmt(game.left) + '</span>'
             : game.state === 'safe' ? 'SAFE<span> / ' + fmt(ROUND) + '</span>'
             : fmt(game.left) + '<span> / ' + fmt(ROUND) + '</span>';
    if (html !== shown) {
      clock.innerHTML = html;
      shown = html;
      clock.classList.toggle('rbs-hot', game.state === 'out');
    }
    var at = Math.max(0, game.left / ROUND * 100);
    if (seek && Math.abs(at - shownAt) > 0.04) {
      shownAt = at;
      seek.style.setProperty('--rb-at', at.toFixed(2) + '%');
      var now = String(Math.round(at));
      if (seek.getAttribute('aria-valuenow') !== now) {
        seek.setAttribute('aria-valuenow', now);
        seek.setAttribute('aria-valuetext', fmt(game.left) + ' left');
      }
    }
  }

  function playing(on) {
    player.classList.toggle('rb-playing', on);
    btn.setAttribute('aria-label', on ? 'Stop' : (idle.label || 'Play'));
  }

  function restoreBar() {
    clearTimeout(barTimer);
    playing(false);
    clock.innerHTML = idle.clock;
    clock.classList.remove('rbs-hot');
    shown = ''; shownAt = -1;
    if (seek) {
      seek.style.removeProperty('--rb-at');
      if (!seek.getAttribute('style')) seek.removeAttribute('style');
      if (idle.now == null) seek.removeAttribute('aria-valuenow'); else seek.setAttribute('aria-valuenow', idle.now);
      if (idle.text == null) seek.removeAttribute('aria-valuetext'); else seek.setAttribute('aria-valuetext', idle.text);
    }
  }

  /* ----------------------------------------------------------------- round */

  var CALM = ['Nothing moved. Obviously.', 'Statues. Definitely statues.', 'Everyone is exactly where they were. Roughly.',
              'Not a single word has moved. Ever.', 'Perfectly still. Suspiciously still.'];

  function start() {
    clearTimeout(barTimer);
    var now = performance.now();
    game = { state: 'play', left: ROUND, still: false, stillAt: 0, lookAt: now, looks: 0, said: {}, calm: 0,
             moved: false, caught: [], judge: 0, near: false };
    if (!cursor) cursor = defaultCursor();
    lastMove = now;                                       // pressing ▶ was looking
    root.classList.remove('rbs-out', 'rbs-quake');
    root.classList.add('rbs-on');
    playing(true);
    gather();
    walkers.forEach(function (w) {
      w.el.classList.remove('rbs-caught', 'rbs-ghost');
      w.el.style.zIndex = w.origZ;
      w.st = (Math.abs(w.x) + Math.abs(w.y) > 0.5) ? 'frozen' : 'home';
      w.catchAt = w.freezeAt = 0; w.jx = 0; w.sq = 0; w.sheep = false;
      w.reroll();
    });
    shown = ''; shownAt = -1;
    drawClock();
    say(walkers.length ? 'Stop moving. Nothing will happen.' : 'Stop moving. There is nobody here anyway.');
    loop();
  }

  // You looked away: the mouse has not moved for STILL ms. Nobody moves yet; the first ones go in a moment.
  function lookAway(now) {
    game.still = true;
    game.stillAt = now;
    game.near = false;
    game.moved = false;
    game.nextTurn = now + rnd(150, 400);
  }

  /* While you look away, every so often a few of them (never more than MOVERS on the move) set off for a short
     dash: a few steps towards the cursor, then dead still. Who goes is a weighted draw: the further one has
     already come, the bolder it is and the likelier to go again, so a few ringleaders emerge. */
  function turn(now) {
    var moving = 0, pool = [], i, w, k, n, total, x;
    for (i = 0; i < walkers.length; i++) {
      w = walkers[i];
      if (w.st === 'walk' || w.st === 'wait') moving++;
      else if (!w.gone && (w.st === 'home' || w.st === 'frozen') && !w.el.classList.contains('rb-held') && w.gap() > NEAR) pool.push(w);
    }
    game.nextTurn = now + rnd(250, 700);
    var most = Math.max(MOVERS, Math.round(walkers.length / 6));
    n = Math.min(most - moving, pool.length, 2 + Math.floor(Math.random() * 3));
    for (k = 0; k < n; k++) {
      total = 0;
      for (i = 0; i < pool.length; i++) total += (pool[i].wt = 1 + (Math.abs(pool[i].x) + Math.abs(pool[i].y)) / 40 + (pool[i].dog ? 2 : 0));
      x = Math.random() * total;
      for (i = 0; i < pool.length - 1 && (x -= pool[i].wt) > 0; i++);
      w = pool.splice(i, 1)[0];
      w.st = 'wait';
      w.go = w.hopAt = now + rnd(0, 200) * (w.dog ? 1.6 : 1);
      w.sp = w.dog ? rnd(190, 260) : rnd(150, 240);                // px/s while it goes: a scurry
      w.dash = RB.clamp(w.gap() * rnd(0.14, 0.26), 36, 190);         // px before it stops again
    }
  }

  // You looked: everyone freezes, each with its own reaction time; the slow ones are caught.
  function look(now) {
    game.still = false;
    game.lookAt = now;
    game.looks++;
    game.caught = [];
    game.judge = now + CATCH + 40;                         // say something once the verdict is in
    walkers.forEach(function (w) {
      if (w.st === 'wait') { w.st = Math.abs(w.x) + Math.abs(w.y) > 0.5 ? 'frozen' : 'home'; return; }
      if (w.st !== 'walk') return;
      var react = w.dog ? rnd(90, 280) : rnd(0, REACT);   // the dog was never good at this
      if (react > CATCH) w.catchAt = now + CATCH; else w.freezeAt = now + react;
    });
  }

  function verdict() {
    var c = game.caught, n = c.length, dog = c.some(function (w) { return w.dog; });
    game.judge = 0;
    if (n === 1) say(dog ? 'The dog moved. Back to the start.' : '“' + c[0].label + '” moved. Back to the start.');
    else if (n > 1) say(dog ? 'Caught ' + n + ', the dog among them. Back to the start.' : 'Caught ' + n + '. All of them deny it.');
    else if (game.moved) {
      if (!game.said.first) { game.said.first = true; say('Something moved. It wasn’t you.'); }
      else say(CALM[game.calm++ % CALM.length]);
    }
  }

  function caught(w, now) {
    w.st = 'caught';
    w.t0 = now;
    w.catchAt = w.freezeAt = 0;
    w.el.classList.add('rbs-caught', 'rbs-ghost');
    game.caught.push(w);
    if (game.caught.length <= 12) no(w);
  }

  function no(w) {
    try {
      var n = RB.el('b', 'rbs-no', w.dog ? pick(['no!', 'woof. no.']) : pick(['no!', 'no!', 'no!!', 'nope', 'wasn’t me']));
      n.setAttribute('aria-hidden', 'true');
      n.style.left = RB.clamp(w.hx + w.x, 24, innerWidth - 24).toFixed(0) + 'px';
      n.style.top = Math.max(16, w.hy + w.y - w.h / 2 - 4).toFixed(0) + 'px';
      doc.body.appendChild(n);
      setTimeout(function () { if (n.parentNode) n.parentNode.removeChild(n); }, 1000);
    } catch (e) {}
  }

  // Everyone home. how: 'brisk' (stopped), 'sheep' (safe), 'after' (out); staggered a little.
  function sendHome(now, how) {
    walkers.forEach(function (w) {
      if (w.st === 'home') return;
      w.st = 'back';
      w.sheep = how === 'sheep';
      w.spd = how === 'brisk' ? rnd(380, 520) : how === 'sheep' ? rnd(60, 105) : rnd(170, 280);
      w.go = now + (how === 'brisk' ? rnd(0, 120) : rnd(0, 500));
      w.hopAt = w.go;
      w.catchAt = w.freezeAt = 0;
      w.el.classList.remove('rbs-caught');
      w.el.classList.add('rbs-ghost');
    });
    game.homing = true;
  }

  function out(now) {
    game.state = 'out';
    game.still = false;
    drawClock();
    playing(false);
    say('Out. They were never statues.');
    root.classList.add('rbs-out');                       // the pile goes over the two lines
    var order = walkers.filter(function (w) { return !w.gone; }).sort(function (a, b) {
      return (a.dog - b.dog) || (a.gap() - b.gap());       // nearest first; the dog last, on top
    });
    var gapT = Math.min(32, 650 / Math.max(order.length, 1)), last = now;
    order.forEach(function (w, i) {
      // a heap: everyone lands with some part of itself on the cursor
      var ox = (Math.random() - 0.5) * Math.min(w.w * 0.8, 220), oy = (Math.random() - 0.5) * Math.min(w.h * 0.9, 60) - i * 0.6;
      w.j = {
        fx: w.x, fy: w.y + w.bob, fr: w.r,
        tx: cursor.x + ox - w.hx, ty: cursor.y + oy - w.hy,
        tr: w.dog ? rnd(-12, 12) : rnd(-32, 32),
        t0: now + 40 + i * gapT + (w.dog ? 160 : 0), dur: REDUCED ? 0 : rnd(260, 380) + (w.dog ? 120 : 0), h: rnd(40, 110) + (w.dog ? 60 : 0)
      };
      last = Math.max(last, w.j.t0 + w.j.dur);
      w.st = 'jump';
      w.bob = 0; w.jx = 0;
      w.catchAt = w.freezeAt = 0;
      w.el.classList.remove('rbs-caught');
      w.el.classList.add('rbs-ghost');
      w.el.style.zIndex = String(10 + i);
      if (w.dog) w.flip = (cursor.x < w.hx + w.x) ? -1 : 1;
    });
    game.landAt = last;
  }

  function safe(now) {
    game.state = 'safe';
    game.left = 0;
    game.still = false;
    drawClock();
    playing(false);
    say('Safe. They were just admiring the cursor.');
    sendHome(now, 'sheep');
  }

  function stop() {
    if (!game || game.state !== 'play') return;
    var now = performance.now();
    game.state = 'stop';
    restoreBar();
    say('Nobody moved. Nobody was ever moving.', 3500);
    sendHome(now, 'brisk');
    loop();
  }

  function finish() {
    var g = game;
    game = null;
    walkers.forEach(function (w) { w.reset(); });
    walkers = [];
    root.classList.remove('rbs-on', 'rbs-out', 'rbs-quake');
    if (g && g.state !== 'stop') {
      barTimer = setTimeout(function () { if (!game) restoreBar(); }, 1600);
      statusTimer = setTimeout(function () { if (!game) say(null); }, 4200);
    }
  }

  function quake(now) {
    if (REDUCED) return;
    quakeUntil = now + 480;
    root.classList.remove('rbs-quake');
    void root.offsetWidth;                                // restart the animation (once per round: cheap)
    root.classList.add('rbs-quake');
    setTimeout(function () { root.classList.remove('rbs-quake'); }, 480);
  }

  /* ------------------------------------------------------------------ motion */

  function walk(w, now, dt) {
    if (w.catchAt && now >= w.catchAt) { caught(w, now); return; }
    if (w.freezeAt && now >= w.freezeAt) { w.st = 'frozen'; w.freezeAt = 0; return; }   // mid-stride, as it was
    if (w.el.classList.contains('rb-held')) return;       // somebody is holding it: it is being watched
    var dx = cursor.x - w.hx - w.x, dy = cursor.y - w.hy - w.y, d = Math.sqrt(dx * dx + dy * dy) || 1,
        bold = 1 + Math.min(0.8, (now - game.stillAt) / 15000);  // the longer nobody looks, the bolder
    if (REDUCED) {
      if (now < w.hopAt) return;
      var hop = Math.min(d, rnd(12, 20), w.dash);
      w.x += dx / d * hop; w.y += dy / d * hop;
      w.dash -= hop;
      w.hopAt = now + hop / (w.sp * bold) * 1000;
    } else {
      w.ph += dt * w.fq * TAU * (0.8 + 0.2 * bold);
      var s = Math.sin(w.ph), step = Math.min(d, w.sp * bold * (0.2 + 1.6 * s * s) * dt);   // feet, not a conveyor belt
      w.x += dx / d * step; w.y += dy / d * step;
      w.dash -= step;
      w.r = 5 * s + 4 * dx / d;                           // a waddle, leaning into the walk
      w.bob = -2.4 * Math.abs(s);
      if (w.dog) w.flip = dx < 0 ? -1 : 1;
    }
    game.moved = true;
    if (w.gap() <= REACH) { out(now); return; }
    if (w.dash <= 0) { w.st = 'frozen'; w.bob = 0; }      // and stop dead, mid-stride, as if it had never moved
  }

  function back(w, now, dt) {
    if (now < w.go) return;
    var d = Math.sqrt(w.x * w.x + w.y * w.y);
    if (REDUCED) {
      if (now < w.hopAt) return;
      var hop = Math.max(40, d / 4);
      if (d > hop) { w.x -= w.x / d * hop; w.y -= w.y / d * hop; w.r = 0; w.hopAt = now + 140; d -= hop; }
      else d = 0;
    } else if (d > 0.6) {
      w.ph += dt * w.fq * TAU * (w.sheep ? 0.7 : 1.5);
      var s = Math.sin(w.ph), step = Math.min(d, w.spd * (0.2 + 1.6 * s * s) * dt);
      w.x -= w.x / d * step; w.y -= w.y / d * step;
      d -= step;
      w.r = w.sheep ? 2.5 * s - 6 : 6 * s - 3 * w.x / (d + 1);
      w.bob = -(w.sheep ? 1.2 : 2.8) * Math.abs(s);
      if (w.dog) w.flip = w.x > 0 ? -1 : 1;
    }
    if (d <= 0.6) {
      w.x = w.y = w.r = w.bob = w.jx = w.sq = 0;
      w.flip = 1;
      w.st = 'home';
      w.sheep = false;
      w.el.classList.remove('rbs-caught', 'rbs-ghost');
      w.el.style.zIndex = w.origZ;
    }
  }

  function caughtShake(w, now) {
    var t = (now - w.t0) / 1000;
    if (!REDUCED && t < 0.42) { w.jx = Math.sin(t * 58) * 6.5 * (1 - t / 0.42); return; }   // "no no no"
    w.jx = 0;
    if (REDUCED) {                                        // straight back to its place
      if (t < 0.5) return;
      w.x = w.y = w.r = w.bob = 0;
      w.st = 'home';
      w.el.classList.remove('rbs-caught', 'rbs-ghost');
      return;
    }
    w.st = 'back';
    w.spd = rnd(280, 420);
    w.go = now;
  }

  function jump(w, now, dt) {
    var j = w.j, t = j.dur ? (now - j.t0) / j.dur : (now >= j.t0 ? 1 : -1);
    if (t < 0) return;                                    // waiting its turn, guiltily
    if (t >= 1) {
      w.x = j.tx; w.y = j.ty; w.r = j.tr; w.bob = 0;
      w.st = 'pile';
      w.sq = REDUCED ? 0 : 0.2;
      return;
    }
    var e = t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t);
    w.x = j.fx + (j.tx - j.fx) * e;
    w.y = j.fy + (j.ty - j.fy) * e - j.h * 4 * t * (1 - t);
    w.r = j.fr + (j.tr - j.fr) * t + (w.dog ? 0 : 0);
    w.sq = t < 0.15 ? -0.12 * (t / 0.15) : -0.12 * (1 - t);   // stretched in the air
  }

  // A crowd, not a smudge: walkers that overlap too much elbow each other apart (statues are not pushed).
  function jostle(dt) {
    var list = [], i, j, a, b, dx, dy, ox, oy, k = Math.min(1, dt * 5);
    for (i = 0; i < walkers.length; i++) if (walkers[i].st === 'walk' && !walkers[i].gone) list.push(walkers[i]);
    for (i = 0; i < list.length; i++) for (j = i + 1; j < list.length; j++) {
      a = list[i]; b = list[j];
      dx = (a.hx + a.x) - (b.hx + b.x); dy = (a.hy + a.y) - (b.hy + b.y);
      ox = (a.w + b.w) * 0.32 - Math.abs(dx); oy = (a.h + b.h) * 0.3 - Math.abs(dy);
      if (ox <= 0 || oy <= 0) continue;
      if (ox / (a.w + b.w) < oy / (a.h + b.h)) { ox *= k * (dx < 0 ? -0.5 : 0.5); a.x += ox; b.x -= ox; }
      else { oy *= k * (dy < 0 ? -0.5 : 0.5); a.y += oy; b.y -= oy; }
    }
  }

  function update(w, now, dt) {
    switch (w.st) {
      case 'wait':   if (now >= w.go) { w.st = 'walk'; w.hopAt = now; } break;
      case 'walk':   walk(w, now, dt); break;
      case 'caught': caughtShake(w, now); break;
      case 'back':   back(w, now, dt); break;
      case 'jump':   jump(w, now, dt); break;
      case 'pile':   if (w.sq) { w.sq *= Math.exp(-dt * 14); if (Math.abs(w.sq) < 0.004) w.sq = 0; } break;
    }
  }

  function frame(now) {
    var dt = Math.min(0.05, Math.max(0, (now - lastT) / 1000)), i;
    lastT = now;
    if (game && now - measuredAt > 500 && now > quakeUntil && game.state === 'play') measure(now);

    if (game && game.state === 'play') {
      if (!game.still && fingers === 0 && now - lastMove >= STILL) lookAway(now);
      if (game.still) {
        if (now >= game.nextTurn) turn(now);
        game.left -= dt;
        if (game.left <= 0) { safe(now); }
      } else if (!game.said.stare && now - game.lookAt > 4000 && game.looks > 0) {
        game.said.stare = true;
        say('The clock only runs while you look away.');
      }
      if (game.state === 'play') drawClock();
    }

    for (i = 0; i < walkers.length; i++) update(walkers[i], now, dt);
    if (game && game.state === 'play' && game.still && !REDUCED) jostle(dt);

    if (game && game.state === 'play') {
      if (game.judge && now >= game.judge) verdict();
      if (game.still && !game.near && game.looks > 0) {
        for (i = 0; i < walkers.length; i++) {
          if (walkers[i].st === 'walk' && walkers[i].gap() < 90) { game.near = true; say('Don’t turn around.'); break; }
        }
      }
    }

    if (game && game.state === 'out') {
      if (!game.landed && now >= game.landAt) { game.landed = now; quake(now); }
      if (game.landed && !game.homing && now - game.landed > 1000) sendHome(now, 'after');
    }

    for (i = 0; i < walkers.length; i++) walkers[i].render();

    if (game && game.homing && walkers.every(function (w) { return w.st === 'home'; })) finish();
  }

  function busy() {
    if (game) return true;
    for (var i = 0; i < walkers.length; i++) if (walkers[i].st !== 'home') return true;
    return false;
  }

  function tick(t) {
    raf = 0;
    if (window.document !== doc) return;                  // the page re-wrote itself (an unlocked post)
    try { frame(t); } catch (e) { if (window.console) console.warn('play-statues', e); }
    if (busy()) raf = requestAnimationFrame(tick);
  }
  function loop() {
    if (!raf) { lastT = performance.now(); raf = requestAnimationFrame(tick); }
  }

  /* ------------------------------------------------------------------ input */

  function moved(x, y, force) {
    if (!force && anchor && Math.abs(x - anchor.x) + Math.abs(y - anchor.y) < 2) return;   // a twitch is not a look
    anchor = { x: x, y: y };
    cursor = { x: x, y: y };
    var now = performance.now();
    lastMove = now;
    if (game && game.state === 'play' && game.still) look(now);
  }
  function guard(fn) { return function (e) { try { fn(e); } catch (err) { if (window.console) console.warn('play-statues', err); } }; }

  doc.addEventListener('pointermove', guard(function (e) {
    if (e.pointerType !== 'touch') moved(e.clientX, e.clientY, false);
  }), { capture: true, passive: true });
  doc.addEventListener('pointerdown', guard(function (e) {
    if (e.pointerType !== 'touch') moved(e.clientX, e.clientY, true);
  }), { capture: true, passive: true });

  // Phones: a finger down is looking; they creep while no finger is down, towards where it last was.
  doc.addEventListener('touchstart', guard(function (e) {
    fingers = e.touches.length;
    var t = e.touches[0];
    if (t) moved(t.clientX, t.clientY, true);
  }), { capture: true, passive: true });
  doc.addEventListener('touchmove', guard(function (e) {
    var t = e.touches[0];
    if (t) moved(t.clientX, t.clientY, true);
  }), { capture: true, passive: true });
  function lift(e) {
    fingers = e.touches.length;
    var t = e.changedTouches && e.changedTouches[0];
    if (t) cursor = { x: t.clientX, y: t.clientY };
    lastMove = performance.now();
  }
  doc.addEventListener('touchend', guard(lift), { capture: true, passive: true });
  doc.addEventListener('touchcancel', guard(lift), { capture: true, passive: true });

  doc.addEventListener('mouseout', guard(function (e) {
    if (!e.relatedTarget && game && game.state === 'play' && !game.said.left) { game.said.left = true; say('You left the window. Bold.'); }
  }));

  function toggle() {
    if (game && game.state === 'play') stop(); else start();
  }
  btn.addEventListener('click', guard(toggle));
  if (seek) {
    seek.addEventListener('click', guard(toggle));
    seek.addEventListener('keydown', guard(function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
    }));
  }
  // Escape ends a round; only while one is on is the key ours.
  window.addEventListener('keydown', guard(function (e) {
    if (!game || game.state !== 'play' || (e.key !== 'Escape' && e.key !== 'Esc')) return;
    e.preventDefault();
    e.stopPropagation();
    stop();
  }), true);

  // A page turned, or the screen laid out again: the words on the new screen join in.
  function regroup() {
    if (!game) return;
    var now = performance.now();
    gather();
    if (game.state === 'play' && game.still) game.nextTurn = now + rnd(200, 600);   // the new screen's first ones, soon
    if (game.state === 'play' && !game.said.page) { game.said.page = true; say('Different words. Same intentions.'); }
  }
  RB.on('page', function () { try { regroup(); } catch (e) {} });
  RB.on('layout', function () { try { if (game) { gather(); } } catch (e) {} });

  RB.statues.start = function () { try { if (!game || game.state !== 'play') start(); } catch (e) {} };
  RB.statues.stop = function () { try { stop(); } catch (e) {} };
  RB.statues.state = function () { return game ? game.state : 'idle'; };
})();
