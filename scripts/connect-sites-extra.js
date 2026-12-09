(() => {
  const sites = window.DINOCHRON_EXTRA_SITES || [];
  if (!sites.length || typeof window.L === 'undefined') return;
  const map = window.dinochronMap || window.map;
  if (!map || typeof map.addLayer !== 'function') return;
  for (const s of sites) {
    const marker = window.L.circleMarker(s.coords, { radius: 6 });
    marker.bindPopup(`<b>${s.name}</b><br>${s.period}<br><small>${s.reference}</small>`);
    marker.addTo(map);
  }
})();
