/* pages.js — a side column and a reading pane.
 *
 * Wide screens: every page is still one screen. On the left, fixed, the headline, the date, and the
 * chapters of the page (its section headings, built into a list here; the one you are reading is
 * marked as you go). On the right, the article, which scrolls on its own between the two fixed lines.
 * So you always see the whole shape of a page, and nothing is ever cut in the middle of a paragraph.
 * Phones: an ordinary page that scrolls between the two lines.
 *
 *   1. build    move the headline (and date, and an archive's one-liner) into the side column; list the chapters
 *   2. measure  size the headline to the side column; tell the CSS how tall the pane is (images fit in it)
 *   3. follow   which chapter is being read: marked in the list, counted in the bar (← 2 / 5 →)
 *   4. move     chapter to chapter with the bar's arrows or ← →; the wheel anywhere scrolls the pane
 *
 * RB.pages keeps the name it had when long pages were turned like a book: a "page" is now a chapter.
 */
(function () {
  'use strict';

  var RB = window.RB, doc = document, root = doc.documentElement;
  if (!RB || !RB.bar) return;

  var flow = doc.querySelector('.wp-site-blocks');
  var pager = RB.bar.querySelector('.rb-pager'),
      prevBtn = pager.querySelector('.rb-prev'), nextBtn = pager.querySelector('.rb-next'), count = pager.querySelector('.rb-count');
  var aside = null, toc = null, links = [], heads = [], page = 0;
  var WIDE = window.matchMedia('(min-width: 900px) and (min-height: 540px)');

  function wide() { return WIDE.matches; }
  // what scrolls: the pane on wide screens, the window on phones
  function scroller() { return wide() ? flow : (doc.scrollingElement || root); }
  function viewTop() { return wide() ? flow.getBoundingClientRect().top : (doc.querySelector('.rb-mast') || { offsetHeight: 0 }).offsetHeight; }
  function viewH() { return wide() ? flow.clientHeight : innerHeight; }

  /* ---------- 1. build --------------------------------------------------------------------- */

  // A photo-heavy post is a contact sheet: the pictures in narrow columns (see theme.css).
  var gallery = (function () {
    var c = flow && flow.querySelector('.entry-content');
    if (!c) return false;
    var pics = c.querySelectorAll('figure img').length,
        words = (c.textContent.match(/[A-Za-z]+|[㐀-鿿]/g) || []).length;
    return pics >= 6 && words < pics * 40;
  })();
  root.classList.toggle('rb-gallery', gallery);

  function build() {
    if (!flow) return;
    var main = flow.querySelector('main') || flow;
    var h1 = doc.querySelector('h1.rb-title');
    aside = RB.el('aside', 'rb-aside');
    aside.setAttribute('aria-label', 'This page');
    if (h1) aside.appendChild(h1);
    // the date and category under a post's headline: a template part before the article (not in a list)
    var content = main.querySelector('.entry-content');
    Array.prototype.forEach.call(main.querySelectorAll('.wp-block-template-part'), function (part) {
      if (part.closest('li') || aside.contains(part)) return;
      if (content && (content.compareDocumentPosition(part) & Node.DOCUMENT_POSITION_FOLLOWING)) return;   // after the article
      if (/\d{4}/.test(part.textContent)) aside.appendChild(part);
    });
    var lede = doc.querySelector('.rb-lede');
    if (lede) aside.appendChild(lede);

    // the chapters: the article's own headings. Pages here mix levels freely (project pages number their
    // chapters as <h3>, an <h1> inside an article is a section too), so h1-h3 all count, in order; if that
    // makes a list too long to take in at a glance, the smallest level goes.
    if (content) {
      heads = Array.prototype.filter.call(content.querySelectorAll('h1, h2, h3'), function (h) {
        return !h.classList.contains('rb-dup') && !h.closest('figure, details, li, table') && h.textContent.trim();
      });
      if (heads.length > 14) heads = heads.filter(function (h) { return h.tagName !== 'H3'; });
    }
    if (heads.length >= 2) {
      toc = RB.el('nav', 'rb-toc');
      toc.setAttribute('aria-label', 'Chapters');
      var ol = RB.el('ol');
      heads.forEach(function (h, i) {
        if (!h.id) h.id = 'ch-' + (i + 1);
        var li = RB.el('li'), a = RB.el('a');
        a.href = '#' + h.id;
        a.textContent = plain(h);
        a.addEventListener('click', function (e) { e.preventDefault(); go(i); });
        li.appendChild(a); ol.appendChild(li); links.push(a);
      });
      toc.appendChild(ol);
      aside.appendChild(toc);
    }
    // Variants A and C (theme.js §0) have no side column: the same aside simply opens the article.
    var read = root.getAttribute('data-read');
    if (read === 'a' || read === 'c') main.insertBefore(aside, main.firstChild);
    else doc.body.insertBefore(aside, flow);
    pager.setAttribute('aria-label', 'Chapters');
    prevBtn.setAttribute('aria-label', 'Previous chapter');
    nextBtn.setAttribute('aria-label', 'Next chapter');
  }

  // a heading's words, without the second copy the rubber engine keeps of them
  function plain(h) {
    var c = h.cloneNode(true);
    Array.prototype.forEach.call(c.querySelectorAll('.rl'), function (n) { n.remove(); });
    return c.textContent.replace(/\s+/g, ' ').trim();
  }

  /* ---------- 2. measure ------------------------------------------------------------------- */

  /* The headline: as big as its longest word allows in the side column (or across a phone), and no more
     than its share of the height. theme.js measured the words (in em); this checks the real thing. */
  function sizeTitle(h1, width, maxH) {
    if (!h1 || !h1.rbLongest) return;
    var s = Math.min(width * 0.94 / h1.rbLongest, Math.sqrt(maxH * width * 0.8 / (0.92 * h1.rbTotal)), maxH * 0.86);
    s = RB.clamp(s, 28, 320);
    var cv = h1.querySelector('canvas');                   // the strings hang over the edge; they do not count
    if (cv) cv.style.display = 'none';
    for (var i = 0; i < 10; i++) {
      h1.style.setProperty('--rb-h1', s.toFixed(1) + 'px');
      if (s <= 28 || (h1.offsetHeight <= maxH + 2 && h1.scrollWidth <= h1.clientWidth + 1)) break;
      s = Math.max(28, s * 0.92);
    }
    if (cv) cv.style.display = '';
  }

  function layout() {
    var h1 = doc.querySelector('h1.rb-title');
    if (!flow) {                                           // lock screen, 404: one screen by construction
      sizeTitle(h1, innerWidth * 0.94, innerHeight * 0.3);
      RB.emit('layout');
      return;
    }
    var mast = doc.querySelector('.rb-mast'), top = mast ? mast.offsetHeight : 0,
        ph = Math.max(200, innerHeight - top - RB.bar.offsetHeight);
    root.style.setProperty('--rb-ph', ph + 'px');
    var pad = function (el) { var cs = getComputedStyle(el); return (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0); };
    var read = root.getAttribute('data-read'), share = { side: toc ? 0.4 : 0.6, a: 0.24, b: 0.2, c: 0.14 }[read] || 0.4;
    if (wide()) sizeTitle(h1, aside.clientWidth - pad(aside), ph * share);
    else sizeTitle(h1, aside.clientWidth - pad(aside), ph * Math.min(share, 0.3));
    follow();
    RB.emit('layout');
  }

  /* ---------- 3. follow -------------------------------------------------------------------- */

  // The chapter being read: the last heading that has come up past a third of the view.
  function current() {
    if (!heads.length) return 0;
    var line = viewTop() + viewH() * 0.33, n = 0, s = scroller();
    for (var i = 0; i < heads.length; i++) if (heads[i].getBoundingClientRect().top <= line) n = i;
    if (s.scrollTop > 4 && s.scrollTop + s.clientHeight >= s.scrollHeight - 4) n = heads.length - 1;   // at the very end
    return n;
  }

  function show(n) {
    pager.hidden = heads.length < 2;
    if (pager.hidden) return;
    count.innerHTML = '<b>' + (n + 1) + '</b> / ' + heads.length;
    prevBtn.disabled = n === 0 && scroller().scrollTop < 4;
    nextBtn.disabled = n === heads.length - 1;
    links.forEach(function (a, i) { if (i === n) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current'); });
    // keep the marked chapter in sight in a long list
    var a = links[n];
    if (a && toc && toc.scrollHeight > toc.clientHeight) {
      var t = a.offsetTop - toc.offsetTop;
      if (t < toc.scrollTop || t > toc.scrollTop + toc.clientHeight - a.offsetHeight) toc.scrollTop = t - toc.clientHeight / 3;
    }
  }

  function follow() {
    var n = current();
    show(n);
    if (n !== page) { page = n; RB.emit('page', page); }
  }

  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { ticking = false; follow(); });
  }

  /* ---------- 4. move ---------------------------------------------------------------------- */

  function go(n) {
    if (!heads.length) return;
    n = RB.clamp(n, 0, heads.length - 1);
    var s = scroller(), y = heads[n].getBoundingClientRect().top - viewTop() + s.scrollTop - 10;
    if (n === 0 && y < 160) y = 0;                         // the first chapter: from the top
    s.scrollTo({ top: Math.max(0, y), behavior: RB.reduced ? 'auto' : 'smooth' });
  }
  function next() { go(current() + 1); }
  function prev() {
    var n = current(), s = scroller();
    // in the middle of a chapter, ← goes back to its start; at its start, to the one before
    var at = heads[n] ? heads[n].getBoundingClientRect().top - viewTop() : 0;
    if (at < -40) go(n); else if (n > 0) go(n - 1); else s.scrollTo({ top: 0, behavior: RB.reduced ? 'auto' : 'smooth' });
  }

  prevBtn.addEventListener('click', prev);
  nextBtn.addEventListener('click', next);

  function busy(target) {
    if (doc.querySelector('.lightbox:not([hidden])')) return true;                      // the lightbox
    if (doc.querySelector('.rb-mast.rb-open')) return true;                         // the index, on a phone
    return !!(target && target.closest && target.closest('input, textarea, select, [contenteditable], [role="slider"], video, model-viewer, iframe'));
  }

  // ← → jump chapters. Up/down, Page Up/Down, Space, Home, End scroll the pane even when it does not have focus.
  doc.addEventListener('keydown', function (e) {
    if (!flow || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || busy(e.target)) return;
    var k = e.key;
    if (k === 'ArrowRight' && heads.length > 1) next();
    else if (k === 'ArrowLeft' && heads.length > 1) prev();
    else if (wide() && !flow.contains(doc.activeElement)) {
      var h = flow.clientHeight, onControl = e.target.closest && e.target.closest('a, button, summary');
      var by = k === 'ArrowDown' ? 60 : k === 'ArrowUp' ? -60 :
               k === 'PageDown' || (k === ' ' && !e.shiftKey && !onControl) ? h * 0.85 :
               k === 'PageUp' || (k === ' ' && e.shiftKey && !onControl) ? -h * 0.85 : 0;
      if (k === 'Home') flow.scrollTo({ top: 0 });
      else if (k === 'End') flow.scrollTo({ top: flow.scrollHeight });
      else if (by) flow.scrollBy({ top: by, behavior: RB.reduced ? 'auto' : 'smooth' });
      else return;
    } else return;
    e.preventDefault();
  });

  // The wheel over the side column, the masthead or the margins scrolls the article too: there is only one
  // thing on the page that scrolls.
  window.addEventListener('wheel', function (e) {
    if (!flow || !wide() || e.ctrlKey || flow.contains(e.target) || busy(e.target)) return;
    if (toc && toc.contains(e.target) && toc.scrollHeight > toc.clientHeight) return;   // a long chapter list scrolls itself
    if (e.target.closest && e.target.closest('.rb-player')) return;                   // the player has its own ideas
    flow.scrollBy({ top: e.deltaMode === 1 ? e.deltaY * 18 : e.deltaY });
  }, { passive: true });

  /* ---------- keep up ---------------------------------------------------------------------- */

  var pending = 0;
  function relayout() {
    if (pending) return;
    pending = setTimeout(function () { pending = 0; layout(); }, 60);
  }
  window.addEventListener('resize', relayout);
  doc.addEventListener('load', function (e) { if (e.target && /^(IMG|VIDEO|IFRAME)$/.test(e.target.tagName)) onScroll(); }, true);
  doc.addEventListener('toggle', onScroll, true);
  if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(relayout);
  RB.on('reflow', relayout);

  RB.pages = {
    go: go, next: next, prev: prev, relayout: relayout,
    of: function (el) {                                    // the chapter an element is in
      var n = 0;
      heads.forEach(function (h, i) { if (h === el || (h.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING)) n = i; });
      return n;
    },
    get page() { return page; }, get count() { return Math.max(1, heads.length); }
  };

  try { build(); } catch (e) { if (window.console) console.warn('pages.js', e); }
  if (flow) {
    flow.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    if (!flow.hasAttribute('tabindex')) flow.setAttribute('tabindex', '-1');      // focusable for the keyboard, not in the tab order
  }
  layout();
  // an address with #something: scroll the pane (or the page) to it
  if (flow && location.hash.length > 1) {
    var target = null;
    try { target = doc.getElementById(decodeURIComponent(location.hash.slice(1))); } catch (err) {}
    if (target && flow.contains(target)) setTimeout(function () { target.scrollIntoView({ block: 'start' }); }, 0);
  }
  root.classList.add('rb-paged');
})();
