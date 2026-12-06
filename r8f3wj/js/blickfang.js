/* Blickfang Startseite: Die Büroklammer wird aus Draht gebogen, klemmt sich an den Zettel,
   dann streicht ein Textmarker die heutigen Öffnungszeiten an.
   Ohne JavaScript, bei reduzierter Bewegung oder bei Fehlern steht der fertige Zustand da:
   Der Wartezustand (.bf-wartet) wird nur per Skript gesetzt und immer per Zeitlimit wieder aufgehoben. */
(function () {
  'use strict';
  var h = document.documentElement;
  var bf = document.getElementById('blickfang');
  var zettel = bf && bf.querySelector('.zettel');

  /* Heutige Zeiten anstreichen (Sonntag: die nächsten, also Mo–Fr). Reine Auszeichnung, Inhalt bleibt gleich. */
  try {
    var tag = new Date().getDay();
    var schluessel = tag === 6 ? '6' : '1-5';
    var zeiten = document.querySelectorAll('.zettel .zeit[data-tage]');
    for (var i = 0; i < zeiten.length; i++) {
      zeiten[i].classList.toggle('an', zeiten[i].getAttribute('data-tage') === schluessel);
    }
  } catch (e) { /* Standard-Markierung bleibt */ }

  if (!zettel || !h.classList.contains('bf-wartet')) return;
  h.classList.add('bf-js');

  /* Zeitplan in ms ab Start (passt zu den Verzögerungen in style.css) */
  var T_MARKER = 1750, STRICH = 560, LUECKE = 260;
  var EASE = 'cubic-bezier(.45,0,.25,1)';

  var gestartet = false, imBild = false, erledigt = false;
  var stift = null, stilTag = null, endTimer = 0, notTimer = 0, io = null;

  function fertig() {
    if (erledigt) return;
    erledigt = true;
    window.clearTimeout(endTimer);
    window.clearTimeout(notTimer);
    if (stift && stift.parentNode) stift.parentNode.removeChild(stift);
    if (stilTag && stilTag.parentNode) stilTag.parentNode.removeChild(stilTag);
    h.classList.add('bf-fertig');
    h.classList.remove('bf-wartet', 'bf-los', 'bf-pause');
    try { if (io) io.disconnect(); } catch (e) {}
    document.removeEventListener('visibilitychange', pruefen);
  }

  /* Gezeichneter Textmarker; Spitze liegt im Punkt (0,0). Wird gleich angelegt (unsichtbar),
     die Bahn erst beim Start vermessen. */
  function legeStiftAn() {
    var ns = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('class', 'stift');
    svg.setAttribute('viewBox', '-8 -60 52 66');
    svg.setAttribute('width', '52');
    svg.setAttribute('height', '66');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    svg.innerHTML =
      '<g transform="rotate(32)">' +
      '<path class="stift-spitze" d="M-3 0 3-3 4-9h-8z"/>' +
      '<rect class="stift-ring" x="-6" y="-14" width="12" height="5"/>' +
      '<rect class="stift-koerper" x="-8" y="-58" width="16" height="44" rx="3"/>' +
      '<path class="stift-linie" d="M-8-47h16M-8-44h16"/>' +
      '<rect class="stift-ring" x="-6.5" y="-62" width="13" height="5" rx="2"/>' +
      '</g>';
    zettel.appendChild(svg);
    stift = svg;
    svg.addEventListener('animationend', function () { if (svg.parentNode) svg.parentNode.removeChild(svg); });
  }

  function baueStift(spans) {
    if (!stift) return;
    var pkt = [];
    for (var i = 0; i < spans.length; i++) {
      var s = spans[i];
      pkt.push({
        x0: s.offsetLeft - 2,
        x1: s.offsetLeft + s.offsetWidth + 2,
        y: s.offsetTop + s.offsetHeight * 0.76
      });
    }
    if (!pkt.length) return;

    var beginn = T_MARKER - 380;
    var frames = [];
    function f(t, x, y, w, o, ease) {
      frames.push({ t: t, transform: 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) rotate(' + w + 'deg)', opacity: o, easing: ease || EASE });
    }
    f(beginn, pkt[0].x0 + 46, pkt[0].y - 40, 6, 0);
    for (var k = 0; k < pkt.length; k++) {
      var t0 = T_MARKER + k * (STRICH + LUECKE);
      var p = pkt[k];
      f(t0, p.x0, p.y, -3, 1);
      f(t0 + STRICH, p.x1, p.y, 3, 1);
      if (k < pkt.length - 1) {
        var n = pkt[k + 1];
        f(t0 + STRICH + LUECKE * 0.5, (p.x1 + n.x0) / 2, Math.min(p.y, n.y) - 16, 0, 1);
      }
    }
    var ende = T_MARKER + pkt.length * (STRICH + LUECKE) - LUECKE;
    var last = pkt[pkt.length - 1];
    f(ende + 420, last.x1 + 34, last.y - 34, 8, 0);

    /* Als CSS-Keyframes, damit Stift und Markerstriche auf derselben Uhr laufen und gemeinsam pausieren */
    var dauer = frames[frames.length - 1].t - beginn;
    var css = '@keyframes bf-stift{';
    for (var j = 0; j < frames.length; j++) {
      css += ((frames[j].t - beginn) / dauer * 100).toFixed(3) + '%{transform:' + frames[j].transform +
        ';opacity:' + frames[j].opacity + ';animation-timing-function:' + frames[j].easing + '}';
    }
    css += '}.bf-los .stift{animation:bf-stift ' + dauer + 'ms ' + beginn + 'ms linear both}';
    stilTag = document.createElement('style');
    stilTag.textContent = css;
    document.head.appendChild(stilTag);
  }

  function start() {
    if (gestartet || erledigt || !h.classList.contains('bf-wartet')) return;
    gestartet = true;
    window.clearTimeout(notTimer);
    var spans = zettel.querySelectorAll('.zeit.an');
    for (var i = 0; i < spans.length; i++) {
      spans[i].style.setProperty('--verz', (T_MARKER + i * (STRICH + LUECKE)) + 'ms');
      spans[i].style.setProperty('--dauer', STRICH + 'ms');
    }
    try { baueStift(spans); } catch (e) { if (stift && stift.parentNode) stift.parentNode.removeChild(stift); stift = null; }
    h.classList.add('bf-los');
    h.classList.remove('bf-wartet');
    /* Zeitlimit: spätestens jetzt steht alles, auch wenn Animationen gedrosselt werden */
    var gesamt = T_MARKER + spans.length * (STRICH + LUECKE) + 600;
    endTimer = window.setTimeout(fertig, gesamt + 500);
  }

  function pruefen() {
    if (erledigt || document.visibilityState === 'hidden') return;
    /* Seite sichtbar: Kommt der Zettel nicht bald ins Bild, gleich den Endzustand zeigen */
    if (!gestartet && !notTimer) notTimer = window.setTimeout(fertig, 6000);
    if (imBild) start();
    if (gestartet) {
      h.classList.toggle('bf-pause', !imBild);
    }
  }

  try { legeStiftAn(); } catch (e) { stift = null; }

  try {
    io = new IntersectionObserver(function (eintraege) {
      imBild = eintraege[eintraege.length - 1].isIntersecting;
      pruefen();
    }, { threshold: 0.6 });
    io.observe(zettel);
    document.addEventListener('visibilitychange', pruefen);
    pruefen();
  } catch (e) {
    fertig();
  }
})();
