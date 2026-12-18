/* HOME 4 · EPOCH — the time as computers keep it: seconds since 1970, 32 bits, the first one the sign. It ticks. A
   click flips a bit and the page goes to that second: what had not been made yet is not there. The number goes back
   to now. */
HOME.toy(function (h) {
  'use strict';
  var el = h.el, shift = 0, bits = [], row = el('div', 'bits'), num = el('button'), day = el('i');
  for (var i = 31; i >= 0; i--) (function (i) {
    var b = el('button'); b.setAttribute('aria-label', 'bit ' + i); b.title = i === 31 ? 'sign' : '2^' + i;
    b.addEventListener('click', function () { var t = now(); shift += (t ^ (1 << i)) - t; tick(); }); bits[i] = b; row.appendChild(b);
  })(i);
  num.title = 'now'; num.addEventListener('click', function () { shift = 0; tick(); });
  h.line.appendChild(row); h.line.appendChild(num); h.line.appendChild(day);
  function now() { return (Math.floor(Date.now() / 1000) + shift) | 0; }
  function tick() {
    var t = now(), d = new Date(t * 1000);
    bits.forEach(function (b, i) { b.className = t >>> i & 1 ? 'on' : ''; });
    num.textContent = String(t); day.textContent = '  ' + d.toISOString().slice(0, 19).replace('T', ' ');
    h.entries.forEach(function (e) { e.li.style.visibility = e.time != null && e.time > t * 1000 ? 'hidden' : ''; });
    h.img.style.visibility = d.getUTCFullYear() < 2002 ? 'hidden' : '';      // the portrait is from 2002
  }
  tick(); setInterval(tick, 1000);
});
