(() => {
  const sites = window.DINOCHRON_EXTRA_SITES || [];
  if (!sites.length || typeof window.L === 'undefined') return;
  let added = false;
  const attach = () => {
    if (added) return;
    const map = window.dinochronMap || window.map;
    if (!map || typeof map.addLayer !== 'function') return;
    added = true;
    for (const s of sites) {
      const m = window.L.circleMarker(s.coords, { radius: 6, color: '#f59e0b', fillOpacity: 0.85 });
      m.bindPopup(`<b>${s.name}</b><br>${s.period}<br><small>${s.reference}</small>`).addTo(map);
    }
    if (typeof map.invalidateSize === 'function') map.invalidateSize();
  };
  attach();
  window.addEventListener('load', attach);
  document.addEventListener('click', () => setTimeout(attach, 100));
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
