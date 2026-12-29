/**
 * Harsh — portfolio enquiry form → Google Sheet
 * ---------------------------------------------------------------------------
 * The published sheet link (pubhtml) is read-only, so the website sends each
 * enquiry to this script instead, and the script appends it to the sheet.
 *
 * Setup (one time, ~2 minutes):
 *   1. Open the enquiry spreadsheet → Extensions → Apps Script.
 *   2. Delete the placeholder code, paste this file and save (Ctrl+S).
 *   3. Deploy → New deployment → gear icon → Web app.
 *        Description    : Portfolio enquiry form
 *        Execute as     : Me
 *        Who has access : Anyone
 *      Click Deploy → Authorize access → pick your Google account →
 *      Advanced → Go to project (unsafe) → Allow.
 *   4. Copy the "Web app URL" (it ends with /exec).
 *   5. Paste that URL into SHEET_ENDPOINT at the top of js/main.js.
 *
 * Every valid submission appends one row to the first sheet (or SHEET_NAME):
 *   Your name | Email address | What can I help with? | Your message | Timestamp
 * Column positions are matched from the header row, so the columns can be
 * reordered. After editing this script, use Deploy → Manage deployments →
 * Edit (pencil) → Version: New version → Deploy to keep the same URL.
 * ---------------------------------------------------------------------------
 */

var SHEET_NAME = ''; // Leave '' to use the first sheet, or set a tab name such as 'Enquiries'.

function doGet() {
  return json({ result: 'ok', service: 'harsh-portfolio-enquiry-form' });
}

function doPost(e) {
  try {
    var payload = parsePayload(e);
    var name = clean(payload.name, 120);
    var email = clean(payload.email, 180);
    var subject = clean(payload.subject, 200);
    var message = clean(payload.message, 5000);

    if (!name || !email || !message) {
      return json({ result: 'error', message: 'Name, email and message are required.' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return json({ result: 'error', message: 'Please provide a valid email address.' });
    }

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    if (!ss) {
      return json({
        result: 'error',
        message: 'This script is not bound to a spreadsheet. Open Extensions > Apps Script from the enquiry sheet and paste this code there.'
      });
    }
    var sheet = (SHEET_NAME && ss.getSheetByName(SHEET_NAME)) || ss.getSheets()[0];

    var lastCol = Math.max(sheet.getLastColumn(), 5);
    var headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0].map(function (h) {
      return String(h).trim().toLowerCase();
    });

    var nameCol = findColumn(headers, ['your name', 'name', 'full name'], 1);
    var emailCol = findColumn(headers, ['email address', 'email', 'e-mail'], 2);
    var subjectCol = findColumn(headers, ['what can i help with?', 'what can i help with', 'subject'], 3);
    var messageCol = findColumn(headers, ['your message', 'message'], 4);

    var timeCol = findColumn(headers, ['timestamp', 'submitted at', 'date'], 0);
    if (!timeCol) {
      timeCol = (sheet.getLastColumn() >= 5 && !headers[4]) ? 5 : sheet.getLastColumn() + 1;
      if (timeCol < 5) timeCol = 5;
    }
    if (!String(sheet.getRange(1, timeCol).getValue()).trim()) {
      sheet.getRange(1, timeCol).setValue('Timestamp');
    }

    var width = Math.max(sheet.getLastColumn(), timeCol, 5);
    var row = [];
    for (var i = 0; i < width; i++) row.push('');
    row[nameCol - 1] = name;
    row[emailCol - 1] = email;
    row[subjectCol - 1] = subject;
    row[messageCol - 1] = message;
    row[timeCol - 1] = new Date();

    sheet.appendRow(row);
    return json({ result: 'success' });
  } catch (err) {
    return json({ result: 'error', message: String(err) });
  }
}

function parsePayload(e) {
  var raw = e && e.postData && e.postData.contents;
  if (raw) {
    try {
      return JSON.parse(raw) || {};
    } catch (err) {
      /* fall through to form parameters */
    }
  }
  return (e && e.parameter) || {};
}

function findColumn(headers, candidates, fallback) {
  for (var i = 0; i < headers.length; i++) {
    if (candidates.indexOf(headers[i]) !== -1) return i + 1;
  }
  return fallback;
}

function clean(value, maxLength) {
  var s = String(value == null ? '' : value).replace(/\r\n/g, '\n').trim().slice(0, maxLength);
  // Neutralise spreadsheet formula injection (=, +, -, @ at the start of a cell).
  if (/^[=+\-@\t]/.test(s)) s = "'" + s;
  return s;
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
