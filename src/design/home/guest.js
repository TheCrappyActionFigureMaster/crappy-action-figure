/* guest.js — the guestbook: the entries, newest on top, and one line to sign on: a name, something to say, Enter.
 * No account. The entries are kept by the small server in guestbook/ (its address: data-api on the box, from
 * home.md); this only shows them and sends a new one. Everything a visitor wrote is put on the page as text, never
 * as HTML. While it sends, the □ before the title is ■.
 * For the owner: with localStorage.guestKey set to the server's ADMIN_KEY, every entry has a × that takes it out.
 */
(function () {
  'use strict';
  var doc = document, box = doc.querySelector('.guest[data-api]'); if (!box || !window.fetch) return;
  var api = box.dataset.api.replace(/\/+$/, '') + '/', store = (function () { try { return localStorage; } catch (e) { return {}; } })();
  function el(tag, cls, t) { var n = doc.createElement(tag); if (cls) n.className = cls; if (t) n.textContent = t; return n; }
  function two(n) { return (n < 10 ? '0' : '') + n; }
  var note = el('span', 'note'), list = el('ol', 'said'), form = el('form', 'sign'), name = el('input'), text = el('input'), trap = el('input', 'trap'), go = el('button', '', 'sign');
  name.name = 'name'; name.maxLength = 24; name.placeholder = 'name'; name.required = true; name.autocomplete = 'nickname'; name.setAttribute('aria-label', 'Your name'); name.value = store.guestName || '';
  text.name = 'text'; text.maxLength = 400; text.placeholder = 'say something'; text.required = true; text.autocomplete = 'off'; text.setAttribute('aria-label', 'What you want to say'); text.enterKeyHint = 'send';
  trap.name = 'url'; trap.tabIndex = -1; trap.autocomplete = 'off'; trap.setAttribute('aria-hidden', 'true');
  list.setAttribute('aria-label', 'Entries'); note.setAttribute('role', 'status');
  [name, text, trap, go].forEach(function (n) { form.appendChild(n); });
  box.firstElementChild.appendChild(note); box.appendChild(list); box.appendChild(form); box.hidden = false;

  function say(t) { note.textContent = t || ''; }
  function none(t) { list.textContent = ''; list.appendChild(el('li', 'none', t)); }
  function entry(e) {
    var li = el('li'), d = new Date(e.at), when = el('time', '', d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate()));
    when.dateTime = d.toISOString(); li.appendChild(el('b', '', e.name)); li.appendChild(when);
    if (store.guestKey && e.id) {
      var x = el('button', '', '×'); x.type = 'button'; x.setAttribute('aria-label', 'Take this entry out');
      x.addEventListener('click', function () {
        fetch(api + e.id, { method: 'DELETE', headers: { Authorization: 'Bearer ' + store.guestKey } }).then(function (r) { if (r.ok) { li.remove(); if (!list.children.length) none('Nobody yet.'); } else say('Not taken out.'); }, function () { say('Not taken out.'); });
      });
      li.appendChild(x);
    }
    li.appendChild(el('span', '', e.text)); return li;
  }
  function send(method, body) {                            // -> the answer, or throws what to tell the visitor
    box.classList.add('busy');
    return fetch(api, { method: method, headers: body && { 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.error || 'The book is out.'); return j; }); }, function () { throw new Error('The book is out.'); })
      .finally(function () { box.classList.remove('busy'); });
  }

  none('…');
  send('GET').then(function (all) { list.textContent = ''; all.forEach(function (e) { list.appendChild(entry(e)); }); if (!all.length) none('Nobody yet.'); }, function (e) { none(e.message); });

  form.addEventListener('submit', function (ev) {
    ev.preventDefault(); if (box.classList.contains('busy')) return; say();
    send('POST', { name: name.value, text: text.value, url: trap.value }).then(function (e) {
      try { store.guestName = e.name; } catch (x) {}
      var first = list.firstElementChild; if (first && first.className === 'none') first.remove();
      list.insertBefore(entry(e), list.firstChild); list.scrollTop = 0; text.value = ''; name.value = e.name;
    }, function (e) { say(e.message); });
  });
})();
