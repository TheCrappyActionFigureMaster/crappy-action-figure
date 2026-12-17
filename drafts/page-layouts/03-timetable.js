/* 3 · TIMETABLE — the article is a line and its chapters are stations. Times are real: the train left when
   you opened the page, and the red dot knows whether you are running early or late. */
PG.layout(function (m, stage) {
  'use strict';
  var el = PG.el, dep = new Date(), stops = [], nxt = PG.next(m);
  function hm(s) { var d = new Date(+dep + s * 1000); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }

  stage.appendChild(PG.path(m));
  var head = el('header', '', [
    el('div', 'when', m.archive ? [] : [el('p', '', 'dep. ' + hm(0)), el('p', '', 'arr. ' + hm(m.secs))]),
    el('div', 'copy', [el('h1', '', m.title), m.lede || (m.date ? el('p', '', m.date) : null)])]);
  stage.appendChild(head);

  var line = el('div', 'line'), train = el('div', 'train', [el('span', 'say'), el('i')]);
  line.appendChild(train);
  m.sections.forEach(function (s, i) {
    var box = PG.fill(el('div', 'copy'), s), h = PG.heading(s);
    if (h) box.insertBefore(h, box.firstChild);
    var stop = el('section', i ? '' : 'first', [el('p', 'when', hm(s.at)), box]);
    stops.push({ el: stop, s: s }); line.appendChild(stop);
    if (s.date) stop.querySelector('.when').textContent = s.date;
  });
  var end = el('section', 'end', [el('p', 'when', m.archive ? '' : hm(m.secs)), el('div', 'copy', [el('h2', '', 'Change here for'), PG.onward(m)])]);
  line.appendChild(end); stage.appendChild(line);

  // every paragraph is a minor stop: a tick on the line
  [].forEach.call(line.querySelectorAll('section:not(.end) > .copy > :is(p, figure, ul, ol, pre)'), function (p) { p.classList.add('tick'); });

  var say = train.querySelector('.say'), dot = train.querySelector('i');
  function tick() {
    var y = dot.getBoundingClientRect().top + 5, at = 0;
    stops.forEach(function (k) { var r = k.el.getBoundingClientRect(); if (y >= r.top) at = k.s.at + k.s.secs * Math.min(1, (y - r.top) / r.height); });
    var off = Math.round(((Date.now() - dep) / 1000 - at) / 60);
    say.textContent = m.archive || at < 1 ? '' : at >= m.secs - 1 ? 'arrived' : off > 0 ? off + ' min late' : off < 0 ? -off + ' min early' : 'on time';
  }
  addEventListener('scroll', tick, { passive: true }); setInterval(tick, 5000);
  PG.ready(tick);
});
