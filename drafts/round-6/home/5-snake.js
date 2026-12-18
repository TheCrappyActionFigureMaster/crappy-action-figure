/* HOME 5 · SNAKE — an arrow key lets it out from under the portrait. It eats the statement, a letter at a time, and
   grows by each; the edges of the window join up. When it bites itself the letters come back. */
HOME.toy(function (h) {
  'use strict';
  var el = h.el, doc = document, C = 10, DIR = { ArrowLeft: [-1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowRight: [1, 0] }, best = 0;
  var cv = el('canvas', 'field'), ctx = cv.getContext('2d'), words = el('span', '', ''), keys = el('span'), body, dir, queue, food, html, timer = 0, eaten, W, H;
  cv.hidden = true; cv.setAttribute('aria-hidden', 'true'); doc.body.appendChild(cv); h.line.appendChild(keys); h.line.appendChild(words);
  [['←', 'ArrowLeft'], ['↑', 'ArrowUp'], ['↓', 'ArrowDown'], ['→', 'ArrowRight']].forEach(function (k) { var b = el('button', '', k[0]); b.setAttribute('aria-label', k[1].slice(5).toLowerCase()); b.addEventListener('click', function () { turn(k[1]); }); keys.appendChild(b); });
  function letters() {
    html = h.say.innerHTML; food = [];
    var w = doc.createTreeWalker(h.say, NodeFilter.SHOW_TEXT), list = [], t; while ((t = w.nextNode())) list.push(t);
    list.forEach(function (t) { var f = doc.createDocumentFragment(); Array.from(t.data).forEach(function (ch) { if (!ch.trim()) return f.appendChild(doc.createTextNode(ch)); var s = el('span', '', ch); food.push({ s: s }); f.appendChild(s); }); t.parentNode.replaceChild(f, t); });
    food.forEach(function (o) { var r = o.s.getBoundingClientRect(), pad = r.height * 0.18; o.l = r.left; o.r = r.right; o.t = r.top + pad; o.b = r.bottom - pad; });
  }
  function start(k) {
    scrollTo(0, 0); W = Math.floor(innerWidth / C); H = Math.floor(innerHeight / C);
    var dpr = devicePixelRatio || 1; cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); cv.hidden = false;
    var r = h.line.getBoundingClientRect(), x = Math.floor((r.left + r.width / 2) / C), y = Math.min(H - 2, Math.floor(r.bottom / C) + 2);
    letters(); body = []; dir = DIR[k]; queue = []; eaten = 0; for (var i = 0; i < 5; i++) body.push([x - dir[0] * i, y - dir[1] * i]);
    count(); timer = setInterval(step, 75); draw();
  }
  function count() { words.textContent = '  ' + ('00' + eaten).slice(-3) + '/' + food.length + '  '; }
  function turn(k) { if (!timer) return start(k); var d = DIR[k], l = queue.length ? queue[queue.length - 1] : dir; if (d[0] + l[0] || d[1] + l[1]) { if (queue.length < 3) queue.push(d); } }
  function draw() { ctx.clearRect(0, 0, innerWidth, innerHeight); ctx.fillStyle = '#0a0a0a'; body.forEach(function (c) { ctx.fillRect(c[0] * C, c[1] * C, C - 1, C - 1); }); }
  function step() {
    if (queue.length) dir = queue.shift();
    var n = [(body[0][0] + dir[0] + W) % W, (body[0][1] + dir[1] + H) % H], grow = 0, x = n[0] * C, y = n[1] * C;
    if (body.some(function (c, i) { return i < body.length - 1 && c[0] === n[0] && c[1] === n[1]; })) return end();
    food.forEach(function (o) { if (!o.gone && o.l < x + C - 2 && o.r > x + 2 && o.t < y + C && o.b > y) { o.gone = true; o.s.style.visibility = 'hidden'; grow++; } });
    body.unshift(n); if (grow) { eaten += grow; count(); body.grow = (body.grow || 0) + grow; } if (body.grow) body.grow--; else body.pop();
    draw(); if (eaten === food.length) end();
  }
  function end() {
    clearInterval(timer); timer = -1; best = Math.max(best, eaten); var n = 0, t = setInterval(function () {
      cv.hidden = !cv.hidden; if (++n < 5) return; clearInterval(t); timer = 0; cv.hidden = true; h.say.innerHTML = html; words.textContent = '  ' + (eaten === food.length ? 'all of it' : 'best ' + best);
    }, 110);
  }
  doc.addEventListener('keydown', function (e) { if (DIR[e.key] && !e.ctrlKey && !e.metaKey && !e.altKey && timer >= 0) { e.preventDefault(); turn(e.key); } else if (e.key === 'Escape' && timer > 0) end(); });
  addEventListener('resize', function () { if (timer > 0 && Math.abs(innerWidth - W * C) > C) end(); });
});
