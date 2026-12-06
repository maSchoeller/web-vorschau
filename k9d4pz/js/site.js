(function () {
  var root = document.documentElement;
  root.classList.add("js");

  var knopf = document.querySelector(".menue");
  var nav = document.getElementById("hauptnav");
  if (knopf && nav) {
    function schliesse(fokus) {
      if (!nav.classList.contains("offen")) return;
      nav.classList.remove("offen");
      knopf.setAttribute("aria-expanded", "false");
      if (fokus) knopf.focus();
    }
    knopf.addEventListener("click", function () {
      var offen = nav.classList.toggle("offen");
      knopf.setAttribute("aria-expanded", offen ? "true" : "false");
      if (offen) {
        var erster = nav.querySelector("a");
        if (erster) erster.focus();
      }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") schliesse(true);
    });
    document.addEventListener("click", function (e) {
      if (!nav.contains(e.target) && !knopf.contains(e.target)) schliesse(false);
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest && e.target.closest("a")) schliesse(false);
    });
  }

  var links = Array.prototype.slice.call(document.querySelectorAll("a[data-galerie]"));
  var dlg = document.getElementById("lightbox");
  if (!links.length || !dlg || typeof dlg.showModal !== "function") return;

  var bild = dlg.querySelector("img");
  var text = dlg.querySelector("[data-text]");
  var zaehler = dlg.querySelector("[data-zaehler]");
  var index = 0;

  bild.addEventListener("load", function () { dlg.classList.remove("laedt"); });
  bild.addEventListener("error", function () { dlg.classList.remove("laedt"); });

  function vorladen(i) {
    var n = (i + links.length) % links.length;
    new Image().src = links[n].getAttribute("href");
  }

  function zeige(i) {
    index = (i + links.length) % links.length;
    var a = links[index];
    var thumb = a.querySelector("img");
    dlg.classList.add("laedt");
    bild.src = a.getAttribute("href");
    bild.alt = thumb ? thumb.alt : "";
    text.textContent = thumb ? thumb.alt : "";
    zaehler.textContent = (index + 1) + " von " + links.length;
    vorladen(index + 1);
    vorladen(index - 1);
  }

  links.forEach(function (a, i) {
    a.addEventListener("click", function (e) {
      e.preventDefault();
      zeige(i);
      dlg.showModal();
    });
  });
  dlg.addEventListener("close", function () {
    var a = links[index];
    if (a) a.focus();
  });
  dlg.querySelector("[data-zu]").addEventListener("click", function () { dlg.close(); });
  dlg.querySelector("[data-vor]").addEventListener("click", function () { zeige(index + 1); });
  dlg.querySelector("[data-zurueck]").addEventListener("click", function () { zeige(index - 1); });
  dlg.addEventListener("keydown", function (e) {
    if (e.key === "ArrowRight") zeige(index + 1);
    if (e.key === "ArrowLeft") zeige(index - 1);
  });
  dlg.addEventListener("click", function (e) { if (e.target === dlg || e.target.classList.contains("lb__innen")) dlg.close(); });

  var startX = null;
  dlg.addEventListener("touchstart", function (e) {
    startX = e.touches.length === 1 ? e.touches[0].clientX : null;
  }, { passive: true });
  dlg.addEventListener("touchend", function (e) {
    if (startX === null) return;
    var dx = e.changedTouches[0].clientX - startX;
    startX = null;
    if (Math.abs(dx) > 50) zeige(index + (dx < 0 ? 1 : -1));
  }, { passive: true });
})();
