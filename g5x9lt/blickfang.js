/* Blickfang im Kopf: Brenner zündet, der Kolben wird in drei Atemzügen aufgeblasen.
   Ohne dieses Skript steht das fertige Bild da; das Skript fügt nur Bewegung hinzu. */
(function () {
  var art = document.querySelector('.hero-art');
  if (!art || !art.classList) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var kolben = art.querySelector('.kolben');
  var gestartet = false, fertig = false, imBild = false, sperre;

  function sichtbar() { return document.visibilityState !== 'hidden'; }

  function abschliessen() {
    if (fertig) return;
    fertig = true;
    clearTimeout(sperre);
    art.classList.remove('zuendet');
    art.classList.add('fertig');
  }

  function lebendig() {
    art.classList.toggle('lebt', gestartet && imBild && sichtbar());
  }

  function versuchen() {
    if (!gestartet && imBild && sichtbar()) {
      gestartet = true;
      art.classList.add('zuendet');
      // Zeitlimit: spätestens dann steht der Endzustand, egal wie die Animation läuft
      sperre = setTimeout(abschliessen, 5000);
    }
    lebendig();
  }

  if (kolben) {
    kolben.addEventListener('animationend', function (e) {
      if (e.animationName === 'blasen') abschliessen();
      if (e.animationName === 'hauch') kolben.classList.remove('hauch');
    });
    // Kleiner Atemzug bei Berührung oder Mauszeiger
    art.addEventListener('pointerenter', function () {
      if (fertig && !kolben.classList.contains('hauch')) kolben.classList.add('hauch');
    });
  }

  document.addEventListener('visibilitychange', function () {
    if (!sichtbar() && gestartet && !fertig) abschliessen();
    versuchen();
  });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (eintraege) {
      imBild = eintraege[eintraege.length - 1].isIntersecting;
      versuchen();
    }, { threshold: 0.15 }).observe(art);
  } else {
    imBild = true;
    versuchen();
  }
})();
