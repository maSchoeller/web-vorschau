(function () {
  var tag = new Date().getDay();
  var zeile = document.querySelector('.zeiten tr[data-tag="' + tag + '"]');
  if (!zeile) return;
  zeile.classList.add('heute');
  zeile.setAttribute('aria-current', 'date');
  var th = zeile.querySelector('th');
  var s = document.createElement('span');
  s.className = 'heute-hinweis';
  s.textContent = ' (heute)';
  th.appendChild(s);
})();

/* Blickfang: Rose waechst und bekommt eine Schleife.
   Start erst, wenn Seite sichtbar und Bogen im Bild; Zeitlimit erzwingt den Endzustand. */
(function () {
  var f = document.getElementById('blickfang');
  var root = document.documentElement;
  if (!f) return;
  if (!/\bbf-js\b/.test(root.className)) return;
  var gestartet = false, fertig = false, imBild = false, uhr, io;

  function ende() {
    if (fertig) return;
    fertig = true;
    clearTimeout(uhr);
    f.classList.add('bf-fertig');
    f.classList.remove('bf-lauf', 'bf-warte');
    if (io) io.disconnect();
    document.removeEventListener('visibilitychange', pruefe);
  }

  function start() {
    gestartet = true;
    f.classList.remove('bf-warte');
    f.classList.add('bf-lauf');
    uhr = setTimeout(ende, 4600);
    var letzt = f.querySelector('.bf-letzt');
    if (letzt) letzt.addEventListener('animationend', ende);
  }

  function pruefe() {
    if (fertig) return;
    var sichtbar = document.visibilityState !== 'hidden';
    if (gestartet) { if (!sichtbar) ende(); return; }
    if (sichtbar && imBild) start();
  }

  try {
    f.classList.add('bf-warte');
    io = new IntersectionObserver(function (e) {
      imBild = e[e.length - 1].isIntersecting;
      pruefe();
    }, { threshold: 0.25 });
    io.observe(f);
    document.addEventListener('visibilitychange', pruefe);
    /* Sichtbare Seite, aber nach 20 s kein Start (z. B. Beobachter meldet nichts): fertigen Zustand zeigen. */
    setTimeout(function () { if (!gestartet && document.visibilityState !== 'hidden') ende(); }, 20000);
  } catch (err) {
    ende();
  }
})();
