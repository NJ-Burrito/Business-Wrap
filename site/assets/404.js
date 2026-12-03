/* Business-Wrap 404: one language at a time. #ar / #en (the language button) wins, else a missing path under /ar/ is Arabic.
   Runs before the deferred site.js, so the menu and theme buttons bind to the page that stays. No network. */
(function () {
  var d = document, path = location.pathname, hash = location.hash, t = d.getElementById('page-ar');
  if (hash === '#ar' || (hash !== '#en' && /\/ar\//.test(path))) {
    var r = d.documentElement;
    r.lang = 'ar'; r.dir = 'rtl'; r.setAttribute('data-lang', 'ar');
    d.title = t.getAttribute('data-title');
    d.body.replaceChildren(t.content);
  }
  var p = d.querySelectorAll('.p');
  for (var i = 0; i < p.length; i++) p[i].textContent = path;
  addEventListener('hashchange', function () { if (location.hash === '#ar' || location.hash === '#en') location.reload(); });
})();
