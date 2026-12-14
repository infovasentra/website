/**
 * VasEntra access backend (Google Apps Script + Google Sheet).
 * Setup steps: docs/ACCESS-BACKEND.md
 *
 *  POST {action:'request', name, email, feature, page}  -> adds a row, emails the owner
 *  GET  ?action=status&email=...                        -> {status:'approved'|'pending'|'denied'|'unknown'}
 *  GET  ?action=approve&email=...&key=...               -> one-click approve link (sent in the owner's email)
 *
 * The approval list is the "Requests" sheet. You can also approve or block by
 * typing approved / denied in the Status column.
 */
// Where new-request emails go. Leave it empty to use the Gmail account that owns this script
// (the one you are signed in with in Apps Script). Or put an address, e.g. 'you@example.com'.
var OWNER_EMAIL = '';
var SHEET_NAME = 'Requests';
var HEADERS = ['Requested at', 'Name', 'Email', 'Feature', 'Page', 'Status', 'Approved at'];

function sheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  if (sh.getLastRow() === 0) sh.appendRow(HEADERS);
  return sh;
}

function findRow_(sh, email) {
  var last = sh.getLastRow();
  if (last < 2) return 0;
  var emails = sh.getRange(2, 3, last - 1, 1).getValues();
  for (var i = 0; i < emails.length; i++) {
    if (String(emails[i][0]).trim().toLowerCase() === email) return i + 2;
  }
  return 0;
}

// Secret for the one-click approve links. Created on first use and kept in Script Properties.
function approveKey_() {
  var props = PropertiesService.getScriptProperties();
  var key = props.getProperty('APPROVE_KEY');
  if (!key) { key = Utilities.getUuid(); props.setProperty('APPROVE_KEY', key); }
  return key;
}

function ownerEmail_() {
  return OWNER_EMAIL || Session.getEffectiveUser().getEmail();
}

function esc_(s) {
  return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  var data = {};
  try { data = JSON.parse(e.postData.contents); } catch (err) { return json_({ ok: false, error: 'bad request' }); }
  if (data.action !== 'request') return json_({ ok: false, error: 'unknown action' });
  var email = String(data.email || '').trim().toLowerCase();
  var name = String(data.name || '').trim().slice(0, 100);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !name) return json_({ ok: false, error: 'name and email required' });

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sh = sheet_();
    var row = findRow_(sh, email);
    if (row) return json_({ ok: true, status: sh.getRange(row, 6).getValue() || 'pending' });
    sh.appendRow([new Date(), name, email, String(data.feature || '').slice(0, 60), String(data.page || '').slice(0, 300), 'pending', '']);
  } finally {
    lock.releaseLock();
  }

  var approveUrl = ScriptApp.getService().getUrl() + '?action=approve&email=' + encodeURIComponent(email) + '&key=' + approveKey_();
  MailApp.sendEmail({
    to: ownerEmail_(),
    subject: 'Magic Book access request: ' + name,
    htmlBody: '<p><b>' + esc_(name) + '</b> (' + esc_(email) + ') asked for access to Magic Book and the quiz section.</p>' +
      '<p><a href="' + approveUrl + '">Approve ' + esc_(email) + '</a></p>' +
      '<p>Or open the access sheet and type <b>approved</b> in the Status column.</p>',
  });
  return json_({ ok: true, status: 'pending' });
}

function doGet(e) {
  var p = e.parameter || {};
  var email = String(p.email || '').trim().toLowerCase();
  var sh = sheet_();
  var row = email ? findRow_(sh, email) : 0;

  if (p.action === 'status') {
    var status = row ? String(sh.getRange(row, 6).getValue() || 'pending').toLowerCase() : 'unknown';
    return json_({ status: status });
  }

  if (p.action === 'approve') {
    if (p.key !== approveKey_() || !row) return HtmlService.createHtmlOutput('<p>Link not valid.</p>');
    sh.getRange(row, 6, 1, 2).setValues([['approved', new Date()]]);
    var name = sh.getRange(row, 2).getValue();
    MailApp.sendEmail({
      to: email,
      subject: 'Your VasEntra Magic Book access is ready',
      htmlBody: '<p>Hi ' + esc_(name) + ',</p><p>You now have access to Magic Book and the quiz section. Open the Magic Book page and tap "I have been approved, check again".</p><p>VasEntra Languages</p>',
    });
    return HtmlService.createHtmlOutput('<p style="font-family:sans-serif">Approved ' + esc_(email) + '. They have been emailed.</p>');
  }

  return json_({ ok: true });
}
