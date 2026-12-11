// wants-sheet.html — moved out of the page so the CSP can block inline scripts (2026-12-11)
  // Builds the A4 wanted-quantity table from the same sheet data the website uses.
  const num = v => Number(String(v).replace(/,/g, ''));
  const show = v => !v ? '' : isNaN(num(v)) ? esc(v) : num(v).toLocaleString('th-TH');
  function draw(failed) {
    document.getElementById('updated').textContent = SITE.wantsUpdated || '-';
    document.getElementById('year').textContent = SITE.herbsYear ? '· ' + SITE.herbsYear : '';
    document.getElementById('phone').textContent = SITE.phone;
    document.getElementById('line').textContent = SITE.line;
    const only = document.getElementById('only-open').checked;
    const list = HERB_WANTS.filter(w => !only || num(w.qty) !== 0);
    const body = document.getElementById('rows');
    if (!HERB_WANTS.length) {
      body.innerHTML = `<tr><td colspan="6" class="msg">${failed ? 'โหลดข้อมูลไม่สำเร็จ กรุณาลองใหม่อีกครั้ง' : 'กำลังโหลดข้อมูล…'}</td></tr>`;
      return;
    }
    body.innerHTML = list.map((w, i) => {
      const done = num(w.qty) === 0;
      return `<tr class="${done ? 'closed' : ''}"><td class="n">${i + 1}</td><td class="name">${esc(w.name)}</td><td class="u">${esc(w.unit || 'กิโลกรัม')}</td>
        <td class="q t">${show(w.total)}</td><td class="q w">${done ? 'ครบแล้ว' : show(w.qty)}</td><td>${esc(w.note)}</td></tr>`;
    }).join('');
  }
  document.getElementById('only-open').addEventListener('change', () => draw());
  // Paper orientation: portrait by default, remembered per browser
  const orient = document.getElementById('orient');
  const setOrient = o => {
    orient.value = o;
    document.body.classList.toggle('land', o === 'landscape');
    document.getElementById('page-size').textContent = `@page { size: A4 ${o}; margin: 10mm; }`;
    try { localStorage.setItem('wants-sheet-orient', o); } catch { /* ignore */ }
  };
  let saved = 'portrait';
  try { saved = localStorage.getItem('wants-sheet-orient') || 'portrait'; } catch { /* ignore */ }
  setOrient(saved);
  orient.addEventListener('change', () => setOrient(orient.value));
  try { const c = readCache(); if (c) applySheets(JSON.parse(c)); } catch { /* ignore */ }
  draw();
  fetchSheets().then(raw => {
    if (raw) { writeCache(JSON.stringify(raw)); applySheets(raw); }
    draw(!HERB_WANTS.length);
  });
document.querySelectorAll('[data-print]').forEach(b => b.addEventListener('click', () => print()));
