(function () {
  var d = document.documentElement;
  d.classList.add('js');
  document.addEventListener('DOMContentLoaded', function () {
    var knopf = document.querySelector('.menueknopf');
    var menue = document.getElementById('menue');
    if (!knopf || !menue) return;
    knopf.addEventListener('click', function () {
      var offen = knopf.getAttribute('aria-expanded') === 'true';
      knopf.setAttribute('aria-expanded', offen ? 'false' : 'true');
      menue.classList.toggle('offen', !offen);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && knopf.getAttribute('aria-expanded') === 'true') {
        knopf.setAttribute('aria-expanded', 'false');
        menue.classList.remove('offen');
        knopf.focus();
      }
    });
  });
})();
