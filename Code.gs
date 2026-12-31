// Bound to the Google Sheet. Run setup() once from its Apps Script editor.
const TAB = 'Wishes';
const HEADERS = ['Time', 'Name', 'Category', 'Wish', 'Hidden'];
const CATEGORIES = ['UGC team goal', 'Idea for Unacademy', 'Campaign to lead', 'Something to learn', 'Wish for the team'];

function setup() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  if (!spreadsheet) throw new Error('Open Apps Script from the Google Sheet and run setup there.');
  PropertiesService.getScriptProperties().setProperty('WISH_SHEET_ID', spreadsheet.getId());
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try { ensureSheet_(spreadsheet); SpreadsheetApp.flush(); }
  finally { lock.releaseLock(); }
}

function getSheet_() {
  const id = PropertiesService.getScriptProperties().getProperty('WISH_SHEET_ID');
  if (!id) throw new Error('Run setup() from the bound Google Sheet first.');
  return ensureSheet_(SpreadsheetApp.openById(id));
}

function ensureSheet_(spreadsheet) {
  let sheet = spreadsheet.getSheetByName(TAB);
  if (!sheet) sheet = spreadsheet.insertSheet(TAB);
  const first = sheet.getRange(1, 1, 1, HEADERS.length);
  const existing = first.getDisplayValues()[0];
  if (existing.every(v => v === '')) {
    first.setValues([HEADERS]).setFontWeight('bold');
    sheet.setFrozenRows(1);
  } else if (existing.some((v, i) => v !== HEADERS[i])) {
    throw new Error('The Wishes tab has unexpected headers. Restore the required five column names.');
  }
  return sheet;
}

function json_(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}

// Google Sheets treats the leading apostrophe as a literal-text escape.
// Also protect formula markers after leading whitespace/control characters.
function safeText_(value) {
  const text = String(value);
  return /^[\s\u0000-\u001f\u007f\u200b-\u200f\ufeff]*[=+\-@']/.test(text) ? "'" + text : text;
}

function doGet() {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const sheet = getSheet_();
    if (sheet.getLastRow() < 2) return json_([]);
    const range = sheet.getRange(2, 1, sheet.getLastRow() - 1, 5);
    const raw = range.getValues(), display = range.getDisplayValues();
    const output = [];
    for (let i = 0; i < raw.length; i++) {
      const row = raw[i], shown = display[i];
      if (String(row[4]).trim() !== '' || !shown[1] || !shown[3]) continue;
      const date = row[0] instanceof Date ? row[0] : new Date(row[0]);
      if (isNaN(date.getTime())) continue;
      output.push({time: date.toISOString(), name: shown[1], category: shown[2], wish: shown[3]});
    }
    output.sort((a,b) => Date.parse(b.time) - Date.parse(a.time));
    return json_(output);
  } catch (error) {
    console.error(error);
    return json_({ok:false, error:'Unable to load the wall. Please try again.'});
  } finally { if (lock.hasLock()) lock.releaseLock(); }
}

function doPost(e) {
  let body;
  try {
    const content = e && e.postData && e.postData.contents;
    if (!content || content.length > 5000) return json_({ok:false,error:'Invalid request.'});
    body = JSON.parse(content);
  } catch (error) { return json_({ok:false,error:'Invalid request.'}); }
  if (!body || typeof body !== 'object' || Array.isArray(body)) return json_({ok:false,error:'Invalid request.'});
  if (body.website) return json_({ok:false,error:'Invalid submission.'});
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const wish = typeof body.wish === 'string' ? body.wish.trim() : '';
  const category = body.category;
  if (!name || name.length > 40 || !wish || wish.length > 280 || CATEGORIES.indexOf(category) === -1) {
    return json_({ok:false,error:'Please enter a valid name, category and wish.'});
  }
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const sheet = getSheet_();
    const time = new Date();
    const row = sheet.getLastRow() + 1;
    // A retry after a lost reply should not create a duplicate immediately.
    // Only compare recent entries with identical display text.
    if (row > 2) {
      const start = Math.max(2, row - 20);
      const recent = sheet.getRange(start,1,row-start,5);
      const raw = recent.getValues(), shown = recent.getDisplayValues();
      for (let i = raw.length - 1; i >= 0; i--) {
        if (raw[i][0] instanceof Date && time.getTime()-raw[i][0].getTime() >= 0 && time.getTime()-raw[i][0].getTime() < 120000 &&
            shown[i][1] === name && shown[i][2] === category && shown[i][3] === wish && String(raw[i][4]).trim() === '') {
          return json_({ok:true,wish:{time:raw[i][0].toISOString(),name:name,category:category,wish:wish}});
        }
      }
    }
    sheet.getRange(row, 2, 1, 4).setNumberFormat('@');
    sheet.getRange(row, 1, 1, 5).setValues([[time, safeText_(name), safeText_(category), safeText_(wish), '']]);
    SpreadsheetApp.flush();
    return json_({ok:true,wish:{time:time.toISOString(),name:name,category:category,wish:wish}});
  } catch (error) {
    console.error(error);
    return json_({ok:false,error:'Unable to pin your wish. Please try again.'});
  } finally { if (lock.hasLock()) lock.releaseLock(); }
}
