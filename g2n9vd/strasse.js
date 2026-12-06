/* Blickfang Startseite: Fahrbahnmarkierung wird aufgetragen, danach fahren
   die Fahrzeuge der Fahrschule nacheinander über die Straße im Seitenkopf.
   Eigenes JS ohne Bibliotheken. Läuft nur, solange der Kopf sichtbar ist. */
(function () {
  'use strict';
  var root = document.documentElement;
  var road = document.getElementById('hero-road');
  if (!road) return;
  var hero = road.parentNode;
  var lane = road.querySelector('.lane');
  var dashes = road.querySelector('.dashes');
  var NS = 'http://www.w3.org/2000/svg';
  var reduceMq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };

  try { init(); } catch (e) { root.classList.add('road-ready'); }

  function init() {
    var clipBlue = road.querySelector('#mark-blue rect');
    var clipGrey = road.querySelector('#mark-grey rect');
    var clipDash = road.querySelector('#mark-dash rect');

    /* ---------- Fahrzeuge (Draufsicht, Fahrtrichtung nach rechts, Einheiten = viewBox-Höhe) ---------- */
    var light = '<path d="M0 -3.6 L30 -11 Q33 0 30 11 L0 3.6Z" fill="url(#hl-cone)"/>';
    function cone(x, s) { return '<g transform="translate(' + x + ' 0) scale(' + s + ')">' + light + '</g>'; }

    var types = [
      { name: 'pkw', speed: 1, parts: [{
        f: 4.5, r: 21.5, cx: 0.5, L: 26, W: 12,
        svg: cone(12.6, 1) +
          '<rect x="-13" y="-6" width="26" height="12" rx="3.4" fill="#f0f1f2"/>' +
          '<path d="M1.8 -5.1 L5.8 -4.3 Q6.6 0 5.8 4.3 L1.8 5.1Z" fill="#2b2c2e"/>' +
          '<path d="M-8.4 -4.7 L-10.8 -4 Q-11.3 0 -10.8 4 L-8.4 4.7Z" fill="#2b2c2e"/>' +
          '<rect x="-5" y="-3.9" width="3.2" height="7.8" rx="0.8" fill="#ffd60a"/>' +
          '<rect x="2.6" y="-7.1" width="1.6" height="1.3" rx="0.4" fill="#f0f1f2"/>' +
          '<rect x="2.6" y="5.8" width="1.6" height="1.3" rx="0.4" fill="#f0f1f2"/>' +
          '<rect x="11.9" y="-5" width="1" height="2.4" rx="0.4" fill="#fff6c8"/>' +
          '<rect x="11.9" y="2.6" width="1" height="2.4" rx="0.4" fill="#fff6c8"/>' +
          '<rect x="-13" y="-5" width="0.9" height="2.2" fill="#e0432f"/>' +
          '<rect x="-13" y="2.8" width="0.9" height="2.2" fill="#e0432f"/>'
      }]},
      { name: 'lastzug', speed: 0.82, parts: [
        { /* Motorwagen mit Koffer */
          f: 11, r: 45, cx: 0.5, L: 56, W: 14.6,
          svg: cone(28.2, 0.95) +
            '<rect x="-28" y="-7.3" width="44" height="14.6" rx="0.8" fill="#e3e4e5"/>' +
            '<path d="M-28 -7.3 H16 M-28 7.3 H16" stroke="#9a9da1" stroke-width="0.6"/>' +
            '<rect x="17.2" y="-7" width="10.8" height="14" rx="1.6" fill="#1b1b1b" stroke="#6b6e72" stroke-width="0.6"/>' +
            '<rect x="18.6" y="-5.4" width="5" height="10.8" rx="0.8" fill="#2b2c2e"/>' +
            '<rect x="23.6" y="-8.6" width="1.4" height="1.6" fill="#1b1b1b"/>' +
            '<rect x="23.6" y="7" width="1.4" height="1.6" fill="#1b1b1b"/>' +
            '<rect x="27.4" y="-6.2" width="0.8" height="2.6" fill="#fff6c8"/>' +
            '<rect x="27.4" y="3.6" width="0.8" height="2.6" fill="#fff6c8"/>'
        },
        { /* Tandemanhänger: Deichsel bis zur Kupplung, Ursprung in der Achsmitte */
          f: 58, r: 86, cx: 1, L: 44, W: 14.6,
          svg: '<path d="M22 -2.6 L28 0 L22 2.6" fill="none" stroke="#6b6e72" stroke-width="1"/>' +
            '<rect x="-22" y="-7.3" width="44" height="14.6" rx="0.8" fill="#e3e4e5"/>' +
            '<path d="M-22 -7.3 H22 M-22 7.3 H22" stroke="#9a9da1" stroke-width="0.6"/>' +
            '<rect x="-22" y="-5" width="0.9" height="2.2" fill="#e0432f"/>' +
            '<rect x="-22" y="2.8" width="0.9" height="2.2" fill="#e0432f"/>'
        }
      ]},
      { name: 'motorrad', speed: 1.12, s: 1.35, parts: [{
        f: 2, r: 11, cx: 0.5, L: 13, W: 6,
        svg: cone(6.6, 0.55) +
          '<rect x="3.4" y="-0.75" width="3.2" height="1.5" rx="0.7" fill="#111"/>' +
          '<rect x="-6.6" y="-0.85" width="3.4" height="1.7" rx="0.7" fill="#111"/>' +
          '<ellipse cx="0" cy="0" rx="4.6" ry="1.5" fill="#9a9da1"/>' +
          '<path d="M3.2 -2.7 V2.7" stroke="#d6d8da" stroke-width="0.6" stroke-linecap="round"/>' +
          '<path d="M-0.8 -2.2 L3 -2.6 M-0.8 2.2 L3 2.6" stroke="#e3e4e5" stroke-width="0.9" stroke-linecap="round"/>' +
          '<ellipse cx="-1.2" cy="0" rx="1.7" ry="2.7" fill="#e3e4e5"/>' +
          '<circle cx="0.4" cy="0" r="1.55" fill="#ffd60a"/>' +
          '<rect x="6.4" y="-0.5" width="0.6" height="1" fill="#fff6c8"/>'
      }]}
    ];

    var layer = document.createElement('div');
    layer.className = 'road-traffic';
    layer.setAttribute('aria-hidden', 'true');
    layer.innerHTML = '<svg width="0" height="0" style="position:absolute"><defs>' +
      '<linearGradient id="hl-cone" x1="0" y1="0" x2="1" y2="0">' +
      '<stop offset="0" stop-color="#fff3b0" stop-opacity="0.42"/>' +
      '<stop offset="1" stop-color="#fff3b0" stop-opacity="0"/></linearGradient></defs></svg>';
    road.parentNode.insertBefore(layer, road.nextSibling);

    types.forEach(function (t) {
      t.len = 0;
      t.parts.forEach(function (p) {
        var el = document.createElementNS(NS, 'svg');
        el.setAttribute('viewBox', (-p.L / 2) + ' ' + (-p.W / 2) + ' ' + p.L + ' ' + p.W);
        el.setAttribute('focusable', 'false');
        el.innerHTML = p.svg;
        layer.appendChild(el);
        p.el = el;
        t.len = Math.max(t.len, p.r + (p.cx === 1 ? p.L / 2 : 0), p.f + p.L);
      });
    });

    /* ---------- Vermessung der Straße in Bildschirm-Pixeln ---------- */
    var W = 0, H = 0, sx = 1, sy = 1, k = 1;
    var N = 700, px = new Float32Array(N + 1), py = new Float32Array(N + 1), cum = new Float32Array(N + 1), slow = new Float32Array(N + 1);
    var dX0 = 0, dXW = 0, gapX = [];

    function measure() {
      var r = road.getBoundingClientRect();
      W = r.width; H = r.height;
      if (!W || !H) return false;
      sx = W / 1440; sy = H / 120; k = sy * (W < 640 ? 1.05 : 1.25);
      var total = lane.getTotalLength(), i, p, ang = new Float32Array(N + 1);
      dX0 = -1; dXW = -1;
      for (i = 0; i <= N; i++) {
        p = lane.getPointAtLength(total * i / N);
        px[i] = p.x * sx; py[i] = p.y * sy;
        cum[i] = i ? cum[i - 1] + Math.hypot(px[i] - px[i - 1], py[i] - py[i - 1]) : 0;
        if (i) ang[i] = Math.atan2(py[i] - py[i - 1], px[i] - px[i - 1]);
        if (dX0 < 0 && px[i] >= 0) dX0 = cum[i];
        if (dXW < 0 && px[i] >= W) dXW = cum[i];
      }
      ang[0] = ang[1];
      /* in engen Kurven etwas langsamer fahren */
      var curv = new Float32Array(N + 1), max = 1e-6;
      for (i = 1; i < N; i++) {
        var ds = cum[i + 1] - cum[i - 1] || 1;
        var da = Math.abs(ang[i + 1] - ang[i - 1]);
        curv[i] = da / ds;
      }
      for (i = 0; i <= N; i++) {
        var s = 0, n = 0;
        for (var j = Math.max(0, i - 25); j <= Math.min(N, i + 25); j++) { s += curv[j]; n++; }
        slow[i] = s / n;
        if (px[i] >= 0 && px[i] <= W && slow[i] > max) max = slow[i];
      }
      for (i = 0; i <= N; i++) slow[i] = 1 - 0.38 * Math.min(1, slow[i] / max);

      /* Lücken zwischen den gelben Strichen (Strichmuster 38/30 px am Bildschirm) */
      gapX = [];
      var dt = dashes.getTotalLength(), M = 900, acc = 0, prev = dashes.getPointAtLength(0), next = 38 + 15;
      for (i = 1; i <= M; i++) {
        p = dashes.getPointAtLength(dt * i / M);
        acc += Math.hypot((p.x - prev.x) * sx, (p.y - prev.y) * sy);
        if (acc >= next) { gapX.push(p.x); next += 68; }
        prev = p;
      }
      gapX.push(1460);
      return true;
    }

    function at(d, out) {
      if (d <= 0) { out[0] = px[0]; out[1] = py[0]; return out; }
      var end = cum[N];
      if (d >= end) { out[0] = px[N]; out[1] = py[N]; return out; }
      var lo = 0, hi = N;
      while (hi - lo > 1) { var mid = (lo + hi) >> 1; if (cum[mid] < d) lo = mid; else hi = mid; }
      var f = (d - cum[lo]) / ((cum[hi] - cum[lo]) || 1);
      out[0] = px[lo] + (px[hi] - px[lo]) * f;
      out[1] = py[lo] + (py[hi] - py[lo]) * f;
      return out;
    }
    function slowAt(d) {
      var i = Math.round(d / cum[N] * N);
      return slow[Math.max(0, Math.min(N, i))];
    }

    var A = [0, 0], B = [0, 0];
    function size(t) {
      var k = kOf(t);
      t.parts.forEach(function (p) {
        p.el.setAttribute('width', (p.L * k).toFixed(2));
        p.el.setAttribute('height', (p.W * k).toFixed(2));
      });
    }
    function kOf(t) { return k * (t.s || 1); }
    function place(t, d) {
      var k = kOf(t);
      for (var i = 0; i < t.parts.length; i++) {
        var p = t.parts[i];
        at(d - p.f * k, A); at(d - p.r * k, B);
        var ox = A[0] + (B[0] - A[0]) * p.cx, oy = A[1] + (B[1] - A[1]) * p.cx;
        var a = Math.atan2(A[1] - B[1], A[0] - B[0]);
        p.el.style.transform = 'translate(' + (ox - p.L * k / 2).toFixed(2) + 'px,' + (oy - p.W * k / 2).toFixed(2) + 'px) rotate(' + a.toFixed(4) + 'rad)';
      }
    }
    function show(t, on) { t.parts.forEach(function (p) { p.el.classList.toggle('on', on); }); }

    /* ---------- ruhige Variante ---------- */
    function park() {
      if (!measure()) return;
      var t = types[0];
      types.forEach(function (o) { show(o, false); });
      size(t);
      var d = dX0 + (dXW - dX0) * 0.7;
      place(t, d);
      show(t, true);
    }

    if (reduceMq.matches) {
      root.classList.add('road-ready');
      park();
      window.addEventListener('resize', park);
      return;
    }

    /* ---------- Ablauf ---------- */
    var time = 0, last = 0, raf = 0, inView = true, introDone = false;
    var cur = null, curD = 0, nextAt = 1150, idx = 0;
    var GAP = 5200;

    function ease(x) { x = Math.max(0, Math.min(1, x)); return 1 - Math.pow(1 - x, 3); }

    function intro() {
      clipBlue.setAttribute('width', (1460 * ease(time / 750)).toFixed(1));
      clipGrey.setAttribute('width', (1460 * ease((time - 180) / 750)).toFixed(1));
      /* gelbe Striche werden einzeln gesetzt, Strich für Strich */
      var f = Math.max(0, Math.min(1, (time - 520) / 1150));
      var n = Math.floor(f * gapX.length);
      clipDash.setAttribute('width', n ? (gapX[n - 1] + 10).toFixed(1) : '0');
      if (time > 1750) { introDone = true; root.classList.add('road-ready'); }
    }

    function frame(now) {
      raf = 0;
      var dt = last ? Math.min(250, now - last) : 16;
      last = now;
      time += dt;
      if (!introDone) intro();

      if (!cur && time >= nextAt) {
        cur = types[idx % types.length]; idx++;
        size(cur);
        curD = dX0 - 12 * kOf(cur);
        place(cur, curD);
        show(cur, true);
      }
      if (cur) {
        var v = Math.max(140, Math.min(300, W / 5.2)) * cur.speed;
        curD += v * slowAt(curD) * dt / 1000;
        place(cur, curD);
        if (curD - cur.len * kOf(cur) > dXW + 12 * k) {
          show(cur, false); cur = null; nextAt = time + GAP;
        }
      }
      loop();
    }
    function loop() {
      if (!raf && inView && !document.hidden) raf = requestAnimationFrame(frame);
    }
    function stop() {
      if (raf) cancelAnimationFrame(raf);
      raf = 0; last = 0;
    }

    if (!measure()) { root.classList.add('road-ready'); return; }

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) {
        inView = en[0].isIntersecting;
        if (inView) loop(); else stop();
      }).observe(hero);
    }
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stop(); else loop();
    });

    var resizeRaf = 0;
    window.addEventListener('resize', function () {
      if (resizeRaf) return;
      resizeRaf = requestAnimationFrame(function () {
        resizeRaf = 0;
        var oldEnd = cum[N];
        if (!measure()) return;
        if (cur) { curD *= cum[N] / (oldEnd || 1); size(cur); place(cur, curD); }
      });
    });

    if (reduceMq.addEventListener) {
      reduceMq.addEventListener('change', function (e) {
        if (e.matches) { stop(); inView = false; root.classList.add('road-ready'); park(); }
      });
    }

    loop();
  }
})();
