/* Blickfang Startseite: Das Wasser fällt, das Bild taucht auf (Forelle wird aus dem Teich gehoben),
   danach bleibt eine ruhige Wasserlinie an der Unterkante. Nur Canvas, keine Bibliotheken. */
(function () {
  "use strict";
  var held = document.querySelector(".held");
  var bild = held && held.querySelector(".held__bild");
  var root = document.documentElement;
  if (!held || !bild || !root.classList.contains("bewegt")) return;

  var QUELL = "#0e3a40", QUELL_HELL = "#1b5a63", NEBEL = "#dcecee";
  var DPR = Math.min(window.devicePixelRatio || 1, 2);

  function leinwand(cls, eltern) {
    var c = document.createElement("canvas");
    c.className = cls;
    c.setAttribute("aria-hidden", "true");
    eltern.appendChild(c);
    return c;
  }
  function passe(c) {
    var w = c.clientWidth, h = c.clientHeight;
    c.width = Math.max(1, Math.round(w * DPR));
    c.height = Math.max(1, Math.round(h * DPR));
    var ctx = c.getContext("2d");
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    return { ctx: ctx, w: w, h: h };
  }

  /* ---------- Wasserlinie unten (läuft ruhig weiter) ---------- */
  held.classList.add("held--welle");
  var band = leinwand("held__welle", held);
  var B = passe(band);

  function wellenY(x, t, basis, amp, phase) {
    return basis +
      amp * Math.sin(x * 0.0072 + t * 0.00055 + phase) +
      amp * 0.55 * Math.sin(x * 0.0167 - t * 0.0009 + phase * 1.7) +
      amp * 0.25 * Math.sin(x * 0.031 + t * 0.0013);
  }
  function fuelleUnter(ctx, w, h, yf) {
    ctx.beginPath();
    ctx.moveTo(0, h + 1);
    for (var x = 0; x <= w + 8; x += 8) ctx.lineTo(x, yf(x));
    ctx.lineTo(w + 8, h + 1);
    ctx.closePath();
    ctx.fill();
  }
  function zeichneBand(t) {
    var ctx = B.ctx, w = B.w, h = B.h, amp = h * 0.13;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "rgba(159,205,211,.8)";
    fuelleUnter(ctx, w, h, function (x) { return wellenY(x, t * 1.15, h * 0.42, amp, 2.1); });
    ctx.fillStyle = NEBEL;
    fuelleUnter(ctx, w, h, function (x) { return wellenY(x, t, h * 0.6, amp, 0); });
  }

  /* ---------- Auftakt: Wasser sinkt über dem Foto ---------- */
  var intro = null;
  var glanz = [];
  for (var i = 0; i < 22; i++) {
    glanz.push({ u: (i * 0.7549) % 1, d: 0.03 + ((i * 0.5698 + 0.31) % 1) * 0.85, l: 10 + ((i * 13) % 26), s: 0.6 + ((i * 7) % 5) / 6 });
  }
  var START = 120, DAUER = 2300;
  function weich(p) { return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; }

  function zeichneIntro(t) {
    var ctx = intro.ctx, w = intro.w, h = intro.h;
    var p = Math.min(1, Math.max(0, (t - START) / DAUER));
    var e = weich(p);
    var amp = 6 + 16 * Math.sin(Math.PI * p);
    var pegel = -0.02 * h + e * (h * 1.18 + 40);
    ctx.clearRect(0, 0, w, h);
    if (pegel > h + 60) return false;
    var vorn = function (x) { return wellenY(x, t * 2.2, pegel, amp, 0.4); };
    var hinten = function (x) { return wellenY(x, t * 2.6, pegel - 16 - amp * 0.4, amp * 0.8, 3.3); };
    ctx.fillStyle = QUELL_HELL;
    fuelleUnter(ctx, w, h, hinten);
    ctx.fillStyle = QUELL;
    fuelleUnter(ctx, w, h, vorn);
    /* helle Kammlinie */
    ctx.beginPath();
    for (var x = 0; x <= w + 8; x += 8) { var y = vorn(x); if (x) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
    ctx.strokeStyle = "rgba(220,236,238,.55)";
    ctx.lineWidth = 1.5;
    ctx.stroke();
    /* Lichtreflexe im Wasser, treiben mit der Strömung nach links */
    ctx.strokeStyle = "rgba(255,255,255,.16)";
    ctx.lineWidth = 1.2;
    ctx.lineCap = "round";
    ctx.beginPath();
    for (var k = 0; k < glanz.length; k++) {
      var g = glanz[k];
      var gx = ((g.u * (w + 80) - t * 0.03 * g.s) % (w + 80) + w + 80) % (w + 80) - 40;
      var gy = vorn(gx) + g.d * h + Math.sin(t * 0.002 + k) * 2;
      if (gy > h) continue;
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx + g.l, gy + Math.sin(k) * 1.5);
    }
    ctx.stroke();
    return true;
  }

  var reduziert = window.matchMedia("(prefers-reduced-motion: reduce)");
  var sichtbar = true, laeuft = false, t0 = null, letztes = 0, introFertig = false;

  function sichtbarImFenster() {
    var r = held.getBoundingClientRect();
    return r.bottom > 0 && r.top < (window.innerHeight || root.clientHeight);
  }

  if (sichtbarImFenster()) {
    var ic = leinwand("held__wasser", bild);
    intro = passe(ic);
    intro.el = ic;
    zeichneIntro(0);
  } else {
    introFertig = true;
  }
  held.classList.add("held--laeuft"); /* CSS-Abdeckung weg, ab jetzt deckt das Canvas */

  function beendeIntro() {
    introFertig = true;
    if (intro) { intro.el.parentNode.removeChild(intro.el); intro = null; }
  }

  function bild_() {
    if (!laeuft) return;
    var ts = performance.now();
    if (t0 === null) t0 = ts;
    var t = ts - t0;
    if (!introFertig) {
      if (!zeichneIntro(t)) beendeIntro();
      zeichneBand(t);
    } else if (ts - letztes > 32) { /* ruhige Welle: ca. 30 Bilder/s genügen */
      zeichneBand(t);
      letztes = ts;
    }
    requestAnimationFrame(bild_);
  }
  function start() {
    if (laeuft || reduziert.matches) return;
    laeuft = true;
    requestAnimationFrame(bild_);
  }
  function stopp() { laeuft = false; }

  zeichneBand(0);

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (eintraege) {
      sichtbar = eintraege[0].isIntersecting;
      if (sichtbar && !document.hidden) start(); else stopp();
    }).observe(held);
  } else {
    start();
  }
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) stopp(); else if (sichtbar) start();
  });

  var rt = 0;
  window.addEventListener("resize", function () {
    clearTimeout(rt);
    rt = setTimeout(function () {
      B = passe(band);
      if (intro) { var el = intro.el; intro = passe(el); intro.el = el; }
      zeichneBand(t0 === null ? 0 : performance.now() - t0);
    }, 120);
  });

  function aufReduziert() {
    if (reduziert.matches) {
      stopp();
      beendeIntro();
      held.classList.remove("held--welle");
    } else {
      held.classList.add("held--welle");
      start();
    }
  }
  if (reduziert.addEventListener) reduziert.addEventListener("change", aufReduziert);
})();
