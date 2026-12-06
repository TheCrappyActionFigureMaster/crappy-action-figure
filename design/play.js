/* play.js — the play button is never a play button.
 *
 * The bar at the bottom of every page looks like the transport of a player that has reached the end of
 * a clip: ▶  ────────────●  20:26 / 20:26. What ▶ and the timeline really do is decided when the page
 * loads, at random, from four (never the same twice in a row):
 *
 *   jumprope   ▶ and two invisible kids pick up the timeline and swing it; the dog has to jump it
 *   blind      the knob is the pull cord of a roller blind; the page rolls up over its own source code
 *   ghost      ▶ replays you: a ghost cursor redoes everything you did on this page, fast
 *   statues    ▶ starts Red Light, Green Light; while your mouse is still, the page creeps up on it
 *
 * Each lives in design/play-<name>.js (+ play-<name>.css) and takes over the bar's player half:
 * RB.bar .rb-play, .rb-seek (.rb-track .rb-fill .rb-knob) and .rb-clock. It may say something in the
 * bar with RB.status('play', node | null).
 *
 * ?play=<name> in the address forces one (for testing, or for showing it to someone).
 */
(function () {
  'use strict';

  var RB = window.RB, doc = document;
  if (!RB || !RB.bar || RB.play) return;

  var MODES = ['jumprope', 'blind', 'ghost', 'statues'];
  var KEY = 'rb-play-last';

  var forced = /[?&]play=([a-z]+)/.exec(location.search), mode = forced && MODES.indexOf(forced[1]) >= 0 ? forced[1] : null;
  if (!mode) {
    var last = null;
    try { last = sessionStorage.getItem(KEY); } catch (e) {}
    var pool = MODES.filter(function (m) { return m !== last; });
    mode = pool[Math.floor(Math.random() * pool.length)];
  }
  try { sessionStorage.setItem(KEY, mode); } catch (e) {}

  RB.play = { mode: mode, modes: MODES };
  doc.documentElement.setAttribute('data-play', mode);

  var me = doc.getElementById('design-theme-js'),
      base = me && me.src ? me.src.replace(/[^\/]*$/, '') : '/design/';
  var css = doc.createElement('link');
  css.rel = 'stylesheet';
  css.href = base + 'play-' + mode + '.css';
  doc.head.appendChild(css);
  var js = doc.createElement('script');
  js.src = base + 'play-' + mode + '.js';
  doc.head.appendChild(js);
})();
