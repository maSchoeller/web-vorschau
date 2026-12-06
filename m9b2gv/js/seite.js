(function () {
  var knopf = document.querySelector('.menue-knopf');
  var nav = document.getElementById('hauptmenue');
  if (knopf && nav) {
    var setze = function (offen) {
      nav.classList.toggle('offen', offen);
      knopf.setAttribute('aria-expanded', offen ? 'true' : 'false');
      knopf.textContent = offen ? 'Menü schließen' : 'Menü';
    };
    knopf.addEventListener('click', function () { setze(!nav.classList.contains('offen')); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('offen')) { setze(false); knopf.focus(); }
    });
    document.addEventListener('click', function (e) {
      if (nav.classList.contains('offen') && !nav.contains(e.target) && !knopf.contains(e.target)) setze(false);
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setze(false);
    });
  }

  var links = Array.prototype.slice.call(document.querySelectorAll('a.shot'));
  if (!links.length || typeof HTMLDialogElement === 'undefined') return;

  var dlg = document.createElement('dialog');
  dlg.className = 'leuchte';
  dlg.setAttribute('aria-label', 'Bildansicht');
  dlg.innerHTML =
    '<div class="leuchte__rahmen">' +
    '<div class="leuchte__bild"><img alt=""></div>' +
    '<div class="leuchte__leiste">' +
    '<button type="button" data-a="zurueck">Zurück</button>' +
    '<p class="leuchte__text" aria-live="polite"></p>' +
    '<button type="button" data-a="weiter">Weiter</button>' +
    '<button type="button" data-a="zu">Schließen</button>' +
    '</div></div>';
  document.body.appendChild(dlg);
  var img = dlg.querySelector('img');
  var txt = dlg.querySelector('.leuchte__text');
  var gruppe = [];
  var pos = 0;

  function zeige() {
    var a = gruppe[pos];
    var t = a.querySelector('img');
    img.removeAttribute('src');
    img.src = a.getAttribute('href');
    img.alt = t ? t.alt : '';
    txt.textContent = (pos + 1) + ' von ' + gruppe.length + (t && t.alt ? ' – ' + t.alt : '');
  }

  links.forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var ul = a.closest('ul');
      gruppe = Array.prototype.slice.call(ul.querySelectorAll('a.shot'));
      pos = gruppe.indexOf(a);
      zeige();
      dlg.showModal();
    });
  });

  dlg.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (b) {
      var w = b.getAttribute('data-a');
      if (w === 'zu') dlg.close();
      if (w === 'weiter') { pos = (pos + 1) % gruppe.length; zeige(); }
      if (w === 'zurueck') { pos = (pos - 1 + gruppe.length) % gruppe.length; zeige(); }
    } else if (e.target === dlg || e.target.classList.contains('leuchte__rahmen') || e.target.classList.contains('leuchte__bild')) {
      dlg.close();
    }
  });
  dlg.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') { pos = (pos + 1) % gruppe.length; zeige(); }
    if (e.key === 'ArrowLeft') { pos = (pos - 1 + gruppe.length) % gruppe.length; zeige(); }
  });
})();
