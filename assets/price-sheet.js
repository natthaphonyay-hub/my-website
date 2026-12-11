// price-sheet.html — moved out of the page so the CSP can block inline scripts (2026-12-11)
  // Builds the A4 price table from the same sheet data the website uses.
  const TYPES = ['normal', 'gap', 'organic'];
  const money = v => v.toLocaleString('th-TH', { minimumFractionDigits: v % 1 ? 1 : 0, maximumFractionDigits: 2 });
  const isOpen = h => TYPES.some(t => Object.values(h.cells[t] || {}).some(c => c.open));
  function draw(failed) {
    document.getElementById('updated').textContent = SITE.herbsUpdated || '-';
    document.getElementById('year').textContent = SITE.herbsYear ? '· ' + SITE.herbsYear : '';
    document.getElementById('phone').textContent = SITE.phone;
    document.getElementById('line').textContent = SITE.line;
    const only = document.getElementById('only-open').checked;
    const list = HERB_PRICES.filter(h => !only || isOpen(h));
    const body = document.getElementById('rows');
    if (!HERB_PRICES.length) {
      body.innerHTML = `<tr><td colspan="12" class="msg">${failed ? 'โหลดราคาไม่สำเร็จ กรุณาลองใหม่อีกครั้ง' : 'กำลังโหลดราคา…'}</td></tr>`;
      return;
    }
    body.innerHTML = list.map((h, i) => {
      const cells = TYPES.map(t => ['A', 'B', 'C'].map(g => {
        const c = h.cells[t]?.[g];
        if (!c) return '<td class="x">–</td>';
        return c.open ? `<td class="p${g === 'A' ? ' a' : ''}">${money(c.price)}</td>` : '<td class="x">งดรับ</td>';
      }).join('')).join('');
      return `<tr class="${isOpen(h) ? '' : 'closed'}"><td class="n">${i + 1}</td><td class="name">${esc(h.name)}</td><td class="u">${esc(h.unit || 'กก.')}</td>${cells}</tr>`;
    }).join('');
  }
  document.getElementById('only-open').addEventListener('change', () => draw());
  // Paper orientation: portrait by default, remembered per browser
  const orient = document.getElementById('orient');
  const setOrient = o => {
    orient.value = o;
    document.body.classList.toggle('land', o === 'landscape');
    document.getElementById('page-size').textContent = `@page { size: A4 ${o}; margin: 10mm; }`;
    try { localStorage.setItem('price-sheet-orient', o); } catch { /* ignore */ }
  };
  let saved = 'portrait';
  try { saved = localStorage.getItem('price-sheet-orient') || 'portrait'; } catch { /* ignore */ }
  setOrient(saved);
  orient.addEventListener('change', () => setOrient(orient.value));
  try { const c = readCache(); if (c) applySheets(JSON.parse(c)); } catch { /* ignore */ }
  draw();
  fetchSheets().then(raw => {
    if (raw) { writeCache(JSON.stringify(raw)); applySheets(raw); }
    draw(!HERB_PRICES.length);
  });
document.querySelectorAll('[data-print]').forEach(b => b.addEventListener('click', () => print()));
