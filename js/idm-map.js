/* idm-map.js: makes the performance map's cells clickable on /map.
   The drawing comes from the design system untouched; this only finds each
   dimension's group by the name drawn in it and links it to that dimension's
   section below the map, which lists its definition and the pieces written for it. */
(function () {
  var NAMES = ['Management', 'Leadership', 'Communication', 'Awareness', 'Expertise', 'Teamwork', 'Effectiveness'];

  function go(name) {
    var id = name.toLowerCase();
    var section = document.getElementById(id);
    if (!section) return;
    if (location.hash !== '#' + id) location.hash = id; else section.scrollIntoView();
    section.focus({ preventScroll: true });
  }

  var maps = document.querySelectorAll('[data-idm-map] svg');
  Array.prototype.forEach.call(maps, function (svg) {
    Array.prototype.forEach.call(svg.querySelectorAll('text'), function (t) {
      var name = t.textContent.trim();
      if (NAMES.indexOf(name) < 0) return;
      var g = t;
      while (g.parentNode && g.parentNode !== svg) g = g.parentNode;
      if (g === svg || g.getAttribute('data-dim')) return;
      g.setAttribute('data-dim', name);
      g.setAttribute('tabindex', '0');
      g.setAttribute('role', 'link');
      g.setAttribute('aria-label', name);
    });
    svg.setAttribute('role', 'group');
    svg.addEventListener('click', function (e) {
      var g = e.target.closest('[data-dim]');
      if (g) go(g.getAttribute('data-dim'));
    });
    svg.addEventListener('keydown', function (e) {
      var g = e.target.closest && e.target.closest('[data-dim]');
      if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); go(g.getAttribute('data-dim')); }
    });
  });
})();
