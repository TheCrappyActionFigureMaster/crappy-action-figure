/* GALLERY — pictures and a few words. A post is a screen: its pictures side by side, then a box of words under them.
   The pictures move by swipe, drag, the wheel (with the pointer on them), ← → (the post in view), or the ticks under them;
   at the last picture the wheel lets go and the page goes on. The box starts with the line written for the picture in
   sight; words that do not fit in five lines wait behind "+ N words", and the box grows to hold them. */
PG.layout(function (m, stage) {
  'use strict';
  var el = PG.el, posts = [];
  PG.top(m, stage);

  m.posts.forEach(function (p) {
    var art = el('article'), n = p.media.length; art.id = p.id;
    art.appendChild(el('h2', '', [el('span', '', p.title), p.date ? el('time', '', p.date) : null]));
    var r = null, ticks = null, count = null, cap = el('p', 'cap');
    if (n) {
      r = PG.reel(p.media.map(function (b) { return b.el; }), show);
      art.appendChild(r.el);
      if (p.media[0].ar) r.el.style.setProperty('--ar0', Math.max(0.8, p.media[0].ar));
      if (n > 1) {
        ticks = el('div', 'ticks'); count = el('span', 'count');
        p.media.forEach(function (b, i) {
          var t = el('button'); t.type = 'button'; t.setAttribute('aria-label', 'Picture ' + (i + 1) + ' of ' + n);
          t.addEventListener('click', function () { r.go(i); });
          ticks.appendChild(t);
        });
        art.appendChild(el('div', 'under', [ticks, count]));
        wheel(r, n);
      }
    }
    var caps = p.media.some(function (b) { return b.cap; });
    if (p.text.length || caps) {
      var words = el('div', 'words', p.text), box = el('div', 'box', [caps ? cap : null, words]);
      art.appendChild(box);
      if (n) clamp(box, words, p.words);
    }
    stage.appendChild(art);
    posts.push({ art: art, r: r, n: n });
    function show(i) {
      if (ticks) [].forEach.call(ticks.children, function (t, k) { if (k === i) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current'); });
      if (count) count.textContent = (i + 1) + ' / ' + n;
      cap.textContent = (p.media[i] && p.media[i].cap) || '';
    }
    show(0);
  });
  if (!m.posts.length) stage.appendChild(el('p', 'none', 'Nothing here yet.'));
  PG.foot(m, stage);

  // the wheel turns the pictures while the pointer is on them: one turn of the wheel (or one push on a trackpad) is one picture
  // A wheel that is already scrolling the page goes on scrolling it when the pointer passes over pictures, and so
  // does one on pictures that are not wholly in sight: only a fresh turn, on a post that has arrived, turns them.
  var pageWheel = -1e9;
  document.addEventListener('wheel', function (e) { if (!e.defaultPrevented) pageWheel = e.timeStamp; }, { passive: true });
  function wheel(r, n) {
    var last = -1e9, moved = 0, sum = 0, mine = false;
    r.el.addEventListener('wheel', function (e) {
      if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;   // sideways is the reel's own scroll
      var now = e.timeStamp, dir = e.deltaY > 0 ? 1 : -1, at = r.at();
      if (now - last > 160) {                                               // a new gesture: is it ours?
        var b = r.el.getBoundingClientRect(), slack = b.height * 0.12;
        mine = now - pageWheel > 160 && b.top > -slack && b.bottom < innerHeight + slack;
        moved = 0; sum = 0;
      }
      last = now;
      if (!mine) return;
      if (moved) { e.preventDefault(); sum += Math.abs(e.deltaY); if (sum < 260 || now - moved < 280) return; }
      if ((dir > 0 && at >= n - 1) || (dir < 0 && at <= 0)) { if (moved) e.preventDefault(); else mine = false; return; }
      e.preventDefault(); r.go(at + dir); moved = now; sum = 0;
    }, { passive: false });
  }

  // five lines of words, then "+ 120 words"
  function clamp(box, words, total) {
    var more = el('button', 'more'); more.type = 'button';
    box.appendChild(more);
    function fit() {
      if (box.classList.contains('open')) return;
      box.classList.add('shut');
      var over = words.scrollHeight > words.clientHeight + 2;
      box.classList.toggle('shut', over); more.hidden = !over;
      if (over) {
        var seen = 0, bottom = words.getBoundingClientRect().bottom;
        [].forEach.call(words.children, function (c) { var b = c.getBoundingClientRect(); seen += b.bottom <= bottom ? PG.words(c.textContent) : Math.round(PG.words(c.textContent) * Math.max(0, (bottom - b.top) / (b.height || 1))); });
        more.textContent = '+ ' + Math.max(1, total - seen) + ' words';
      }
    }
    more.addEventListener('click', function () {
      var open = box.classList.toggle('open');
      box.classList.toggle('shut', !open);
      more.textContent = open ? '− fewer' : '';
      if (!open) { fit(); box.closest('article').scrollIntoView({ block: 'start', behavior: PG.reduced ? 'auto' : 'smooth' }); }
    });
    PG.ready(fit);
  }

  // ← → turn the pictures of the post in view
  document.addEventListener('keydown', function (e) {
    if (PG.busy() || e.ctrlKey || e.metaKey || e.altKey || !/^Arrow(Left|Right)$/.test(e.key) || /INPUT|TEXTAREA|BUTTON/.test(e.target.tagName) && e.target.closest('.reel')) return;
    var mid = innerHeight / 2, best = null;
    posts.forEach(function (q) { if (!q.r || q.n < 2) return; var b = q.r.el.getBoundingClientRect(); if (b.top < mid && b.bottom > 0 && (!best || b.top > best.top)) best = { q: q, top: b.top }; });
    if (!best) return;
    e.preventDefault(); best.q.r.go(best.q.r.at() + (e.key === 'ArrowRight' ? 1 : -1));
  });
});
