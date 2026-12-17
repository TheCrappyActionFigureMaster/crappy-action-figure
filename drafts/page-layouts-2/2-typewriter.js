/* 2 · TYPEWRITER — the line being typed never moves; the paper does. Nothing below it exists yet. Scrolling is
   typing: the carriage crosses the scale one character at a time, returns, and the sheet goes up one line.
   Links are the red half of the ribbon. */
PG.layout(function (m, stage) {
  'use strict';
  var el = PG.el, root = document.documentElement, paper = el('div', 'paper copy'), veil = el('i', 'veil'), rest = el('i', 'rest'), car = el('i', 'car'), bar = el('div', 'bar', [car]), LH = 26, lines = 0, start = 0, L = 0;
  paper.appendChild(el('h1', '', m.title)); if (m.lede || m.date) paper.appendChild(m.lede || el('p', '', m.date));
  m.sections.forEach(function (s) { var h = PG.heading(s); if (h) paper.appendChild(h); if (s.date) paper.appendChild(el('p', 'date', s.date)); PG.fill(paper, s); });
  paper.appendChild(PG.onward(m));
  var nums = el('div', 'nums'); for (var i = 0; i <= 60; i += 10) { var u = el('span', '', String(i)); u.style.left = i + 'ch'; nums.appendChild(u); } bar.appendChild(nums);
  var desk = el('div', 'desk', [paper, rest, veil, bar]), run = el('div', 'run');
  stage.appendChild(desk); stage.appendChild(run); stage.appendChild(PG.path(m));

  function measure() {
    LH = parseFloat(getComputedStyle(paper).lineHeight);
    [].forEach.call(paper.querySelectorAll('figure, pre, iframe, ul, ol, details, table'), function (f) { if (f.parentNode !== paper) return; f.style.paddingBottom = ''; var r = f.offsetHeight % LH; if (r > 0.5) f.style.paddingBottom = LH - r + 'px'; });
    lines = Math.round(paper.offsetHeight / LH);
    L = Math.floor(desk.clientHeight * 0.66 / LH) * LH;     // the typing line
    start = Math.min(lines, Math.round(L / LH * 0.62));      // some of it was typed before you came in
    run.style.height = (lines - start) * LH + innerHeight + 'px';
    bar.style.top = veil.style.top = L + 'px'; rest.style.top = L - LH + 'px'; rest.style.height = LH + 'px';
    type();
  }
  function type() {
    var p = Math.min(lines, start + scrollY / LH), n = Math.max(1, Math.ceil(p - 0.001)), f = p - (n - 1);
    paper.style.transform = 'translateY(' + (L - n * LH) + 'px)';
    var w = paper.clientWidth, ch = w / 62, x = p >= lines ? w : Math.round(f * 62) * ch;
    rest.style.left = paper.offsetLeft + x + 'px'; car.style.left = x + 'px';
  }
  addEventListener('scroll', type, { passive: true });
  paper.addEventListener('toggle', measure, true);
  paper.addEventListener('focusin', function (e) {          // tabbing to a link that has not been typed yet
    var y = e.target.getBoundingClientRect().bottom; if (y > L - 4) scrollBy(0, y - L + LH * 2); else if (y < 60) scrollBy(0, y - 160);
    desk.scrollTop = 0;
  });
  PG.ready(measure);
});
