/*
 * Moravian Daily Watchwords — private comment intake.
 * All submissions are stored as PENDING and emailed to the administrator.
 * No public comment feed is provided.
 *
 * Setup:
 * 1. Create a private Google Spreadsheet.
 * 2. Put its ID in SPREADSHEET_ID below.
 * 3. Set NOTIFY_EMAIL to the administrator's inbox.
 * 4. Run setupComments() once and authorize.
 * 5. Deploy as Web app: Execute as Me; access Anyone (if available).
 */
const SPREADSHEET_ID = "1sVjolUSb_Jx3oFTFEKIUfKOsIVlgeVWETvTds31HDbQ";
const NOTIFY_EMAIL = "ebenezergangmei@gmail.com";
const SHEET_NAME = "Comments";
const MAX_MESSAGE_LENGTH = 1500;
const MIN_FORM_TIME_MS = 2500;
const RATE_LIMIT_SECONDS = 600;

function setupComments() {
  if (SPREADSHEET_ID.indexOf("PASTE_") === 0) {
    throw new Error("Set SPREADSHEET_ID before running setupComments().");
  }
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) sh = ss.insertSheet(SHEET_NAME);
  if (sh.getLastRow() === 0) {
    sh.appendRow(["Received At", "Status", "Category", "Watchword Date", "Language", "Bible Reference", "Message", "Anonymous Client ID"]);
    sh.setFrozenRows(1);
  }
  return "Comment sheet is ready.";
}

function doPost(e) {
  try {
    const p = (e && e.parameter) ? e.parameter : {};
    const message = clean_(p.message, MAX_MESSAGE_LENGTH);
    const category = String(p.category || "");
    const verse = clean_(p.verse, 80);
    const readingDate = clean_(p.readingDate, 100);
    const language = clean_(p.language, 80);
    const clientId = clean_(p.clientId, 100);
    const startedAt = Number(p.startedAt || 0);

    if (p.website) return output_({ ok: false });
    if (!["daily", "verse", "general"].includes(category)) return output_({ ok: false });
    if (!message || message.length > MAX_MESSAGE_LENGTH) return output_({ ok: false });
    if (category === "verse" && !verse) return output_({ ok: false });
    if (!clientId || clientId.length < 8) return output_({ ok: false });
    const elapsed = Date.now() - startedAt;
    if (!startedAt || elapsed < MIN_FORM_TIME_MS || elapsed > 6 * 60 * 60 * 1000) return output_({ ok: false });

    const clientHash = digest_(clientId);
    const messageHash = digest_(message.toLowerCase().replace(/\s+/g, " ").trim());
    const cache = CacheService.getScriptCache();
    const rateKey = "rate_" + clientHash;
    const duplicateKey = "dup_" + clientHash + "_" + messageHash;
    if (cache.get(rateKey)) return output_({ ok: false, reason: "rate" });
    if (cache.get(duplicateKey)) return output_({ ok: false, reason: "duplicate" });

    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      if (cache.get(rateKey) || cache.get(duplicateKey)) return output_({ ok: false });
      const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
      let sh = ss.getSheetByName(SHEET_NAME);
      if (!sh) {
        sh = ss.insertSheet(SHEET_NAME);
        sh.appendRow(["Received At", "Status", "Category", "Watchword Date", "Language", "Bible Reference", "Message", "Anonymous Client ID"]);
        sh.setFrozenRows(1);
      }
      sh.appendRow([new Date(), "PENDING", category, readingDate, language, verse, message, clientHash]);
      cache.put(rateKey, "1", RATE_LIMIT_SECONDS);
      cache.put(duplicateKey, "1", 86400);
    } finally {
      lock.releaseLock();
    }

    const subject = "[Moravian Watchwords] New anonymous " + category + " comment";
    const plain = [
      "A new comment has been received and stored as PENDING.",
      "",
      "Category: " + category,
      "Watchword date: " + (readingDate || "Not applicable"),
      "Language: " + (language || "Not specified"),
      "Bible reference: " + (verse || "Not applicable"),
      "",
      "Message:",
      message,
      "",
      "No name or email address was collected."
    ].join("\n");
    MailApp.sendEmail({ to: NOTIFY_EMAIL, subject: subject, body: plain });
    return output_({ ok: true });
  } catch (err) {
    console.error(err);
    return output_({ ok: false });
  }
}

function clean_(value, max) {
  return String(value || "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim().slice(0, max);
}
function digest_(value) {
  const bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, value, Utilities.Charset.UTF_8);
  return Utilities.base64EncodeWebSafe(bytes).replace(/=+$/g, "");
}
function output_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
