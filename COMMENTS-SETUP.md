MORAVIAN DAILY WATCHWORDS — COMMENTS ADD-ON
===========================================

This is an additive integration for the supplied moravianDW-main project.

WHAT CHANGES
------------
New files:
  comments.css
  comments.js
  comments-config.js
  google-apps-script/Comments.gs
  COMMENTS-SETUP.md

Existing files receive only these additions:
  index.html         - one stylesheet link and two script tags
  service-worker.js  - cache list includes the three new front-end files;
                       cache version is incremented to v12.

app.js, browser-loader.js, legacy-app.js, style.css, legacy-style.css,
the Watchword data, and existing UI logic are not edited.

BACKEND SETUP
-------------
1. Create a NEW private Google Spreadsheet for comment moderation.
2. Open Extensions > Apps Script.
3. Paste google-apps-script/Comments.gs into Code.gs.
4. Replace PASTE_PRIVATE_GOOGLE_SHEET_ID_HERE with the ID of that private sheet.
   The ID is the text between /d/ and /edit in its URL.
5. Save. Select setupComments and Run once; authorize the requested permissions.
6. Deploy > New deployment > Web app.
   Execute as: Me.
   Who has access: Anyone (if your Google account offers this option).
7. Copy the deployed web app URL ending in /exec.
8. The supplied comments-config.js is already configured with the deployed /exec URL.
9. The Apps Script source includes the private spreadsheet ID. Keep the spreadsheet itself private.
10. Commit and push the project to GitHub Pages.

TESTING
-------
- Open a Watchword date. The comment section appears directly below the daily text.
- Try Daily Watchword, Bible verse, and General message.
- Submit a test message. It should be added to the private sheet as PENDING
  and an email notification should be sent to ebenezergangmei@gmail.com.
- Check the spreadsheet and email Spam folder during initial testing.

PRIVACY AND SPAM
----------------
- No name, visitor email, or account is requested.
- Comments are never displayed publicly by this add-on.
- Every message is stored as PENDING for manual review.
- The form includes a honeypot, a minimum completion-time check, duplicate
  suppression, and a per-browser submission cooldown.
- These measures reduce ordinary spam but cannot guarantee that all bots
  or deliberate abuse will be blocked. If abuse occurs, add a CAPTCHA such
  as Cloudflare Turnstile as a separate later enhancement.
- The browser sends the message to Google's Apps Script endpoint over HTTPS.
  Google Apps Script / Google Sheets / Gmail quotas and account access rules apply.

OFFLINE BEHAVIOUR
-----------------
The comment interface code is cached with the app shell. Sending comments
requires an internet connection. Existing offline Watchword reading is unchanged.
