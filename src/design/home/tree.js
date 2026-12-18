/* tree.js — "sort  name  modified  size" over the home page's tree really sorts it, and you get to watch.
 *
 *   name       insertion sort   the way you would sort index cards by hand
 *   modified   merge sort       stable: what was filed on the same day keeps its order
 *   size       quicksort        the pivot is the row that steps out of line
 *
 * The algorithms are generators that know nothing about the page: each sorts a plain array and yields one small step
 * at a time (['cmp', i, j], ['swap', i, j], ['move', from, to], and stage directions ['hold', i], ['pivot', i]). Every
 * folder runs its own at the same time, and so do the folders themselves: a folder is as recent as its newest page and
 * as big as all of them together.
 */
(function () {
  'use strict';
  const doc = document, reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function swap(a, i, j) { const t = a[i]; a[i] = a[j]; a[j] = t; }
  function move(a, from, to) { a.splice(to, 0, a.splice(from, 1)[0]); }

  function* insertion(a, lt) {
    for (let i = 1; i < a.length; i++) {
      yield ['hold', i];                                   // pick up the next card…
      let j = i;
      while (j > 0) {                                      // …walk up until it is not smaller…
        yield ['cmp', j - 1, i];
        if (lt(a[i], a[j - 1])) j--; else break;
      }
      if (j < i) { move(a, i, j); yield ['move', i, j]; }  // …and slot it in there.
    }
  }

  function* merge(a, lt, lo, hi) {
    if (lo === undefined) { lo = 0; hi = a.length; }
    if (hi - lo < 2) return;
    const mid = (lo + hi) >> 1;
    yield* merge(a, lt, lo, mid);
    yield* merge(a, lt, mid, hi);
    yield ['range', lo, hi];                               // two sorted runs, lo..j-1 and j..hi-1
    for (let i = lo, j = mid; i < j && j < hi; i++) {
      yield ['cmp', i, j];
      if (lt(a[j], a[i])) { move(a, j, i); yield ['move', j, i]; j++; }   // strict "<" keeps it stable
    }
  }

  function* quick(a, lt, lo, hi) {
    if (lo === undefined) { lo = 0; hi = a.length - 1; }
    if (lo >= hi) return;
    yield ['range', lo, hi + 1];
    const mid = (lo + hi) >> 1;                            // middle pivot: sorted input is not its worst case
    yield ['pivot', mid];
    if (mid !== hi) { swap(a, mid, hi); yield ['swap', mid, hi]; }        // park the pivot at the end
    let p = lo;
    for (let j = lo; j < hi; j++) {
      yield ['cmp', j, hi];
      if (lt(a[j], a[hi])) { if (j !== p) { swap(a, p, j); yield ['swap', p, j]; } p++; }
    }
    if (p !== hi) { swap(a, p, hi); yield ['swap', p, hi]; }              // the pivot lands where it belongs
    yield* quick(a, lt, lo, p - 1);
    yield* quick(a, lt, p + 1, hi);
  }

  const ALGO = { N: insertion, M: merge, S: quick };
  const KEY = {
    N: li => li.querySelector('.n').firstChild.textContent.trim().toLowerCase(),
    M: li => li.dataset.m || '',
    S: li => +li.dataset.b || -1
  };

  // FLIP. `first` is read while older animations may still be running, so a row that is
  // interrupted mid-flight simply continues from wherever it is on screen.
  function flip(rows, change, ms) {
    const first = rows.map(r => r.getBoundingClientRect());
    rows.forEach(r => r.getAnimations().forEach(a => a.cancel()));
    change();
    rows.forEach((r, k) => {
      const now = r.getBoundingClientRect(), dx = first[k].left - now.left, dy = first[k].top - now.top;
      if (dx || dy) r.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px)' }, { transform: 'none' }], { duration: ms, easing: 'cubic-bezier(.3,.7,.2,1)' });
    });
  }

  function swapNodes(a, b) {
    const parent = a.parentNode, after = b.nextSibling === a ? b : b.nextSibling;
    parent.insertBefore(b, a); parent.insertBefore(a, after);
  }

  const SHOW_MS = 4200, running = new WeakMap();           // what a whole sort should take, roughly; list -> its sort in progress
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const unmark = (box, ...cls) => Array.from(box.children).forEach(n => n.classList.remove(...(cls.length ? cls : ['cmp', 'held'])));

  async function sort(box, col, dir) {
    const old = running.get(box); if (old) old.dead = true;  // one in progress stops where it stands: every step is a valid order
    const token = { dead: false }, rows = Array.from(box.children), keys = rows.map(KEY[col]);
    running.set(box, token); unmark(box);
    const steps = Array.from(ALGO[col](keys, dir === 'A' ? (x, y) => x < y : (x, y) => x > y));
    const beat = Math.max(48, Math.min(200, SHOW_MS / Math.max(1, steps.length))), glide = Math.max(130, Math.min(340, beat * 1.8));
    for (const [kind, i, j] of steps) {
      if (token.dead) return;
      if (kind === 'range') continue;
      if (kind === 'hold' || kind === 'pivot') { if (!reduced) { unmark(box, 'held'); rows[i].classList.add('held'); } continue; }
      if (kind === 'cmp' && !reduced) { unmark(box, 'cmp'); rows[i].classList.add('cmp'); rows[j].classList.add('cmp'); }
      if (kind === 'swap') { const a = rows[i], b = rows[j]; if (!reduced) flip([a, b], () => swapNodes(a, b), glide); swap(rows, i, j); }
      if (kind === 'move') { const row = rows[i], before = rows[j]; if (!reduced) flip(rows.slice(j, i + 1), () => box.insertBefore(row, before), glide); move(rows, i, j); }
      if (!reduced) await sleep(beat);
    }
    if (reduced) rows.forEach(r => box.appendChild(r));
    unmark(box);
  }

  const tree = doc.querySelector('.tree'), top = tree && tree.querySelector(':scope > ul'), buttons = tree ? Array.from(tree.querySelectorAll('.sort button')) : [];
  if (!top) return;
  top.querySelectorAll(':scope > li').forEach(folder => {
    const items = Array.from(folder.querySelectorAll('li')), sum = folder.querySelector('summary');
    const newest = items.map(li => li.dataset.m || '').sort().pop() || '', bytes = items.reduce((n, li) => n + (+li.dataset.b || 0), 0);
    folder.dataset.m = newest; folder.dataset.b = bytes;
    [['m', newest.slice(0, 10) || '—'], ['s', bytes ? Math.round(bytes / 1024) + 'K' : '—']].forEach(([c, t]) => { const e = doc.createElement('span'); e.className = 'meta ' + c; e.textContent = t; sum.append(e); });
  });
  buttons.forEach(b => b.addEventListener('click', () => {
    const col = b.dataset.col, dir = b.getAttribute('aria-pressed') === 'true' && b.dataset.dir === 'A' ? 'D' : 'A';
    tree.dataset.col = col;
    buttons.forEach(o => { o.setAttribute('aria-pressed', String(o === b)); o.dataset.dir = dir; });
    [top, ...top.querySelectorAll('details > ul')].forEach(box => sort(box, col, dir));
  }));
})();
