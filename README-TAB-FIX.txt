MORAVIAN WATCHWORDS — INFORMATION TAB FIX

This is a small patch for the History / Watchword / Acknowledgement popup.
It is NOT a full website replacement.

Upload/replace these four files at the matching paths in the GitHub repository:
  index.html
  browser-loader.js
  style.css
  legacy-style.css

Do not replace app.js, legacy-app.js, service-worker.js, manifest.json, data/, or info/.
Keep your existing three text files in info/:
  info/history.txt
  info/watchwords.txt
  info/acknowledgement.txt

Expected behaviour:
- History loads only info/history.txt
- Watchword loads only info/watchwords.txt
- Acknowledgement loads only info/acknowledgement.txt

All three choices use one shared popup and one text area. The selected tab is highlighted.
If a user changes tabs before a file finishes loading, the older request is cancelled/ignored so it cannot replace the newly selected content.

After upload, wait for GitHub Pages deployment and refresh the site. On iPad Safari, close and reopen the page if it continues showing cached files.
