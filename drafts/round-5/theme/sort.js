/* sort.js — the column headers really sort the list, and you get to watch.
 *
 *   Name       insertion sort   the way you would sort index cards by hand
 *   Modified   merge sort       stable: what was filed on the same day keeps its order
 *   Size       quicksort        the pivot is the row that steps out of line
 *   Category   bubble sort      nobody sorts by category, so nobody optimised it
 *
 * Three parts, top to bottom:
 *   1. The algorithms. Generators that know nothing about the page: each sorts a plain array
 *      and yields one small step at a time — ['cmp', i, j], ['swap', i, j], ['move', from, to] —
 *      plus stage directions for the audience (['hold', i], ['pivot', i], ['range', lo, hi]).
 *   2. The player. It runs the generator to the end first (microseconds), so it knows how many
 *      steps there are and can pace them, then replays the steps on the real rows. Rows travel
 *      by FLIP: note where a row is, move it in the DOM, note where it is now, animate the
 *      difference away (in both directions: on a phone the list runs over several screens).
 *   3. The wiring: the index table on the home page, the ledgers on archive pages, the [♪].
 */
(function () {
  'use strict';

  var RB = window.RB, doc = document;
  if (!RB) return;

  /* ---------- 1. the algorithms ------------------------------------------------------- */
  /* a: array of keys, sorted in place.  lt(x, y): "x belongs before y". Indices in the steps
     always refer to the array as it is at that moment. */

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

  function* bubble(a, lt) {
    for (let end = a.length - 1; end > 0; end--) {
      yield ['range', 0, end + 1];
      let swapped = false;
      for (let j = 0; j < end; j++) {
        yield ['cmp', j, j + 1];
        if (lt(a[j + 1], a[j])) { swap(a, j, j + 1); yield ['swap', j, j + 1]; swapped = true; }
      }
      if (!swapped) return;                                // its one optimisation
    }
  }

  // The text of a cell. Rubber words carry their letters twice (once for screen readers, once to stretch):
  // read the first copy only.
  function plain(node) {
    if (!node) return '';
    const copy = node.cloneNode(true);
    copy.querySelectorAll('.rl, small, .rb-meta').forEach(n => n.remove());
    return copy.textContent.replace(/\s+/g, ' ').trim().toLowerCase();
  }
  const COLUMNS = {
    N: { label: 'Name', algo: insertion, name: 'insertion sort', verb: 'move',
         key: row => plain(row.querySelector('.n, h2')) },
    M: { label: 'Modified', algo: merge, name: 'merge sort', verb: 'move',
         // An archive arrives newest first; password-protected posts carry no date at all, so on archives the
         // order WordPress filed them in is the date.
         key: row => row.hasAttribute('data-rank') ? -row.getAttribute('data-rank') : row.getAttribute('data-m') || '' },
    S: { label: 'Size', algo: quick, name: 'quicksort', verb: 'swap',
         key: row => { const b = row.getAttribute('data-b'); return b ? +b : -1; } },
    K: { label: 'Kind', algo: bubble, name: 'bubble sort', verb: 'swap',
         key: row => plain(row.querySelector('.k')) }
  };

  /* ---------- 2. the player ------------------------------------------------------------ */

  const SHOW_MS = 4200;                                    // what a whole sort should take, roughly
  const running = new WeakMap();                           // list -> token of the sort in progress
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const MARKS = ['rb-cmp', 'rb-held-row', 'rb-pivot', 'rb-out'];

  function unmark(list, cls) {
    // only this list's own rows: a folder of the tree is a row of the list above it, and has a list of its own
    (cls ? [cls] : MARKS).forEach(c => Array.from(list.box.children).forEach(n => n.classList.remove(c)));
  }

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

  async function sortList(list, col) {
    const C = COLUMNS[col], box = list.box;
    if (!C) return;

    const old = running.get(box);                          // a sort in progress? stop it where it stands:
    if (old) old.dead = true;                              // every step leaves the rows in a valid order
    unmark(list);

    const dir = list.col === col && list.dir === 'A' ? 'D' : 'A';
    const rows = Array.from(box.children);
    const keys = rows.map(C.key);
    const lt = dir === 'A' ? (x, y) => x < y : (x, y) => x > y;

    const t0 = performance.now();
    const steps = Array.from(C.algo(keys.slice(), lt));    // the actual sorting happens here, all of it
    const thinking = performance.now() - t0;

    const instant = RB.reduced;
    const beats = steps.filter(s => s[0] === 'cmp' || s[0] === 'swap' || s[0] === 'move').length;
    const beat = Math.max(48, Math.min(200, SHOW_MS / Math.max(1, beats)));   // brisk, but each step can still be seen
    const glide = Math.max(130, Math.min(340, beat * 1.8));                  // rows are still landing when the next step starts
    const count = { cmp: 0, moved: 0 };
    const pitch = new Map();                               // row -> 0..1, its rank in the final order, for the [♪]
    keys.map((k, i) => i).sort((x, y) => (keys[x] < keys[y] ? -1 : keys[x] > keys[y] ? 1 : 0))
        .forEach((i, rank) => pitch.set(rows[i], rank / Math.max(1, rows.length - 1)));

    const token = { dead: false };
    running.set(box, token);
    list.col = col; list.dir = dir;
    list.mark(col, dir);
    const status = list.status;
    status.setAttribute('aria-busy', 'true');
    const saying = C.name + ' by ' + list.labels[col] + ', ' + (dir === 'A' ? 'ascending' : 'descending');
    const tally = () => plural(count.cmp, 'comparison') + ', ' + plural(count.moved, C.verb);
    const started = performance.now();

    for (const [kind, i, j] of steps) {
      if (token.dead) return;
      if (kind === 'cmp') {
        count.cmp++;
        if (!instant) { unmark(list, 'rb-cmp'); rows[i].classList.add('rb-cmp'); rows[j].classList.add('rb-cmp'); tick(pitch.get(rows[i]), pitch.get(rows[j])); }
      } else if (kind === 'swap') {
        count.moved++;
        const a = rows[i], b = rows[j];
        if (!instant) flip([a, b], () => swapNodes(a, b), glide);
        swap(rows, i, j);
      } else if (kind === 'move') {
        count.moved++;
        const row = rows[i], before = rows[j];             // j < i in both algorithms that use it
        if (!instant) flip(rows.slice(j, i + 1), () => box.insertBefore(row, before), glide);
        move(rows, i, j);
      } else if (!instant) {
        if (kind === 'range') rows.forEach((r, k) => r.classList.toggle('rb-out', k < i || k >= j));
        else { const cls = kind === 'hold' ? 'rb-held-row' : 'rb-pivot'; unmark(list, cls); rows[i].classList.add(cls); }
        continue;                                          // stage directions take no time
      }
      if (!instant) { say(status, saying + ' … ' + tally()); await sleep(beat); }
    }
    if (token.dead) return;

    if (instant) rows.forEach(r => box.appendChild(r));    // same result, no show
    unmark(list);
    running.delete(box);
    if (!instant && audio) rows.forEach((r, k) => blip(pitch.get(r), k * 0.035));       // the victory lap

    const n = rows.length, showing = performance.now() - started;
    let s = saying + ': ' + tally() + '.';
    if (instant) s += ' Not animated: your system asks for reduced motion.';
    else s += ' Worked out in ' + (thinking < 1 ? 'under a millisecond' : thinking.toFixed(1) + ' ms') + ', shown to you in ' + (showing / 1000).toFixed(1) + ' s.';
    if (!count.moved) s += ' Nothing had to move.';
    else if (n > 2 && C.algo !== merge && count.cmp === n * (n - 1) / 2) s += ' Every row met every other row: its worst case.';
    say(status, s);
    status.removeAttribute('aria-busy');
    if (!instant) status.querySelector('.rb-snd').hidden = false;                        // now there is something to hear
    if (RB.pages) RB.pages.relayout();                     // rows of different heights may have changed screens
  }

  /* ---------- 3. the wiring ------------------------------------------------------------ */

  const plural = (n, word) => n + ' ' + word + (n === 1 ? '' : 's');
  const say = (status, s) => { status.querySelector('.rb-say-it').textContent = s; };

  function makeStatus(p, text) {
    p.innerHTML = '<span class="rb-say-it" role="status"></span><button type="button" class="rb-snd" hidden aria-pressed="false" title="The sound of sorting">[♪]</button>';
    say(p, text);
    p.querySelector('.rb-snd').addEventListener('click', toggleSound);
    return p;
  }

  // [♪] — silent until asked. Each comparison plays the two rows it compares; pitch = rank.
  let audio = null;
  function blip(v, delay) {
    const t = audio.currentTime + (delay || 0), osc = audio.createOscillator(), gain = audio.createGain();
    osc.type = 'triangle';
    osc.frequency.value = 220 * Math.pow(4, v);            // two octaves up from A3
    gain.gain.setValueAtTime(0.06, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
    osc.connect(gain); gain.connect(audio.destination);
    osc.start(t); osc.stop(t + 0.1);
  }
  function tick(v, w) { if (audio) { blip(v); blip(w); } }
  function toggleSound() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (audio) { audio.close(); audio = null; }
    else if (AC) { audio = new AC(); blip(0.5); blip(1, 0.09); }
    doc.querySelectorAll('.rb-snd').forEach(b => { b.textContent = audio ? '[♪ on]' : '[♪]'; b.setAttribute('aria-pressed', String(!!audio)); });
  }

  // The home page: <table class="rb-ix"> with <th data-col>. A header becomes a button here, not in
  // the HTML: without scripts there is nothing it could do.
  doc.querySelectorAll('table.rb-ix').forEach(table => {
    const box = table.tBodies[0], labels = {}, heads = {};
    if (!box || box.rows.length < 2) return;
    table.querySelectorAll('thead th[data-col]').forEach(th => {
      const btn = doc.createElement('button');
      btn.type = 'button';
      while (th.firstChild) btn.appendChild(th.firstChild);
      th.appendChild(btn);
      labels[th.dataset.col] = plain(th).replace(/^./, c => c.toUpperCase());
      heads[th.dataset.col] = th;
      btn.addEventListener('click', () => sortList(list, th.dataset.col));
    });
    // The sort is shown, not narrated: the status line is kept (for screen readers) but never put on the page.
    const p = doc.createElement('span');
    p.className = 'rb-ix-status';
    const list = {
      box, labels,
      status: makeStatus(p, ''),
      mark(col, dir) {
        Object.keys(heads).forEach(c => { if (c === col) heads[c].setAttribute('aria-sort', dir === 'A' ? 'ascending' : 'descending'); else heads[c].removeAttribute('aria-sort'); });
      }
    };
  });

  // The home page's tree: "sort  name  modified  size" above it. One press sorts every folder at the same time
  // (each one its own run of the algorithm, so they finish at different moments) and the folders themselves:
  // a folder is as recent as its newest page and as big as all of them together.
  doc.querySelectorAll('nav.rb-tree').forEach(tree => {
    const head = tree.querySelector('.rb-tree-sort'), top = tree.querySelector(':scope > ul');
    if (!head || !top) return;
    top.querySelectorAll(':scope > li').forEach(folder => {
      const items = Array.from(folder.querySelectorAll('li[data-m]'));
      const newest = items.map(li => li.getAttribute('data-m') || '').sort().pop() || '';
      const bytes = items.reduce((n, li) => n + (+li.getAttribute('data-b') || 0), 0);
      folder.setAttribute('data-m', newest);
      folder.setAttribute('data-b', bytes);
      const summary = folder.querySelector('summary');
      if (!summary) return;
      const m = doc.createElement('span'), b = doc.createElement('span');
      m.className = 'rb-meta m'; m.textContent = newest ? newest.slice(0, 10) : '—';
      b.className = 'rb-meta s'; b.textContent = bytes ? Math.round(bytes / 1024) + 'K' : '—';
      summary.append(m, b);                                 // inside the summary: on the folder's own line
    });
    const buttons = Array.from(head.querySelectorAll('button[data-col]')), labels = {};
    buttons.forEach(b => { labels[b.dataset.col] = plain(b).replace(/^./, c => c.toUpperCase()); });
    const mark = (col, dir) => {
      tree.dataset.col = col;
      buttons.forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.col === col)); b.dataset.dir = dir; });
    };
    const lists = [top].concat(Array.from(top.querySelectorAll('details > ul'))).map(box => ({
      box, labels, mark, status: makeStatus(doc.createElement('span'), '')
    }));
    buttons.forEach(b => b.addEventListener('click', () => lists.forEach(list => sortList(list, b.dataset.col))));
  });

  // Archives: theme.js put "Sort by  Date  Title" above the ledger.
  doc.querySelectorAll('ul[data-sortable="posts"]').forEach(ul => {
    const head = ul.parentNode.querySelector('.rb-sorthead');
    if (!head || ul.children.length < 2) return;
    const buttons = Array.from(head.querySelectorAll('button[data-col]')), labels = {};
    const p = doc.createElement('p');
    p.className = 'rb-sort-status';
    Array.from(ul.children).forEach((li, i) => li.setAttribute('data-rank', i));   // the order it was filed in
    const list = {
      box: ul, labels,
      status: makeStatus(p, ul.children.length + ' posts, newest first.'),
      mark(col, dir) {
        buttons.forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.col === col)); b.dataset.dir = dir; });
      }
    };
    buttons.forEach(b => {
      labels[b.dataset.col] = plain(b).replace(/^./, c => c.toUpperCase());
      b.addEventListener('click', () => sortList(list, b.dataset.col));
    });
    if (RB.pages) RB.pages.relayout();                     // the status line took a little room
  });
})();
