// Lock screen for password-protected pages.
// The page's HTML is AES-GCM encrypted at build time (src/lib/protect.js); this decrypts it in the browser.
// The storage key format is unchanged from the WordPress-era site, so devices that chose
// "Remember on this device" stay unlocked.
(function () {
  var cfg = JSON.parse(document.getElementById("protected-page").textContent);
  var SALT = cfg.salt, ITER = cfg.iterations, DATA = cfg.data;
  var STORE_KEY = "cafo-protected-key:" + SALT;

  function b64(s) { return Uint8Array.from(atob(s), function (c) { return c.charCodeAt(0); }); }
  function toB64(u8) { var s = ""; for (var i = 0; i < u8.length; i++) s += String.fromCharCode(u8[i]); return btoa(s); }
  function getStored() {
    try { return sessionStorage.getItem(STORE_KEY) || localStorage.getItem(STORE_KEY); } catch (e) { return null; }
  }
  function store(k, persist) {
    try { sessionStorage.setItem(STORE_KEY, k); if (persist) localStorage.setItem(STORE_KEY, k); } catch (e) {}
  }
  function clearStored() {
    try { sessionStorage.removeItem(STORE_KEY); localStorage.removeItem(STORE_KEY); } catch (e) {}
  }
  async function derive(pw) {
    var base = await crypto.subtle.importKey("raw", new TextEncoder().encode(pw), "PBKDF2", false, ["deriveBits"]);
    var bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt: b64(SALT), iterations: ITER, hash: "SHA-256" }, base, 256);
    return new Uint8Array(bits);
  }
  async function decrypt(rawKey) {
    var key = await crypto.subtle.importKey("raw", rawKey, "AES-GCM", false, ["decrypt"]);
    var d = b64(DATA);
    var pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv: d.slice(0, 12) }, key, d.slice(12));
    return new TextDecoder().decode(pt);
  }
  function whenLoaded() {
    return new Promise(function (r) {
      if (document.readyState === "complete") setTimeout(r, 0);
      else window.addEventListener("load", function () { setTimeout(r, 0); }, { once: true });
    });
  }
  // document.open() is ignored while the shell is still loading, so always wait for load first
  function show(html) { return whenLoaded().then(function () { document.open(); document.write(html); document.close(); }); }

  var err = document.getElementById("err"), btn = document.getElementById("btn");
  if (!window.crypto || !crypto.subtle) { err.textContent = "This browser cannot unlock the page. 此瀏覽器不支援解密。"; btn.disabled = true; return; }

  var saved = getStored();
  if (saved) {
    decrypt(b64(saved)).then(show, clearStored);
  }

  document.getElementById("f").addEventListener("submit", async function (e) {
    e.preventDefault();
    err.textContent = ""; btn.disabled = true; btn.textContent = "…";
    try {
      var raw = await derive(document.getElementById("pw").value);
      var html = await decrypt(raw);
      store(toB64(raw), document.getElementById("remember").checked);
      show(html);
    } catch (x) {
      err.textContent = "Wrong password. 密碼錯誤。";
      btn.disabled = false; btn.textContent = "Enter 進入";
    }
  });
})();
