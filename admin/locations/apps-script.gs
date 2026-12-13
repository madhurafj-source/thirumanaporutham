/**
 * Madhura Porutham – visitor location log (Google Apps Script).
 * Paste this into: Google Sheet → Extensions → Apps Script. Change SECRET_KEY below.
 * Deploy → New deployment → type "Web app" → Execute as: Me → Who has access: Anyone → Deploy.
 * Copy the Web app URL (ends with /exec) and send it to Claude / paste it in the admin Locations page.
 *
 * Visitors' browsers POST {lat, lon, acc, page, src, device, vid} ONLY after they tap "share location".
 * Your admin page reads the rows with GET ?key=SECRET_KEY.
 */
const SECRET_KEY = 'CHANGE-THIS-to-a-long-secret-word';
const SHEET_NAME = 'Locations';

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents || '{}');
    const lat = Number(d.lat), lon = Number(d.lon);
    if (!(lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180)) return out({ ok: false });
    // keep text short and stop spreadsheet formulas (=, +, -, @ at the start)
    const clip = (v, n) => { const t = String(v == null ? '' : v).slice(0, n); return /^[=+\-@]/.test(t) ? "'" + t : t; };
    sheet_().appendRow([
      new Date(),
      Math.round(lat * 1000) / 1000,          // ~100 m precision
      Math.round(lon * 1000) / 1000,
      Math.round(Number(d.acc) || 0),
      clip(d.page, 80), clip(d.src, 60), clip(d.device, 20), clip(d.vid, 40)
    ]);
    return out({ ok: true });
  } catch (err) {
    return out({ ok: false });
  }
}

function doGet(e) {
  if ((e.parameter.key || '') !== SECRET_KEY) return out({ ok: false, error: 'key' });
  const values = sheet_().getDataRange().getValues();
  const rows = values.slice(1).map(r => [r[0] instanceof Date ? r[0].toISOString() : r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7]]);
  return out({ ok: true, rows: rows });
}

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) sh = ss.insertSheet(SHEET_NAME);
  if (sh.getLastRow() === 0) sh.appendRow(['time', 'lat', 'lon', 'accuracy_m', 'page', 'source', 'device', 'visitor_id']);
  return sh;
}

function out(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
