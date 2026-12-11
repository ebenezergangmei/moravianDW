MORAVIAN DAILY WATCHWORDS - OLD BROWSER COMPATIBILITY ADD-ON

This add-on is designed to preserve the existing modern files:
- app.js
- style.css
- service-worker.js

New files:
- browser-loader.js
- legacy-app.js
- legacy-style.css

INSTALLATION
1. Upload all three new files to the repository root, beside index.html.
2. In index.html, find:
       <script src="app.js"></script>
   Replace it with:
       <script src="browser-loader.js"></script>
3. In index.html, remove the following old inline script block (the one immediately after the app.js script) which begins:
       <script>
         async function openInfo(type) {
   and ends at its matching </script>.
   browser-loader.js now supplies ES5-compatible openInfo() and closeInfo().
4. Do not edit app.js, style.css, service-worker.js, manifest.json or data files.
5. Commit the changes and test on a modern browser first, then on the iPad.

HOW IT WORKS
- Modern browser: browser-loader.js checks for async-function syntax and the APIs used by app.js. If supported, it loads the original app.js.
- Older browser: it loads legacy-app.js and legacy-style.css.
- The legacy app uses ES5 syntax and XMLHttpRequest, not fetch or async/await.
- The legacy offline button saves the selected language/year file in localStorage. It does not provide full Service Worker/PWA offline functionality.

IMPORTANT iOS 9 LIMITATIONS
- iOS 9 Safari does not support Service Workers. The current modern PWA offline engine cannot run there.
- You can still open the site in Safari and use Share > Add to Home Screen, but that is the older iOS home-screen web app behavior, not a modern installable PWA.
- For reliable first load, connect the iPad to the internet.
- This add-on does not promise compatibility with every old Opera/Chrome/Edge/Brave release. Browser engines differ; test the actual devices.
