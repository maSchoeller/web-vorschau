/* Blickfang Startseite: Eine gezeichnete Farbrolle streicht das Hero-Foto
   in senkrechten Bahnen von Grau zu Farbe. Nur transform, ein Durchlauf,
   pausiert außerhalb des Sichtbereichs. Ohne JS oder bei reduzierter
   Bewegung bleibt das Foto einfach farbig stehen. */
(function () {
  if (!window.requestAnimationFrame || !document.querySelector) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var SVGNS = 'http://www.w3.org/2000/svg';

  function rolleBauen() {
    // Gezeichnete Farbrolle: Walze (rot, mit Flor-Strichen), Bügel, Griff.
    var svg = document.createElementNS(SVGNS, 'svg');
    svg.setAttribute('viewBox', '0 0 124 84');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    svg.innerHTML =
      '<defs><clipPath id="walze-clip"><rect x="5" y="5" width="114" height="26" rx="9"/></clipPath></defs>' +
      '<path d="M119 18h3.5v21H62v9" fill="none" stroke="#1b2233" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<rect x="56.5" y="47" width="11" height="34" rx="4.5" fill="#234a8f" stroke="#1b2233" stroke-width="2"/>' +
      '<path d="M59.5 54v20" stroke="#fff" stroke-opacity=".35" stroke-width="2" stroke-linecap="round"/>' +
      '<rect x="5" y="5" width="114" height="26" rx="9" fill="#b3302a"/>' +
      '<g clip-path="url(#walze-clip)"><g class="flor" stroke="#7e1f1b" stroke-width="1.6" stroke-linecap="round" opacity=".55">' +
      flor() + '</g>' +
      '<rect x="5" y="8" width="114" height="5" fill="#fff" opacity=".18"/></g>' +
      '<rect x="5" y="5" width="114" height="26" rx="9" fill="none" stroke="#1b2233" stroke-width="2"/>';
    return svg;
  }

  function flor() {
    // Kurze schräge Striche als Florstruktur, zwei Reihen hoch, damit sie
    // beim Rollen (verschieben um 8 Einheiten, modulo) nahtlos weiterlaufen.
    var s = '';
    for (var y = -8; y < 40; y += 8) {
      for (var x = 9; x < 120; x += 11) {
        var dx = (y / 8) % 2 ? 5 : 0;
        s += '<path d="M' + (x + dx) + ' ' + y + 'l2.5 3.5"/>';
      }
    }
    return s;
  }

  function weich(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  
  function start() {
    var fig = document.querySelector('.hero-bild');
    var img = fig && fig.querySelector('img');
    if (!fig || !img) return;

    var bahnen = [], buehne, rolle, florGruppe;
    var n, W, H, rW, rH;

    var VORLAUF = 350, EINLAUF = 220, STRICH = 640, WECHSEL = 230, ABGANG = 320;

    function masse() {
      W = fig.clientWidth; H = fig.clientHeight;
    }

    function aufbauen() {
      masse();
      n = W < 520 ? 3 : 4;
      buehne = document.createElement('div');
      buehne.className = 'streich-buehne';
      buehne.setAttribute('aria-hidden', 'true');
      for (var i = 0; i < n; i++) {
        var bahn = document.createElement('div');
        bahn.className = 'streich-bahn';
        var schieber = document.createElement('div');
        schieber.className = 'streich-schieber';
        var bild = img.cloneNode(false);
        bild.removeAttribute('fetchpriority');
        bild.alt = '';
        bild.className = 'streich-bild';
        schieber.appendChild(bild);
        bahn.appendChild(schieber);
        buehne.appendChild(bahn);
        bahnen.push({ bahn: bahn, schieber: schieber, bild: bild });
      }
      rolle = document.createElement('div');
      rolle.className = 'streich-rolle';
      var svg = rolleBauen();
      rolle.appendChild(svg);
      florGruppe = svg.querySelector('.flor');
      buehne.appendChild(rolle);
      fig.appendChild(buehne);
      anordnen();
      fig.classList.add('streichen');
    }

    function anordnen() {
      masse();
      var bw = W / n;
      for (var i = 0; i < bahnen.length; i++) {
        var L = Math.round(i * bw), R = Math.round((i + 1) * bw);
        var b = bahnen[i];
        b.L = L;
        b.bahn.style.left = L + 'px';
        b.bahn.style.width = (R - L + (i < n - 1 ? 1 : 0)) + 'px';
        b.bild.style.left = -L + 'px';
        b.bild.style.width = W + 'px';
        b.bild.style.height = H + 'px';
      }
      rW = bw * 124 / 114;
      rH = rW * 84 / 124;
      rolle.style.width = rW + 'px';
      rolle.style.height = rH + 'px';
    }

    // Fortschritt p (0..1) einer Bahn setzen: gerade Bahnen von unten nach
    // oben, ungerade von oben nach unten, wie ein Maler, der auf und ab rollt.
    function bahnSetzen(i, p) {
      var b = bahnen[i];
      var rest = (1 - p) * H;
      var y = i % 2 ? -rest : rest;
      b.schieber.style.transform = 'translate3d(0,' + y + 'px,0)';
      b.bild.style.transform = 'translate3d(0,' + (-y) + 'px,0)';
    }

    // Rolle so setzen, dass die Walzenmitte auf (x, y) liegt.
    var letzteY = 0;
    function rolleSetzen(x, y, kipp) {
      var walzeY = rH * 18 / 84;
      rolle.style.transform = 'translate3d(' + (x - rW / 2) + 'px,' + (y - walzeY) + 'px,0) rotate(' + kipp + 'deg)';
      // Flor dreht mit: Verschiebung proportional zum Rollweg
      var weg = ((y / rW) * 124) % 8;
      if (weg < 0) weg += 8;
      if (Math.abs(y - letzteY) > .2) florGruppe.setAttribute('transform', 'translate(0 ' + weg.toFixed(2) + ')');
      letzteY = y;
    }

    function mitte(i) { return (i + .5) * W / n; }
    // Die erste Bahn ist etwas länger: die Rolle fährt von unten ins Bild.
    function dauer(i) { return i === 0 ? STRICH + EINLAUF : STRICH; }
    function beginn(i) { return i === 0 ? 0 : EINLAUF + i * (STRICH + WECHSEL); }

    var gesamt = 0;

    function bild(t) {
      var s = t - VORLAUF;
      var k;
      if (s < 0) {
        for (k = 0; k < n; k++) bahnSetzen(k, 0);
        rolleSetzen(mitte(0), H + rH, 0);
        return;
      }
      for (var i = 0; i < n; i++) {
        var lokal = s - beginn(i);
        if (lokal < 0) { bahnSetzen(i, 0); continue; }
        if (lokal < dauer(i)) {
          var p = weich(lokal / dauer(i));
          for (k = i + 1; k < n; k++) bahnSetzen(k, 0);
          var y;
          if (i === 0) {
            var y0 = H + rH * .85;
            y = y0 - p * y0;
            bahnSetzen(0, Math.min(1, Math.max(0, (H - y) / H)));
          } else {
            y = i % 2 ? p * H : H - p * H;
            bahnSetzen(i, p);
          }
          rolleSetzen(mitte(i), y, Math.sin(p * Math.PI) * (i % 2 ? -1.5 : 1.5));
          return;
        }
        bahnSetzen(i, 1);
        if (i < n - 1 && lokal < dauer(i) + WECHSEL) {
          // seitlich zur nächsten Bahn, Walze bleibt am Rand
          var q = weich((lokal - dauer(i)) / WECHSEL);
          rolleSetzen(mitte(i) + q * (mitte(i + 1) - mitte(i)), i % 2 ? H : 0, 0);
          for (k = i + 1; k < n; k++) bahnSetzen(k, 0);
          return;
        }
      }
      // Abgang: Rolle verlässt das Bild in Strichrichtung
      var e = Math.min(1, (s - beginn(n - 1) - STRICH) / ABGANG);
      var oben = (n - 1) % 2 === 0;
      var weg = weich(e) * rH * 1.6;
      rolleSetzen(mitte(n - 1) + e * rW * .15, oben ? -weg : H + weg, e * (oben ? -5 : 5));
    }

    var zeit = 0, letzte = null, laeuft = false, sichtbar = true, fertig = false, raf = 0;

    function takt(jetzt) {
      if (letzte !== null) zeit += Math.min(jetzt - letzte, 50);
      letzte = jetzt;
      if (zeit >= gesamt) { abschluss(); return; }
      bild(zeit);
      raf = requestAnimationFrame(takt);
    }

    function weiter() {
      if (fertig || laeuft || !sichtbar) return;
      laeuft = true; letzte = null;
      raf = requestAnimationFrame(takt);
    }
    function halt() {
      laeuft = false;
      cancelAnimationFrame(raf);
    }

    function abschluss() {
      fertig = true; halt();
      fig.classList.remove('streichen');
      if (buehne && buehne.parentNode) buehne.parentNode.removeChild(buehne);
      window.removeEventListener('resize', beiGroesse);
      if (ro) ro.disconnect();
    }

    var rTimer = 0;
    function beiGroesse() {
      clearTimeout(rTimer);
      rTimer = setTimeout(function () { if (!fertig) { anordnen(); bild(zeit); } }, 60);
    }

    aufbauen();
    gesamt = VORLAUF + beginn(n - 1) + STRICH + ABGANG;
    bild(0);
    window.addEventListener('resize', beiGroesse);
    // Höhe des Fotos hängt vom Text daneben ab (Schriften laden nach)
    var ro = null;
    if ('ResizeObserver' in window) {
      ro = new ResizeObserver(function () { if (!fertig) { anordnen(); bild(zeit); } });
      ro.observe(fig);
    }

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (eintraege) {
        sichtbar = eintraege[0].isIntersecting;
        if (sichtbar) weiter(); else halt();
      }).observe(fig);
    }

    // Sicherung: Läuft die Uhr trotz sichtbarem Bild nicht weiter (kein
    // requestAnimationFrame), wird das farbige Foto direkt gezeigt.
    var zuletztGesehen = -1;
    var waechter = setInterval(function () {
      if (fertig) { clearInterval(waechter); return; }
      if (laeuft && sichtbar && !document.hidden) {
        if (zeit === zuletztGesehen) { clearInterval(waechter); abschluss(); }
        zuletztGesehen = zeit;
      }
    }, 2000);

    function losgehen() { weiter(); }
    if (img.complete && img.naturalWidth) losgehen();
    else {
      img.addEventListener('load', losgehen);
      img.addEventListener('error', abschluss);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
