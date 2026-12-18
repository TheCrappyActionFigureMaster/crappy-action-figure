/* HOME 1 · PROMPT — a shell one line high. The tree on the right is its file system: what you type picks entries out of
   it, cat opens one, cd folds the others away, sort is the real sort. Just start typing. */
HOME.toy(function (h) {
  'use strict';
  var el = h.el, doc = document, cwd = '', past = [], back = 0;
  var ps = el('span', 'ps', '$ '), inp = el('input'), out = el('div', 'out'); out.setAttribute('role', 'status');
  inp.type = 'text'; inp.setAttribute('aria-label', 'Shell. Type help'); inp.autocomplete = 'off'; inp.autocapitalize = 'off'; inp.spellcheck = false; inp.placeholder = 'help';
  h.line.appendChild(el('label', '', [ps, inp])); h.line.appendChild(out);
  var dirs = h.entries.map(function (e) { return e.dir; }).filter(function (d, i, a) { return a.indexOf(d) === i; });
  var folds = {}; h.entries.forEach(function (e) { folds[e.dir] = e.li.closest('details'); });
  function say(s) { out.textContent = s; }
  function here() { return h.entries.filter(function (e) { return !cwd || e.dir === cwd; }); }
  function find(s) {
    s = (s || '').replace(/^(\.\/|~\/|\/)/, '').toLowerCase(); var d = /^([^/]+)\/(.+)$/.exec(s), list = d ? h.entries.filter(function (e) { return e.dir === d[1]; }) : here(), n = d ? d[2] : s;
    return n && (list.filter(function (e) { return e.name === n; })[0] || list.filter(function (e) { return e.name.indexOf(n) === 0; })[0]);
  }
  function wrap(a) { var s = '', w = 0; a.forEach(function (x) { if (w && w + x.length > 40) { s += '\n'; w = 0; } s += (w ? '  ' : '') + x; w += x.length + 2; }); return s; }
  function dir(s) { s = (s || '').replace(/^(~\/?|\/)/, '').replace(/\/$/, ''); return s; }
  var CMD = {
    help: function () { say(wrap(['ls', 'cd', 'cat', 'sort', 'pwd', 'whoami', 'date', 'clear'])); },
    ls: function (a) { var d = dir(a); if (d && dirs.indexOf(d) < 0) return say('ls: ' + a + ': no such directory'); d = d || cwd; say(wrap(d ? h.entries.filter(function (e) { return e.dir === d; }).map(function (e) { return e.name; }) : dirs.map(function (x) { return x + '/'; }))); },
    cd: function (a) {
      var d = dir(a); if (d === '..') d = ''; if (d && dirs.indexOf(d) < 0) return say('cd: ' + a + ': no such directory');
      cwd = d; ps.textContent = (d ? d + ' ' : '') + '$ '; dirs.forEach(function (x) { folds[x].open = !d || x === d; }); say('');
    },
    cat: function (a) { var e = find(a); if (!a) return say('cat: meow'); if (!e) return say('cat: ' + a + (dirs.indexOf(dir(a)) < 0 ? ': no such file' : ': is a directory')); say(e.a.getAttribute('href')); if (e.a.target) window.open(e.a.href, '_blank', 'noopener'); else location.href = e.a.href; },
    sort: function (a) { var b = h.tree.querySelector('.sort [data-col="' + ({ name: 'N', modified: 'M', size: 'S' })[a || 'name'] + '"]'); if (!b) return say('sort: name | modified | size'); b.click(); say(''); },
    pwd: function () { say('/home/guest' + (cwd ? '/' + cwd : '')); }, whoami: function () { say('guest'); }, date: function () { say(new Date().toString().replace(/ \(.*/, '')); }, clear: function () { say(''); },
    sudo: function () { say('guest is not in the sudoers file.\nThis incident will be reported.'); }, rm: function (a) { say('rm: ' + (a || '/').split(' ').pop() + ': read-only website'); },
    vim: function () { say('vim: you would never get out'); }, exit: function () { say('there is no outside'); }, echo: function (a) { say(a || ''); }, man: function (a) { say('No manual entry for ' + (a || 'this')); }
  };
  CMD.open = CMD.cat; CMD.less = CMD.cat; CMD.vi = CMD.emacs = CMD.vim; CMD['?'] = CMD.help;
  function pick() {                                        // while typing: what does not match steps back
    var w = inp.value.trim().split(/\s+/), s = (w.length > 1 ? w[w.length - 1] : CMD[w[0]] ? '' : w[0]).toLowerCase().replace(/^.*\//, '');
    h.entries.forEach(function (e) { e.li.classList.toggle('off', !!s && !/^-/.test(s) && e.name.indexOf(s) < 0 && e.dir.indexOf(s) < 0); });
    inp.style.width = Math.max(4, inp.value.length + 1) + 'ch';
  }
  function run(s) {
    s = s.trim(); if (!s) return; past.push(s); back = past.length;
    var c = s.split(/\s+/)[0], a = s.slice(c.length).trim();
    if (CMD[c]) CMD[c](a); else if (dirs.indexOf(dir(c)) >= 0) CMD.cd(c); else if (find(c) && !a) CMD.cat(c); else say(c + ': command not found');
  }
  inp.addEventListener('input', pick);
  inp.addEventListener('keydown', function (e) {
    if (e.isComposing) return;
    if (e.key === 'Enter') { run(inp.value); inp.value = ''; pick(); }
    else if (e.key === 'Escape') { inp.value = ''; say(''); pick(); inp.blur(); }
    else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); back = Math.max(0, Math.min(past.length, back + (e.key === 'ArrowUp' ? -1 : 1))); inp.value = past[back] || ''; pick(); }
    else if (e.key === 'Tab' && !e.shiftKey && inp.value.trim()) {
      e.preventDefault(); var w = inp.value.split(' '), last = w.pop().toLowerCase();
      var set = w.length ? (w[0] === 'sort' ? ['name', 'modified', 'size'] : w[0] === 'cd' || w[0] === 'ls' ? dirs : here().map(function (x) { return x.name; })) : Object.keys(CMD).concat(dirs, here().map(function (x) { return x.name; }));
      var hit = set.filter(function (x) { return x.indexOf(last) === 0; }); if (!hit.length) return;
      var p = hit[0]; hit.forEach(function (x) { while (x.indexOf(p)) p = p.slice(0, -1); });
      inp.value = w.concat(p).join(' ') + (hit.length === 1 ? ' ' : ''); if (hit.length > 1 && p === last) say(wrap(hit)); pick();
    }
  });
  doc.addEventListener('keydown', function (e) { if (e.key.length === 1 && e.key !== ' ' && !e.ctrlKey && !e.metaKey && !e.altKey && !/INPUT|TEXTAREA/.test(e.target.tagName)) inp.focus(); });
  pick();
});
