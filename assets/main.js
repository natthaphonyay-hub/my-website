// Shared behaviour for every page: header/footer, content rendering from
// data.js, and interactive effects.

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const hoverable = matchMedia('(hover: hover)').matches;
const $ = (sel, root = document) => root.querySelector(sel);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Line icons (one style for the whole site, instead of emoji that look different on every phone)
const ICONS = {
  phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>',
  chat: '<path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5z"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  award: '<circle cx="12" cy="8" r="6"/><path d="M15.5 12.9 17 22l-5-3-5 3 1.5-9.1"/>',
  flask: '<path d="M9 3h6M10 3v6.5L4.6 18.9A1.5 1.5 0 0 0 5.9 21h12.2a1.5 1.5 0 0 0 1.3-2.1L14 9.5V3"/><path d="M7.5 15h9"/>',
  sprout: '<path d="M7 20h10M12 20v-8"/><path d="M12 12C12 8.5 9.5 6 5.5 6c0 3.5 2.5 6 6.5 6z"/><path d="M12 12c0-3 2-5.5 6-5.5 0 3-2 5.5-6 5.5z"/>',
  truck: '<path d="M1 4h14v12H1z"/><path d="M15 8h4l3 3v5h-7z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>',
  check2: '<path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9"/>',
  doc: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/>',
  wallet: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/>',
  printer: '<path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
  sliders: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
  lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  close: '<path d="M18 6 6 18M6 6l12 12"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  star: '<path fill="currentColor" stroke="none" d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>',
  leaf: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.5 19 2c1 2 2 4.2 2 8 0 5.5-4.8 10-10 10Z"/><path d="M2 21c0-3 1.9-5.4 5.1-6C9.5 14.5 12 13 13 12"/>',
  pill: '<path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><path d="m8.5 8.5 7 7"/>',
  cup: '<path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/><path d="M6 2v2M10 2v2M14 2v2"/>',
  tube: '<path d="M10 2h4v3h-4z"/><path d="M8 5h8l1 4v11a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V9z"/><path d="M7 12h10"/>',
  bottle: '<path d="M10 2h4v4h-4z"/><path d="M9 6h6l2 4v10a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V10z"/><path d="M7 14h10"/>',
  book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5V21h16"/>',
};
const ic = (name, cls = '') => `<svg class="i${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICONS[name] || ''}</svg>`;
const fillIcons = (root = document) => root.querySelectorAll('[data-ic]').forEach(el => { if (!el.querySelector('svg.i')) el.insertAdjacentHTML('afterbegin', ic(el.dataset.ic)); });
const page = document.body.dataset.page;

/* ---------- Google Sheets ---------- */
// Splits CSV text into rows of cells (handles quoted fields, commas and line
// breaks inside quotes).
function csvRows(text) {
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') q = false;
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); rows.push(row); row = []; cell = '';
    } else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
}
// CSV text -> [{ header: value }] objects.
function parseCSV(text) {
  const [head = [], ...data] = csvRows(text);
  const keys = head.map(h => h.trim());
  return data.filter(r => r.some(v => v.trim())).map(r => Object.fromEntries(keys.map((k, i) => [k, (r[i] ?? '').trim()])));
}

const yes = v => /^(1|y|yes|true|ใช่|แสดง|✓|x)$/i.test(String(v).trim());
const shown = r => !('show' in r) || r.show === '' || yes(r.show);
const paras = v => String(v).split(/\n\s*\n|\n/).map(x => x.trim()).filter(Boolean);
/* ---------- How to cite (APA 7 / Vancouver, Thai) ---------- */
const TH_MONTHS = ['มกราคม','กุมภาพันธ์','มีนาคม','เมษายน','พฤษภาคม','มิถุนายน','กรกฎาคม','สิงหาคม','กันยายน','ตุลาคม','พฤศจิกายน','ธันวาคม'];
const TH_MON = ['ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.'];
// Reads "28 กันยายน 2569", "28 ก.ย. 69", "28/9/2569", "28/9/2026" or "2026-09-28"; returns { d, m (1-12), y (BE) } or null.
const thDate = v => {
  const s = String(v ?? '').trim(); if (!s) return null;
  const be = y => { y = Number(y); if (y < 100) y += 2500; return y < 2400 ? y + 543 : y; };
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (m) return { d: +m[3], m: +m[2], y: be(m[1]) };
  m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/);
  if (m) return { d: +m[1], m: +m[2], y: be(m[3]) };
  m = s.match(/^(\d{1,2})\s+(\S+)\s+(\d{2,4})$/);
  if (m) {
    const k = m[2].replace(/\s/g, '');
    const i = TH_MONTHS.findIndex((f, j) => f === k || TH_MON[j] === k || TH_MON[j].replace(/\./g, '') === k.replace(/\./g, ''));
    if (i >= 0) return { d: +m[1], m: i + 1, y: be(m[3]) };
  }
  return null;
};
const thLong = t => `${t.d} ${TH_MONTHS[t.m - 1]} ${t.y}`;
const thShort = t => `${t.d} ${TH_MON[t.m - 1]} ${t.y}`;
const isoOf = t => `${t.y - 543}-${String(t.m).padStart(2, '0')}-${String(t.d).padStart(2, '0')}`;
const today = () => { const n = new Date(); return { d: n.getDate(), m: n.getMonth() + 1, y: n.getFullYear() + 543 }; };
// The address to cite: this page plus only the parameters that pick the content.
const citeUrl = (keep = []) => {
  const q = new URLSearchParams(location.search), out = new URLSearchParams();
  keep.forEach(k => q.get(k) && out.set(k, q.get(k)));
  return location.origin + location.pathname + (out.toString() ? '?' + out : '');
};
// opts: { title, published, updated, author, url, changing } (dates in any form thDate reads)
function citeBox(o) {
  const author = o.author || SITE.org;
  const pub = thDate(o.published), upd = thDate(o.updated) || pub, now = today();
  const apaDate = upd ? `${upd.y}, ${upd.d} ${TH_MONTHS[upd.m - 1]}` : 'ม.ป.ป.';
  const apa = `${esc(author)}. (${apaDate}). <i>${esc(o.title)}</i>. พนาพรรณ. ${o.changing ? `สืบค้นเมื่อ ${thLong(now)}, จาก ` : ''}${esc(o.url)}`;
  const van = `${esc(author)}. ${esc(o.title)} [อินเทอร์เน็ต]. ${esc(SITE.orgPlace)}: ${esc(SITE.org)}; ${(pub || upd) ? (pub || upd).y : 'ม.ป.ป.'} [${upd ? `ปรับปรุงเมื่อ ${thShort(upd)}; ` : ''}เข้าถึงเมื่อ ${thShort(now)}]. เข้าถึงได้จาก: ${esc(o.url)}`;
  // For reference managers (Zotero, Google Scholar) and search engines
  document.querySelectorAll('[data-cite]').forEach(el => el.remove()); // drawn again when sheet data arrives
  const meta = (n, c) => { if (!c) return; const m = document.createElement('meta'); m.name = n; m.content = c; m.dataset.cite = ''; document.head.appendChild(m); };
  meta('citation_title', o.title); meta('citation_author', author);
  meta('citation_publication_date', (pub || upd) ? isoOf(pub || upd).replace(/-/g, '/') : '');
  meta('DC.publisher', SITE.org);
  const ld = document.createElement('script'); ld.type = 'application/ld+json'; ld.dataset.cite = '';
  ld.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'WebPage', name: o.title, url: o.url, inLanguage: 'th',
    author: { '@type': 'Organization', name: author }, publisher: { '@type': 'Organization', name: SITE.org },
    ...(pub ? { datePublished: isoOf(pub) } : {}), ...(upd ? { dateModified: isoOf(upd) } : {}) });
  document.head.appendChild(ld);
  const row = (k, label, html) => `<div class="cite-row"><b>${label}</b><p id="cite-${k}">${html}</p><button type="button" class="cite-copy" data-copy="cite-${k}">คัดลอก</button></div>`;
  return `<section class="cite" aria-labelledby="cite-h">
    <h2 id="cite-h">วิธีอ้างอิงหน้านี้</h2>
    <p class="cite-dates">${pub ? `เผยแพร่ ${thLong(pub)} · ` : ''}${upd ? `ปรับปรุงล่าสุด ${thLong(upd)} · ` : ''}จัดทำโดย ${esc(author)}</p>
    ${row('apa', 'APA 7', apa)}${row('van', 'Vancouver', van)}
  </section>`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('.cite-copy'); if (!b) return;
  const text = document.getElementById(b.dataset.copy)?.textContent || '';
  (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(
    () => { b.textContent = 'คัดลอกแล้ว'; setTimeout(() => { b.textContent = 'คัดลอก'; }, 1800); },
    () => { const r = document.createRange(); r.selectNodeContents(document.getElementById(b.dataset.copy)); getSelection().removeAllRanges(); getSelection().addRange(r); });
});

// Links and pictures from the sheet: only https (and tel/mailto/page links), so an edited
// cell can never become a javascript: link. Anything else falls back to "#" or no picture.
const safeUrl = (u, fallback = '#') => {
  const v = String(u ?? '').trim();
  if (/^(https:\/\/|tel:|mailto:)/i.test(v)) return v;
  if (/^(#|[\w-]+\.html(\?[^:]*)?$|assets\/[\w./-]+$)/.test(v)) return v;
  return fallback;
};
// The LINE button only ever goes to LINE itself.
const lineUrl = () => /^https:\/\/(line\.me|lin\.ee)\//i.test(String(SITE.lineUrl || '').trim()) ? String(SITE.lineUrl).trim() : 'https://line.me/ti/p/~Marketphana';
const MAP_OK = /^https:\/\/(www\.google\.com\/maps\/embed|maps\.google\.com\/maps)\b/;
const driveImg = url => {
  // Turn a Google Drive share link into a direct image link.
  const m = String(url).match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:export=\w+&)?id=)([\w-]+)/);
  return m ? `https://drive.google.com/thumbnail?id=${m[1]}&sz=w1600` : url;
};
// Up to three pictures per row: columns image1, image2, image3 (a single
// "image" column still works). The first one is the cover / banner / thumbnail.
const rowImages = r => [r.image1 || r.image, r.image2, r.image3].filter(v => v && !/^[-–—]+$/.test(v)).map(driveImg).map(u => safeUrl(u, '')).filter(Boolean);
const withImages = r => { const images = r.images || rowImages(r); return { ...r, images, image: images[0] || '' }; };

// True when the content sheet answered (any of its tabs came back, even with no rows).
const gotContent = raw => ['settings', 'news', 'articles', 'history'].some(k => raw?.[k]);

// Fetches every tab as raw rows. Returns null when the sheet can't be reached.
async function fetchSheets() {
  const url = (id, tab) => `https://docs.google.com/spreadsheets/d/${id}/gviz/tq?tqx=out:csv&headers=1&sheet=${encodeURIComponent(tab)}`;
  const get = (id, tab, raw) => !id ? Promise.resolve(null)
    : fetch(url(id, tab), { cache: 'no-store' }).then(r => r.ok ? r.text() : Promise.reject())
      .then(raw ? csvRows : parseCSV).catch(() => null);
  const jobs = [
    ...['settings', 'news', 'articles', 'history'].map(t => [t, SHEET_ID, t]),
    ['herbPrices', HERB_SHEET_ID, 'ราคา'], ['herbCover', HERB_SHEET_ID, 'ปก'], ['herbWants', HERB_SHEET_ID, 'ปริมาณ', true],
    ['drugs', DRUG_SHEET_ID, 'ยา', true], ['drugCover', DRUG_SHEET_ID, 'ปก', true]
  ];
  const rows = await Promise.all(jobs.map(([, id, tab, raw]) => get(id, tab, raw)));
  if (rows.every(r => !r)) return null;
  return Object.fromEntries(jobs.map(([key], i) => [key, rows[i]]));
}

// Turns the long price table (one row per herb x plot type x grade) into one
// entry per herb: { name, unit, cells: { normal|gap|organic: { A|B|C: {price, open} } } }.
function buildHerbPrices(rows) {
  const TYPE = t => /gap/i.test(t) ? 'gap' : /organic|อินทรีย์/i.test(t) ? 'organic' : 'normal';
  const truthy = v => /^(true|1|ใช่|yes|เปิด)/i.test(String(v).trim());
  const byName = new Map();
  rows.forEach(r => {
    const [, name, plot, grade, unit, price, show, status] = Object.values(r).map(v => String(v ?? '').trim());
    if (!name || !price || (show !== '' && !truthy(show))) return;
    if (!byName.has(name)) byName.set(name, { name, unit, cells: {} });
    const h = byName.get(name), t = TYPE(plot);
    (h.cells[t] ||= {})[(grade || 'A').toUpperCase()] = { price: parseFloat(price.replace(/,/g, '')), open: truthy(status) };
  });
  return [...byName.values()];
}

// Wanted-quantity rows (header row first) -> [{ name, unit, qty, note }]. Columns
// are found by header name. Google returns the first tab when "ปริมาณ" does not
// exist, so rows without the expected headers give an empty list.
function buildHerbWants(rows) {
  const [head = [], ...data] = rows;
  const heads = head.map(h => String(h).trim().toLowerCase());
  const col = re => heads.findIndex(h => re.test(h));
  const total = col(/^ปริมาณ.*ทั้ง\s*ปี/);
  // "Still wanted" column; with no such header, the first other "ปริมาณ..." column.
  const still = col(/^ปริมาณ.*ยัง/);
  const at = { name: col(/^รายการ/), total, qty: still >= 0 ? still : heads.findIndex((h, i) => i !== total && /^ปริมาณ/.test(h)), unit: col(/^(unit|หน่วย)/), note: col(/^หมายเหตุ/), show: col(/^show/) };
  if (at.name < 0 || at.qty < 0) return [];
  const cell = (r, i) => i < 0 ? '' : String(r[i] ?? '').trim();
  // Largest quantity first; equal quantities keep the sheet order, non-numbers go last.
  const amount = w => { const n = Number(w.qty.replace(/,/g, '')); return isNaN(n) ? -1 : n; };
  return data.filter(r => cell(r, at.name) && cell(r, at.qty) && (cell(r, at.show) === '' || yes(cell(r, at.show))))
    .map(r => ({ name: cell(r, at.name), unit: cell(r, at.unit), qty: cell(r, at.qty), total: cell(r, at.total), note: cell(r, at.note) }))
    .sort((a, b) => amount(b) - amount(a));
}

// Drug list rows (header row first) -> one object per visible item. Columns are
// found by header name, so they may be reordered; both "ประเภท" columns are kept.
const DRUG_COLS = {
  show: 'show', status: 'status', unit: 'unit', featured: 'featured', no: 'ลำดับ', code: 'เลข',
  ptype: 'ประเภทผลิตภัณฑ์', form: 'รูปแบบเภสัชภัณฑ์', name: 'รายการยาและเวชภัณฑ์มิใช่ยา', price: 'ราคา',
  size: 'ขนาดบรรจุ', trade: 'ชื่อการค้า', strength: 'รหัสขนาดความแรงยา', code24: 'เลข 24 หลักใหม่',
  ttmt: 'TTMTID ใหม่', image: 'image', container: 'ภาชนะบรรจุ', drugType: 'ประเภท ยา',
  list: 'บัญชียาจากสมุนไพร', use: 'สรรพคุณยา/ข้อบ่งใช้', dose: 'ขนาดและวิธีใช้', contra: 'ข้อห้ามใช้',
  warn: 'คำเตือน', caution: 'ข้อควรระวัง', adverse: 'อาการไม่พึงประสงค์', label: 'ฉลากยาพิเศษ', store: 'การเก็บ'
};
function buildDrugs(rows) {
  const norm = h => String(h).replace(/\s+/g, ' ').trim().toLowerCase();
  const [head = [], ...data] = rows;
  const heads = head.map(norm);
  const at = Object.fromEntries(Object.entries(DRUG_COLS).map(([k, h]) => [k, heads.indexOf(norm(h))]));
  const typeCols = heads.map((h, i) => h === 'ประเภท' ? i : -1).filter(i => i >= 0);
  const blank = v => !v || /^[-–—]+$/.test(v);
  return data.map(r => r.map(v => String(v ?? '').trim())).filter(r => r.some(Boolean)).map((r, i) => {
    const d = Object.fromEntries(Object.keys(DRUG_COLS).map(k => [k, at[k] >= 0 ? (r[at[k]] || '') : '']));
    for (const k of Object.keys(d)) if (k !== 'price' && blank(d[k])) d[k] = '';
    return {
      ...d, id: String(i + 1), featured: yes(d.featured), image: d.image ? safeUrl(driveImg(d.image), '') : '',
      types: typeCols.map(c => r[c]).filter(v => !blank(v)),
      units: d.unit.split(/[,\n\/]+/).map(x => x.trim()).filter(Boolean)
    };
  }).filter(d => d.name && (d.show === '' || yes(d.show)));
}

// Newest first: rows are added at the bottom of the sheet, so the last row goes on top.
const newestFirst = list => [...list].reverse();

// Timeline: latest year first (year = first 4-digit number in the "year" cell); same year keeps later sheet rows on top.
const latestYearFirst = list => list.map((item, i) => [+(String(item.year ?? '').match(/\d{4}/) || [0])[0], i, item])
  .sort((a, b) => b[0] - a[0] || b[1] - a[1]).map(x => x[2]);

// Copies raw sheet rows into the site data (SITE, DRUGS, ...).
function applySheets(raw) {
  const { settings, news, articles, history, herbPrices, herbCover, herbWants, drugs, drugCover } = raw;
  if (settings) settings.forEach(r => { if (r.key && r.value) SITE[r.key] = r.value; });
  if (drugs?.length > 1) DRUGS = buildDrugs(drugs);
  // "ปก" tab: rows of [key, value, ...]
  const cover = (rows, re) => rows?.find(r => re.test(String(r[0]).trim()))?.[1]?.trim();
  SITE.drugsUpdated = cover(drugCover, /^อัปเดต/) || SITE.drugsUpdated;
  SITE.drugsYear = cover(drugCover, /^ปีงบ/) || SITE.drugsYear;
  if (news?.length) NEWS = newestFirst(news.filter(shown).map((r, i) => ({
    ...withImages(r), id: r.id || 'n' + i, slide: yes(r.slide), body: paras(r.body)
  })));
  if (articles?.length) ARTICLES = newestFirst(articles.filter(shown).map((r, i) => ({
    ...withImages(r), id: r.id || 'k' + i, body: paras(r.body), icon: r.icon || '📖'
  })));
  if (history?.length) HISTORY = latestYearFirst(history.filter(shown).filter(r => r.year || r.text)
    .map(withImages));
  if (herbPrices?.length) HERB_PRICES = buildHerbPrices(herbPrices);
  const upd = herbCover?.find(r => /^อัปเดต/.test(String(r.key)));
  if (upd?.value) SITE.herbsUpdated = upd.value;
  const year = herbCover?.find(r => /^ปีงบ/.test(String(r.key)));
  if (year?.value) SITE.herbsYear = year.value;
  if (herbWants) HERB_WANTS = buildHerbWants(herbWants);
  const wantsUpd = herbCover?.find(r => /^ปริมาณ/.test(String(r.key)));
  if (wantsUpd?.value) SITE.wantsUpdated = wantsUpd.value;
}

// The last sheet data this browser saw, so repeat visits render instantly.
const CACHE_KEY = 'phanaphan-sheet-' + SHEET_ID;
const readCache = () => { try { return localStorage.getItem(CACHE_KEY); } catch { return null; } };
const writeCache = v => { try { localStorage.setItem(CACHE_KEY, v); } catch { /* storage unavailable */ } };

(function start() {
  NEWS = newestFirst(NEWS.map(withImages)); ARTICLES = newestFirst(ARTICLES.map(withImages)); HISTORY = latestYearFirst(HISTORY.map(withImages));
  if (!$('#site-header')) return; // standalone pages (e.g. the printable price sheet)
  /* ---------- Header & footer ---------- */
  const NAV = [
    ['index', 'index.html', 'หน้าแรก'],
    ['about', 'about.html', 'เกี่ยวกับเรา'],
    ['products', 'products.html', 'ผลิตภัณฑ์'],
    ['farmers', 'farmers.html', 'รับซื้อสมุนไพร'],
  ['knowledge', 'knowledge.html', 'ความรู้'],
    ['news', 'news.html', 'ข่าวสาร'],
    ['contact', 'contact.html', 'ติดต่อ']
  ];

  $('#site-header').outerHTML = `
  <header>
    <div class="wrap bar">
      <a href="index.html" class="brand">
        <img src="assets/logo-center.png" alt="ศูนย์แพทย์แผนไทยพนา">
        <span>พนาพรรณ</span>
      </a>
      <nav>
        <button class="menu-btn" aria-label="เมนู" aria-expanded="false">${ic('menu')}</button>
        <ul>${NAV.map(([id, href, label]) =>
          `<li><a href="${href}"${id === page ? ' class="active" aria-current="page"' : ''}>${label}</a></li>`).join('')}</ul>
      </nav>
    </div>
  </header>`;

  // Content sheet (news, articles, timeline): 'wait' until it or this browser's saved copy is in,
  // 'failed' when a first visit can't reach it. Lists say which, instead of an empty box.
  let sheetState = 'wait';
  const cached = readCache();
  if (cached) try { const c = JSON.parse(cached); applySheets(c); if (gotContent(c)) sheetState = 'ok'; } catch { /* ignore a corrupt cache */ }

  $('.menu-btn').onclick = e => e.currentTarget.setAttribute('aria-expanded', $('nav ul').classList.toggle('open'));
  const header = $('header');
  addEventListener('scroll', () => header.classList.toggle('scrolled', scrollY > 10), { passive: true });

  const bound = new Set(); // listeners are attached once; render() may run twice
  const once = (key, fn) => { if (!bound.has(key)) { bound.add(key); fn(); } };

  function render() {
    fillIcons();
  /* ---------- Footer ---------- */
  // Staff button stays hidden until settings.staffUrl holds a real link ('#' or '-' = hidden)
  const staffHref = /^https?:\/\//i.test(String(SITE.staffUrl || '').trim()) ? safeUrl(SITE.staffUrl, '') : '';
  $('#site-footer').innerHTML = `
  <footer>
    <div class="wrap">
      <div class="foot">
        <div>
          <div class="logos">
            <img src="assets/logo-center.png" alt="ศูนย์แพทย์แผนไทยพนา">
            <img src="assets/logo-hospital.webp" alt="โรงพยาบาลพนา">
            <img class="logo-script" src="assets/phanaphan-script.png" alt="พนาพรรณ">
          </div>
          <p>โรงงานผลิตยาสมุนไพร ศูนย์แพทย์แผนไทยพนา<br>โรงพยาบาลพนา อ.พนา จ.อำนาจเจริญ</p>
        </div>
        <div>
          <h4>ติดต่อ</h4>
          <p><a class="f-link" href="tel:${esc(String(SITE.phone).replace(/[^0-9+]/g, ''))}">โทร ${esc(SITE.phone)}</a><br><a class="f-link" href="${esc(lineUrl())}" target="_blank" rel="noopener">LINE ${esc(SITE.line)}</a></p>
          ${SITE.email && !/example\.com$/.test(SITE.email) ? `<a class="f-mail" href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a>` : ''}
        </div>
        ${staffHref ? `<div>
          <h4>เจ้าหน้าที่</h4>
          <a class="staff" href="${esc(staffHref)}" target="_blank" rel="noopener">${ic('lock')} สำหรับเจ้าหน้าที่</a>
        </div>` : ''}
      </div>
      <div class="copy">จัดทำโดย ${esc(SITE.org)}${thDate(SITE.updated) ? ` · ปรับปรุงล่าสุด ${thLong(thDate(SITE.updated))}` : ''}<br>© 2569 พนาพรรณ · Since 2536 PHANA PROJECT</div>
    </div>
  </footer>
  <a class="line-fab" href="${esc(lineUrl())}" target="_blank" rel="noopener" aria-label="LINE">${ic('chat')}<span> LINE</span></a>`;

  /* ---------- Templates ---------- */
  // Drug helpers
  const drugIcon = d => ic(/ครีม|เจล|ขี้ผึ้ง|หม่อง|บาล์ม|ลูกประคบ/.test(d.form + d.name) ? 'tube'
    : /แคปซูล|เม็ด|ลูกกลอน/.test(d.form + d.name) ? 'pill' : /ผง|ชา/.test(d.form + d.name) ? 'cup'
    : /น้ำ|สเปรย์|ไซรัป|สารละลาย/.test(d.form + d.name) ? 'bottle' : 'leaf');
  // Drive images: try the thumbnail link, with the lh3 link underneath as a fallback
  const imgLayers = src => {
    const id = String(src).match(/thumbnail\?id=([\w-]+)/)?.[1];
    return id ? `url('${esc(src)}') center/contain no-repeat,url('https://lh3.googleusercontent.com/d/${id}')` : `url('${esc(src)}')`;
  };
  const drugThumb = (d, cls = 'thumb') => d.image
    ? `<div class="${cls}" style="background:${imgLayers(d.image)} center/contain no-repeat,#fff"></div>`
    : `<div class="${cls}" style="background:linear-gradient(135deg,#E6F1EA,#F6F0D4)"><span>${drugIcon(d)}</span></div>`;
  const baht = v => { const n = parseFloat(String(v).replace(/,/g, '')); return isNaN(n) ? esc(v) : '฿' + n.toLocaleString('th-TH', { maximumFractionDigits: 2 }); };
  const statusCls = s => /ปกติ/.test(s) ? 'ok' : /ปี/.test(s) ? 'long' : 'pre';
  const typeTag = t => `<span class="tag${/^NED$/i.test(t) ? ' ned' : ''}">${esc(t)}</span>`;
  const statusBadge = s => s ? `<span class="dstat ${statusCls(s)}">${esc(s)}</span>` : '';

  // Drug table columns: [key, header, class, cell(drug, index)]
  const DRUG_TABLE_COLS = (() => {
    const txt = v => esc(v) || '–';
    const code = v => v ? `<span class="code">${esc(v)}</span>` : '–';
    return [
      ['n', 'ลำดับ', 'n', (d, i) => i + 1], ['code', 'เลข', '', d => txt(d.code)], ['ptype', 'ประเภทผลิตภัณฑ์', '', d => txt(d.ptype)],
      ['form', 'รูปแบบเภสัชภัณฑ์', '', d => txt(d.form)],
      ['name', 'รายการยาและเวชภัณฑ์มิใช่ยา', 'name', d => `<b>${esc(d.name)}</b>${statusBadge(d.status)}`],
      ['price', 'ราคา', 'num', d => d.price ? baht(d.price) : '–'], ['size', 'ขนาดบรรจุ', '', d => txt(d.size)],
      ['types', 'ประเภท', '', d => d.types.map(typeTag).join(' ') || '–'], ['trade', 'ชื่อการค้า', '', d => txt(d.trade)],
      ['strength', 'รหัสขนาดความแรงยา', '', d => code(d.strength)], ['code24', 'เลข 24 หลักใหม่', '', d => code(d.code24)],
      ['ttmt', 'TTMTID ใหม่', '', d => code(d.ttmt)]
    ];
  })();

  const drugCard = d => `
    <a class="card" href="products.html?id=${esc(d.id)}">
      ${drugThumb(d)}
      <div class="body">
        <span class="tag">${esc(d.form || d.ptype)}</span>
        <h3>${esc(d.name)}</h3>
        <p>${esc(paras(d.use)[0] || d.trade)}</p>
        <div class="row-between"><div class="price">${baht(d.price)}</div><div class="more">ดูรายละเอียด →</div></div>
      </div>
    </a>`;

  // 1-3 pictures in equal landscape frames; each opens full size in a new tab.
  // The whole picture is shown; a blurred copy fills the rest of the frame.
  const gallery = (item, alt) => {
    const list = item.images || [];
    return list.length ? `<div class="gallery g${list.length}">${list.map(src =>
      `<a href="${esc(src)}" target="_blank" rel="noopener" style="background-image:url(${esc(src)})"><img src="${esc(src)}" alt="${esc(alt)}" loading="lazy"></a>`).join('')}</div>` : '';
  };

  const pic = (item, fallback) => item.image
    ? `style="background-image:url(${esc(item.image)});background-position:${esc(item.imagePos || 'center')}"`
    : `style="background:${fallback}"`;

  // News without a picture: a generated cover (logo + tag + title) instead of an emoji
  const autoCover = (item, big) => `<div class="ac${big ? ' big' : ''}"><img src="assets/logo-center.png" alt=""><small>${esc(item.tag || 'ข่าวสาร')}</small><strong>${esc(item.title)}</strong></div>`;
  const readOrDate = item => item.date ? esc(item.date) : item.read ? `อ่าน ${esc(item.read)} นาที` : '';

  const postRow = (item, type) => `
    <a class="post" href="article.html?type=${type}&id=${esc(item.id)}">
      <div class="pic" ${pic(item, type === 'news' ? 'linear-gradient(120deg,#2FA67A,#EFD84E)' : 'var(--green-soft)')}>${item.image ? '' : type === 'news' ? autoCover(item) : ic('book')}</div>
      <div>
        <div class="meta"><span class="tag">${esc(item.tag)}</span>${readOrDate(item)}</div>
        <h3>${esc(item.title)}</h3>
        <p>${esc(item.summary)}</p>
      </div>
    </a>`;

  const listItem = (item, type) => `
    <li><small>${esc(item.date || item.tag)}</small><a href="article.html?type=${type}&id=${esc(item.id)}">${esc(item.title)}</a></li>`;

  /* ---------- Drug modal ---------- */
  const textBlock = v => {
    const lines = paras(v).map(x => x.replace(/^[-•*·]\s*/, ''));
    return lines.length > 1 ? `<ul>${lines.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : `<p>${esc(lines[0])}</p>`;
  };
  function openDrug(id) {
    const d = DRUGS.find(x => x.id === id);
    if (!d) return;
    let m = $('#modal');
    if (!m) {
      m = document.createElement('div');
      m.id = 'modal'; m.className = 'modal';
      m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
      document.body.appendChild(m);
      m.addEventListener('click', e => { if (e.target === m || e.target.closest('.close')) m.classList.remove('open'); });
      addEventListener('keydown', e => { if (e.key === 'Escape') m.classList.remove('open'); });
    }
    const facts = [['เลข', d.code], ['ประเภทผลิตภัณฑ์', d.ptype], ['รูปแบบเภสัชภัณฑ์', d.form], ['ขนาดบรรจุ', d.size],
      ['ภาชนะบรรจุ', d.container], ['ประเภท', d.types.join(' · '), d.types.map(typeTag).join(' ')], ['ประเภท ยา', d.drugType],
      ['บัญชียาจากสมุนไพร', d.list], ['ชื่อการค้า', d.trade], ['รหัสขนาดความแรงยา', d.strength],
      ['เลข 24 หลักใหม่', d.code24], ['TTMTID ใหม่', d.ttmt]].filter(([, v]) => v);
    const texts = [['สรรพคุณยา / ข้อบ่งใช้', d.use], ['ขนาดและวิธีใช้', d.dose], ['ข้อห้ามใช้', d.contra], ['คำเตือน', d.warn],
      ['ข้อควรระวัง', d.caution], ['อาการไม่พึงประสงค์', d.adverse], ['ฉลากยาพิเศษ', d.label], ['การเก็บ', d.store]].filter(([, v]) => v);
    m.innerHTML = `
      <div class="box wide">
        <button class="close" aria-label="ปิด">${ic('close')}</button>
        ${drugThumb(d)}
        <div class="body">
          <div class="badges-row">${statusBadge(d.status)}${d.units.map(u => `<span class="tag">${esc(u)}</span>`).join('')}</div>
          <h3>${esc(d.name)}</h3>
          <div class="price">${baht(d.price)} <small>${d.size ? '/ ' + esc(d.size) : ''}</small></div>
          <dl class="facts">${facts.map(([k, v, html]) => `<div><dt>${k}</dt><dd>${html || esc(v)}</dd></div>`).join('')}</dl>
          <dl>${texts.map(([k, v]) => `<dt>${k}</dt><dd>${textBlock(v)}</dd>`).join('')}</dl>
        </div>
      </div>`;
    requestAnimationFrame(() => m.classList.add('open'));
    $('.close', m).focus();
  }
  once('drugs-open', () => {
    document.addEventListener('click', e => {
      const c = e.target.closest('[data-drug]');
      if (c) openDrug(c.dataset.drug);
    });
    document.addEventListener('keydown', e => {
      const c = e.target.closest?.('[data-drug]');
      if (c && e.key === 'Enter' && c.tagName !== 'BUTTON') openDrug(c.dataset.drug);
    });
  });

  /* ---------- Page content ---------- */
  const fill = (sel, html) => { const el = $(sel); if (el) el.innerHTML = html; };
  // Text for a box whose content-sheet data is not here yet
  const sheetNote = what => sheetState === 'failed' ? `ขออภัย โหลด${what}ไม่สำเร็จ กรุณาลองใหม่อีกครั้ง` : `กำลังโหลด${what}…`;

  // Featured products (drug sheet); the section hides when no item is marked "featured"
  const featured = DRUGS.filter(d => d.featured), fbox = $('#featured');
  if (fbox) {
    fbox.closest('section').hidden = DRUGS.length > 0 && !featured.length;
    fbox.innerHTML = featured.length ? featured.map(drugCard).join('') : DRUGS.length ? ''
      : `<p class="empty">${render.drugFailed ? 'ขออภัย โหลดผลิตภัณฑ์ไม่สำเร็จ กรุณาลองใหม่อีกครั้ง หรือโทรสอบถาม' : 'กำลังโหลดผลิตภัณฑ์…'}</p>`;
  }
  fill('#home-news', NEWS.length ? NEWS.slice(0, 3).map(n => listItem(n, 'news')).join('')
    : `<li class="empty">${sheetState === 'ok' ? 'ยังไม่มีประกาศ' : sheetNote('ประกาศ')}</li>`);
  fill('#home-knowledge', ARTICLES.slice(0, 3).map(a => listItem(a, 'knowledge')).join(''));
  // Timeline: the latest 6 first, the rest behind a button; the section hides when the sheet has no rows
  const TL_SHOW = 6;
  fill('#timeline', HISTORY.length ? HISTORY.map((h, i) => `
    <li${i >= TL_SHOW ? ' class="more"' : ''}><b>${esc(h.year)}</b><div><p>${esc(h.text)}</p>${gallery(h, h.year || h.text)}</div></li>`).join('')
    : `<li class="note">${sheetNote('ข้อมูล')}</li>`);
  const tl = $('#timeline');
  if (tl) tl.closest('section').hidden = sheetState === 'ok' && !HISTORY.length;
  if (tl && !tl.classList.contains('open') && HISTORY.length > TL_SHOW && !tl.nextElementSibling?.classList.contains('tl-more')) {
    tl.insertAdjacentHTML('afterend', `<button class="btn btn-ghost tl-more" type="button">ดูเส้นทางทั้งหมด (อีก ${HISTORY.length - TL_SHOW} ช่วง)</button>`);
    tl.nextElementSibling.addEventListener('click', e => { tl.classList.add('open'); e.currentTarget.remove(); });
  }
  // Paged lists (news, knowledge): 12 per page, page kept in the URL (?page=2)
  const PER_PAGE = 12;
  const qsGet = k => new URLSearchParams(location.search).get(k);
  const qsSet = (k, v) => {
    const q = new URLSearchParams(location.search);
    if (v && v !== 1 && v !== 'ทั้งหมด') q.set(k, v); else q.delete(k);
    history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : ''));
  };
  // Search boxes (knowledge, news): case and spaces ignored, so "ปวด เข่า" finds "ปวดเข่า"
  const squash = s => String(s ?? '').toLowerCase().replace(/\s+/g, '');
  const matches = (item, q) => !q || squash([item.title, item.summary, item.tag, item.date, ...(item.body || [])].join(' ')).includes(squash(q));
  // Wire a search box once: keeps ?q= in the URL and goes back to page 1 on each change
  const searchBox = (sel, st, redraw) => once(sel, () => {
    const box = $(sel); if (!box) return;
    box.value = st.q;
    box.addEventListener('input', () => { st.q = box.value.trim(); qsSet('q', st.q); qsSet('page', 1); redraw(); });
  });
  function paged(box, list, row, redraw) {
    const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
    const cur = Math.min(pages, Math.max(1, parseInt(qsGet('page')) || 1));
    box.innerHTML = list.slice((cur - 1) * PER_PAGE, cur * PER_PAGE).map(row).join('');
    let nav = box.nextElementSibling?.classList.contains('pager') ? box.nextElementSibling : null;
    if (!nav) { nav = document.createElement('nav'); nav.className = 'pager'; nav.setAttribute('aria-label', 'เลขหน้า'); box.after(nav); }
    if (pages < 2) { nav.innerHTML = ''; return; }
    // 1 … 4 5 6 … 10
    const nums = [...new Set([1, cur - 1, cur, cur + 1, pages])].filter(n => n >= 1 && n <= pages).sort((x, y) => x - y);
    const btn = (n, label, extra = '') => `<button data-p="${n}"${extra}>${label}</button>`;
    nav.innerHTML = btn(cur - 1, '‹ ก่อนหน้า', cur === 1 ? ' disabled' : '') +
      nums.map((n, i) => (i && n - nums[i - 1] > 1 ? '<span>…</span>' : '') + btn(n, n, n === cur ? ' class="on" aria-current="page"' : '')).join('') +
      btn(cur + 1, 'ถัดไป ›', cur === pages ? ' disabled' : '');
    nav.onclick = e => {
      const b = e.target.closest('button[data-p]'); if (!b || b.disabled) return;
      qsSet('page', +b.dataset.p); redraw();
      box.closest('section').scrollIntoView({ behavior: 'smooth' });
    };
  }
  const nlist = $('#news-list');
  if (nlist) {
    const st = render.news ||= { q: qsGet('q') || '' };
    render.drawNews = () => {
      const list = NEWS.filter(n => matches(n, st.q));
      paged(nlist, list, n => postRow(n, 'news'), render.drawNews);
      const empty = $('#n-empty');
      if (empty) {
        empty.hidden = list.length > 0;
        empty.textContent = NEWS.length ? 'ไม่พบข่าวที่ค้นหา' : sheetState === 'ok' ? 'ยังไม่มีข่าว' : sheetNote('ข่าว');
      }
    };
    searchBox('#n-search', st, () => render.drawNews());
    render.drawNews();
  }

  // Products: featured slider + drug table with unit / status filters
  const dbody = $('#d-body');
  if (dbody) {
    const UNIT_ORDER = ['โรงพยาบาล', 'ศูนย์แพทย์แผนไทยพนา', 'ร้านค้ามูลนิธิ'];
    const byOrder = order => (a, b) => (order.indexOf(a) + 1 || 99) - (order.indexOf(b) + 1 || 99);
    const units = [...new Set(DRUGS.flatMap(d => d.units))].sort(byOrder(UNIT_ORDER));
    const statuses = [...new Set(DRUGS.map(d => d.status).filter(Boolean))].sort(byOrder(['ผลิตปกติ']));
    const DEFAULT_COLS = ['n', 'price', 'size', 'types'];
    const st = render.drugs ||= { unit: 'โรงพยาบาล', status: 'ทั้งหมด', q: '', cols: [...DEFAULT_COLS] };
    const narrow = matchMedia('(max-width: 860px)');
    if (DRUGS.length && st.unit !== 'ทั้งหมด' && !units.includes(st.unit)) st.unit = 'ทั้งหมด';
    if (st.status !== 'ทั้งหมด' && DRUGS.length && !statuses.includes(st.status)) st.status = 'ทั้งหมด';
    const chips = (list, cur) => ['ทั้งหมด', ...list].map(v => `<button class="chip${v === cur ? ' on' : ''}" data-v="${esc(v)}">${esc(v)}</button>`).join('');
    $('#d-unit').innerHTML = chips(units.length ? units : UNIT_ORDER, st.unit);
    $('#d-status').innerHTML = chips(statuses, st.status);
    $('#d-updated').textContent = [SITE.drugsYear, SITE.drugsUpdated && 'อัปเดตล่าสุด ' + SITE.drugsUpdated].filter(Boolean).join(' · ') || '-';
    const draw = render.drawDrugs = () => {
      const q = st.q.toLowerCase();
      const list = DRUGS.filter(d => (st.unit === 'ทั้งหมด' || d.units.includes(st.unit)) &&
        (st.status === 'ทั้งหมด' || d.status === st.status) &&
        [d.name, d.trade, d.code, d.ptype, d.form, d.code24, d.ttmt].join(' ').toLowerCase().includes(q));
      const cols = DRUG_TABLE_COLS.filter(([key]) => key === 'name' || st.cols.includes(key));
      // On phones the drug name comes first so it stays pinned on the left while scrolling
      if (narrow.matches) cols.unshift(...cols.splice(cols.findIndex(([key]) => key === 'name'), 1));
      $('#d-head').innerHTML = `<tr>${cols.map(([, h, c]) => `<th class="${c}">${h}</th>`).join('')}</tr>`;
      // A heading row each time the dosage form changes (ครีม แคปซูล ชาชง ...), so the long list is easy to scan
      dbody.innerHTML = list.map((d, i) => `${i === 0 || (list[i - 1].form || '') !== (d.form || '') ? `
        <tr class="grp"><th colspan="${cols.length}" scope="colgroup">${esc(d.form || d.ptype || 'อื่น ๆ')}</th></tr>` : ''}
        <tr data-drug="${esc(d.id)}" tabindex="0">${cols.map(([, , c, f]) => `<td class="${c}">${f(d, i)}</td>`).join('')}</tr>`).join('');
      $('#d-table').classList.toggle('few', cols.length <= 8);
      $('#d-count').textContent = DRUGS.length ? `แสดง ${list.length} จาก ${DRUGS.length} รายการ` : '';
      const empty = $('#d-empty');
      empty.hidden = list.length > 0;
      empty.textContent = DRUGS.length ? 'ไม่พบรายการที่ค้นหา'
        : render.drugFailed ? 'ขออภัย โหลดรายการไม่สำเร็จ กรุณาลองใหม่อีกครั้ง หรือโทรสอบถาม'
        : 'กำลังโหลดรายการ…';
      const qs = new URLSearchParams({ unit: st.unit, status: st.status, cols: [...st.cols, 'status'].join(',') });
      $('#d-print').href = 'drug-sheet.html?' + qs;
    };
    once('drugs', () => {
      const pick = (box, key) => $(box).addEventListener('click', e => {
        const b = e.target.closest('.chip'); if (!b) return;
        st[key] = b.dataset.v;
        $(box).querySelectorAll('.chip').forEach(x => x.classList.toggle('on', x === b));
        render.drawDrugs();
      });
      pick('#d-unit', 'unit'); pick('#d-status', 'status');
      $('#d-search').addEventListener('input', e => { st.q = e.target.value.trim(); render.drawDrugs(); });
      // Column picker
      const picker = $('#d-cols');
      const tick = () => picker.querySelectorAll('input').forEach(i => { i.checked = i.value === 'name' || st.cols.includes(i.value); });
      picker.querySelector('.cols-list').innerHTML = DRUG_TABLE_COLS.map(([key, h]) =>
        `<label><input type="checkbox" value="${key}"${key === 'name' ? ' disabled' : ''}> ${h}</label>`).join('');
      tick();
      picker.addEventListener('change', e => {
        st.cols = [...picker.querySelectorAll('input:checked')].map(i => i.value).filter(k => k !== 'name');
        render.drawDrugs();
      });
      picker.querySelector('.cols-reset').addEventListener('click', () => { st.cols = [...DEFAULT_COLS]; tick(); render.drawDrugs(); });
      document.addEventListener('click', e => { if (!picker.contains(e.target)) picker.open = false; });
      narrow.addEventListener('change', () => render.drawDrugs());
    });
    draw();

    // Featured banner (one or more items marked "featured" in the sheet)
    const feat = $('#d-feature');
    const items = DRUGS.filter(d => d.featured);
    feat.hidden = !items.length;
    const fs = render.feature ||= { cur: 0, timer: 0 };
    feat.innerHTML = items.map((d, i) => `
      <div class="fslide${i === 0 ? ' active' : ''}">
        ${drugThumb(d, 'fpic')}
        <div class="ftxt">
          <small>${ic('star')} ผลิตภัณฑ์แนะนำ</small>
          <h2>${esc(d.name)}</h2>
          ${d.trade ? `<div class="trade">${esc(d.trade)}</div>` : ''}
          <p>${esc(paras(d.use).slice(0, 2).join(' · ').replace(/^[-•]\s*/, ''))}</p>
          <div class="fbuy"><span class="price">${baht(d.price)}</span><span>${esc(d.size)}</span>
            <button class="btn btn-primary" data-drug="${esc(d.id)}">ดูรายละเอียด</button></div>
        </div>
      </div>`).join('') + (items.length > 1 ? `<div class="dots">${items.map((_, i) => `<button aria-label="รายการ ${i + 1}"></button>`).join('')}</div>` : '');
    const slides = [...feat.querySelectorAll('.fslide')], dots = [...feat.querySelectorAll('.dots button')];
    const go = i => {
      if (!slides.length) return;
      fs.cur = (i + slides.length) % slides.length;
      slides.forEach((s, j) => s.classList.toggle('active', j === fs.cur));
      dots.forEach((b, j) => { b.classList.toggle('on', j === fs.cur); b.onclick = () => go(j); });
      clearTimeout(fs.timer);
      if (slides.length > 1) fs.timer = setTimeout(() => go(fs.cur + 1), 7000);
    };
    go(fs.cur);

    // products.html?id=… (from the home page cards) opens that item once
    const want = new URLSearchParams(location.search).get('id');
    if (want && !render.deepOpened && DRUGS.some(d => d.id === want)) { render.deepOpened = true; openDrug(want); }
  }

  // Knowledge: tag chips
  const alist = $('#article-list');
  if (alist) {
    // No article shown in the sheet: hide the whole section (heading, chips, list); it returns when rows are shown again
    alist.closest('section').hidden = !ARTICLES.length;
    const tags = ['ทั้งหมด', ...new Set(ARTICLES.map(a => a.tag))];
    render.tag ??= qsGet('tag') || 'ทั้งหมด';
    if (!tags.includes(render.tag)) render.tag = 'ทั้งหมด';
    const st = render.know ||= { q: qsGet('q') || '' };
    const draw = () => {
      const list = ARTICLES.filter(a => (render.tag === 'ทั้งหมด' || a.tag === render.tag) && matches(a, st.q));
      paged(alist, list, a => postRow(a, 'knowledge'), render.drawArticles);
      const empty = $('#k-empty'); if (empty) empty.hidden = list.length > 0;
    };
    searchBox('#k-search', st, () => render.drawArticles());
    $('#tag-chips').innerHTML = tags.map(t => `<button class="chip${t === render.tag ? ' on' : ''}">${esc(t)}</button>`).join('');
    once('tags', () => $('#tag-chips').addEventListener('click', e => {
      const b = e.target.closest('.chip'); if (!b) return;
      $('#tag-chips').querySelectorAll('.chip').forEach(x => x.classList.toggle('on', x === b));
      render.tag = b.textContent;
      qsSet('tag', render.tag); qsSet('page', 1);
      render.drawArticles();
    }));
    render.drawArticles = draw;
    draw();
  }

  // Article detail
  const art = $('#article');
  if (art) {
    const qs = new URLSearchParams(location.search);
    const type = qs.get('type') === 'knowledge' ? 'knowledge' : 'news';
    const item = (type === 'news' ? NEWS : ARTICLES).find(x => x.id === qs.get('id'));
    const backHref = type === 'news' ? 'news.html' : 'knowledge.html';
    const backLabel = type === 'news' ? 'ข่าวสาร' : 'คลังความรู้';
    $('#crumb').innerHTML = `<a href="index.html">หน้าแรก</a> / <a href="${backHref}">${backLabel}</a>`;
    if (!item) {
      // Still loading (or the sheet failed) is not "not found"
      const [title, text] = { wait: ['กำลังโหลด…', ''], failed: ['โหลดเนื้อหาไม่สำเร็จ', 'ขออภัย กรุณาลองใหม่อีกครั้ง'],
        ok: ['ไม่พบเนื้อหา', 'เนื้อหานี้อาจถูกลบหรือย้ายไปแล้ว'] }[sheetState];
      $('#a-title').textContent = title;
      art.innerHTML = `${text ? `<p>${text}</p>` : ''}<a class="back" href="${backHref}">← กลับไปหน้า${backLabel}</a>`;
    } else {
      document.title = `${item.title} | พนาพรรณ`;
      $('#a-title').textContent = item.title;
      $('#a-meta').innerHTML = `<span class="tag">${esc(item.tag)}</span>${readOrDate(item)}`;
      art.innerHTML = `
        ${gallery(item, item.title) || `<div class="cover" style="background:${type === 'news' ? 'linear-gradient(120deg,#2FA67A,#EFD84E)' : 'var(--green-soft)'}">${type === 'news' ? autoCover(item, true) : ic('book')}</div>`}
        ${item.body.map(p => `<p>${esc(p)}</p>`).join('')}
        ${citeBox({ title: item.title, published: item.date, updated: item.updated, author: item.author, url: citeUrl(['type', 'id']) })}
        <a class="back" href="${backHref}">← กลับไปหน้า${backLabel}</a>`;
    }
  }

  // Herb buying prices (farmers page)
  const hbody = $('#h-body');
  if (hbody) {
    const money = v => v.toLocaleString('th-TH', { minimumFractionDigits: v % 1 ? 1 : 0, maximumFractionDigits: 2 });
    const isOpen = (h, t) => Object.values(h.cells[t] || {}).some(c => c.open);
    const st = render.herbs ||= { type: 'normal', q: '', onlyOpen: true };
    $('#h-year').innerHTML = SITE.herbsYear ? ic('calendar') + ' ' + esc(SITE.herbsYear) : '';
    $('#h-updated').textContent = SITE.herbsUpdated ? `อัปเดต ${SITE.herbsUpdated}` : '';
    const fc = $('#farm-cite');
    if (fc) {
      const dates = [SITE.herbsUpdated, SITE.wantsUpdated].map(thDate).filter(Boolean).sort((a, b) => isoOf(b).localeCompare(isoOf(a)));
      const html = citeBox({ title: 'ราคารับซื้อและปริมาณสมุนไพรที่ยังต้องการรับซื้อ', updated: dates[0] ? isoOf(dates[0]) : '', url: citeUrl(), changing: true });
      if (fc.dataset.html !== html) { fc.innerHTML = html; fc.dataset.html = html; }
    }
    $('#h-gap').textContent = '';
    $('#h-org').textContent = '';
    const draw = render.drawHerbs = () => {
      const { type, q, onlyOpen } = st;
      const list = HERB_PRICES.filter(h => h.cells[type] && (!onlyOpen || isOpen(h, type)) && h.name.includes(q));
      hbody.innerHTML = list.map((h, i) => {
        const cell = g => {
          const c = h.cells[type][g];
          return !c ? '–' : c.open ? money(c.price) : `<s title="งดรับชั่วคราว">${money(c.price)}</s>`;
        };
        const open = isOpen(h, type);
        return `<tr class="${open ? '' : 'closed'}">
          <td data-l="ลำดับ">${i + 1}</td><td data-l="รายการ" class="name">${esc(h.name)}</td><td data-l="หน่วย">${esc(h.unit || 'กิโลกรัม')}</td>
          <td data-l="เกรด A" class="num a">${cell('A')}</td><td data-l="เกรด B" class="num">${cell('B')}</td><td data-l="เกรด C" class="num">${cell('C')}</td>
          <td data-l="สถานะ"><span class="status ${open ? 'on' : 'off'}">${open ? 'เปิดรับ' : 'งดรับชั่วคราว'}</span></td></tr>`;
      }).join('');
      const empty = $('#h-empty');
      empty.hidden = list.length > 0;
      empty.textContent = HERB_PRICES.length ? 'ไม่พบสมุนไพรที่ค้นหา'
        : render.herbFailed ? 'ขออภัย โหลดราคาไม่สำเร็จ กรุณาลองใหม่อีกครั้ง หรือโทรสอบถาม'
        : 'กำลังโหลดราคา…';
    };
    once('herbs', () => {
      $('#h-type').addEventListener('click', e => {
        const b = e.target.closest('.chip'); if (!b) return;
        st.type = b.dataset.type;
        $('#h-type').querySelectorAll('.chip').forEach(x => x.classList.toggle('on', x === b));
        render.drawHerbs();
      });
      $('#h-search').addEventListener('input', e => { st.q = e.target.value.trim(); render.drawHerbs(); });
      $('#h-open').addEventListener('change', e => { st.onlyOpen = e.target.checked; render.drawHerbs(); });
    });
    // Quantity still wanted; the section stays hidden until the sheet has the tab
    $('#w-section').hidden = !HERB_WANTS.length;
    $('#w-year').innerHTML = SITE.herbsYear ? ic('calendar') + ' ' + esc(SITE.herbsYear) : '';
    $('#w-updated').textContent = SITE.wantsUpdated ? `อัปเดต ${SITE.wantsUpdated}` : '';
    // Unit goes in the column header when every row shares it (bigger numbers, easier to read)
    const wUnits = [...new Set(HERB_WANTS.map(w => w.unit || 'กิโลกรัม'))];
    const wOne = wUnits.length === 1 ? wUnits[0] : '';
    document.querySelectorAll('.w-unit').forEach(el => { el.textContent = wOne ? `(${wOne})` : ''; });
    $('#w-body').innerHTML = HERB_WANTS.map((w, i) => {
      const u = esc(w.unit || 'กิโลกรัม');
      const cellU = wOne ? '' : ` <small>${u}</small>`;
      const n = Number(w.qty.replace(/,/g, ''));
      const qty = isNaN(n) ? esc(w.qty) : n > 0 ? `<b>${n.toLocaleString('th-TH')}</b>${cellU}` : 'ครบแล้ว';
      const t = Number(w.total.replace(/,/g, ''));
      const total = !w.total ? '' : isNaN(t) ? esc(w.total) : `${t.toLocaleString('th-TH')}${cellU}`;
      return `<tr class="${n === 0 ? 'closed' : ''}"><td>${i + 1}</td><td class="name">${esc(w.name)}</td><td class="num total" data-u="${wOne ? u : ''}">${total}</td><td class="num" data-u="${wOne && n > 0 ? u : ''}">${qty}</td><td>${esc(w.note)}</td></tr>`;
    }).join('');
    $('#h-tel').href = 'tel:' + SITE.phone.replace(/[^0-9+]/g, '');
    $('#h-line').href = lineUrl();
    draw();
  }

  // Contact details
  fill('#c-phone', esc(SITE.phone));
  fill('#c-line', esc(SITE.line));
  fill('#c-email', esc(SITE.email));
  fill('#c-address', esc(SITE.address));
  fill('#c-hours', esc(SITE.hours));
  const tel = $('#c-phone-link'); if (tel) tel.href = 'tel:' + SITE.phone.replace(/[^0-9+]/g, '');
  const lineLink = $('#c-line-link'); if (lineLink) lineLink.href = lineUrl();
  const mail = $('#c-email-link'); if (mail) mail.href = 'mailto:' + String(SITE.email).replace(/[^\w.@+-]/g, '');
  const mapLink = $('#c-map-link'); if (mapLink) mapLink.href = safeUrl(SITE.mapUrl, '') || 'https://maps.google.com/?q=' + encodeURIComponent(SITE.mapQuery);
  const map = $('#map');
  const mapSrc = (MAP_OK.test(String(SITE.mapEmbed || '').trim()) && String(SITE.mapEmbed).trim()) || 'https://maps.google.com/maps?q=' + encodeURIComponent(SITE.mapQuery) + '&output=embed';
  if (map && map.getAttribute('src') !== mapSrc) map.src = mapSrc;

  /* ---------- Slider (home) ---------- */
  const slider = $('#slider');
  if (slider) {
    slider.querySelectorAll('.slide').forEach(el => el.remove());
    // Latest 3 news marked "slide", then the latest 2 articles.
    const picks = [...NEWS.filter(n => n.slide).slice(0, 3).map(n => [n, 'news']), ...ARTICLES.slice(0, 2).map(a => [a, 'knowledge'])];
    // No news yet: one plain slide saying it is loading (or failed); the section hides when the sheet has none
    slider.closest('section').hidden = sheetState === 'ok' && !picks.length;
    slider.insertAdjacentHTML('afterbegin', picks.length ? picks.map(([n, type]) => `
      <a class="slide${n.image ? ' has-pic' : ''}" href="article.html?type=${type}&id=${esc(n.id)}">
        <div class="bg" style="background-image:${n.image ? `url(${esc(n.image)})` : 'linear-gradient(120deg,#2FA67A,#BFD78E 55%,#EFD84E)'}"></div>
        ${n.image ? `<div class="ph" style="background-image:url(${esc(n.image)})"></div>` : ''}
        <div class="txt"><small>${esc(n.tag)}</small><h3>${esc(n.title)}</h3><p>${esc(n.summary)}</p></div>
      </a>`).join('')
      : `<div class="slide s-note"><div class="txt"><p>${sheetNote('ข่าวเด่น')}</p></div></div>`);
    const sl = render.slider ||= { cur: 0, timer: 0 };
    const slides = [...slider.querySelectorAll('.slide')];
    const dotsBox = $('.dots', slider);
    const bar = $('.progress', slider);
    dotsBox.innerHTML = '';
    slides.forEach((_, i) => {
      const b = document.createElement('button');
      b.setAttribute('aria-label', `สไลด์ ${i + 1}`);
      b.onclick = () => go(i);
      dotsBox.appendChild(b);
    });
    const dots = [...dotsBox.children];
    // One slide: no arrows, dots or timer (nothing to move to)
    slider.classList.toggle('single', slides.length < 2);
    function go(i) {
      if (!slides.length) return;
      sl.cur = (i + slides.length) % slides.length;
      slides.forEach((s, j) => s.classList.toggle('active', j === sl.cur));
      dots.forEach((d, j) => d.classList.toggle('on', j === sl.cur));
      bar.classList.remove('run'); void bar.offsetWidth;
      bar.classList.add('run');
      clearTimeout(sl.timer);
      if (slides.length > 1) sl.timer = setTimeout(() => go(sl.cur + 1), 6000);
    }
    sl.go = go;
    once('slider', () => {
      $('.s-prev', slider).onclick = () => sl.go(sl.cur - 1);
      $('.s-next', slider).onclick = () => sl.go(sl.cur + 1);
      let x0 = null;
      slider.addEventListener('touchstart', e => x0 = e.touches[0].clientX, { passive: true });
      slider.addEventListener('touchend', e => {
        if (x0 === null) return;
        const dx = e.changedTouches[0].clientX - x0;
        if (Math.abs(dx) > 40) sl.go(sl.cur + (dx < 0 ? 1 : -1));
        x0 = null;
      });
    });
    go(sl.cur);
  }

  bindTilt();
  } // end render()

  /* ---------- Effects ---------- */
  function bindTilt() {
    if (reduce || !hoverable) return;
    document.querySelectorAll('.card:not([data-tilt])').forEach(c => {
      c.dataset.tilt = 1;
      c.addEventListener('mousemove', e => {
        const r = c.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
        c.style.transform = `perspective(800px) rotateY(${px * 8}deg) rotateX(${-py * 8}deg) translateY(-4px)`;
      });
      c.addEventListener('mouseleave', () => c.style.transform = '');
    });
  }

  render();

  const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.classList.add('in')), { threshold: .1 });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));

  // Refresh from the sheet in the background; re-render only when it changed.
  // Pull fresh data from the sheets now, then every 2 minutes while the page is
  // visible, so edits in the sheet appear without reloading.
  let last = cached;
  const refresh = () => fetchSheets().then(raw => {
    if (!raw?.herbPrices?.length && !HERB_PRICES.length) { render.herbFailed = true; render.drawHerbs?.(); }
    const before = [sheetState, render.drugFailed].join();
    if (!raw?.drugs?.length && !DRUGS.length) { render.drugFailed = true; render.drawDrugs?.(); }
    // Content sheet answered -> 'ok'; no answer and nothing saved from an earlier visit -> 'failed'
    if (gotContent(raw)) sheetState = 'ok'; else if (sheetState === 'wait') sheetState = 'failed';
    const json = raw && JSON.stringify(raw);
    if (raw && json !== last) { last = json; writeCache(json); applySheets(raw); }
    else if ([sheetState, render.drugFailed].join() === before) return; // nothing changed
    render();
  });
  refresh();
  setInterval(() => { if (!document.hidden) refresh(); }, 120000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
})();
