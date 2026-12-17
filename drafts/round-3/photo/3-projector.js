/* PHOTO 3 · PROJECTOR — one picture at a time, always in the same frame. ← →, the wheel, a swipe, or a click on the
   frame's right or left half change it; under it the slide's number, name and day, and every slide's number in a
   row to jump to. The address keeps the slide (#name). */
PG.layout(function (m, stage) {
  'use strict';
  var el = PG.el, shots = [], at = 0, last = -1e9, x0 = null;
  PG.top(m, stage);
  m.posts.forEach(function (p) { var b = p.media[0]; if (b) { var s = PG.loose(b); s.p = p; shots.push(s); } });
  if (!shots.length) { PG.foot(m, stage); return; }
  var screen = el('div', 'screen'), info = el('p', 'info'), row = el('nav', 'slides');
  shots.forEach(function (s, i) {
    s.img.removeAttribute('loading'); s.slot = el('div', 'slot', s.img); s.slot.id = s.p.id; screen.appendChild(s.slot);
    s.slot.addEventListener('arrive', function () { go(i); });
    var b = el('button', '', ('0' + (i + 1)).slice(-2)); b.type = 'button'; b.setAttribute('aria-label', s.p.title);
    b.addEventListener('click', function () { go(i); }); row.appendChild(b);
  });
  stage.appendChild(el('div', 'room', [screen, info, row]));
  PG.foot(m, stage);

  function go(i) {
    at = (i + shots.length) % shots.length;
    shots.forEach(function (s, k) { s.slot.classList.toggle('on', k === at); row.children[k].toggleAttribute('aria-current', k === at); });
    var s = shots[at]; info.textContent = '';
    info.appendChild(el('span', 'k', ('0' + (at + 1)).slice(-2) + ' / ' + ('0' + shots.length).slice(-2)));
    info.appendChild(el('span', '', s.p.title)); if (s.p.date) info.appendChild(el('time', '', s.p.date));
    if (history.replaceState) history.replaceState(null, '', at ? '#' + s.p.id : location.pathname + location.search);
  }
  screen.addEventListener('click', function (e) { var b = screen.getBoundingClientRect(); go(at + (e.clientX > b.left + b.width / 2 ? 1 : -1)); });
  screen.addEventListener('wheel', function (e) { e.preventDefault(); if (e.timeStamp - last > 240 && Math.abs(e.deltaY) + Math.abs(e.deltaX) > 4) go(at + ((e.deltaY || e.deltaX) > 0 ? 1 : -1)); last = e.timeStamp; }, { passive: false });
  screen.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  screen.addEventListener('touchend', function (e) { if (x0 == null) return; var d = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(d) > 40) { e.preventDefault(); go(at + (d < 0 ? 1 : -1)); } }, { passive: false });
  document.addEventListener('keydown', function (e) { if (e.ctrlKey || e.metaKey || e.altKey) return; if (e.key === 'ArrowRight') { e.preventDefault(); go(at + 1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); go(at - 1); } });
  go(0);
});
