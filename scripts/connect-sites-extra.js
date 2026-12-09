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
(() => {
  const sites = window.DINOCHRON_EXTRA_SITES || [];
  const host = document.querySelector('#extra-sites-list, #sites-extra-list, [data-extra-sites]');
  if (!host || !sites.length) return;
  const filterEl = document.querySelector('#sites-filter, input[name*="site"], select[name*="site"]');
  const render = () => {
    const q = (filterEl && filterEl.value || '').trim().toLowerCase();
    const rows = sites.filter(s => !q || `${s.name} ${s.period} ${s.reference}`.toLowerCase().includes(q));
    host.innerHTML = rows.map(s => `<li><strong>${s.name}</strong> (${s.period}) — <span>${s.reference}</span></li>`).join('');
  };
  if (filterEl) filterEl.addEventListener('input', render);
  render();
})();
