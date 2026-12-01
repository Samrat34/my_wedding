/**
 * Wedding wishes + photos backend (Google Apps Script).
 * Create this from INSIDE your Google Sheet: Extensions > Apps Script.
 * Photos go to a Drive folder, text goes to the "Wishes" tab of the sheet.
 */
const SHEET_NAME   = 'Wishes';
const FOLDER_NAME  = 'Mehedi & Lija Wedding Memories';
const AUTO_APPROVE_TEXT   = true;   // wishes WITHOUT a photo appear right away
const AUTO_APPROVE_PHOTOS = false;  // posts WITH a photo wait until you type YES in the Approved column
const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
const MAX_SHOWN = 100;

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.appendRow(['Time', 'Name', 'Wish', 'PhotoId', 'Approved', 'PhotoLink']);
    sh.setFrozenRows(1);
  }
  return sh;
}

function folder_() {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty('FOLDER_ID');
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) {} }
  const f = DriveApp.createFolder(FOLDER_NAME);
  f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  props.setProperty('FOLDER_ID', f.getId());
  return f;
}

// stops text like =HYPERLINK(...) from running as a formula in the sheet
function safe_(s) {
  s = String(s || '').trim();
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// Guests post here
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    const raw = (e.parameter && e.parameter.payload) || e.postData.contents;   // form backup or normal post
    const d = JSON.parse(raw);
    const name = safe_(d.name).slice(0, 60);
    const wish = safe_(d.wish).slice(0, 600);
    if (!name || !wish) return json_({ok: false, error: 'Name and message are required'});

    let photoId = '';
    if (d.photo) {
      const mime = String(d.mime || 'image/jpeg');
      if (!/^image\/(jpeg|png|webp)$/.test(mime)) return json_({ok: false, error: 'Bad image type'});
      const bytes = Utilities.base64Decode(d.photo);
      if (bytes.length > MAX_PHOTO_BYTES) return json_({ok: false, error: 'Photo too large'});
      const file = folder_().createFile(Utilities.newBlob(bytes, mime, 'memory_' + Date.now() + '.jpg'));
      file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      photoId = file.getId();
    }
    const approved = photoId ? AUTO_APPROVE_PHOTOS : AUTO_APPROVE_TEXT;
    const link = photoId ? 'https://drive.google.com/file/d/' + photoId + '/view' : '';
    sheet_().appendRow([new Date(), name, wish, photoId, approved ? 'YES' : '', link]);
    return json_({ok: true, pending: !approved});
  } catch (err) {
    return json_({ok: false, error: String(err)});
  } finally {
    lock.releaseLock();
  }
}

// The website reads approved wishes from here
function doGet() {
  const rows = sheet_().getDataRange().getValues().slice(1);
  const wishes = rows
    .filter(r => String(r[4]).toUpperCase() === 'YES' && r[2])
    .reverse()
    .slice(0, MAX_SHOWN)
    .map(r => ({
      name: r[1],
      wish: r[2],
      photo: r[3] ? 'https://drive.google.com/thumbnail?id=' + r[3] + '&sz=w800' : ''
    }));
  return json_({ok: true, wishes: wishes});
}

// Run this ONCE from the editor to grant Sheet + Drive permissions
function authorize() {
  sheet_();
  folder_();
}
