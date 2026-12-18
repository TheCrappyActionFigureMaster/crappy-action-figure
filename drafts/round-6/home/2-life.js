/* HOME 2 · LIFE — a click turns the portrait into black and white cells, one generation later they live by Conway's
   rules. Draw on it with the pointer held down. Another click: a photograph again. */
HOME.toy(function (h) {
  'use strict';
  var el = h.el, W = 72, H = Math.round(W * h.img.height / h.img.width) || 107, cells = null, gen = 0, timer = 0, pen = null;
  var cv = el('canvas'), ctx = cv.getContext('2d'), btn = el('button', '', 'gen 0000'); cv.width = W; cv.height = H; cv.hidden = true;
  h.face.appendChild(cv); h.line.appendChild(btn); h.img.style.cursor = 'pointer';
  function seed() {                                        // Floyd–Steinberg: dark cells are alive
    var t = el('canvas'), c = t.getContext('2d'), g = new Float32Array(W * H); t.width = W; t.height = H; c.drawImage(h.img, 0, 0, W, H);
    var d = c.getImageData(0, 0, W, H).data; cells = new Uint8Array(W * H);
    for (var i = 0; i < g.length; i++) g[i] = d[i * 4] * 0.299 + d[i * 4 + 1] * 0.587 + d[i * 4 + 2] * 0.114;
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
      var k = y * W + x, v = g[k] < 118 ? 0 : 255, e = (g[k] - v) / 16; cells[k] = v ? 0 : 1;
      if (x + 1 < W) g[k + 1] += e * 7; if (y + 1 < H) { if (x) g[k + W - 1] += e * 3; g[k + W] += e * 5; if (x + 1 < W) g[k + W + 1] += e; }
    }
  }
  function draw() {
    var im = ctx.createImageData(W, H), pop = 0;
    for (var i = 0; i < cells.length; i++) { var v = cells[i] ? 10 : 255; pop += cells[i]; im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255; }
    ctx.putImageData(im, 0, 0); btn.textContent = 'gen ' + ('000' + gen).slice(-4) + '  pop ' + ('000' + pop).slice(-4);
  }
  function step() {
    var n = new Uint8Array(W * H);
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
      var u = (y + H - 1) % H * W, d = (y + 1) % H * W, r = y * W, l = (x + W - 1) % W, o = (x + 1) % W;
      var s = cells[u + l] + cells[u + x] + cells[u + o] + cells[r + l] + cells[r + o] + cells[d + l] + cells[d + x] + cells[d + o];
      n[r + x] = s === 3 || (s === 2 && cells[r + x]) ? 1 : 0;
    }
    cells = n; gen++; draw();
  }
  function stop() { clearInterval(timer); clearTimeout(timer); timer = 0; cv.hidden = true; btn.textContent = 'gen 0000'; }
  function start() { seed(); gen = 0; cv.hidden = false; draw(); timer = setTimeout(function () { timer = setInterval(step, h.reduced ? 500 : 90); }, 800); }
  function flip() { if (timer) stop(); else start(); }
  h.img.addEventListener('click', flip); btn.addEventListener('click', flip);
  function at(e) { var b = cv.getBoundingClientRect(); return [Math.floor((e.clientX - b.left) / b.width * W), Math.floor((e.clientY - b.top) / b.height * H)]; }
  cv.addEventListener('pointerdown', function (e) { pen = { p: at(e), drawn: false }; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', function (e) {
    if (!pen) return; var p = at(e), q = pen.p, n = Math.max(Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1])); if (!n) return; pen.drawn = true;
    for (var i = 0; i <= n; i++) { var x = Math.round(q[0] + (p[0] - q[0]) * i / n), y = Math.round(q[1] + (p[1] - q[1]) * i / n); if (x >= 0 && y >= 0 && x < W && y < H) cells[y * W + x] = 1; }
    pen.p = p; draw();
  });
  cv.addEventListener('pointerup', function () { if (pen && !pen.drawn) stop(); pen = null; }); cv.addEventListener('pointercancel', function () { pen = null; });
});
