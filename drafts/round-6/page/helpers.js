/* cards() and steps(): were in src/design/page/page.js; deck, spines and pile need them. */
  // Blocks as cards no taller than H: long words go on in a second card (§ 3.2), cut between paragraphs. `host` is
  // where a card has its real width; it is empty again afterwards. Run it again when the window changes.
  function cards(list, host, H) {
    var out = [];
    host.textContent = '';
    list.forEach(function (b) {
      if (b.fig) { out.push({ b: b, el: el('section', 'card pic', [tag(b), b.el]) }); return; }
      var part = [], box;
      function open() { box = el('div', 'in'); var c = { b: b, el: el('section', 'card copy', [el('p', 'tag', ''), box]) }; part.push(c); host.appendChild(c.el); }
      open();
      b.els.forEach(function (e) {
        box.appendChild(e);
        if (box.childNodes.length > 1 && part[part.length - 1].el.offsetHeight > H && !(box.childNodes.length === 2 && box.firstChild.tagName === 'H2')) { box.removeChild(e); open(); box.appendChild(e); }
      });
      part.forEach(function (c, i) { c.el.firstChild.textContent = b.tag + (part.length > 1 ? '.' + (i + 1) : ''); out.push(c); });
    });
    host.textContent = '';
    return out;
  }
  // The page stands still and scrolling only counts: a turn of the wheel, a swipe, a key is one step.
  // steps(show) → { size(n), go(k), at() }
  function steps(show) {
    var track = el('div', 'pg-track'), n = 0, at = -1, STEP = 120;
    track.setAttribute('aria-hidden', 'true'); doc.body.appendChild(track); root.classList.add('pg-steps');
    function look() { var k = Math.max(0, Math.min(n - 1, Math.round(scrollY / STEP))); if (k !== at) { at = k; show(k); } }
    function go(k) { scrollTo({ top: Math.max(0, Math.min(n - 1, k)) * STEP, behavior: 'instant' }); look(); }
    addEventListener('scroll', look, { passive: true });
    doc.addEventListener('keydown', function (e) {
      if (e.ctrlKey || e.metaKey || e.altKey || root.classList.contains('lightbox-open') || /INPUT|TEXTAREA|SELECT|MODEL-VIEWER|VIDEO/.test(e.target.tagName)) return;
      var d = { ArrowDown: 1, ArrowRight: 1, PageDown: 1, ArrowUp: -1, ArrowLeft: -1, PageUp: -1, Home: -1e6, End: 1e6 }[e.key];
      if (e.key === ' ' && !/^(BUTTON|A|SUMMARY)$/.test(e.target.tagName)) d = e.shiftKey ? -1 : 1;
      if (d) { e.preventDefault(); go(at + d); }
    });
    return { go: go, at: function () { return at; }, size: function (k) {
      n = k; track.textContent = '';
      for (var i = 0; i < n; i++) track.appendChild(el('i'));
      at = -1; look();
    } };
  }
