/* bonsai.js — a second tree for the home page: a bonsai in the bottom right corner, planted in 2018, that keeps
 * the year (bonsai/seasons.js: the leaves come and go, the wood grows a little taller every summer). Over the site's
 * tree and the bonsai stand in the same place, the bottom right corner, one at a time.
 * home.njk loads this file.
 *
 * The switch: the root of the tree, "crappy-action-figure.org/" (plain, as before; it can be
 * pressed), is the seed. Click it and the bonsai grows where the tree was, all its years in two seconds, from a stick
 * in the pot to today, and the rest of the tree (the root too) gives it room. Or, above the sort, "b-tree": the site's tree is a balanced tree (every page as deep as the others, as in a
 * B-tree), the bonsai a bonsai tree. Click it and it is the bonsai, and the word types itself out to "bonsai tree";
 * again and it is the site's tree, "balanced tree". "b-tree" again whenever you come back (a reload,
 * another page or another tab and back) till the first click: after that it says which tree it is. It stays where it is while the bonsai is shown, the bonsai under it.
 *
 * The days: the seed went in on START, and the tree of any day is the same for everyone (a fixed seed); a later day
 * has all the wood of an earlier one. It went in at the start of 2018, and grows slowly (seasons.js: SLOW).
 *
 * Another day: under the bonsai a line, its track the days from START to today, a tick at every new year, and the date
 * it shows. Drag it back (or take it by the keys) and the bonsai is as it was that day, every year leafing out and
 * bare again on the way; click the date and it is today again.
 *
 * Review: ?days=N its age in days (instead of today's), ?date=YYYY-MM-DD the day it is, ?view=bonsai to open on the bonsai.
 *
 * The tree is one call, BONSAI.grow(function (b) { … }), with
 *   b.box                  the element it draws in (the bonsai's box but for the line of days at its foot)
 *   b.fit(fn)              fn(w, h) now and whenever the box changes size or is shown; CSS px
 *   b.canvas()             a canvas over the whole box, kept at its size: { cv, g, w, h, k } (k: device px a CSS px;
 *                          g is scaled by k, so draw in CSS px). Read w, h, k anew in each frame.
 *   b.loop(fn, fps)        fn(t, wind) fps times a second (default 12: stop-motion, hard steps), only while the bonsai is
 *                          on the page, not under the snake, the tab not hidden. t: seconds. With reduced motion once,
 *                          with t = 0, wind 0, at every fit.
 *   b.wind(t)              the wind at time t, about -1 … 1 (+: blowing to the right): a breeze that comes and goes,
 *                          a gust now and then, and the pointer: sweep it across the bonsai and it blows that way.
 *   b.gale(k)              how strong the breeze and the gusts are (1 as they come; the day's wind, say)
 *   b.sky(day) b.skied(fn) Taipei's weather that day, from Open-Meteo (no key): { rain: mm, low: °C (the day's
 *                          lowest), wind: km/h (the day's strongest) }, and for today (the real one) also now: { rain:
 *                          mm in the last quarter hour, temp: °C, wind: km/h }. null until it comes, or if it never
 *                          does (then keep a weather of your own); fn() whenever it comes or is fresher. It is asked
 *                          for the first time the bonsai is shown, and kept for the day (today's sky for 20 minutes).
 *   b.days b.today b.start its age today in days (whole), today and the day it was planted (Dates, local midnight)
 *   b.growing()            is it growing up in two seconds (the switch): no weather then; at the end b.travel's fn
 *                          is called once more with today
 *   b.at() b.travel(fn)    the day it is shown at (0 … b.days; b.days unless the line was dragged back), and fn(day)
 *                          whenever that changes: draw the tree as it was on that day
 *   b.date(day)            that day as a Date (local midnight); b.iso(day) as 'YYYY-MM-DD'; b.day('YYYY-MM-DD…') the
 *                          day of a date (may be < 0 or > b.days)
 *   b.seed b.rand(seed)    the fixed seed, and a seeded random number generator (mulberry32): rand() → [0, 1)
 *   b.posts                the public posts, oldest first: { title, date: 'YYYY-MM-DD', category, type, url }
 *   b.entries              the rows of the site's tree: { title, url, dir, modified: 'YYYY-MM-DD…' or '', external }
 *   b.reduced b.coarse     prefers-reduced-motion; a touch device
 *   b.corner()             is the box in the bottom right corner (a computer): then stand the tree in its corner, where
 *                          the site's tree stands, its right edge on the box's; on a phone in the middle
 *   b.shown() b.snaking()  is the bonsai on the page now; is the snake's game on
 */
(function () {
  'use strict';
  var START = [2018, 1, 1], SEED = 20221221;                // planted at the start of 2018 (the seed: its shape)
  var doc = document, root = doc.documentElement, $ = function (s) { return doc.querySelector(s); };
  function el(tag, cls, kids) {
    var n = doc.createElement(tag); if (cls) n.className = cls; if (tag === 'button') n.type = 'button';
    [].concat(kids == null ? [] : kids).forEach(function (k) { if (k != null) n.appendChild(k.nodeType ? k : doc.createTextNode(k)); }); return n;
  }
  function q(k) { var m = new RegExp('[?&]' + k + '=([^&]*)').exec(location.search); return m ? decodeURIComponent(m[1]) : null; }
  function rand(a) { a = a >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function hash(i) { return rand(i * 7919 + 17)(); }

  var tree = $('.tree'), main = $('main'), foot = $('footer'); if (!tree || !main) return;
  var name = 'seasons';
  var midnight = function (y, m, d) { return new Date(y, m - 1, d); };
  var dq = /^(\d{4})-(\d\d)-(\d\d)$/.exec(q('date') || ''), now = new Date();
  var today = dq ? midnight(+dq[1], +dq[2], +dq[3]) : midnight(now.getFullYear(), now.getMonth() + 1, now.getDate());
  var start = midnight(START[0], START[1], START[2]);
  var days = q('days') != null && /^\d+$/.test(q('days')) ? +q('days') : Math.max(0, Math.round((today - start) / 864e5));

  var box = el('div', 'bonsai bonsai-' + name), stage = el('div', 'stage');
  stage.setAttribute('role', 'img'); stage.setAttribute('aria-label', 'A bonsai, ' + days + ' days old: it grows a little every day.');
  main.insertBefore(box, tree.nextSibling); box.appendChild(stage);

  // the line of days at its foot: drag it back to see the bonsai as it was; the date is today's until you do
  var iso = function (d) { var t = dateOf(d); return t.getFullYear() + '-' + ('0' + (t.getMonth() + 1)).slice(-2) + '-' + ('0' + t.getDate()).slice(-2); };
  function dateOf(d) { return new Date(start.getFullYear(), start.getMonth(), start.getDate() + d); }
  var at = days, travels = [], pend = 0;
  var range = el('input'), track = el('span', 'track', range), stamp = el('button', 'date', iso(days)), when = el('div', 'when', [track, stamp]);
  for (var y = start.getFullYear() + 1, d1; (d1 = Math.round((midnight(y, 1, 1) - start) / 864e5)) < days; y++) {     // a tick at each new year
    var tick = el('i'); tick.style.left = 'calc(2.5px + (100% - 5px) * ' + (d1 / days).toFixed(5) + ')'; tick.title = String(y); track.appendChild(tick);
  }
  range.type = 'range'; range.min = 0; range.max = days; range.step = 1; range.value = days; range.setAttribute('aria-label', 'The bonsai on another day');
  stamp.title = 'today'; box.appendChild(when);
  function go(d) {
    d = Math.max(0, Math.min(days, d | 0)); if (+range.value !== d) range.value = d;
    stamp.textContent = iso(d); stamp.classList.toggle('away', d !== days); range.setAttribute('aria-valuetext', iso(d));
    if (d === at) return; at = d;
    if (!pend) pend = requestAnimationFrame(function () { pend = 0; travels.forEach(function (fn) { fn(at); }); });
  }
  range.addEventListener('input', function () { go(+range.value); });
  stamp.addEventListener('click', function () { go(days); });
  // the switch: what stays on the page while the bonsai is shown (the root; the rest of the tree keeps its place,
  // unseen), and what is pressed
  var on = false, fits = [], loops = [], keep = null, pressed = [], lapse = 0, growing = false;
  function show(b, grow) {
    on = b; root.classList.toggle('bonsai-on', b);
    pressed.forEach(function (p) { p[0].setAttribute('aria-pressed', String(p[1] === b)); });
    cancelAnimationFrame(lapse); growing = false;
    if (grow) seen = true;
    if (seen) retitle(b ? 'bonsai tree' : 'balanced tree', !grow);
    if (b) { place(); ask(); if (grow && !reduced) growUp(); }
  }
  function growUp() {                                      // all its years in two seconds, from the stick in the pot
    var t1 = performance.now(), T = 2200; go(0);
    growing = true;                                        // (no weather on the way: only the growing)
    (function step() {
      var u = Math.min(1, (performance.now() - t1) / T); go(Math.round(days * (1 - Math.pow(1 - u, 2))));
      if (u < 1) lapse = requestAnimationFrame(step);
      else lapse = requestAnimationFrame(function () { growing = false; travels.forEach(function (fn) { fn(at); }); });   // today, and its weather
    })();
  }
  keep = tree.querySelector('.root'); keep.classList.add('seed'); keep.tabIndex = 0; keep.setAttribute('role', 'button');
  keep.title = 'a bonsai'; pressed = [[keep, true]];
  keep.addEventListener('click', function () { show(!on, true); });
  keep.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(!on, true); } });
  var seen = false;                                        // till the first click on this page: "b-tree"
  var btree = el('button', null, 'b-tree'), view = el('p', 'view keep', btree), typing = 0;
  tree.insertBefore(view, tree.firstChild); pressed.push([btree, true]);
  btree.addEventListener('click', function () { show(!on, true); });
  function again() { seen = false; clearTimeout(typing); btree.textContent = 'b-tree'; }   // back on the page: b-tree again
  addEventListener('pageshow', function (e) { if (e.persisted) again(); });           // (back from another page, kept)
  doc.addEventListener('visibilitychange', function () { if (doc.hidden) again(); }); // (back from another tab)
  function retitle(to, now) {                              // the word types itself into the other: back to what they
    clearTimeout(typing);                                  // share, then on, a letter at a time
    if (now || reduced) { btree.textContent = to; return; }
    (function key() {
      var cur = btree.textContent, p = 0, s = 0;
      while (p < cur.length && p < to.length && cur[p] === to[p]) p++;
      while (s < cur.length - p && s < to.length - p && cur[cur.length - 1 - s] === to[to.length - 1 - s]) s++;
      var mid = cur.slice(p, cur.length - s), want = to.slice(p, to.length - s);
      if (cur === to) return;
      btree.textContent = want.indexOf(mid) === 0 ? cur.slice(0, p) + want.slice(0, mid.length + 1) + cur.slice(cur.length - s)
        : cur.slice(0, p) + mid.slice(0, -1) + cur.slice(cur.length - s);
      typing = setTimeout(key, 55);
    })();
  }

  // where the box is: on a computer the bottom right corner, from under "b-tree" down to the foot of the tree, in the
  // corner, clear of the small print; on a phone in the column, where the tree was
  var wide = matchMedia('(min-width: 900px) and (min-height: 540px)'), W = 0, H = 0;
  function place() {
    if (!on) return;
    if (wide.matches) {
      var m = parseFloat(getComputedStyle(main).paddingLeft) || 16, f = foot ? foot.getBoundingClientRect() : { right: innerWidth / 2 };
      var left = Math.round(Math.max(f.right + 24, innerWidth * 0.6)), top = Math.round(view.getBoundingClientRect().bottom + 6);
      var bottom = Math.round(tree.getBoundingClientRect().bottom);
      box.style.left = left + 'px'; box.style.top = top + 'px';
      box.style.width = Math.max(120, Math.round(innerWidth - m - left)) + 'px'; box.style.height = Math.max(120, bottom - top) + 'px';
    } else box.style.left = box.style.top = box.style.width = box.style.height = '';
    var w = stage.clientWidth, h = stage.clientHeight;
    if (w === W && h === H) return; W = w; H = h;
    fits.forEach(function (fn) { fn(W, H); });
    if (reduced) loops.forEach(function (l) { l.fn(0, 0); });
  }
  addEventListener('resize', function () { W = H = 0; place(); });

  // the wind: a breeze (three slow waves), a gust now and then (one every 9 s window, at a time of its own), the pointer
  var breeze = 0, bt = 0, last = null, gale = 1;
  function wind(t) {
    var w = 0.18 + 0.32 * Math.sin(t * 0.37) + 0.18 * Math.sin(t * 0.91 + 1.7) + 0.08 * Math.sin(t * 2.3 + 0.4);
    var k = Math.floor(t / 9), u = t - k * 9, at = 1 + hash(k) * 4, s = (hash(k + 999) - 0.25) * 1.3;
    w += s * (u < at ? 0 : u < at + 0.8 ? (u - at) / 0.8 : Math.exp(-(u - at - 0.8) / 1.6)); w *= gale;
    var p = performance.now() / 1000; w += breeze * Math.pow(0.5, (p - bt) / 0.6);
    return Math.max(-1.8, Math.min(1.8, w));
  }
  addEventListener('pointermove', function (e) {
    var p = performance.now() / 1000;
    if (on && last && p - last.t < 0.2) {
      var r = stage.getBoundingClientRect();
      if (e.clientX > r.left - 80 && e.clientX < r.right + 80 && e.clientY > r.top - 80 && e.clientY < r.bottom + 80) {
        var v = (e.clientX - last.x) / Math.max(0.008, p - last.t), was = breeze * Math.pow(0.5, (p - bt) / 0.6);
        breeze = Math.max(-1.3, Math.min(1.3, was + v / 9000)); bt = p;
      }
    }
    last = { x: e.clientX, t: p };
  }, { passive: true });

  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches, snaking = function () { return root.classList.contains('blocks'); };
  var t0 = performance.now();
  (function frame() {
    requestAnimationFrame(frame);
    if (!on || reduced || doc.hidden || snaking() || !W) return;
    var t = (performance.now() - t0) / 1000;
    loops.forEach(function (l) { var f = Math.floor(t * l.fps); if (f !== l.f) { l.f = f; var ft = f / l.fps; l.fn(ft, wind(ft)); } });
  })();

  var entries = Array.prototype.slice.call(tree.querySelectorAll('ul ul li')).map(function (li) {
    var a = li.querySelector('a');
    return { title: a.textContent, url: a.getAttribute('href'), dir: li.parentNode.closest('li').querySelector('summary').firstChild.textContent.replace('/', '').trim(), modified: li.dataset.m || '', external: a.target === '_blank' };
  });
  // the sky over Taipei, from Open-Meteo: the days since START from its archive (once a day), the last month, today and
  // the last quarter hour from its forecast (every 20 minutes); kept in localStorage between visits
  var SKY = 'latitude=25.04&longitude=121.53&timezone=Asia%2FTaipei&daily=precipitation_sum,temperature_2m_min,wind_speed_10m_max';
  var real = midnight(now.getFullYear(), now.getMonth() + 1, now.getDate()), realDay = Math.round((real - start) / 864e5);
  var sky = null, skied = [], asked = false;
  function stamp8(t) { return t.getFullYear() + '-' + ('0' + (t.getMonth() + 1)).slice(-2) + '-' + ('0' + t.getDate()).slice(-2); }
  function keepSky(c) {
    if (!c || !c.d) return; sky = c; skied.forEach(function (fn) { fn(); });
    try { localStorage.setItem('bonsai-sky', JSON.stringify(c)); } catch (e) {}
  }
  function merge(c, j, cur) {
    var D = j && j.daily; if (!D || !D.time) return;
    D.time.forEach(function (t, i) {
      var r = [D.precipitation_sum[i], D.temperature_2m_min[i], D.wind_speed_10m_max[i]];
      if (r[0] != null && r[1] != null) c.d[t] = r;
    });
    if (cur && j.current) c.now = [j.current.precipitation, j.current.temperature_2m, j.current.wind_speed_10m];
  }
  function ask() {
    if (asked || !window.fetch) return; asked = true;
    var c = null, ms = Date.now(), d8 = stamp8(real);
    try { c = JSON.parse(localStorage.getItem('bonsai-sky') || 'null'); } catch (e) {}
    if (c && c.d) keepSky(c);
    var fresh = { day: d8, at: c && c.day === d8 ? c.at : 0, d: c && c.d || {}, now: c && c.day === d8 ? c.now : null };
    var get = function (u) { return fetch(u).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }); };
    var old = !c || c.day !== d8, soon = !c || c.day !== d8 || ms - c.at > 20 * 60e3;
    if (!old && !soon) return;
    Promise.all([
      old ? get('https://archive-api.open-meteo.com/v1/archive?' + SKY + '&start_date=' + stamp8(start) + '&end_date=' + d8) : null,
      soon ? get('https://api.open-meteo.com/v1/forecast?' + SKY + '&current=temperature_2m,precipitation,wind_speed_10m&past_days=31&forecast_days=1') : null
    ]).then(function (a) {
      if (a[0]) merge(fresh, a[0]); if (a[1]) { merge(fresh, a[1], true); fresh.at = ms; }
      if (a[0] || a[1]) keepSky(fresh);
    });
  }
  function skyOf(d) {
    if (!sky) return null; var r = sky.d[iso(d)];
    if (!r) return { rain: 0, low: 20, wind: 12 };                  // a day it has nothing for: a quiet one
    var o = { rain: r[0], low: r[1], wind: r[2] };
    if (d === realDay && d === days && sky.now && sky.day === stamp8(real)) o.now = { rain: sky.now[0], temp: sky.now[1], wind: sky.now[2] };
    return o;
  }

  var posts = []; try { posts = JSON.parse(($('#bonsai-posts') || {}).textContent || '[]'); } catch (e) {}

  var b = {
    name: name, box: stage, days: days, today: today, start: start, seed: SEED, rand: rand, posts: posts, entries: entries,
    at: function () { return at; }, travel: function (fn) { travels.push(fn); }, date: dateOf, iso: iso,
    day: function (s) { var m = /^(\d{4})-(\d\d)(?:-(\d\d))?/.exec(s || ''); return m ? Math.round((midnight(+m[1], +m[2], +(m[3] || 1)) - start) / 864e5) : null; },
    reduced: reduced, coarse: matchMedia('(pointer: coarse)').matches, wind: wind, corner: function () { return wide.matches; },
    gale: function (k) { gale = k; }, growing: function () { return growing; }, sky: skyOf, skied: function (fn) { skied.push(fn); },
    shown: function () { return on; }, snaking: snaking,
    fit: function (fn) { fits.push(fn); if (W) fn(W, H); },
    loop: function (fn, fps) { var l = { fn: fn, fps: fps || 12, f: -1 }; loops.push(l); if (reduced && W) fn(0, 0); },
    canvas: function () {
      var cv = el('canvas'), o = { cv: cv, g: cv.getContext('2d'), w: 0, h: 0, k: 1 }; stage.appendChild(cv);
      b.fit(function (w, h) {
        var k = devicePixelRatio || 1; o.w = w; o.h = h; o.k = k;
        cv.width = Math.round(w * k); cv.height = Math.round(h * k); cv.style.width = w + 'px'; cv.style.height = h + 'px';
        o.g.setTransform(k, 0, 0, k, 0, 0);
      });
      return o;
    }
  };

  window.BONSAI = { grow: function (fn) { fn(b); } };
  root.classList.add('bonsai-' + name);
  var link = el('link'), js = el('script'); link.rel = 'stylesheet'; link.href = '/design/home/bonsai/' + name + '.css';
  js.src = '/design/home/bonsai/' + name + '.js';
  link.onload = link.onerror = function () { doc.head.appendChild(js); }; doc.head.appendChild(link);
  show(q('view') === 'bonsai');
})();
