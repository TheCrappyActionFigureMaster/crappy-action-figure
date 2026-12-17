/* 3 · CLASSIFIEDS — a page of small ads. Nothing is cut and nothing is hidden: a short post takes one column, a long one
   two or three, so length is something you see. Each lands wherever the page is shortest. What is left over at the foot
   of a column is let to the next page. */
PG.layout(function (m, stage) {
  'use strict';
  var el = PG.el, G = 32, ads = [], page = el('div', 'page'), fillers = [];
  stage.appendChild(PG.path(m));
  var n = m.count, noun = m.project ? (n === 1 ? ' work' : ' works') : (n === 1 ? ' notice' : ' notices');
  stage.appendChild(el('header', '', [el('span', '', n + noun), el('h1', '', m.title), el('span', 'no', m.pages.length > 1 ? PG.pager(m) : 'Page 1')]));
  if (m.lede) stage.appendChild(m.lede);
  stage.appendChild(page);
  m.posts.forEach(function (p, i) {
    var kids = [], r, ar, cap;
    if (p.media.length) {
      cap = el('p', 'cap'); r = PG.reel(p.media.map(function (b) { return b.el; }), say); ar = PG.arrows(r);
      var ratio = p.media[0].ar || 1.4;
      r.el.style.aspectRatio = Math.max(0.78, Math.min(2.4, ratio));
      if (p.href) r.el.addEventListener('click', function () { location.href = p.href; });
      kids.push(el('div', 'pic', [r.el, el('div', 'under', [cap, ar])]));
    }
    function say() { cap.textContent = p.media[r.at()].cap || ''; ar.show(); cap.parentNode.classList.toggle('none', ar.hidden && !cap.textContent); }
    if (!m.project) kids = kids.concat(p.text);
    var h = el('h2', '', p.href ? PG.link(p.title, p.href) : p.title), body = el('div', 'body words', kids), ad = el('article', '', [h, p.date ? el('time', '', p.date) : null, body]);
    ad.id = p.id; page.appendChild(ad);
    ads.push({ el: ad, body: body, want: m.project ? (i === 0 ? 2 : 1) : p.words > 450 ? 3 : p.words > 170 ? 2 : 1, say: r ? say : null });
  });
  stage.appendChild(el('footer', '', [PG.pager(m), PG.onward(m)]));

  function lay() {
    var W = page.clientWidth, N = Math.max(1, Math.min(5, Math.floor((W + G) / (255 + G)))), used = ads.reduce(function (s, a) { return s + a.want; }, 0);
    N = Math.max(1, Math.min(N, Math.max(used, 2)));
    var c = (W - (N - 1) * G) / N, foot = [], i; for (i = 0; i < N; i++) foot.push(0);
    ads.forEach(function (a) {
      var s = Math.min(N, a.want), best = 0, y = Infinity, j, t, w;
      for (w = s; w >= Math.max(1, a.want > 1 ? s - 1 : s); w--) for (j = 0; j + w <= N; j++) { t = Math.max.apply(0, foot.slice(j, j + w)); if (t < y - 4) { y = t; best = j; s = w; } }
      a.el.style.width = s * c + (s - 1) * G + 'px'; a.body.style.columnCount = m.project ? 1 : s; if (a.say) a.say();
      a.el.style.left = best * (c + G) + 'px'; a.el.style.top = y + 'px'; a.el.classList.toggle('in', best > 0);
      for (j = best; j < best + s; j++) foot[j] = y + a.el.offsetHeight + G;
    });
    var H = Math.max.apply(0, foot); page.style.height = H + 'px';
    fillers.forEach(function (f) { f.remove(); }); fillers = [];
    var up = m.pages[m.page], list = [].map.call(stage.querySelectorAll('footer .pg-on a'), function (a) { return { name: a.textContent, href: a.getAttribute('href') }; }), done = false;
    for (i = 0; i < N; i++) {
      if (H - foot[i] < 170 || done || !(up || list.length)) continue;
      for (var e = i; e + 1 < N && Math.abs(foot[e + 1] - foot[i]) < 4;) e++;
      var f = el('div', 'let', up ? ['This column continues on ', PG.link('page ' + up.name, up.href)] : ['See also ', PG.link(list[0].name, list[0].href)]);
      f.style.cssText = 'left:' + i * (c + G) + 'px;width:' + ((e - i + 1) * c + (e - i) * G) + 'px;top:' + foot[i] + 'px;height:' + Math.min(230, H - foot[i] - G) + 'px';
      page.appendChild(f); fillers.push(f); done = true;
    }
  }
  PG.ready(lay);
});
