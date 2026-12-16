/* play-ghost.js — ▶ plays you.
 *
 * From the moment the page loads, the pointer is quietly written down: every move, press and release
 * (fingers too), when it left the window, which screen of the page it was on. Nothing is sent anywhere;
 * it lives in this tab for 90 seconds and is gone with the page.
 *
 * Press ▶ and the last 90 seconds come back as a ghost: a grey arrow (or a fingertip) that does it all
 * again at twice the speed, and the page believes it. The ghost's moves and presses are dispatched as
 * real PointerEvents, so the strung headlines are plucked again, the words you stretched are stretched
 * (and torn) again, and the page turns where you turned it. It never clicks: a press on a link only
 * leaves a red square where you clicked. Long pauses are skipped, and said so.
 *
 * The timeline is the recording: drag the knob and the ghost runs back and forth along your path.
 * ▶ again pauses, Escape stops. Your own pointer keeps working; if you grab something while the ghost
 * is holding a word, the ghost lets go.
 */
(function () {
  'use strict';

  var RB = window.RB, doc = document, root = doc.documentElement;
  if (!RB || !RB.bar) return;
  var bar = RB.bar;
  if (bar.hasAttribute('data-ghost')) return;                 // once per document (an unlocked post is a new one)
  bar.setAttribute('data-ghost', '');

  var player = bar.querySelector('.rb-player') || bar,
      playBtn = bar.querySelector('.rb-play'),
      seek = bar.querySelector('.rb-seek'),
      clock = bar.querySelector('.rb-clock'),
      statusEl = bar.querySelector('.rb-status');
  if (!playBtn || !seek || !clock) return;

  var REDUCED = !!RB.reduced;
  var RATE = REDUCED ? 1 : 2;           // replay speed
  var KEEP = 90000;                     // ms of you kept
  var GAP = 1100;                       // a stillness longer than this (ms, recorded) ...
  function skip(ms) { return clamp(380 + ms * 0.04, 600, 1500); }      // ... and is replayed in this long (ms)
  var IDLE_CLOCK = clock.innerHTML;     // "20:26<span> / 20:26</span>"
  var PX_M = 0.0254 / 96;               // one CSS pixel, in metres

  var now = function () { return performance.now(); };
  var clamp = RB.clamp || function (v, a, b) { return v < a ? a : v > b ? b : v; };
  function alive() { return !!bar.isConnected; }
  function pageNow() { try { return RB.pages ? RB.pages.page : 0; } catch (e) { return 0; } }

  /* ------------------------------------------------------------------ 1. record */

  var log = [];                         // {t, k: m d u l p, x, y, f: finger, c: on a control, b: in the bar, pl: on play, w: on a rubber word, p: screen}
  var watched = [];                     // [from, to]: while a replay was on screen
  var synth = false;                    // true while we dispatch our own events: they are not you
  var lastX = innerWidth / 2, lastY = innerHeight / 2;
  var realDown = false;                 // your real button / finger is down

  function rec(k, x, y, finger, target) {
    if (synth) return;
    var e = { t: now(), k: k, x: x, y: y, f: !!finger, p: pageNow() };
    if (target && target.closest) {
      try {
        e.b = !!target.closest('.rb-bar');
        e.pl = !!target.closest('.rb-play');
        e.c = !!target.closest('a, button, summary, label, input, select, textarea, [role="slider"]');
        e.w = !!target.closest('.rw');
      } catch (err) {}
    }
    log.push(e);
    lastX = x; lastY = y;
    if (log.length > 30000 || log[0].t < e.t - KEEP - 8000) trim();
  }
  function trim() {
    var cut = now() - KEEP, i = 0;
    while (i < log.length && log[i].t < cut) i++;
    if (log.length - i > 25000) i = log.length - 25000;
    if (i) log.splice(0, i);
    while (watched.length && watched[0][1] && watched[0][1] < cut) watched.shift();
  }

  var CAP = { capture: true, passive: true };
  window.addEventListener('pointermove', function (e) {
    if (synth || !e.isTrusted) return;
    if (e.pointerType !== 'touch') rec('m', e.clientX, e.clientY, false);
    // While the ghost holds a word, a real mouse passing by would take it from the ghost. Let the ghost have it.
    if (ghostDown && !realDown && e.pointerType === 'mouse' && !scrub) e.stopPropagation();
  }, CAP);
  window.addEventListener('pointerdown', function (e) {
    if (synth || !e.isTrusted) return;
    if (e.pointerType !== 'touch') { realDown = true; rec('d', e.clientX, e.clientY, false, e.target); }
    if (ghostDown) ghostLetGo(true);                 // you take over: the ghost lets go
  }, CAP);
  function realUp(e) {
    if (synth || !e.isTrusted || e.pointerType === 'touch') return;
    realDown = false;
    rec('u', e.clientX, e.clientY, false);
  }
  window.addEventListener('pointerup', realUp, CAP);
  window.addEventListener('pointercancel', realUp, CAP);
  doc.addEventListener('mouseout', function (e) {
    if (!e.relatedTarget && e.isTrusted && !synth) rec('l', e.clientX, e.clientY, false);   // left the window
  }, CAP);
  window.addEventListener('touchstart', function (e) {
    if (synth || !e.isTrusted) return;
    var t = e.touches[0];
    realDown = true;
    if (ghostDown) ghostLetGo(true);
    if (t && e.touches.length === 1) rec('d', t.clientX, t.clientY, true, e.target);
  }, CAP);
  window.addEventListener('touchmove', function (e) {
    if (synth || !e.isTrusted) return;
    var t = e.touches[0];
    if (t) rec('m', t.clientX, t.clientY, true);
  }, CAP);
  function touchUp(e) {
    if (synth || !e.isTrusted) return;
    var t = e.changedTouches[0];
    if (!e.touches.length) realDown = false;
    if (t) rec('u', t.clientX, t.clientY, true);
  }
  window.addEventListener('touchend', touchUp, CAP);
  window.addEventListener('touchcancel', touchUp, CAP);
  window.addEventListener('blur', function () { realDown = false; });
  RB.on('page', function () { rec('p', lastX, lastY, false); });     // turned by key, wheel, swipe or pager

  /* ------------------------------------------------------------------ 2. the ghost */

  var layer = null, ghost = null, tag = null, canvas = null, ctx = null, cap = null, DPR = 1;

  function makeLayer() {
    if (layer && layer.isConnected) return;
    layer = RB.el('div', 'rb-ghost-layer');
    layer.setAttribute('aria-hidden', 'true');
    if (!REDUCED) {
      canvas = RB.el('canvas', 'rb-ghost-trail');
      ctx = canvas.getContext && canvas.getContext('2d');
      if (ctx) layer.appendChild(canvas); else canvas = null;
    }
    ghost = RB.el('div', 'rb-ghost');
    var body = RB.el('div', 'rb-ghost-body');
    body.innerHTML =
      '<svg viewBox="-1 -1 14 21" width="17" height="25"><path d="M0 0V16.6L3.9 12.9 6.6 19.1 9.2 18 6.6 11.9H12Z"/></svg>' +
      '<i class="rb-ghost-tip"></i>';
    tag = RB.el('span', 'rb-ghost-tag');
    body.appendChild(tag);
    ghost.appendChild(body);
    layer.appendChild(ghost);
    doc.body.appendChild(layer);
    sizeCanvas();
  }
  function sizeCanvas() {
    if (!canvas) return;
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(innerWidth * DPR);
    canvas.height = Math.round(innerHeight * DPR);
    canvas.style.width = innerWidth + 'px';
    canvas.style.height = innerHeight + 'px';
  }
  window.addEventListener('resize', function () { if (layer) { sizeCanvas(); trail.length = 0; } });

  function ring(x, y, kind, label) {
    if (!layer) return;
    var r = RB.el('div', 'rb-ghost-ring' + (kind ? ' rb-' + kind : ''));
    r.style.left = Math.round(x) + 'px';
    r.style.top = Math.round(y) + 'px';
    r.appendChild(RB.el('i'));
    if (label) r.appendChild(RB.el('b', '', label));
    layer.appendChild(r);
    setTimeout(function () { if (r.parentNode) r.parentNode.removeChild(r); }, label ? 1300 : 700);
  }

  /* One short line at a time: in the bar, or (on a phone, where the bar has no room) over it. */
  var sayTimer = 0;
  function say(text, ms) {
    clearTimeout(sayTimer);
    try { RB.status('play', text || null); } catch (e) {}
    var hidden = !statusEl || !statusEl.offsetWidth;
    if (text && hidden) {
      if (!cap || !cap.isConnected) { cap = RB.el('p', 'rb-ghost-say'); cap.setAttribute('aria-hidden', 'true'); doc.body.appendChild(cap); }
      cap.textContent = text;
    } else if (cap) { if (cap.parentNode) cap.parentNode.removeChild(cap); cap = null; }
    if (text && ms) sayTimer = setTimeout(function () { say(null); }, ms);
  }

  /* ------------------------------------------------------------------ 3. play */

  var state = 'idle';                   // idle | play | pause | end
  var ev = [], R = 0, endR = 0, cur = 1, t0 = 0, t1 = 0, stats = null;
  var gx = 0, gy = 0, shown = false, lifted = false, fingerMode = false;
  var ghostDown = false, ghostTurned = false, startPage = 0;
  var raf = 0, lastTs = 0, trail = [], watchStart = 0, scrub = null, lastSec = -1, lastAge = -1, said = {};
  var gapLines = ['hesitation', 'reading, presumably', 'thinking about it', 'nothing'], gapN = 0;

  /* Take the last 90 s of the log and lay it out on the replay's own clock: recorded time / RATE, except
     that any stillness longer than GAP takes SKIP. Returns false when there is nothing worth a replay. */
  function build() {
    var end = now(), list = log.filter(function (e) { return e.t >= end - KEEP; });
    var moves = 0, dist = 0, presses = 0, fingers = 0, prev = null, i, e, j;
    for (i = 0; i < list.length; i++) {
      e = list[i];
      if (e.k === 'm') {
        moves++;
        if (prev && prev.k !== 'l' && !(e.f && prev.k === 'u')) dist += Math.sqrt((e.x - prev.x) * (e.x - prev.x) + (e.y - prev.y) * (e.y - prev.y));
      }
      if (e.k === 'd' && !e.b) presses++;
      if (e.f) fingers++;
      if (e.k !== 'p') prev = e;
    }
    var span = list.length ? list[list.length - 1].t - list[0].t : 0;
    if (span < 1000 || (moves < 8 && presses < 2) || (dist < 40 && presses < 2)) return false;

    ev = list.map(function (e) { var c = {}; for (var k in e) c[k] = e[k]; return c; });
    var r = 0;
    ev[0].r = 0;
    for (i = 1; i < ev.length; i++) {
      var dt = ev[i].t - ev[i - 1].t;
      if (dt > GAP) { ev[i].gap = dt; ev[i - 1].still = dt; ev[i - 1].away = ev[i - 1].k === 'l'; ev[i - 1].watching = overlapsWatch(ev[i - 1].t, ev[i].t); r += skip(dt); }
      else r += dt / RATE;
      ev[i].r = r;
    }
    // a press that goes nowhere is a click; one that travels is a drag
    for (i = 0; i < ev.length; i++) {
      if (ev[i].k !== 'd') continue;
      var far = 0;
      for (j = i + 1; j < ev.length && ev[j].k !== 'u' && ev[j].k !== 'd'; j++) far = Math.max(far, Math.abs(ev[j].x - ev[i].x) + Math.abs(ev[j].y - ev[i].y));
      ev[i].drag = far > 8;
    }
    // only the last press on ▶ started this replay; earlier ones were other replays (or nothing to replay)
    for (i = ev.length - 1; i >= 0; i--) if (ev[i].k === 'd' && ev[i].pl) { ev[i].fin = ev.length - i < 12; break; }
    t0 = ev[0].t; t1 = ev[ev.length - 1].t; endR = r;
    stats = { s: Math.max(1, Math.round((t1 - t0) / 1000)), m: dist * PX_M, clicks: presses, finger: fingers > ev.length / 2 };
    fingerMode = stats.finger;
    return true;
  }
  function overlapsWatch(a, b) {
    for (var i = 0; i < watched.length; i++) {
      var w0 = watched[i][0], w1 = watched[i][1] || now();
      if (w0 >= a - 50 && w0 < a + 600) return true;                                   // it began with ▶
      if (w0 < b && w1 > a && Math.min(b, w1) - Math.max(a, w0) > (b - a) / 2) return true;
    }
    return false;
  }

  function start(paused) {
    if (!build()) {
      say(statusEl && statusEl.offsetWidth ? 'Nothing to replay. Do something first.' : 'Nothing to replay yet.', 3200);
      nudge();
      return false;
    }
    makeLayer();
    state = paused ? 'pause' : 'play';
    R = 0; cur = 0; said = {}; gapN = 0; ghostDown = false; ghostDownOnPlay = false; ghostTurned = false; trail.length = 0;
    startPage = pageNow();
    watchStart = now();
    watched.push([watchStart, 0]);
    player.classList.add('rb-ghosting');
    ghost.classList.toggle('rb-finger', fingerMode);
    ghost.classList.remove('rb-gone', 'rb-down');
    lastSec = lastAge = -1;
    setPos(0, true);
    setPlaying(!paused);
    if (!paused) say('Replaying the last ' + stats.s + ' s of you' + (RATE > 1 ? ', at ' + RATE + '\u00d7.' : '.'), 2600);
    wake();
    return true;
  }

  function setPlaying(on) {
    player.classList.toggle('rb-playing', on);
    playBtn.setAttribute('aria-label', on ? 'Pause' : 'Play');
  }

  // "nothing to replay": the knob gives a small shrug
  function nudge() {
    if (REDUCED) return;
    player.classList.remove('rb-ghost-shrug');
    void player.offsetWidth;
    player.classList.add('rb-ghost-shrug');
    setTimeout(function () { player.classList.remove('rb-ghost-shrug'); }, 500);
  }

  /* Back to an ordinary idle player, exactly. */
  function stop(keepWords) {
    if (state === 'idle') return;
    ghostLetGo(false);
    leave();
    if (ghostTurned && RB.pages && pageNow() !== startPage) turn(startPage);
    closeWatch();
    state = 'idle';
    scrub = null;
    setPlaying(false);
    player.classList.remove('rb-ghosting', 'rb-seeking');
    seek.style.removeProperty('--rb-at');
    if (!seek.getAttribute('style')) seek.removeAttribute('style');
    seek.setAttribute('aria-valuenow', '100');
    seek.removeAttribute('aria-valuetext');
    clock.innerHTML = IDLE_CLOCK;
    if (!keepWords) say(null);
    if (layer && layer.parentNode) layer.parentNode.removeChild(layer);
    layer = ghost = tag = canvas = ctx = null;
    trail.length = 0;
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
  }
  function closeWatch() { var w = watched[watched.length - 1]; if (w && !w[1]) w[1] = now(); }

  /* The end: the ghost presses ▶ (that is how this started), fades, and the bar is a stopped player again. */
  function finish() {
    if (state === 'end') return;
    ghostLetGo(false);
    state = 'end';
    setPlaying(false);
    closeWatch();
    if (ghost) ghost.classList.add('rb-gone');
    var s = stats, dev = s.finger ? 'finger' : 'mouse';
    var m = s.m >= 1 ? (Math.round(s.m * 10) / 10) + ' m' : Math.max(1, Math.round(s.m * 100)) + ' cm';
    var n = s.finger ? 'tap' : 'click';
    var c = s.clicks === 0 ? 'not one ' + n + '. Just looking.' : s.clicks === 1 ? 'one ' + n + '.' :
            s.clicks <= 4 ? s.clicks + ' ' + n + 's. Fewer than expected.' : s.clicks >= 15 ? s.clicks + ' ' + n + 's. Busy.' : s.clicks + ' ' + n + 's.';
    setTimeout(function () {
      if (state !== 'end') return;
      var keep = 'That was you. ' + s.s + ' s, ' + m + ' of ' + dev + ', ' + c;
      stop(true);
      say(keep, 6500);
    }, REDUCED ? 500 : 1000);
  }

  /* ---------- the clock of the recording */

  function idxR(r) {                    // first index whose r is > r (1..n)
    var lo = 1, hi = ev.length;
    while (lo < hi) { var mid = (lo + hi) >> 1; if (ev[mid].r > r) hi = mid; else lo = mid + 1; }
    return lo;
  }
  function tOf(r) {
    var i = Math.min(idxR(r), ev.length - 1), a = ev[i - 1] || ev[0], b = ev[i];
    var f = b.r > a.r ? clamp((r - a.r) / (b.r - a.r), 0, 1) : 1;
    return a.t + (b.t - a.t) * f;
  }
  function rOf(t) {
    var lo = 1, hi = ev.length;
    while (lo < hi) { var mid = (lo + hi) >> 1; if (ev[mid].t > t) hi = mid; else lo = mid + 1; }
    var i = Math.min(lo, ev.length - 1), a = ev[i - 1] || ev[0], b = ev[i];
    var f = b.t > a.t ? clamp((t - a.t) / (b.t - a.t), 0, 1) : 1;
    return a.r + (b.r - a.r) * f;
  }
  function mss(ms) { var s = Math.max(0, Math.floor(ms / 1000)); return Math.floor(s / 60) + ':' + (s % 60 < 10 ? '0' : '') + (s % 60); }

  function showClock() {
    var t = tOf(R), f = t1 > t0 ? (t - t0) / (t1 - t0) : 1, sec = Math.floor((t - t0) / 1000);
    seek.style.setProperty('--rb-at', (clamp(f, 0, 1) * 100).toFixed(2) + '%');
    if (sec !== lastSec) {
      lastSec = sec;
      clock.innerHTML = mss(t - t0) + '<span> / ' + mss(t1 - t0) + '</span>';
      seek.setAttribute('aria-valuenow', String(Math.round(f * 100)));
      seek.setAttribute('aria-valuetext', mss(t - t0) + ' of ' + mss(t1 - t0));
    }
    var age = Math.round((now() - t) / 1000);
    if (age !== lastAge && tag && !ghostDownOnPlay) { lastAge = age; tag.textContent = 'you, ' + (age < 60 ? age + ' s' : Math.floor(age / 60) + ' min') + ' ago'; }
  }
  var ghostDownOnPlay = false;

  /* ---------- where the ghost is at replay time R */

  function posAt(r) {
    var i = Math.min(idxR(r), ev.length - 1), a = ev[i - 1] || ev[0], b = ev[i];
    var f = b.r > a.r ? clamp((r - a.r) / (b.r - a.r), 0, 1) : 1;
    if (a.k === 'l') return { x: b.x, y: b.y, hide: true, lift: false };
    if (b.k === 'p') return { x: a.x, y: a.y, hide: false, lift: a.f && a.k === 'u' };
    // a long stillness: it stays put, then moves on at the end of the skip
    if (b.gap) f = clamp((f - 0.7) / 0.3, 0, 1);
    var lift = a.f && (a.k === 'u' || (b.k === 'd' && a.k !== 'm'));
    return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, hide: false, lift: lift };
  }

  function setPos(r, jump) {
    var p = posAt(r);
    gx = p.x; gy = p.y; lifted = p.lift;
    shown = !p.hide;
    if (jump) trail.push(null);
    if (!p.hide && !REDUCED && !(fingerMode && lifted)) trail.push({ x: gx, y: gy, t: now() });
    draw();
    return p;
  }

  function draw() {
    if (!ghost) return;
    ghost.style.transform = 'translate3d(' + gx.toFixed(1) + 'px,' + gy.toFixed(1) + 'px,0)';
    ghost.classList.toggle('rb-on', shown);
    ghost.classList.toggle('rb-lift', !!(fingerMode && lifted));
    ghost.classList.toggle('rb-west', gx > innerWidth - 150);         // the label goes where there is room
    ghost.classList.toggle('rb-north', gy > innerHeight - 70);
  }

  function drawTrail() {
    if (!ctx) return false;
    var c = ctx, t = now(), life = 420;
    while (trail.length && (trail[0] === null || t - trail[0].t > life)) trail.shift();
    c.setTransform(DPR, 0, 0, DPR, 0, 0);
    c.clearRect(0, 0, innerWidth, innerHeight);
    if (trail.length < 2) return trail.length > 0;
    c.lineCap = 'butt';
    c.lineWidth = fingerMode ? 9 : 2;
    for (var i = 1; i < trail.length; i++) {
      var a = trail[i - 1], b = trail[i];
      if (!a || !b) continue;
      c.strokeStyle = 'rgba(10,10,10,' + ((1 - (t - b.t) / life) * (fingerMode ? 0.08 : 0.22)).toFixed(3) + ')';
      c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke();
    }
    return true;
  }

  /* ---------- the page believes it */

  function fire(type, x, y, buttons, target) {
    if (!alive()) return;
    var ev2;
    try {
      ev2 = new PointerEvent(type, {
        bubbles: type !== 'pointerleave', cancelable: true, composed: true, view: window,
        clientX: x, clientY: y, screenX: x, screenY: y,
        pointerId: 31, pointerType: 'mouse', isPrimary: true,
        button: type === 'pointermove' || type === 'pointerleave' ? -1 : 0, buttons: buttons,
        pressure: buttons ? 0.5 : 0, width: 1, height: 1
      });
    } catch (e) { return; }
    synth = true;
    try { (target || doc).dispatchEvent(ev2); } catch (e) {} finally { synth = false; }
  }
  function under(x, y) {
    var t = null;
    try { t = doc.elementFromPoint(clamp(x, 0, innerWidth - 1), clamp(y, 0, innerHeight - 1)); } catch (e) {}
    return t || doc.documentElement;
  }
  var sentX = -1, sentY = -1;
  function moveTo(x, y) {
    if (realDown && !scrub) return;                // you are holding something: the ghost keeps its hands off
    if (fingerMode && !ghostDown) return;          // a lifted finger touches nothing
    if (Math.abs(x - sentX) < 0.5 && Math.abs(y - sentY) < 0.5) return;
    sentX = x; sentY = y;
    fire('pointermove', x, y, ghostDown ? 1 : 0, under(x, y));
  }
  function ghostLetGo(byYou) {
    if (!ghostDown) return;
    ghostDown = false;
    if (ghost) ghost.classList.remove('rb-down');
    fire('pointerup', gx, gy, 0, byYou ? window : under(gx, gy));
    if (byYou && state === 'play' && !said.grab) { said.grab = 1; say('You took it from yourself.', 2200); }
  }
  // strings.js forgets a pointer that leaves the page
  function leave() { sentX = sentY = -1; fire('pointerleave', -1, -1, 0, doc.documentElement); }
  function turn(p) {
    if (!RB.pages || p === pageNow()) return;
    synth = true;
    try { RB.pages.go(p); } catch (e) {} finally { synth = false; }
  }

  /* One recorded event, as replay time passes it. */
  function happen(e) {
    if (e.p !== pageNow() && RB.pages) {
      turn(e.p); ghostTurned = true;
      if (!said.turn && e.k === 'p') { said.turn = 1; say('You turned the page here.', 2000); }
    }
    if (e.still && e.still > 2400) {                // said as the stillness begins
      var s = Math.round(e.still / 1000) + ' s';
      say(e.watching ? 'Skipping ' + s + ' of you watching yourself.' :
          e.away ? 'Skipping ' + s + '. You were elsewhere.' :
          'Skipping ' + s + ' of ' + gapLines[gapN++ % gapLines.length] + '.', 1800);
    }
    if (e.k === 'l') { ghostLetGo(false); leave(); return; }
    if (e.k === 'd') {
      gx = e.x; gy = e.y; draw();
      if (e.pl) {                                 // this is where you pressed play
        ring(e.x, e.y, 'click', e.fin ? '' : 'play');
        playBtn.classList.add('rb-ghost-hit');
        setTimeout(function () { playBtn.classList.remove('rb-ghost-hit'); }, 220);
        if (e.fin) {
          ghostDownOnPlay = true;
          if (tag) tag.textContent = 'you, pressing play';
          say('\u2026and then you pressed play.', 2400);
        }
        return;
      }
      if (e.b) { ring(e.x, e.y, 'click'); return; }
      if (e.c && !e.drag && !e.w) {               // a click on a link or button: it only shows
        ring(e.x, e.y, 'click', 'click');
        if (!said.click) { said.click = 1; say('Ghosts can\u2019t click. It\u2019s a whole thing.', 2200); }
        return;
      }
      if (e.c && !e.drag) { ring(e.x, e.y, 'click', 'click'); return; }
      ring(e.x, e.y, '');
      if (realDown || (RB.grabbing && RB.grabbing())) return;      // your hands are full: the ghost waits its turn
      moveTo(e.x, e.y);
      fire('pointerdown', e.x, e.y, 1, under(e.x, e.y));
      ghostDown = true;
      if (ghost) ghost.classList.add('rb-down');
      if (e.w && e.drag && !said.word) { said.word = 1; say('This again.', 1600); }
      return;
    }
    if (e.k === 'u') { gx = e.x; gy = e.y; moveTo(e.x, e.y); ghostLetGo(false); if (e.f) leave(); }
  }

  /* ---------- the loop */

  function wake() { if (!raf) { lastTs = now(); raf = requestAnimationFrame(frame); } }
  function frame(ts) {
    raf = 0;
    try {
      if (!alive()) return;
      var dt = clamp(ts - lastTs, 0, 100);
      lastTs = ts;
      if (state === 'play' && !scrub) {
        R += dt;
        var last = Math.min(R, endR);
        while (cur < ev.length && ev[cur].r <= last) { happen(ev[cur]); cur++; if (state !== 'play') break; }
        if (state === 'play') {
          var p = setPos(Math.min(R, endR));
          if (!p.hide) moveTo(gx, gy);
          showClock();
          if (R >= endR) finish();
        }
      }
      var trailing = drawTrail();
      if (state === 'play' || (trailing && state !== 'idle')) raf = requestAnimationFrame(frame);
    } catch (e) {
      if (window.console) console.warn('play-ghost', e);
      try { stop(); } catch (e2) {}
    }
  }

  /* ------------------------------------------------------------------ 4. controls */

  playBtn.addEventListener('click', function (e) {
    try {
      if (state === 'idle' || state === 'end') { if (state === 'end') stop(); start(false); }
      else if (state === 'play') { state = 'pause'; setPlaying(false); ghostLetGo(false); say('Paused. The ghost waits.', 1800); }
      else if (state === 'pause') {
        if (R >= endR) { stop(); start(false); return; }
        state = 'play'; setPlaying(true); say(null); wake();
      }
    } catch (err) { if (window.console) console.warn('play-ghost', err); }
  });

  window.addEventListener('keydown', function (e) {
    if (state === 'idle' || e.key !== 'Escape') return;
    if (doc.querySelector('.lightbox:not([hidden])')) return;            // the lightbox closes first
    e.preventDefault(); e.stopPropagation();
    stop();
  }, true);

  /* The timeline is the recording. Drag the knob: the ghost runs along your path, pressing nothing. */
  var box = null;
  function scrubTo(clientX) {
    var f = clamp((clientX - box.left) / Math.max(1, box.width), 0, 1);
    seekR(rOf(t0 + f * (t1 - t0)));
  }
  function seekR(r) {
    ghostLetGo(false);
    if (ghostDownOnPlay) { ghostDownOnPlay = false; lastAge = -1; }
    R = clamp(r, 0, endR);
    cur = idxR(R);
    var i = Math.min(cur, ev.length) - 1, e = ev[Math.max(0, i)];
    if (e && e.p !== pageNow()) { turn(e.p); ghostTurned = true; }
    var p = setPos(R, true);
    if (!p.hide && !fingerMode) moveTo(gx, gy);
    showClock();
    wake();
  }
  seek.addEventListener('pointerdown', function (e) {
    if (!e.isTrusted || e.button !== 0) return;
    try {
      var fromIdle = state === 'idle' || state === 'end';
      if (fromIdle) { if (state === 'end') stop(); if (!start(true)) return; }
      scrub = { resume: fromIdle || state === 'play', id: e.pointerId, idle: fromIdle };
      box = seek.getBoundingClientRect();
      player.classList.add('rb-seeking');
      try { seek.setPointerCapture(e.pointerId); } catch (err) {}
      scrubTo(e.clientX);
      if (fromIdle && !said.scrub) { said.scrub = 1; say('That\u2019s you. Rewound.', 2200); }
      e.preventDefault();
    } catch (err) { if (window.console) console.warn('play-ghost', err); }
  });
  seek.addEventListener('pointermove', function (e) {
    if (!scrub || e.pointerId !== scrub.id) return;
    e.stopPropagation();                          // the ghost is the pointer the page should follow now
    scrubTo(e.clientX);
  });
  function scrubEnd(e) {
    if (!scrub || e.pointerId !== scrub.id) return;
    var s = scrub;
    scrub = null;
    player.classList.remove('rb-seeking');
    if (state === 'idle') return;
    if (R >= endR - 1) { if (s.idle) stop(); else { state = 'pause'; setPlaying(false); } return; }
    if (s.resume) { state = 'play'; setPlaying(true); wake(); }
  }
  seek.addEventListener('pointerup', scrubEnd);
  seek.addEventListener('pointercancel', scrubEnd);
  seek.addEventListener('lostpointercapture', scrubEnd);

  seek.addEventListener('keydown', function (e) {
    var k = e.key, step = clamp((t1 - t0) / 8, 1000, 5000);
    if (k !== 'ArrowLeft' && k !== 'ArrowRight' && k !== 'Home' && k !== 'End' && k !== 'PageUp' && k !== 'PageDown') return;
    e.preventDefault();
    try {
      if (state === 'idle' || state === 'end') {
        if (k === 'ArrowRight' || k === 'End' || k === 'PageDown') return;    // already at the end
        if (state === 'end') stop();
        if (!start(true)) return;
        R = endR;
      }
      var t = tOf(R);
      if (k === 'ArrowLeft' || k === 'PageUp') t -= step * (k === 'PageUp' ? 3 : 1);
      else if (k === 'ArrowRight' || k === 'PageDown') t += step * (k === 'PageDown' ? 3 : 1);
      else if (k === 'Home') t = t0;
      else t = t1;
      seekR(rOf(clamp(t, t0, t1)));
      if (state === 'pause' && !said.keys) { said.keys = 1; say('Rewound to ' + mss(tOf(R) - t0) + '. \u25b6 plays you.', 2600); }
    } catch (err) { if (window.console) console.warn('play-ghost', err); }
  });
})();
