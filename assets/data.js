// Google Sheet that holds the site content (the long ID in the sheet's URL:
// docs.google.com/spreadsheets/d/<SHEET_ID>/edit). The sheet must be shared as
// "Anyone with the link can view". News, articles and the timeline come only from
// this sheet (tabs news, articles, history).
const SHEET_ID = '1f0HjI4xGR5Fzta1V1wR586-URVJX8W0APeBmnUZqkLo';

// Separate sheet with herb buying prices (farmers page). Tab "ราคา": one row per
// herb x plot type x grade, columns in this order: date, item, plot type
// (ทั่วไป / GAP / Organic), grade (A/B/C), unit, price, show, status (TRUE = buying).
// Tab "ปก": key/value rows; the key starting with "อัปเดต" is the update date.
// Tab "ปริมาณ" (optional): how much of each herb is still wanted, columns matched
// by header: รายการ, unit, ปริมาณ...ทั้งปี, ปริมาณที่ยัง..., หมายเหตุ, show. Its update date is the "ปก"
// row whose key starts with "ปริมาณ".
const HERB_SHEET_ID = '1A39S4t1_z1dGhEDE0SGXueMWPJZbL9cqO6CGROCvSwo';

// Drug list (products page). Tab "ยา": one row per item, columns matched by their
// header names (show, status, unit, featured, ลำดับ, เลข, ... การเก็บ).
// Tab "ปก": key/value rows (update date, fiscal year).
const DRUG_SHEET_ID = '1C8DXaaqIp2hbLfUp7nBe8LyLfGKB-5lA8vRTbaeeKX0';

// Fallback settings: shown until the sheet's "settings" tab (key, value rows)
// loads and replaces them, so keep these the same as the sheet.
const SITE = {
  // Who publishes the site and when it was last changed (footer + "how to cite" boxes).
  // Change `updated` (YYYY-MM-DD) every time the site is pushed.
  org: 'ศูนย์แพทย์แผนไทยพนา โรงพยาบาลพนา',
  orgPlace: 'อำนาจเจริญ',
  updated: '2026-12-22',
  phone: '09 3584 7320',
  line: 'Marketphana',
  lineUrl: 'https://line.me/ti/p/wlLUINTRy_',
  email: 'phana.herbfactory.acr@gmail.com',
  address: 'ศูนย์แพทย์แผนไทยพนา บ้านเลขที่ 300 หมู่ 10 ตำบลพระเหลา อำเภอพนา จังหวัดอำนาจเจริญ รหัสไปรษณีย์ 37180',
  hours: 'จันทร์–ศุกร์ 08:00–16:00 น.',
  website: '-', // footer link; '-' = hidden (panthaiphana.org no longer resolves, 2026-12-11)
  staffUrl: '#', // Google Drive folder shared with staff; '#' = button hidden
  mapQuery: '15.690761941948466,104.83965918465745', // place name or coordinates
  // Google Maps > Share > Embed a map > copy the src="..." link
  mapEmbed: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3841.141819163234!2d104.8397021!3d15.690622499999996!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x31161280b35c8085%3A0xc1a27917679175f9!2z4Lio4Li54LiZ4Lii4LmM4LmB4Lie4LiX4Lii4LmM4LmB4Lic4LiZ4LmE4LiX4Lii4Lie4LiZ4Liy!5e0!3m2!1sth!2sth!4v1790598823602!5m2!1sth!2sth',
  mapUrl: 'https://maps.app.goo.gl/HVPosHJZ9CvTgshn6',
  herbsUpdated: '', // filled from the herb price sheet
  herbsYear: '',
  wantsUpdated: '', // filled from the herb price sheet
  drugsUpdated: '', // filled from the drug sheet
  drugsYear: '',
  gradeB: 70,       // % of grade A price
  gradeC: 40,
  gapBonus: 10,     // % added for GAP-certified
  organicBonus: 20  // % added for organic
};

// Products (products page) come from the drug sheet below; filled at runtime.
let DRUGS = [];

// News, articles and timeline rows, filled from SHEET_ID. No built-in copy, so
// sample or outdated rows never show: until the sheet arrives the pages say
// "กำลังโหลด…" (or that loading failed).
let NEWS = [];
let ARTICLES = [];
let HISTORY = [];

// Herb buying prices, filled from HERB_SHEET_ID (no built-in copy, so stale
// prices are never shown).
let HERB_PRICES = [];
let HERB_WANTS = [];

