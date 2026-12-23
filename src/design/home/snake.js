/* snake.js — an arrow key, W A S D or the space bar (or a click on the portrait; its four small arrows are kept, not shown) and the whole
 * page turns into blocks: the statement, the tree, the portrait, the small print. The snake eats what it runs over, a bite at a time,
 * so a letter can lose its foot and keep its head. The edges of the window join up; holding the key it is going in
 * makes it run. When it bites itself, or at a click or Esc, the type is type again, with the bites still in it; the next
 * snake goes on from there. Nothing is said under the portrait: no score, no undo. A new visit has the page whole.
 *
 *   1. blocks    the page redrawn in hard pixels: U px a block for the statement, 1 px for small type, 2 px for the
 *                portrait (dithered). What is in each bite of the board is counted: that is the food.
 *   2. ruins     after a game: the real page, links and all, with holes cut in it (CSS masks). Type is finer than
 *                blocks, so a hole is not just where the snake went: every pixel belongs to the block it is nearest to,
 *                and goes if that one was eaten. What is left of a letter is the same in both. The holes are kept by
 *                the thing they are in, not by where it was on the screen: a row of the tree takes its bites with it
 *                when the tree is sorted, and has them still in the next game. In the tree only ink has holes, not
 *                the white around it: a date that shows up later where the snake has been was never eaten.
 *   3. the game  the board is C = 4 blocks of the statement a bite. Where the snake has been is simply white, so only
 *                two squares are drawn a step. Every bite with something in it makes it a block longer, and the new
 *                block is made of that bite, in negative (black, with the bits of letters, twigs and portrait in white). The markings are its skin: they go along with it, and the
 *                snake starts plain black.
 * The guestbook is someone else's page and cannot be redrawn: it is eaten as it stands.
 */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement, $ = function (s) { return doc.querySelector(s); }, INK = '#0a0a0a';
  var say = $('.say'), face = $('.face'), img = $('.face img'), tree = $('.tree'), foot = $('footer'), guest = $('.guest');
  function el(tag, cls, t) { var n = doc.createElement(tag); if (cls) n.className = cls; if (t) n.textContent = t; return n; }
  var DIR = { ArrowLeft: [-1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowRight: [1, 0] };
  var line = el('div', 'line'), cv = el('canvas', 'field'), ctx = cv.getContext('2d', { willReadFrequently: true });
  [['←', 'ArrowLeft'], ['↑', 'ArrowUp'], ['↓', 'ArrowDown'], ['→', 'ArrowRight']].forEach(function (k) {
    var b = el('button', '', k[0]); b.type = 'button'; b.setAttribute('aria-label', 'Snake: ' + k[1].slice(5).toLowerCase());
    b.addEventListener('click', function () { turn(k[1]); }); line.appendChild(b);
  });
  face.appendChild(line); cv.setAttribute('aria-hidden', 'true'); cv.hidden = true; doc.body.appendChild(cv);

  var U, C, W, H, food, total, eaten, body, dir, queue, owed, ate = null, gone = null, near, width = 0, height = 0, parts = [], timer = 0, fast = false, state = 'idle';
  var Q = 0, holes = new Map(), blink = 0, D = 1, tiles = [];   // tiles: the body's markings, head first (null: plain)
  var SHUT = 'details:not([open]) > :not(summary)';         // inside a folded folder: laid out still, but not on the page                            // node -> its holes, a layer each: { w, h, a, url }, in device pixels from its top left

  /* ---------------------------------------------------------------- 1. blocks */

  function add(x, y, w, h, n, was) {                       // n pixels of food in a block at x, y; was: eaten in a game before
    var c = Math.floor((x + w / 2) / C), r = Math.floor((y + h / 2) / C);
    if (c >= 0 && r >= 0 && c < W && r < H) { total += n; if (was) eaten += n; else food[r * W + c] += n; }
  }
  // A part is a thing that can move on its own, and takes its holes with it. A row of the tree is cut in two layers,
  // [width, height, from x, to the pixel]: the words, which step out of line while a sort holds the row, and the twig, which stays.
  // Its date and its size are parts of their own (skip: where they are), for they come and go with the sort.
  function part(node) {
    var b = node.getBoundingClientRect(), q = Q || devicePixelRatio || 1, p = { node: node, s: null, ink: tree.contains(node), skip: [], layers: [[b.width, b.height, 0]] }; if (!b.width || !b.height) return null;
    p.x = Math.round(b.left * q) / q; p.y = Math.round(b.top * q) / q;   // a box is painted from a whole pixel, and so is its mask
    if (node.tagName === 'LI') {
      var pad = parseFloat(getComputedStyle(node).paddingLeft), ul = node.querySelector('ul');
      p.layers = [[b.width, ul && ul.getClientRects().length ? ul.getBoundingClientRect().top - b.top : b.height, pad], [pad, b.height, 0, true]];   // true: no wider than that. Two holes in one place would be none
      p.skip = Array.from(node.querySelectorAll(':scope > .meta, :scope > details > summary > .meta'), function (m) { return m.getBoundingClientRect(); });
    }
    parts.push(p); return p;
  }
  function hit(p, x, y) {                                  // is this point in one of the part's old holes?
    var ls = p && holes.get(p.node); if (!ls) return false;
    var i = Math.floor((x - p.x) * Q), j = Math.floor((y - p.y) * Q);
    return i >= 0 && j >= 0 && ls.some(function (l) { return i < l.w && j < l.h && l.a[j * l.w + i] === 1; });
  }
  // Draws with paint(g) on a sheet where one pixel is one block of u px, then keeps the pixels that are dark enough:
  // 1 a block, 2 a block that was eaten before, 3 too faint for a block, but there in type. ps: the parts the blocks belong to.
  function print(node, u, paint, ps) {
    var box = node.getBoundingClientRect(), x0 = Math.floor(Math.max(0, box.left) / u), y0 = Math.floor(Math.max(0, box.top) / u), w = Math.ceil(Math.min(innerWidth, box.right) / u) - x0 + 1, h = Math.ceil(Math.min(innerHeight, box.bottom) / u) - y0 + 1;
    ps = ps.filter(Boolean); if (w < 1 || h < 1) return;
    var s = el('canvas'), g = s.getContext('2d', { willReadFrequently: true }); s.width = w; s.height = h;
    g.scale(1 / u, 1 / u); g.translate(-x0 * u, -y0 * u); g.fillStyle = INK; paint(g);
    var d = g.getImageData(0, 0, w, h).data, on = new Uint8Array(w * h), old = ps.filter(function (p) { return holes.has(p.node); }), sheet = { u: u, x0: x0, y0: y0, w: w, h: h, on: on };
    ctx.fillStyle = INK; ps.forEach(function (p) { p.s = sheet; });
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] <= 96) { if (d[(y * w + x) * 4 + 3] > 12) on[y * w + x] = 3; } else {
      var l = (x0 + x) * u, t = (y0 + y) * u, was = false; for (var k = 0; k < old.length && !was; k++) was = hit(old[k], l + u / 2, t + u / 2);
      on[y * w + x] = was ? 2 : 1; if (!was) ctx.fillRect(l, t, u, u); add(l, t, u, u, u * u, was);
    }
  }
  function type(g, box) {                                  // every letter where it stands, CSS-made ones too
    var w = doc.createTreeWalker(box, NodeFilter.SHOW_TEXT), t, r = doc.createRange();
    while ((t = w.nextNode())) {
      if (!t.data.trim() || t.parentNode.closest('script, ' + SHUT)) continue;
      var css = getComputedStyle(t.parentNode), last = null, on = t.parentNode.matches('button[aria-pressed="true"]');
      g.font = css.fontStyle + ' ' + css.fontWeight + ' ' + css.fontSize + ' ' + css.fontFamily; g.textBaseline = 'alphabetic';
      var up = g.measureText('x').fontBoundingBoxAscent, i = 0;
      if (on) { var b = t.parentNode.getBoundingClientRect(); g.fillRect(b.left, b.top, b.width, b.height); g.globalCompositeOperation = 'destination-out'; }
      Array.from(t.data).forEach(function (ch) {
        r.setStart(t, i); r.setEnd(t, i += ch.length); var q = r.getClientRects()[0];
        if (q && q.width) { if (ch.trim()) g.fillText(ch, q.left, q.top + up); last = q; }
      });
      var after = t === t.parentNode.firstChild && /^"(.*)"$/.exec(getComputedStyle(t.parentNode, '::after').content);
      if (after && last) { var e = t.parentNode.lastChild === t ? last : t.parentNode.lastElementChild.getClientRects()[0] || last; g.fillText(after[1], e.right, last.top + up); }
      g.globalCompositeOperation = 'source-over';
    }
  }
  function twigs(g) {                                      // the tree's lines, as home.css draws them
    tree.querySelectorAll('li').forEach(function (li) {
      var b = li.getBoundingClientRect(), em = parseFloat(getComputedStyle(li).fontSize); if (!b.height || li.closest(SHUT)) return;
      var x = Math.round(b.left), y = Math.round(b.top), k = Math.round(b.top + em * 0.7);
      g.fillRect(x, y, 1, (li.nextElementSibling ? Math.round(b.bottom) : k + 1) - y); g.fillRect(x, k, Math.round(em), 1);
    });
  }
  function portrait(p) {                                   // Floyd–Steinberg: dark is a block
    if (!img.complete || !img.naturalWidth) return;
    var b = img.getBoundingClientRect(), u = 2, w = Math.round(b.width / u), h = Math.round(b.height / u), x0 = Math.round(b.left / u) * u, y0 = Math.round(b.top / u) * u;
    var s = el('canvas'), g = s.getContext('2d'); s.width = w; s.height = h; g.drawImage(img, 0, 0, w, h);
    var d = g.getImageData(0, 0, w, h).data, v = new Float32Array(w * h); ctx.fillStyle = INK;
    for (var i = 0; i < v.length; i++) v[i] = d[i * 4] * 0.299 + d[i * 4 + 1] * 0.587 + d[i * 4 + 2] * 0.114;
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
      var k = y * w + x, dark = v[k] < 118, e = (v[k] - (dark ? 0 : 255)) / 16;
      if (dark) { var was = hit(p, x0 + (x + 0.5) * u, y0 + (y + 0.5) * u); if (!was) ctx.fillRect(x0 + x * u, y0 + y * u, u, u); add(x0 + x * u, y0 + y * u, u, u, u * u, was); }
      if (x + 1 < w) v[k + 1] += e * 7; if (y + 1 < h) { if (x) v[k + w - 1] += e * 3; v[k + w] += e * 5; if (x + 1 < w) v[k + w + 1] += e; }
    }
  }
  function build() {
    var dpr = devicePixelRatio || 1; U = Math.max(2, Math.round(parseFloat(getComputedStyle(say).fontSize) / 15)); C = U * 4;
    W = Math.floor(innerWidth / C); H = Math.floor(innerHeight / C); food = new Uint32Array(W * H); total = eaten = 0; parts = [];
    width = innerWidth; height = innerHeight; D = dpr; cv.width = Math.round(innerWidth * dpr); cv.height = Math.round(innerHeight * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    print(say, U, function (g) { type(g, say); }, [part(say)]);
    print(tree, 1, function (g) { type(g, tree); twigs(g); }, Array.from(tree.querySelectorAll('.sort, .root, li, .meta')).filter(function (n) { return !n.closest(SHUT); }).map(part));
    print(foot, 1, function (g) { type(g, foot); }, [part(foot)]);
    portrait(part(img));
    if (guest) {
      var p = part(guest), b = guest.getBoundingClientRect();
      for (var r = 0; r < H; r++) for (var c = 0; c < W; c++) { var x = (c + 0.5) * C, y = (r + 0.5) * C; if (x > b.left && x < b.right && y > b.top && y < b.bottom) { var was = hit(p, x, y); add(c * C, r * C, C, C, C * C / 4, was); if (was) square([c, r]); } }
    }
  }

  /* ---------------------------------------------------------------- 2. ruins */

  var NONE = 'linear-gradient(#0000,#0000)', WHOLE = 'linear-gradient(#000,#000)';
  // ls: the layers of holes, cut out of the whole (a mask that is everything but them); []: whole again; null: nothing left.
  // The holes keep their size and their place from the top left, whatever the node grows to. home.css moves the first
  // layer with the words of a row that is held.
  function mask(node, ls) {
    var some = ls && ls.length, st = node.style, list = function (f, last) { return some ? ls.map(f).concat(last).join(',') : ''; };
    var im = ls ? list(function (l) { return l.url || NONE; }, WHOLE) : NONE, size = list(function (l) { return l.w / Q + 'px ' + l.h / Q + 'px'; }, 'auto'), again = list(function () { return 'no-repeat'; }, 'repeat');
    ['webkitMask', 'mask'].forEach(function (p) {
      if (!(p + 'Image' in st)) return;
      st[p + 'Image'] = im; st[p + 'Size'] = size; st[p + 'Repeat'] = again; st[p + 'Composite'] = some ? (p === 'mask' ? 'exclude' : 'xor') : ''; st[p + 'Clip'] = some ? 'no-clip' : '';
    });
  }
  function went(x, y) { var c = Math.floor(x / C), r = Math.floor(y / C); return c >= 0 && r >= 0 && c < W && r < H && gone[r * W + c] === 1; }
  function close(x, y) { return near[Math.max(0, Math.min(H - 1, Math.floor(y / C))) * W + Math.max(0, Math.min(W - 1, Math.floor(x / C)))] === 1; }
  function orphan(s, x, y) {                               // is the nearest block of what was printed there an eaten one?
    var u = s.u, bx = Math.floor(x / u) - s.x0, by = Math.floor(y / u) - s.y0, kept = 1e9, lost = 1e9, far = u > 1 ? 2 : 4;   // small type is thin: a stroke can be that far from its nearest block
    for (var j = by - far; j <= by + far; j++) for (var i = bx - far; i <= bx + far; i++) {
      if (i < 0 || j < 0 || i >= s.w || j >= s.h || !s.on[j * s.w + i] || s.on[j * s.w + i] === 3) continue;
      var l = (s.x0 + i) * u, t = (s.y0 + j) * u, dx = Math.max(l - x, 0, x - l - u), dy = Math.max(t - y, 0, y - t - u), d = dx * dx + dy * dy;
      if (s.on[j * s.w + i] === 2 || went(l + u / 2, t + u / 2)) lost = Math.min(lost, d); else kept = Math.min(kept, d);
    }
    return lost < 1e9 && lost <= kept;
  }
  function inked(s, x, y) {                                // is there type at this point, or right next to it?
    var bx = Math.floor(x / s.u) - s.x0, by = Math.floor(y / s.u) - s.y0;
    for (var j = by - 1; j <= by + 1; j++) for (var i = bx - 1; i <= bx + 1; i++) if (i >= 0 && j >= 0 && i < s.w && j < s.h && s.on[j * s.w + i]) return true;
    return false;
  }
  function cut(p) {                                        // the part's old holes, and this game's
    var old = holes.get(p.node) || [], all = eaten >= total, any = false;
    var ls = p.layers.map(function (d, n) {
      var o = old[n], lw = d[3] ? Math.round(d[0] * Q) : Math.ceil(d[0] * Q) + 1, lh = Math.round(d[1] * Q), w = Math.max(1, lw, o ? o.w : 0), h = Math.max(1, lh, o ? o.h : 0), a = new Uint8Array(w * h), k;
      if (o) for (var r = 0; r < o.h; r++) a.set(o.a.subarray(r * o.w, (r + 1) * o.w), r * w);
      for (var j = 0; j < lh; j++) for (var i = Math.round(d[2] * Q); i < lw; i++) {
        if (a[k = j * w + i]) continue;
        var x = p.x + (i + 0.5) / Q, y = p.y + (j + 0.5) / Q;
        if (p.skip.some(function (m) { return x >= m.left && x < m.right && y >= m.top && y < m.bottom; })) continue;
        if (p.ink ? p.s && close(x, y) && (orphan(p.s, x, y) || (went(x, y) && inked(p.s, x, y))) : all || went(x, y) || (p.s && close(x, y) && orphan(p.s, x, y))) a[k] = 1;
      }
      if (a.indexOf(1) < 0) return { w: w, h: h, a: a, url: '' };
      var c = el('canvas'), g = c.getContext('2d'), im = g.createImageData(w, h); c.width = w; c.height = h; any = true;
      for (k = 0; k < a.length; k++) if (a[k]) im.data[k * 4 + 3] = 255;
      g.putImageData(im, 0, 0); return { w: w, h: h, a: a, url: 'url(' + c.toDataURL() + ')' };
    });
    if (!any) { holes.delete(p.node); return mask(p.node, []); }
    holes.set(p.node, ls); mask(p.node, all && !p.ink ? null : ls);
  }

  /* ---------------------------------------------------------------- 3. the game */

  // ink: false paper, true a black block, a canvas a block with markings.
  function square(c, ink) {
    ctx.fillStyle = '#fff'; ctx.fillRect(c[0] * C, c[1] * C, C, C);
    if (ink && ink.getContext) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(ink, Math.round(c[0] * C * D), Math.round(c[1] * C * D)); ctx.restore(); }
    else if (ink) { ctx.fillStyle = INK; ctx.fillRect(c[0] * C, c[1] * C, C - 1, C - 1); }
  }
  // A bite with something in it, as the head comes in, turned inside out: ink where it was paper, paper where it was ink.
  function negative(c) {
    var x = Math.round(c[0] * C * D), y = Math.round(c[1] * C * D), n = Math.max(1, Math.round((C - 1) * D)), d = ctx.getImageData(x, y, n, n), p = d.data;
    for (var i = 0; i < p.length; i += 4) { var on = p[i + 3] > 128 && p[i] < 128; p[i] = p[i + 1] = p[i + 2] = on ? 255 : 10; p[i + 3] = 255; }
    var t = el('canvas'); t.width = t.height = n; t.getContext('2d').putImageData(d, 0, 0); return t;
  }
  function bite(c) { var k = c[1] * W + c[0], n = food[k]; if (n) ate = negative(c); food[k] = 0; eaten += n; gone[k] = 1; return n; }
  function start(k) {
    scrollTo(0, 0); cv.hidden = false; build(); root.classList.add('blocks'); state = 'run';
    gone = new Uint8Array(W * H); owed = 0;        // what was eaten before is in the parts: build() left it out
    var r = line.getBoundingClientRect(), x = Math.round((r.left + r.right) / 2 / C), y = Math.min(H - 3, Math.ceil(r.bottom / C) + 1);
    dir = DIR[k]; queue = []; body = [];
    for (var i = 0; i < 6; i++) body.push([x - dir[0] * i, Math.max(0, Math.min(H - 1, y - dir[1] * (i - 5)))]);
    tiles = body.map(function () { return null; });
    body.forEach(function (c) { bite(c); square(c, true); }); beat();
  }
  function beat() { clearTimeout(timer); timer = setTimeout(function () { step(); if (state === 'run') beat(); }, fast ? 22 : 62); }
  function turn(k) {
    if (state === 'idle') return start(k); if (state !== 'run') return;
    var d = DIR[k], l = queue.length ? queue[queue.length - 1] : dir; if ((d[0] + l[0] || d[1] + l[1]) && d !== l && queue.length < 3) queue.push(d);
  }
  function step() {
    if (queue.length) dir = queue.shift();
    var n = [(body[0][0] + dir[0] + W) % W, (body[0][1] + dir[1] + H) % H];
    for (var i = 0; i < body.length - 1; i++) if (body[i][0] === n[0] && body[i][1] === n[1]) return end();
    ate = null; if (bite(n)) owed++;                       // a block longer every bite with something in it
    body.unshift(n);
    if (owed) {                                            // it grows: the new block is at the head, the rest stay where they are
      owed--; tiles.unshift(ate); square(n, tiles[0] || true);
    } else {                                               // it moves: the skin goes with it, a block on
      var t = body.pop(); if (t[0] !== n[0] || t[1] !== n[1]) square(t);
      body.forEach(function (c, i) { if (!i || tiles[i] !== tiles[i - 1]) square(c, tiles[i] || true); });
    }
    if (eaten >= total) end();
  }
  function end(now) {
    clearTimeout(timer); state = 'over'; fast = false; var n = 0; if (now) return ruins();
    blink = setInterval(function () { n++; body.forEach(function (c, i) { square(c, n % 2 === 0 && (tiles[i] || true)); }); if (n === 6) { clearInterval(blink); ruins(); } }, 110);
  }
  function ruins() {
    near = new Uint8Array(W * H);                          // the squares next to an eaten one: only there can a pixel lose its block
    gone.forEach(function (g, k) { if (g) for (var j = -1; j < 2; j++) for (var i = -1; i < 2; i++) { var c = k % W + i, r = Math.floor(k / W) + j; if (c >= 0 && r >= 0 && c < W && r < H) near[r * W + c] = 1; } });
    state = 'idle'; Q = Q || devicePixelRatio || 1; parts.forEach(cut); root.classList.remove('blocks'); cv.hidden = true;
  }
  function restore() { if (state !== 'idle') return; gone = null; holes.forEach(function (ls, node) { mask(node, []); }); holes.clear(); Q = 0; }

  var WASD = { w: 'ArrowUp', a: 'ArrowLeft', s: 'ArrowDown', d: 'ArrowRight' };   // the letters steer as the arrows do
  function key(e) { return DIR[e.key] ? e.key : WASD[e.key.length === 1 ? e.key.toLowerCase() : ''] || null; }
  doc.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && state === 'run') return end(true);
    if (e.ctrlKey || e.metaKey || e.altKey || e.target.isContentEditable || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    if (e.key === ' ') {                                   // the space bar lets it out, up into the picture (but not off a button or a link)
      if (state === 'run') e.preventDefault();
      else if (state === 'idle' && !e.repeat && (e.target === doc.body || e.target === root)) { e.preventDefault(); turn('ArrowUp'); }
      return;
    }
    var k = key(e); if (!k) return;
    e.preventDefault(); if (e.repeat) { fast = state === 'run' && !queue.length && DIR[k] === dir; return; } turn(k);
  });
  doc.addEventListener('keyup', function (e) { if (key(e)) fast = false; });
  var down = null;
  cv.addEventListener('pointerdown', function (e) { down = [e.clientX, e.clientY]; });
  cv.addEventListener('pointerup', function (e) {          // a swipe steers, a tap ends it
    if (!down) return; var x = e.clientX - down[0], y = e.clientY - down[1]; down = null;
    if (Math.max(Math.abs(x), Math.abs(y)) < 18) { if (state === 'run') { end(true); swallow(); } }
    else turn(Math.abs(x) > Math.abs(y) ? (x > 0 ? 'ArrowRight' : 'ArrowLeft') : (y > 0 ? 'ArrowDown' : 'ArrowUp'));
  });
  face.addEventListener('click', function () { if (state === 'idle') turn('ArrowUp'); });   // a click on the portrait lets it out, up into the picture
  function swallow() {                                     // the canvas is gone before the tap's click: it must not open what was under it
    var f = function (e) { e.preventDefault(); e.stopPropagation(); };
    doc.addEventListener('click', f, true); setTimeout(function () { doc.removeEventListener('click', f, true); }, 450);
  }
  addEventListener('resize', function () {                 // another layout: the bites would be in the wrong places
    if (!gone || (innerWidth === width && Math.abs(innerHeight - height) < (innerWidth < 900 ? 160 : 1))) return;
    if (state !== 'idle') { clearTimeout(timer); clearInterval(blink); state = 'idle'; root.classList.remove('blocks'); cv.hidden = true; } restore();
  });
  doc.addEventListener('visibilitychange', function () { if (state === 'run') { if (doc.hidden) clearTimeout(timer); else beat(); } });
})();
