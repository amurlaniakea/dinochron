(() => {
  const list = window.DINOCHRON_EXTRA_SPECIMENS || [];
  const sel = document.querySelector('#specimen-select, #fossil-select, select[name*="specimen"], select[id*="fossil"]');
  if (!sel || !list.length) return;
  for (const item of list) {
    if ([...sel.options].some(o => o.value === item.id)) continue;
    const opt = document.createElement('option');
    opt.value = item.id;
    opt.textContent = `${item.name} (${item.period})`;
    sel.appendChild(opt);
  }
})();
