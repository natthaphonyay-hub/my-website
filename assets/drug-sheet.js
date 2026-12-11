// drug-sheet.html — moved out of the page so the CSP can block inline scripts (2026-12-11)
  // Builds the A4 drug list from the same sheet data the website uses.
  const UNIT_ORDER = ['โรงพยาบาล', 'ศูนย์แพทย์แผนไทยพนา', 'ร้านค้ามูลนิธิ'];
  const qs = new URLSearchParams(location.search);
  const unitSel = document.getElementById('unit'), statusSel = document.getElementById('status');
  const want = { unit: qs.get('unit') || 'โรงพยาบาล', status: qs.get('status') || 'ทั้งหมด' };
  const byOrder = order => (a, b) => (order.indexOf(a) + 1 || 99) - (order.indexOf(b) + 1 || 99);
  const options = (sel, list, cur, label) => {
    sel.innerHTML = ['ทั้งหมด', ...list].map(v => `<option value="${esc(v)}">${v === 'ทั้งหมด' ? label : esc(v)}</option>`).join('');
    sel.value = [...sel.options].some(o => o.value === cur) ? cur : 'ทั้งหมด';
  };
  const baht = v => { const n = parseFloat(String(v).replace(/,/g, '')); return isNaN(n) ? esc(v) : n.toLocaleString('th-TH', { maximumFractionDigits: 2 }); };
  // Columns: [key, header, td class, cell]
  const COLS = [
    ['n', 'ลำดับ', 'n', (d, i) => i + 1], ['code', 'เลข', '', d => esc(d.code)], ['ptype', 'ประเภทผลิตภัณฑ์', '', d => esc(d.ptype)],
    ['form', 'รูปแบบเภสัชภัณฑ์', '', d => esc(d.form)], ['name', 'รายการยาและเวชภัณฑ์มิใช่ยา', 'name', d => esc(d.name)],
    ['price', 'ราคา (บาท)', 'p', d => d.price ? baht(d.price) : ''], ['size', 'ขนาดบรรจุ', '', d => esc(d.size)],
    ['types', 'ประเภท', '', d => d.types.map(t => /^NED$/i.test(t) ? `<span class="ned">${esc(t)}</span>` : esc(t)).join(', ')],
    ['trade', 'ชื่อการค้า', '', d => esc(d.trade)], ['strength', 'รหัสขนาดความแรงยา', 'c', d => esc(d.strength)],
    ['code24', 'เลข 24 หลักใหม่', 'c', d => esc(d.code24)], ['ttmt', 'TTMTID ใหม่', 'c', d => esc(d.ttmt)],
    ['status', 'สถานะ', 's', d => esc(d.status)]
  ];
  const DEFAULT_COLS = ['n', 'code', 'name', 'price', 'size', 'types', 'status'];
  let cols = qs.get('cols') ? qs.get('cols').split(',').filter(k => COLS.some(c => c[0] === k)) : [...DEFAULT_COLS];
  const pickList = document.getElementById('pick-list');
  pickList.innerHTML = COLS.map(([k, h]) => `<label><input type="checkbox" value="${k}"${k === 'name' ? ' disabled' : ''}> ${h}</label>`).join('');
  const tick = () => pickList.querySelectorAll('input').forEach(i => { i.checked = i.value === 'name' || cols.includes(i.value); });
  tick();
  pickList.addEventListener('change', () => { cols = [...pickList.querySelectorAll('input:checked')].map(i => i.value); draw(); });
  document.getElementById('pick-reset').onclick = () => { cols = [...DEFAULT_COLS]; tick(); draw(); };
  document.addEventListener('click', e => { const p = document.getElementById('pick'); if (!p.contains(e.target)) p.open = false; });
  const statusCls = s => /ปกติ/.test(s) ? '' : /ปี/.test(s) ? 'long' : 'pre';
  function draw(failed) {
    document.getElementById('updated').textContent = SITE.drugsUpdated || '-';
    document.getElementById('year').textContent = SITE.drugsYear ? '· ' + SITE.drugsYear : '';
    document.getElementById('phone').textContent = SITE.phone;
    document.getElementById('line').textContent = SITE.line;
    const body = document.getElementById('rows');
    if (!DRUGS.length) {
      body.innerHTML = `<tr><td colspan="13" class="msg">${failed ? 'โหลดรายการไม่สำเร็จ กรุณาลองใหม่อีกครั้ง' : 'กำลังโหลดรายการ…'}</td></tr>`;
      return;
    }
    const units = [...new Set(DRUGS.flatMap(d => d.units))].sort(byOrder(UNIT_ORDER));
    const statuses = [...new Set(DRUGS.map(d => d.status).filter(Boolean))].sort(byOrder(['ผลิตปกติ']));
    if (!unitSel.options.length) { options(unitSel, units, want.unit, 'ทุกหน่วยงาน'); options(statusSel, statuses, want.status, 'ทุกสถานะ'); }
    const unit = unitSel.value, status = statusSel.value;
    document.getElementById('title').textContent = 'รายการยาสมุนไพร' + (unit !== 'ทั้งหมด' ? ` (${unit})` : '');
    const shown = COLS.filter(([k]) => k === 'name' || cols.includes(k));
    document.getElementById('head').innerHTML = `<tr>${shown.map(([, h]) => `<th>${h}</th>`).join('')}</tr>`;
    const list = DRUGS.filter(d => (unit === 'ทั้งหมด' || d.units.includes(unit)) && (status === 'ทั้งหมด' || d.status === status));
    body.innerHTML = list.map((d, i) => `<tr>${shown.map(([k, , c, f]) =>
      `<td class="${c}${k === 'status' ? ' ' + statusCls(d.status) : ''}">${f(d, i)}</td>`).join('')}</tr>`).join('')
      || `<tr><td colspan="${shown.length}" class="msg">ไม่มีรายการตามตัวกรองนี้</td></tr>`;
  }
  unitSel.addEventListener('change', () => draw());
  statusSel.addEventListener('change', () => draw());
  // Paper orientation: landscape by default, remembered per browser
  const orient = document.getElementById('orient');
  const setOrient = o => {
    orient.value = o;
    document.body.classList.toggle('port', o === 'portrait');
    document.getElementById('page-size').textContent = `@page { size: A4 ${o}; margin: 8mm; }`;
    try { localStorage.setItem('drug-sheet-orient', o); } catch { /* ignore */ }
  };
  let saved = 'landscape';
  try { saved = localStorage.getItem('drug-sheet-orient') || 'landscape'; } catch { /* ignore */ }
  setOrient(saved);
  orient.addEventListener('change', () => setOrient(orient.value));
  try { const c = readCache(); if (c) applySheets(JSON.parse(c)); } catch { /* ignore */ }
  draw();
  fetchSheets().then(raw => {
    if (raw) { writeCache(JSON.stringify(raw)); applySheets(raw); }
    draw(!DRUGS.length);
  });
document.querySelectorAll('[data-print]').forEach(b => b.addEventListener('click', () => print()));
