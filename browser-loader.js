/* ES5 browser selector for Moravian Daily Watchwords. */
(function () {
  "use strict";

  var infoRequest = null;
  var infoRequestNumber = 0;

  function supportsModernApp() {
    var asyncSyntax = false;
    try { new Function("return (async function () {})"); asyncSyntax = true; }
    catch (e) { asyncSyntax = false; }
    return asyncSyntax && !!window.fetch && !!window.Promise && !!window.URL &&
      !!window.Set && !!Array.prototype.includes && !!Array.prototype.find;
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

  function setSelectedInfoTab(type) {
    var buttons = document.getElementsByClassName("info-tab");
    var i, value;
    for (i = 0; i < buttons.length; i++) {
      value = buttons[i].getAttribute("data-info-tab");
      if (value === type) {
        buttons[i].className = "info-tab active";
        buttons[i].setAttribute("aria-selected", "true");
      } else {
        buttons[i].className = "info-tab";
        buttons[i].setAttribute("aria-selected", "false");
      }
    }
  }

  /* Each selection loads exactly one matching file into the shared popup. */
  window.openInfo = function (type) {
    var popup = document.getElementById("infoPopup");
    var content = document.getElementById("infoPopupContent");
    var files = {
      history: "info/history.txt",
      watchwords: "info/watchwords.txt",
      acknowledgement: "info/acknowledgement.txt"
    };
    var file, requestNumber, xhr;

    if (!popup || !content || !files[type]) return;

    file = files[type];
    requestNumber = ++infoRequestNumber;
    if (infoRequest && infoRequest.readyState !== 4) {
      try { infoRequest.abort(); } catch (ignore) {}
    }

    setSelectedInfoTab(type);
    popup.hidden = false;
    content.textContent = "Loading " + (type === "watchwords" ? "Watchword" : type) + "...";

    xhr = new XMLHttpRequest();
    infoRequest = xhr;
    xhr.open("GET", file + "?v=" + new Date().getTime(), true);
    xhr.onreadystatechange = function () {
      if (xhr.readyState !== 4 || requestNumber !== infoRequestNumber) return;
      if ((xhr.status >= 200 && xhr.status < 300) || xhr.status === 0) {
        content.textContent = xhr.responseText;
      } else {
        content.textContent = "Unable to load " + file + ". Please check that this file exists in the info folder.";
      }
    };
    xhr.onerror = function () {
      if (requestNumber === infoRequestNumber) {
        content.textContent = "Unable to load " + file + ". Please check your connection.";
      }
    };
    xhr.send(null);
  };

  window.closeInfo = function () {
    var popup = document.getElementById("infoPopup");
    infoRequestNumber++;
    if (infoRequest && infoRequest.readyState !== 4) {
      try { infoRequest.abort(); } catch (ignore) {}
    }
    if (popup) popup.hidden = true;
  };

  var popup = document.getElementById("infoPopup");
  if (popup) {
    popup.onclick = function (event) {
      event = event || window.event;
      if (event.target === popup) window.closeInfo();
    };
  }


  /* Share helpers are kept in the ES5 loader so both modern and legacy
     app modes expose the same sharing buttons. */
  function shareText(title, text, url) {
    var payload = { title: title, text: text };
    if (url) {
      payload.url = url;
    }
    if (navigator.share) {
      navigator.share(payload).catch(function (error) {
        if (error && error.name !== "AbortError") {
          var fallbackText = url ? text + "\n" + url : text;
          window.open("https://wa.me/?text=" + encodeURIComponent(fallbackText), "_blank");
        }
      });
      return;
    }
    var fallback = url ? text + "\n" + url : text;
    window.open("https://wa.me/?text=" + encodeURIComponent(fallback), "_blank");
  }

  window.shareMoravianApp = function () {
    var url = "https://ebenezergangmei.github.io/moravianDW/";
    var text = "Read the Moravian Daily Watchwords in multiple languages.";
    shareText("Moravian Daily Watchwords", text, url);
  };

  window.shareDailyWatchword = function () {
    var content = document.getElementById("watchwordContent");
    var entry = content ? content.getElementsByClassName("entry")[0] : null;
    var reading = "";
    var lines;
    var i;
    if (entry) {
      lines = entry.getElementsByClassName("txt-line");
      for (i = 0; i < lines.length; i++) {
        var line = (lines[i].innerText || lines[i].textContent || "").trim();
        if (line) reading += (reading ? "\n\n" : "") + line;
      }
      if (!reading) reading = (entry.innerText || entry.textContent || "").trim();
    }
    if (!reading) {
      window.alert("Please wait until the Daily Watchword has loaded, then try sharing again.");
      return;
    }
    /* Share only the formatted Daily Text. No heading, language label,
       website link, or URL preview is added. */
    shareText("Moravian Daily Watchword", reading);
  };

  if (supportsModernApp()) addScript("app.js");
  else { addLegacyStyles(); addScript("legacy-app.js"); }
}());
