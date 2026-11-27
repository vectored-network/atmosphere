// Atmosphere maps: draws every <div class="atm-map" data-atm-map="<id of a JSON script>"> on the page with Leaflet.
// Pages get the markup from map() in @vectored/atmosphere; this file is served as /_atmosphere/map.js.
// JSON: { "shapes": [{ "kind": "polygon" | "line" | "point", "points": [[lat, lon], ...], "label"?: string }] }
(function () {
  if (!window.L) return;
  var css = getComputedStyle(document.documentElement);
  var color = function (name, fallback) { return (css.getPropertyValue(name) || '').trim() || fallback; };
  var amber = color('--atm-amber', '#f5a524');
  var night = color('--atm-night', '#0b1f3a');
  var radar = color('--atm-radar', '#1fb6c9');
  var danger = color('--atm-danger', '#c53030');

  document.querySelectorAll('.atm-map[data-atm-map]').forEach(function (el) {
    var src = document.getElementById(el.getAttribute('data-atm-map'));
    var data;
    try { data = JSON.parse((src && src.textContent) || '{}'); } catch (e) { data = {}; }
    var map = L.map(el, { worldCopyJump: true });
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 13, attribution: '&copy; OpenStreetMap contributors. Not for real-world navigation.'
    }).addTo(map);
    var bounds = L.latLngBounds([]);
    (data.shapes || []).forEach(function (s) {
      var pts = s.points || [];
      if (!pts.length) return;
      var layer;
      if (s.kind === 'polygon') layer = L.polygon(pts, { color: danger, weight: 2, fillColor: amber, fillOpacity: 0.25 });
      else if (s.kind === 'line') {
        layer = L.polyline(pts, { color: amber, weight: 3 });
        L.circleMarker(pts[pts.length - 1], { radius: 6, color: night, fillColor: radar, fillOpacity: 1 }).addTo(map);
      } else layer = L.circleMarker(pts[0], { radius: 6, color: night, fillColor: radar, fillOpacity: 1 });
      if (s.label) layer.bindTooltip(String(s.label));
      layer.addTo(map);
      pts.forEach(function (p) { bounds.extend(p); });
    });
    if (bounds.isValid()) map.fitBounds(bounds, { padding: [24, 24], maxZoom: 10 });
    else map.setView([30, 0], 2);
  });
})();
