// Navigation menu (replaces the Max Mega Menu jQuery plugin; the markup and CSS are unchanged).
// Desktop: sub-menus open on hover/focus. Mobile (<= 768px): the burger opens the menu, a tap opens a sub-menu.
(function () {
  var wrap = document.getElementById("mega-menu-wrap-max_mega_menu_2");
  if (!wrap) return;
  var menu = wrap.querySelector("ul.mega-menu"), toggle = wrap.querySelector(".mega-menu-toggle");
  var mobile = function () { return window.matchMedia("(max-width: 768px)").matches; };
  menu.classList.remove("mega-no-js");

  function setOpen(li, open) {
    li.classList.toggle("mega-toggle-on", open);
    var link = li.querySelector(":scope > a.mega-menu-link");
    if (link) link.setAttribute("aria-expanded", open ? "true" : "false");
  }
  function closeAll(except) {
    menu.querySelectorAll(":scope > li.mega-toggle-on").forEach(function (li) { if (li !== except) setOpen(li, false); });
  }

  menu.querySelectorAll(":scope > li.mega-menu-item-has-children").forEach(function (li) {
    var link = li.querySelector(":scope > a.mega-menu-link");
    li.addEventListener("mouseenter", function () { if (!mobile()) { closeAll(li); setOpen(li, true); } });
    li.addEventListener("mouseleave", function () { if (!mobile()) setOpen(li, false); });
    link.addEventListener("click", function (e) {
      e.preventDefault();
      var open = !li.classList.contains("mega-toggle-on");
      closeAll(li); setOpen(li, open);
    });
    link.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); link.click(); }
    });
  });

  toggle.querySelector("button").addEventListener("click", function () {
    var open = !toggle.classList.contains("mega-menu-open");
    toggle.classList.toggle("mega-menu-open", open);
    this.setAttribute("aria-expanded", open ? "true" : "false");
  });

  document.addEventListener("click", function (e) { if (!wrap.contains(e.target)) closeAll(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeAll(); });
  document.addEventListener("keyup", function (e) { if (e.key === "Tab") wrap.classList.add("mega-keyboard-navigation"); });
})();
