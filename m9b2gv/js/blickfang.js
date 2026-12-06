/* Blickfang Startseite: Die Lamellen des Fotos werden wie Bretter zusammengesetzt.
   Ein Schreinerdreieck (Kreidezeichen zur Brettreihenfolge) ist anfangs zerstückelt
   und schließt sich, sobald jedes Brett an seinem Platz sitzt. Danach zeichnen sich
   die Maßlinien ein.
   Robustheit: Ohne dieses Skript steht der fertige Zustand. Alle Phasen sind
   CSS-Animationen, deren Endbild der Normalzustand ist; ein Zeitlimit räumt auf. */
(function () {
  var bf = document.querySelector('[data-blickfang]');
  if (!bf || !('IntersectionObserver' in window) || !window.matchMedia) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var fig = bf.querySelector('.blickfang__bild figure');
  var bild = fig && fig.querySelector('img');
  if (!bild) return;

  var gestartet = false;
  var SVG = '<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">' +
    '<g fill="none" stroke-linecap="round">' +
    '<path class="s" vector-effect="non-scaling-stroke" d="M24.5 81.2 C34 62 43 40 51.2 20.5 M48.6 22.8 C57 41 66 61 76.4 82.6 M21.8 80.4 C40 81.6 58 81.9 79.2 80.9"/>' +
    '<path class="k" vector-effect="non-scaling-stroke" d="M24.5 81.2 C34 62 43 40 51.2 20.5 M48.6 22.8 C57 41 66 61 76.4 82.6 M21.8 80.4 C40 81.6 58 81.9 79.2 80.9"/>' +
    '</g></svg>';

  function aufraeumen() {
    var alt = fig.querySelector('.bf-bretter');
    if (alt) alt.parentNode.removeChild(alt);
    bf.classList.remove('bf-los');
  }

  function starte() {
    if (gestartet) return;
    gestartet = true;
    try {
      var r = fig.getBoundingClientRect();
      var w = r.width;
      if (!w || !r.height) return;
      var n = w < 480 ? 5 : 7;
      var huelle = document.createElement('div');
      huelle.className = 'bf-bretter';
      huelle.setAttribute('aria-hidden', 'true');
      var html = '';
      // feste, unregelmäßige Versätze statt Zufall: jedes Laden sieht gleich aus
      var hoch = [-11, 7, -4, 13, -8, 5, -13];
      var anteil = 100 / n;
      for (var i = 0; i < n; i++) {
        var mitte = i - (n - 1) / 2;
        // Prozentwerte: Brett i zeigt genau seinen Ausschnitt, auch wenn sich die Breite ändert
        html += '<div class="bf-brett" style="left:' + (i * anteil).toFixed(4) + '%;width:' + anteil.toFixed(4) +
          '%;--dy:' + hoch[i] + '%;--dx:' + (mitte * 7).toFixed(1) + 'px;--d:' + Math.round(Math.abs(mitte) * 90 + i * 25) + 'ms">' +
          '<div class="bf-flaeche" style="left:' + (-i * 100) + '%;width:' + (n * 100) + '%">' +
          '<img src="' + bild.currentSrc.replace(/"/g, '&quot;') + '" alt="">' + SVG + '</div></div>';
      }
      huelle.innerHTML = html;
      fig.appendChild(huelle);
      // Reflow erzwingen, dann starten: alle Phasen laufen als CSS-Animationen
      void huelle.offsetWidth;
      bf.classList.add('bf-los');
      huelle.addEventListener('animationend', function (e) {
        if (e.target === huelle) aufraeumen();
      });
    } catch (err) {
      aufraeumen();
      return;
    }
    // Zeitlimit: erzwingt den Endzustand, egal was die Animation tut
    setTimeout(aufraeumen, 4200);
  }

  // Sichtbar = Tab im Vordergrund und mindestens 40 % des Fotos im Bild
  function sichtbar() {
    if (document.visibilityState !== 'visible') return false;
    var r = fig.getBoundingClientRect();
    var vh = window.innerHeight || document.documentElement.clientHeight;
    var drin = Math.min(r.bottom, vh) - Math.max(r.top, 0);
    return r.height > 0 && drin >= r.height * 0.4;
  }

  var io = null;
  function versuche() {
    if (gestartet) return;
    if (sichtbar()) {
      if (io) io.disconnect();
      document.removeEventListener('visibilitychange', versuche);
      starte();
    }
  }

  // Erst starten, wenn das Foto geladen ist (sonst würden leere Bretter fliegen)
  function bereit(fn) {
    if (bild.complete && bild.naturalWidth) fn();
    else {
      bild.addEventListener('load', fn, { once: true });
    }
  }

  bereit(function () {
    if (sichtbar()) { starte(); return; }
    // Seite oder Foto noch nicht sichtbar: warten (bis dahin steht das fertige Bild)
    io = new IntersectionObserver(versuche, { threshold: [0, 0.4, 0.6] });
    io.observe(fig);
    document.addEventListener('visibilitychange', versuche);
    // Wer erst viel später hinsieht, bekommt einfach das fertige Bild
    setTimeout(function () {
      if (gestartet) return;
      gestartet = true;
      io.disconnect();
      document.removeEventListener('visibilitychange', versuche);
    }, 15000);
  });
})();
