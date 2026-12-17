// Click an image that links to its full-size file to view it in an overlay (replaces the FooBox plugin).
(function () {
  var IMG = /\.(jpe?g|png|gif|webp|avif)(\?.*)?$/i;
  var links = Array.prototype.filter.call(
    document.querySelectorAll(".entry-content a[href]"),
    function (a) { return IMG.test(a.getAttribute("href")) && a.querySelector("img"); }
  );
  if (!links.length) return;
  // a listing holds many posts: the arrows stay inside the one that was clicked
  var homes = links.map(function (a) { return a.closest(".entry-content"); }), all = links;

  var box = document.createElement("div");
  box.className = "lightbox";
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-modal", "true");
  box.hidden = true;
  box.innerHTML = '<button class="lightbox-close" aria-label="Close">×</button>'
    + '<button class="lightbox-prev" aria-label="Previous">‹</button>'
    + '<img alt=""><button class="lightbox-next" aria-label="Next">›</button>';
  document.body.appendChild(box);
  var img = box.querySelector("img"), current = 0;

  function show(i) {
    current = (i + links.length) % links.length;
    img.src = links[current].getAttribute("href");
    img.alt = links[current].querySelector("img").alt || "";
    box.classList.toggle("lightbox-single", links.length === 1);
    box.hidden = false;
    document.documentElement.classList.add("lightbox-open");
  }
  function hide() { box.hidden = true; img.removeAttribute("src"); document.documentElement.classList.remove("lightbox-open"); }

  all.forEach(function (a, i) {
    a.addEventListener("click", function (e) {
      e.preventDefault();
      links = all.filter(function (b, k) { return homes[k] === homes[i]; });
      show(links.indexOf(a));
    });
  });
  box.addEventListener("click", function (e) { if (e.target === box || e.target.classList.contains("lightbox-close")) hide(); });
  box.querySelector(".lightbox-prev").addEventListener("click", function () { show(current - 1); });
  box.querySelector(".lightbox-next").addEventListener("click", function () { show(current + 1); });
  document.addEventListener("keydown", function (e) {
    if (box.hidden) return;
    if (e.key === "Escape") hide();
    else if (e.key === "ArrowLeft") show(current - 1);
    else if (e.key === "ArrowRight") show(current + 1);
  });
})();
