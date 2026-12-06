/* Blickfang Startseite: Der Wanderweg zeichnet sich übers Bild bis zum Hof,
   am Ende steckt sich der Wegweiser ein.
   Grundsatz: Ohne dieses Skript ist alles fertig zu sehen. Das Skript blendet
   Weg und Schild nur aus (Klasse .bf), solange es die Zeichnung selbst abspielt,
   und ein Zeitlimit stellt in jedem Fall den fertigen Zustand her. */
(function () {
  var root = document.documentElement;
  var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (still || !window.requestAnimationFrame || !window.CSS || !CSS.supports || !CSS.supports("width", "1cqw")) return;

  root.classList.add("bf");

  var fertigGesetzt = false;
  function fertig() {
    if (fertigGesetzt) return;
    fertigGesetzt = true;
    root.classList.remove("bf", "bf-laeuft", "bf-schild");
    var zug = document.querySelector(".weg__zug");
    if (zug) zug.style.strokeDashoffset = "";
  }

  // Notbremse, falls die Einrichtung unten scheitert.
  var notbremse = setTimeout(fertig, 3000);

  function einrichten() {
    var buehne = document.querySelector(".hero__buehne");
    var zug = document.querySelector(".weg__zug");
    var linie = document.querySelector(".weg__linie");
    var wanderer = document.querySelector(".weg__wanderer");
    if (!buehne || !zug || !linie || !wanderer || !linie.getTotalLength) { fertig(); return; }

    var laenge = linie.getTotalLength();
    var gestartet = false;
    var sichtbarImBild = false;
    var DAUER = 2300;     // Weg zeichnen
    var SCHILD = 900;     // Wegweiser
    var VORLAUF = 350;

    clearTimeout(notbremse);
    // Wenn die Animation nie startet (z. B. Bühne nie im Blick), nach 8 s fertig.
    var spaetestens = setTimeout(fertig, 8000);

    function sanft(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

    function starte() {
      if (gestartet || fertigGesetzt) return;
      gestartet = true;
      clearTimeout(spaetestens);
      setTimeout(fertig, VORLAUF + DAUER + SCHILD + 600);
      setTimeout(function () {
        if (fertigGesetzt) return;
        root.classList.add("bf-laeuft");
        var beginn = null;
        function schritt(jetzt) {
          if (fertigGesetzt) return;
          if (beginn === null) beginn = jetzt;
          var t = Math.min(1, (jetzt - beginn) / DAUER);
          var e = sanft(t);
          zug.style.strokeDashoffset = String(1 - e);
          var p = linie.getPointAtLength(e * laenge);
          wanderer.setAttribute("cx", p.x.toFixed(1));
          wanderer.setAttribute("cy", p.y.toFixed(1));
          if (t < 1) {
            requestAnimationFrame(schritt);
          } else {
            root.classList.remove("bf-laeuft");
            root.classList.add("bf-schild");
          }
        }
        requestAnimationFrame(schritt);
      }, VORLAUF);
    }

    function pruefe() {
      if (document.visibilityState === "visible" && sichtbarImBild) starte();
    }

    document.addEventListener("visibilitychange", pruefe);
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (eintraege) {
        sichtbarImBild = eintraege[0].isIntersecting;
        pruefe();
        if (gestartet) io.disconnect();
      }, { threshold: 0.25 });
      io.observe(buehne);
    } else {
      sichtbarImBild = true;
      pruefe();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", einrichten);
  } else {
    einrichten();
  }
})();
