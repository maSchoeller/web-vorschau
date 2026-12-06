/* Blickfang Startseite: Die drei Pfeile werden wie ein Installationsplan
   vorgezeichnet und dann "befuellt". Ohne JS, bei reduzierter Bewegung oder
   wenn etwas schiefgeht, stehen die Pfeile sofort fertig da. */
(function (d, w) {
  var h = d.documentElement;
  try {
    if (!w.matchMedia || w.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (d.visibilityState && d.visibilityState !== 'visible') return;
    if (!('IntersectionObserver' in w)) return;
  } catch (e) { return; }

  var gestartet = false, beendet = false, endeTimer;

  function ende() {
    if (beendet) return;
    beendet = true;
    h.classList.remove('blick', 'blick-los');
    clearTimeout(endeTimer);
  }

  h.classList.add('blick');
  /* Startet der Ablauf nicht zuegig, sofort Endzustand. */
  endeTimer = setTimeout(ende, 2500);

  d.addEventListener('visibilitychange', function () {
    if (d.visibilityState !== 'visible') ende();
  });

  function los() {
    try {
      var bild = d.querySelector('.pfeile');
      if (!bild) { ende(); return; }
      var io = new IntersectionObserver(function (eintraege) {
        var sichtbar = eintraege[eintraege.length - 1].isIntersecting;
        if (beendet) { io.disconnect(); return; }
        if (sichtbar && d.visibilityState === 'visible') {
          h.classList.add('blick-los');
          if (!gestartet) {
            gestartet = true;
            clearTimeout(endeTimer);
            /* Zeitlimit: spaetestens dann ist der Endzustand erzwungen. */
            endeTimer = setTimeout(function () { ende(); io.disconnect(); }, 4000);
          }
        } else {
          h.classList.remove('blick-los'); /* ausserhalb des Sichtbereichs pausieren */
        }
      }, { threshold: 0.2 });
      io.observe(bild);
    } catch (e) { ende(); }
  }

  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', los);
  else los();
})(document, window);
