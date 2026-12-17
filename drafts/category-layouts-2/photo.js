/* PHOTO — one picture a post. The pictures stand in rows of one height, each as wide as it is; the name and the day wait
   under a picture until the pointer comes. A click opens it on white, growing out of the place it was: then ← →, the
   wheel or a swipe walk through every picture of the page, and Escape (or a click) puts it back where it came from. */
PG.layout(function (m, stage) {
  'use strict';
  var el = PG.el, shots = [];
  PG.top(m, stage);
  var grid = el('div', 'grid'); stage.appendChild(grid);
  m.posts.forEach(function (p) {
    var b = p.media[0]; if (!b) return;
    var a = b.media.closest('a'), full = a ? a.getAttribute('href') : b.media.currentSrc || b.media.src;
    var fig = el('figure'); fig.id = p.id;
    if (b.ar) fig.style.setProperty('--ar', b.ar);
    var open = el('button', 'shot', b.media); open.type = 'button'; open.setAttribute('aria-label', p.title);
    fig.appendChild(open);
    fig.appendChild(el('figcaption', '', [el('span', '', p.title), p.date ? el('time', '', p.date) : null]));
    grid.appendChild(fig);
    var k = shots.length; shots.push({ p: p, fig: fig, img: b.media, full: full });
    open.addEventListener('click', function () { show(k); });
    if (!b.ar) {                                             // no size in the markup: ask the picture
      var size = function () { if (b.media.naturalWidth) fig.style.setProperty('--ar', b.media.naturalWidth / b.media.naturalHeight); };
      if (b.media.complete) size(); else b.media.addEventListener('load', size, { once: true });
    }
  });
  if (!shots.length) stage.appendChild(el('p', 'none', 'Nothing here yet.'));
  PG.foot(m, stage);

  /* the viewer */
  var box = el('div', 'viewer'), img = el('img'), line = el('p', 'line'), at = -1;
  box.hidden = true; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
  box.appendChild(img); box.appendChild(line); document.body.appendChild(box);

  function caption(s) {
    line.textContent = '';
    line.appendChild(el('span', '', s.p.title));
    if (s.p.date) line.appendChild(el('time', '', s.p.date));
    line.appendChild(el('span', 'k', (at + 1) + ' / ' + shots.length));
  }
  function from(s) {                                         // the transform that puts the big picture over the small one
    var a = s.img.getBoundingClientRect(), b = img.getBoundingClientRect();
    if (!a.width || !b.width) return 'none';
    return 'translate(' + (a.left + a.width / 2 - b.left - b.width / 2) + 'px,' + (a.top + a.height / 2 - b.top - b.height / 2) + 'px) scale(' + a.width / b.width + ')';
  }
  function show(k) {
    var s = shots[k], first = at < 0; at = k;
    img.src = s.img.currentSrc || s.img.src;                 // the small one at once, the big one when it comes
    if (s.full && s.full !== img.src) { var big = new Image(); big.onload = function () { if (at === k) img.src = s.full; }; big.src = s.full; }
    img.alt = s.img.alt || s.p.title;
    caption(s);
    box.hidden = false; document.documentElement.classList.add('lightbox-open');
    if (first && !PG.reduced) {
      img.style.transition = 'none'; img.style.transform = from(s); box.style.opacity = 0;
      requestAnimationFrame(function () { requestAnimationFrame(function () { img.style.transition = ''; img.style.transform = ''; box.style.opacity = ''; }); });
    }
    if (history.replaceState) history.replaceState(null, '', '#' + s.p.id);
  }
  function hide() {
    if (at < 0) return;
    var s = shots[at]; at = -1;
    if (history.replaceState) history.replaceState(null, '', location.pathname + location.search);
    function done() { box.hidden = true; img.removeAttribute('src'); img.style.transform = ''; box.classList.remove('going'); document.documentElement.classList.remove('lightbox-open'); }
    if (PG.reduced) return done();
    box.classList.add('going'); img.style.transform = from(s);
    setTimeout(done, 260);
  }
  function step(d) { if (at >= 0) show((at + d + shots.length) % shots.length); }
  box.addEventListener('click', hide);
  document.addEventListener('keydown', function (e) {
    if (at < 0) return;
    if (e.key === 'Escape') hide(); else if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); step(1); } else if (e.key === 'ArrowLeft') step(-1);
  });
  var lastWheel = -1e9;
  box.addEventListener('wheel', function (e) { e.preventDefault(); if (e.timeStamp - lastWheel > 220 && Math.abs(e.deltaY) + Math.abs(e.deltaX) > 4) step((e.deltaY || e.deltaX) > 0 ? 1 : -1); lastWheel = e.timeStamp; }, { passive: false });
  var x0 = null;
  box.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  box.addEventListener('touchend', function (e) { if (x0 == null) return; var d = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(d) > 40) { step(d < 0 ? 1 : -1); e.preventDefault(); } }, { passive: false });

  // an old address with #name opens that picture
  shots.forEach(function (s, k) { s.fig.addEventListener('arrive', function () { show(k); }); });
});
