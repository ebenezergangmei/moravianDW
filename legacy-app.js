/* Moravian Daily Watchwords - ES5 compatibility application.
   Intended for older Safari/Chrome/Opera/Edge/Brave versions.
   Does not use fetch, async/await, Promise, arrow functions, let or const. */
(function () {
  "use strict";

  var DATA_FOLDER = "data/";
  var FILE_LIST = "data/files.json";
  var languageSelect = document.getElementById("language");
  var yearSelect = document.getElementById("year");
  var previousBtn = document.getElementById("previousBtn");
  var todayBtn = document.getElementById("todayBtn");
  var nextBtn = document.getElementById("nextBtn");
  var calendarBtn = document.getElementById("calendarBtn");
  var calendarPanel = document.getElementById("calendarPanel");
  var calendarPrevMonth = document.getElementById("calendarPrevMonth");
  var calendarNextMonth = document.getElementById("calendarNextMonth");
  var calendarMonthTitle = document.getElementById("calendarMonthTitle");
  var calendarDays = document.getElementById("calendarDays");
  var calendarTodayBtn = document.getElementById("calendarTodayBtn");
  var fontDownBtn = document.getElementById("fontDownBtn");
  var fontUpBtn = document.getElementById("fontUpBtn");
  var fontSizeLabel = document.getElementById("fontSizeLabel");
  var installBtn = document.getElementById("installBtn");
  var offlineBtn = document.getElementById("offlineBtn");
  var offlineStatus = document.getElementById("offlineStatus");
  var statusEl = document.getElementById("status");
  var contentEl = document.getElementById("watchwordContent");

  var KEY_LANGUAGE = "moravianLanguage";
  var KEY_YEAR = "moravianYear";
  var KEY_FONT = "moravianFontScale";
  var availableFiles = [];
  var selectedLanguage = "";
  var selectedYear = 0;
  var records = [];
  var currentDate = new Date();
  var calendarMonth = currentDate.getMonth();
  var calendarYear = currentDate.getFullYear();
  var fontScale = 100;

  function storageGet(key) {
    try { return window.localStorage.getItem(key); } catch (e) { return null; }
  }
  function storageSet(key, value) {
    try { window.localStorage.setItem(key, value); } catch (e) {}
  }
  function setStatus(message) {
    if (statusEl) statusEl.textContent = message;
  }
  function showError(message) {
    if (!contentEl) return;
    contentEl.innerHTML = "";
    var box = document.createElement("div");
    box.className = "error";
    box.appendChild(document.createTextNode(message));
    contentEl.appendChild(box);
  }
  function requestText(url, callback) {
    var xhr = new XMLHttpRequest();
    xhr.open("GET", url, true);
    xhr.onreadystatechange = function () {
      if (xhr.readyState !== 4) return;
      if ((xhr.status >= 200 && xhr.status < 300) || xhr.status === 0) {
        callback(null, xhr.responseText);
      } else {
        callback(new Error("Request failed (" + xhr.status + ")"));
      }
    };
    xhr.onerror = function () { callback(new Error("Network error")); };
    xhr.send(null);
  }
  function daysInYear(year) {
    return new Date(year, 1, 29).getMonth() === 1 ? 366 : 365;
  }
  function dayOfYear(date) {
    var start = new Date(date.getFullYear(), 0, 1);
    var day = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    return Math.floor((day - start) / 86400000) + 1;
  }
  function dateForDay(year, day) {
    return new Date(year, 0, day);
  }
  function todayInYear(year) {
    var now = new Date();
    var month = now.getMonth();
    var day = now.getDate();
    var result = new Date(year, month, day);
    if (result.getMonth() !== month) result = new Date(year, month + 1, 0);
    return result;
  }
  function formatDate(date) {
    try {
      return date.toLocaleDateString(undefined, {
        weekday: "long", year: "numeric", month: "long", day: "numeric"
      });
    } catch (e) {
      return date.getDate() + "/" + (date.getMonth() + 1) + "/" + date.getFullYear();
    }
  }
  function parseWatchwordText(text) {
    var normalized = String(text).replace(/\r\n/g, "\n").replace(/\r/g, "\n");
    var blocks = normalized.split(/^\s*#/m);
    var result = [];
    var i, lines, j;
    for (i = 1; i < blocks.length; i++) {
      lines = blocks[i].split("\n");
      while (lines.length && !lines[0].replace(/\s/g, "")) lines.shift();
      while (lines.length && !lines[lines.length - 1].replace(/\s/g, "")) lines.pop();
      if (lines.length) {
        for (j = 0; j < lines.length; j++) {
          /* Keep original text; trim only line-ending whitespace. */
          lines[j] = lines[j].replace(/\s+$/, "");
        }
        result.push({ lines: lines });
      }
    }
    return result;
  }
  function fileNameOf(item) {
    if (typeof item === "string") return item;
    if (item && item.name) return item.name;
    return "";
  }
  function fileInfo(item) {
    var name = fileNameOf(item);
    var match = name.match(/^(\d{4})\s+(.+?)\.txt$/i);
    if (!match) return null;
    return { name: name, year: parseInt(match[1], 10), language: match[2].replace(/^\s+|\s+$/g, "") };
  }
  function loadFileList(done) {
    var cached = storageGet("moravianFileList");
    requestText(FILE_LIST + "?v=" + new Date().getTime(), function (err, text) {
      var data, i, name;
      if (!err) {
        try {
          data = JSON.parse(text);
          if (Object.prototype.toString.call(data) !== "[object Array]") throw new Error("Invalid file list");
          availableFiles = [];
          for (i = 0; i < data.length; i++) {
            name = fileNameOf(data[i]);
            if (name) availableFiles.push(name);
          }
          storageSet("moravianFileList", JSON.stringify(availableFiles));
          done(null);
          return;
        } catch (parseError) {
          err = parseError;
        }
      }
      if (cached) {
        try {
          availableFiles = JSON.parse(cached);
          done(null);
          return;
        } catch (ignore) {}
      }
      done(err || new Error("Could not load data/files.json."));
    });
  }
  function languages() {
    var found = {};
    var result = [];
    var i, info, key;
    for (i = 0; i < availableFiles.length; i++) {
      info = fileInfo(availableFiles[i]);
      if (info) {
        key = info.language;
        if (!found[key]) { found[key] = true; result.push(key); }
      }
    }
    result.sort(function (a, b) { return a.toLowerCase() < b.toLowerCase() ? -1 : (a.toLowerCase() > b.toLowerCase() ? 1 : 0); });
    return result;
  }
  function yearsFor(language) {
    var found = {};
    var result = [];
    var i, info, key;
    for (i = 0; i < availableFiles.length; i++) {
      info = fileInfo(availableFiles[i]);
      if (info && info.language === language && !found[info.year]) {
        found[info.year] = true;
        result.push(info.year);
      }
    }
    result.sort(function (a, b) { return a - b; });
    return result;
  }
  function findFile(language, year) {
    var i, info;
    for (i = 0; i < availableFiles.length; i++) {
      info = fileInfo(availableFiles[i]);
      if (info && info.language === language && info.year === year) return info.name;
    }
    return null;
  }
  function fillSelect(select, values, emptyText) {
    var i, option;
    select.innerHTML = "";
    if (!values.length) {
      option = document.createElement("option");
      option.value = "";
      option.appendChild(document.createTextNode(emptyText));
      select.appendChild(option);
      return;
    }
    for (i = 0; i < values.length; i++) {
      option = document.createElement("option");
      option.value = String(values[i]);
      option.appendChild(document.createTextNode(String(values[i])));
      select.appendChild(option);
    }
  }
  function populateLanguage() {
    var list = languages();
    fillSelect(languageSelect, list, "No languages");
    if (!list.length) return;
    var saved = storageGet(KEY_LANGUAGE);
    selectedLanguage = list.indexOf(saved) >= 0 ? saved : list[0];
    languageSelect.value = selectedLanguage;
  }
  function populateYear(preferred) {
    var list = yearsFor(selectedLanguage);
    var nowYear = new Date().getFullYear();
    var i, best, distance, currentDistance;
    fillSelect(yearSelect, list, "No years");
    if (!list.length) { selectedYear = 0; return; }
    if (preferred && list.indexOf(Number(preferred)) >= 0) {
      selectedYear = Number(preferred);
    } else if (list.indexOf(nowYear) >= 0) {
      selectedYear = nowYear;
    } else {
      best = list[0];
      for (i = 1; i < list.length; i++) {
        distance = Math.abs(list[i] - nowYear);
        currentDistance = Math.abs(best - nowYear);
        if (distance < currentDistance || (distance === currentDistance && list[i] > best)) best = list[i];
      }
      selectedYear = best;
    }
    yearSelect.value = String(selectedYear);
  }
  function updateButtons() {
    if (!selectedYear) {
      previousBtn.disabled = true;
      nextBtn.disabled = true;
      return;
    }
    previousBtn.disabled = dayOfYear(currentDate) <= 1;
    nextBtn.disabled = dayOfYear(currentDate) >= daysInYear(selectedYear);
  }
  function renderRecord() {
    var record = records[dayOfYear(currentDate) - 1];
    var entry, i, line;
    contentEl.innerHTML = "";
    if (!record) {
      showError("No Watchword record found for " + formatDate(currentDate) + ".");
      return;
    }
    entry = document.createElement("div");
    entry.className = "entry";
    entry.setAttribute("data-reading-date", formatDate(currentDate));
    for (i = 0; i < record.lines.length; i++) {
      line = document.createElement("div");
      line.className = "txt-line";
      line.textContent = record.lines[i];
      entry.appendChild(line);
    }
    contentEl.appendChild(entry);
  }
  function loadSelectedFile() {
    var name = findFile(selectedLanguage, selectedYear);
    var cacheKey = "moravianData:" + selectedYear + ":" + selectedLanguage;
    if (!name) {
      records = [];
      showError("No Watchword file found for " + selectedLanguage + " " + selectedYear + ".");
      setStatus("Please choose another language or year.");
      return;
    }
    setStatus("Loading Watchword file...");
    requestText(DATA_FOLDER + encodeURIComponent(name) + "?v=" + new Date().getTime(), function (err, text) {
      var parsed, expected, cached;
      if (err) {
        cached = storageGet(cacheKey);
        if (cached !== null) text = cached;
        else {
          records = [];
          showError("Could not load " + name + ". Please connect to the internet and try again.");
          setStatus("Could not load Watchword file.");
          return;
        }
      } else {
        storageSet(cacheKey, text);
      }
      parsed = parseWatchwordText(text);
      expected = daysInYear(selectedYear);
      if (parsed.length !== expected) {
        records = [];
        showError("Invalid Watchword file: " + name + "\n\nThe file contains " + parsed.length +
          " # sections, but " + selectedYear + " requires " + expected + " sections.");
        setStatus("Watchword file validation failed.");
        return;
      }
      records = parsed;
      storageSet(KEY_LANGUAGE, selectedLanguage);
      storageSet(KEY_YEAR, String(selectedYear));
      if (currentDate.getFullYear() !== selectedYear) currentDate = todayInYear(selectedYear);
      calendarYear = selectedYear;
      calendarMonth = currentDate.getMonth();
      renderRecord();
      renderCalendar();
      updateButtons();
      setStatus("");
    });
  }
  function moveDay(amount) {
    if (!records.length) return;
    var day = dayOfYear(currentDate) + amount;
    if (day < 1 || day > daysInYear(selectedYear)) return;
    currentDate = dateForDay(selectedYear, day);
    calendarYear = selectedYear;
    calendarMonth = currentDate.getMonth();
    renderRecord();
    renderCalendar();
    updateButtons();
  }
  function goToday() {
    var actualToday = new Date();
    var actualYear = actualToday.getFullYear();
    if (findFile(selectedLanguage, actualYear)) {
      selectedYear = actualYear;
      yearSelect.value = String(actualYear);
      storageSet(KEY_YEAR, String(actualYear));
      currentDate = new Date(actualYear, actualToday.getMonth(), actualToday.getDate());
      calendarYear = actualYear;
      calendarMonth = actualToday.getMonth();
      loadSelectedFile();
      return;
    }
    currentDate = todayInYear(selectedYear);
    calendarYear = selectedYear;
    calendarMonth = currentDate.getMonth();
    renderRecord();
    renderCalendar();
    updateButtons();
  }
  function renderCalendar() {
    if (!selectedYear) return;
    var titleDate = new Date(calendarYear, calendarMonth, 1);
    var first = titleDate.getDay();
    var total = new Date(calendarYear, calendarMonth + 1, 0).getDate();
    var i, day, cell, button, today;
    calendarMonthTitle.textContent = titleDate.toLocaleDateString(undefined, { month: "long", year: "numeric" });
    calendarDays.innerHTML = "";
    for (i = 0; i < first; i++) {
      cell = document.createElement("div");
      cell.className = "empty";
      calendarDays.appendChild(cell);
    }
    today = new Date();
    for (day = 1; day <= total; day++) {
      button = document.createElement("button");
      button.type = "button";
      button.appendChild(document.createTextNode(String(day)));
      if (currentDate.getFullYear() === calendarYear && currentDate.getMonth() === calendarMonth && currentDate.getDate() === day) button.className += " selected-day";
      if (today.getFullYear() === calendarYear && today.getMonth() === calendarMonth && today.getDate() === day) button.className += " today-day";
      (function (chosenDay) {
        button.onclick = function () {
          currentDate = new Date(selectedYear, calendarMonth, chosenDay);
          renderRecord();
          renderCalendar();
          updateButtons();
          closeCalendar();
        };
      }(day));
      calendarDays.appendChild(button);
    }
  }
  function openCalendar() {
    calendarPanel.hidden = false;
    calendarBtn.setAttribute("aria-expanded", "true");
    calendarYear = selectedYear;
    calendarMonth = currentDate.getMonth();
    renderCalendar();
  }
  function closeCalendar() {
    calendarPanel.hidden = true;
    calendarBtn.setAttribute("aria-expanded", "false");
  }
  function changeCalendarMonth(amount) {
    var next = calendarMonth + amount;
    if (next < 0 || next > 11) return;
    calendarMonth = next;
    renderCalendar();
  }
  function applyFont() {
    var size;
    if (fontScale < 80) fontScale = 80;
    if (fontScale > 140) fontScale = 140;
    size = 18 * fontScale / 100;
    var lines = contentEl.getElementsByTagName("div");
    var i;
    for (i = 0; i < lines.length; i++) {
      if ((" " + lines[i].className + " ").indexOf(" txt-line ") >= 0) lines[i].style.fontSize = size + "px";
    }
    fontSizeLabel.textContent = fontScale + "%";
    storageSet(KEY_FONT, String(fontScale));
  }
  function changeLanguage() {
    selectedLanguage = languageSelect.value;
    storageSet(KEY_LANGUAGE, selectedLanguage);
    populateYear(selectedYear);
    currentDate = todayInYear(selectedYear);
    loadSelectedFile();
  }
  function changeYear() {
    var year = parseInt(yearSelect.value, 10);
    if (!year) return;
    selectedYear = year;
    currentDate = todayInYear(selectedYear);
    storageSet(KEY_YEAR, String(selectedYear));
    loadSelectedFile();
  }
  function offlineDownload() {
    if (!selectedYear) return;
    offlineStatus.textContent = "Saving the selected Watchword file for offline reading...";
    var name = findFile(selectedLanguage, selectedYear);
    if (!name) { offlineStatus.textContent = "No file is available."; return; }
    requestText(DATA_FOLDER + encodeURIComponent(name) + "?v=" + new Date().getTime(), function (err, text) {
      if (err) {
        offlineStatus.textContent = "Download failed. Please check your connection.";
        return;
      }
      storageSet("moravianData:" + selectedYear + ":" + selectedLanguage, text);
      offlineStatus.textContent = "Saved " + selectedYear + " " + selectedLanguage + " for offline reading on this browser.";
    });
  }

  languageSelect.onchange = changeLanguage;
  yearSelect.onchange = changeYear;
  previousBtn.onclick = function () { moveDay(-1); };
  nextBtn.onclick = function () { moveDay(1); };
  todayBtn.onclick = goToday;
  calendarBtn.onclick = function () {
    if (calendarPanel.hidden) openCalendar(); else closeCalendar();
  };
  calendarPrevMonth.onclick = function () { changeCalendarMonth(-1); };
  calendarNextMonth.onclick = function () { changeCalendarMonth(1); };
  calendarTodayBtn.onclick = function () { goToday(); closeCalendar(); };
  fontDownBtn.onclick = function () { fontScale -= 10; applyFont(); };
  fontUpBtn.onclick = function () { fontScale += 10; applyFont(); };
  if (offlineBtn) offlineBtn.onclick = offlineDownload;

  if (installBtn) {
    var ua = navigator.userAgent || "";
    var isIOS = /iPad|iPhone|iPod/.test(ua);
    installBtn.onclick = function () {
      var help = document.getElementById("installHelp");
      if (!help) return;
      if (isIOS) help.textContent = "iPad / iPhone: in Safari, tap Share, then choose Add to Home Screen. Older iOS versions may not support offline app features.";
      else help.textContent = "Open your browser menu and choose Add to Home Screen or Install App, if available.";
      help.hidden = false;
    };
  }

  var savedFont = parseInt(storageGet(KEY_FONT), 10);
  if (savedFont) fontScale = savedFont;
  applyFont();

  setStatus("Loading Watchword files...");
  loadFileList(function (err) {
    if (err) {
      showError("Could not load the Watchword file list. Please check your internet connection.");
      setStatus("Could not load Watchword files.");
      return;
    }
    populateLanguage();
    populateYear(parseInt(storageGet(KEY_YEAR), 10));
    if (!selectedLanguage || !selectedYear) {
      showError("No Watchword language or year is available.");
      setStatus("No Watchword files found.");
      return;
    }
    currentDate = todayInYear(selectedYear);
    calendarYear = selectedYear;
    calendarMonth = currentDate.getMonth();
    loadSelectedFile();
  });
}());
