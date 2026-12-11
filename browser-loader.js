/* ES5 browser selector for Moravian Daily Watchwords.
   Keep this file ES5-only so older Safari can parse it. */
(function () {
  "use strict";

  function supportsModernApp() {
    var asyncSyntax = false;
    try {
      new Function("return (async function () {})");
      asyncSyntax = true;
    } catch (e) {
      asyncSyntax = false;
    }

    return asyncSyntax &&
      !!window.fetch &&
      !!window.Promise &&
      !!window.URL &&
      !!window.Set &&
      !!Array.prototype.includes &&
      !!Array.prototype.find;
  }

  function addScript(src) {
    var script = document.createElement("script");
    script.src = src;
    script.type = "text/javascript";
    document.body.appendChild(script);
  }

  function addLegacyStyles() {
    var link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "legacy-style.css";
    document.getElementsByTagName("head")[0].appendChild(link);
  }

  /* These information-popup functions use XMLHttpRequest for old Safari. */
  window.openInfo = function (type) {
    var popup = document.getElementById("infoPopup");
    var content = document.getElementById("infoPopupContent");
    var file = type === "history" ? "info/history.txt" : (type === "acknowledgement" ? "info/acknowledgement.txt" : "info/watchwords.txt");
    if (!popup || !content) return;

    popup.hidden = false;
    content.textContent = "Loading...";

    var xhr = new XMLHttpRequest();
    xhr.open("GET", file + "?v=" + new Date().getTime(), true);
    xhr.onreadystatechange = function () {
      if (xhr.readyState !== 4) return;
      if (xhr.status >= 200 && xhr.status < 300) {
        content.textContent = xhr.responseText;
      } else {
        content.textContent = "Unable to load this information.";
      }
    };
    xhr.onerror = function () {
      content.textContent = "Unable to load this information.";
    };
    xhr.send(null);
  };

  window.closeInfo = function () {
    var popup = document.getElementById("infoPopup");
    if (popup) popup.hidden = true;
  };

  var popup = document.getElementById("infoPopup");
  if (popup) {
    popup.onclick = function (event) {
      event = event || window.event;
      if (event.target === popup) window.closeInfo();
    };
  }

  if (supportsModernApp()) {
    addScript("app.js");
  } else {
    addLegacyStyles();
    addScript("legacy-app.js");
  }
}());
