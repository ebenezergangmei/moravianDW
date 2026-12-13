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
  
  /* Sharing helpers available in both modern and legacy app modes. */
  window.shareMoravianApp = function () {
    var url = "https://ebenezergangmei.github.io/moravianDW/";
    var payload = { title: "Moravian Daily Watchwords", text: "Read the Moravian Daily Watchwords.", url: url };
    if (navigator.share) {
      navigator.share(payload).catch(function () {});
    } else {
      window.open("https://wa.me/?text=" + encodeURIComponent(payload.text + "\n" + url), "_blank");
    }
  };

  window.shareDailyWatchword = function () {
    var entry = document.querySelector("#watchwordContent .entry");
    if (!entry) {
      window.alert("The Daily Text is not ready to share yet.");
      return;
    }
    var lines = entry.querySelectorAll(".txt-line");
    var parts = [];
    var i;
    for (i = 0; i < lines.length; i++) {
      var line = (lines[i].textContent || "").replace(/^\s+|\s+$/g, "");
      if (line) parts.push(line);
    }
    var message = parts.join("\n\n");
    if (!message) {
      window.alert("The Daily Text is not ready to share yet.");
      return;
    }
    if (navigator.share) {
      navigator.share({ title: "Moravian Daily Watchwords", text: message }).catch(function () {});
    } else {
      window.open("https://wa.me/?text=" + encodeURIComponent(message), "_blank");
    }
  };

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
        /* Render the first non-empty line as a heading and keep a precise 12px gap. */
        var lines = xhr.responseText.replace(/\r\n/g, "\n").replace(/\r/g, "\n").split("\n");
        var heading = "";
        var bodyText;
        var headingNode;
        var bodyNode;
        while (lines.length && !lines[0].replace(/\s/g, "")) lines.shift();
        if (lines.length) heading = lines.shift().replace(/^\s+|\s+$/g, "");
        while (lines.length && !lines[0].replace(/\s/g, "")) lines.shift();
        bodyText = lines.join("\n").replace(/\s+$/, "");
        content.innerHTML = "";
        if (heading) {
          headingNode = document.createElement("div");
          headingNode.className = "info-popup-heading";
          headingNode.textContent = heading;
          content.appendChild(headingNode);
        }
        bodyNode = document.createElement("div");
        bodyNode.className = "info-popup-body";
        bodyNode.textContent = bodyText;
        content.appendChild(bodyNode);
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
  
  /* Sharing helpers available in both modern and legacy app modes. */
  window.shareMoravianApp = function () {
    var url = "https://ebenezergangmei.github.io/moravianDW/";
    var payload = { title: "Moravian Daily Watchwords", text: "Read the Moravian Daily Watchwords.", url: url };
    if (navigator.share) {
      navigator.share(payload).catch(function () {});
    } else {
      window.open("https://wa.me/?text=" + encodeURIComponent(payload.text + "\n" + url), "_blank");
    }
  };

  window.shareDailyWatchword = function () {
    var entry = document.querySelector("#watchwordContent .entry");
    if (!entry) {
      window.alert("The Daily Text is not ready to share yet.");
      return;
    }
    var lines = entry.querySelectorAll(".txt-line");
    var parts = [];
    var i;
    for (i = 0; i < lines.length; i++) {
      var line = (lines[i].textContent || "").replace(/^\s+|\s+$/g, "");
      if (line) parts.push(line);
    }
    var message = parts.join("\n\n");
    if (!message) {
      window.alert("The Daily Text is not ready to share yet.");
      return;
    }
    if (navigator.share) {
      navigator.share({ title: "Moravian Daily Watchwords", text: message }).catch(function () {});
    } else {
      window.open("https://wa.me/?text=" + encodeURIComponent(message), "_blank");
    }
  };

  var popup = document.getElementById("infoPopup");
    infoRequestNumber++;
    if (infoRequest && infoRequest.readyState !== 4) {
      try { infoRequest.abort(); } catch (ignore) {}
    }
    if (popup) popup.hidden = true;
  };


  /* Sharing helpers available in both modern and legacy app modes. */
  window.shareMoravianApp = function () {
    var url = "https://ebenezergangmei.github.io/moravianDW/";
    var payload = { title: "Moravian Daily Watchwords", text: "Read the Moravian Daily Watchwords.", url: url };
    if (navigator.share) {
      navigator.share(payload).catch(function () {});
    } else {
      window.open("https://wa.me/?text=" + encodeURIComponent(payload.text + "\n" + url), "_blank");
    }
  };

  window.shareDailyWatchword = function () {
    var entry = document.querySelector("#watchwordContent .entry");
    if (!entry) {
      window.alert("The Daily Text is not ready to share yet.");
      return;
    }
    var lines = entry.querySelectorAll(".txt-line");
    var parts = [];
    var i;
    for (i = 0; i < lines.length; i++) {
      var line = (lines[i].textContent || "").replace(/^\s+|\s+$/g, "");
      if (line) parts.push(line);
    }
    var message = parts.join("\n\n");
    if (!message) {
      window.alert("The Daily Text is not ready to share yet.");
      return;
    }
    if (navigator.share) {
      navigator.share({ title: "Moravian Daily Watchwords", text: message }).catch(function () {});
    } else {
      window.open("https://wa.me/?text=" + encodeURIComponent(message), "_blank");
    }
  };

  var popup = document.getElementById("infoPopup");
  if (popup) {
    popup.onclick = function (event) {
      event = event || window.event;
      if (event.target === popup) window.closeInfo();
    };
  }

  if (supportsModernApp()) addScript("app.js");
  else { addLegacyStyles(); addScript("legacy-app.js"); }
}());
