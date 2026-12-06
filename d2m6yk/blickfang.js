/* Blickfang Startseite: Farbfächer wird einmal aufgefächert.
   Ohne dieses Skript steht der Fächer fertig da (Ruhezustand in style.css).
   Die Bewegung ist reine CSS-Animation, solange .spiel gesetzt ist;
   ein Zeitlimit entfernt .spiel in jedem Fall wieder. */
(function () {
  "use strict";
  var fan = document.getElementById("fan");
  if (!fan || !fan.classList) return;
  var ruhig = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (ruhig) return;

  var gestartet = false;
  var DAUER = 3300; /* längste Teilanimation endet nach ca. 3,0 s */

  function fertig() {
    fan.classList.remove("spiel");
    fan.classList.add("fertig");
  }

  function starte() {
    if (gestartet || document.visibilityState === "hidden") return;
    gestartet = true;
    /* Sicherheitsnetz zuerst: Endzustand wird spätestens nach DAUER erzwungen */
    window.setTimeout(fertig, DAUER);
    try {
      fan.classList.add("spiel");
    } catch (e) {
      fertig();
    }
  }

  function sichtbarImBild(cb) {
    if (!("IntersectionObserver" in window)) { cb(); return; }
    var io = new IntersectionObserver(function (eintraege) {
      for (var i = 0; i < eintraege.length; i++) {
        if (eintraege[i].isIntersecting) { io.disconnect(); cb(); return; }
      }
    }, { threshold: 0.35 });
    io.observe(fan);
  }

  sichtbarImBild(function () {
    if (document.visibilityState === "hidden") {
      document.addEventListener("visibilitychange", function warte() {
        if (document.visibilityState !== "hidden") {
          document.removeEventListener("visibilitychange", warte);
          starte();
        }
      });
    } else {
      starte();
    }
  });

  /* Mikro-Interaktion: das Muster unter dem Zeiger hebt sich leicht */
  var tabs = fan.querySelectorAll(".tab");
  var winkel = [];
  for (var t = 0; t < tabs.length; t++) {
    winkel.push(parseFloat(tabs[t].style.getPropertyValue("--a")) || 0);
  }
  var aktiv = null, rafId = 0, px = 0, py = 0;

  function setzeAktiv(el) {
    if (el === aktiv) return;
    if (aktiv) aktiv.classList.remove("hebt");
    aktiv = el;
    if (aktiv) aktiv.classList.add("hebt");
  }

  function pruefe() {
    rafId = 0;
    if (!fan.classList.contains("fertig")) return;
    var r = fan.getBoundingClientRect();
    /* Drehpunkt der Muster: Mitte unten (bottom: 14 %) */
    var ox = r.left + r.width / 2, oy = r.bottom - r.height * 0.14;
    var dx = px - ox, dy = oy - py;
    var abstand = Math.sqrt(dx * dx + dy * dy) / r.height;
    if (dy <= 0 || abstand < 0.2 || abstand > 0.8) { setzeAktiv(null); return; }
    var w = Math.atan2(dx, dy) * 180 / Math.PI;
    var best = null, bestD = 7;
    for (var i = 0; i < winkel.length; i++) {
      var d = Math.abs(winkel[i] - w);
      if (d < bestD) { bestD = d; best = tabs[i]; }
    }
    setzeAktiv(best);
  }

  fan.addEventListener("pointermove", function (e) {
    px = e.clientX; py = e.clientY;
    if (!rafId) rafId = window.requestAnimationFrame(pruefe);
  });
  fan.addEventListener("pointerdown", function (e) {
    px = e.clientX; py = e.clientY;
    pruefe();
  });
  /* Bei Touch bleibt das angetippte Muster gehoben, bis ein anderes angetippt wird */
  fan.addEventListener("pointerleave", function (e) {
    if (e.pointerType === "mouse") setzeAktiv(null);
  });
})();
