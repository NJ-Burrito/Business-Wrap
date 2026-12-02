/* Business-Wrap 404: fills the requirement with the missing address (textContent only, no network).
   Arabic row first when the missing path is under /ar/. */
(function () {
  var d = document, path = location.pathname;
  var p = d.querySelectorAll('.p');
  for (var i = 0; i < p.length; i++) p[i].textContent = path;
  if (/\/ar\//.test(path)) {
    var en = d.getElementById('req-en'), ar = d.getElementById('req-ar');
    if (en && ar) en.parentNode.insertBefore(ar, en);
  }
})();
