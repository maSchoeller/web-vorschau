(function () {
  var zeile = document.querySelector('.zeiten tr[data-tag="' + new Date().getDay() + '"]');
  if (!zeile) return;
  zeile.classList.add('heute');
  var kopf = zeile.querySelector('th');
  if (kopf) {
    var m = document.createElement('span');
    m.className = 'heute-tag';
    m.textContent = 'heute';
    kopf.appendChild(m);
  }
})();

/* Blickfang Startseite: Bogen zeichnen, anklopfen, Tür öffnet sich.
   Ohne Klassen ist das Bild fertig; jeder Fehler oder Zeitablauf führt dorthin zurück. */
(function () {
  var h = document.documentElement;
  var bf = document.getElementById('blickfang');
  function fertig() {
    h.classList.remove('bf-zu', 'bf-los');
  }
  if (!bf || !h.classList.contains('bf-zu')) { fertig(); return; }
  try {
    var gestartet = false, imBild = true;
    var start = function () {
      if (gestartet || !imBild || document.visibilityState === 'hidden') return;
      gestartet = true;
      clearTimeout(window.bfNotaus);
      setTimeout(fertig, 3600);
      var blatt = bf.querySelector('.tuer-blatt');
      if (blatt) blatt.addEventListener('animationend', function (e) {
        if (e.animationName === 'bf-blatt') fertig();
      });
      h.classList.add('bf-los');
      h.classList.remove('bf-zu');
    };
    document.addEventListener('visibilitychange', start);
    if ('IntersectionObserver' in window) {
      imBild = false;
      new IntersectionObserver(function (eintraege) {
        imBild = eintraege[0].isIntersecting;
        bf.classList.toggle('bf-weg', !imBild);
        start();
      }).observe(bf);
    } else {
      start();
    }
  } catch (e) {
    fertig();
  }
})();
