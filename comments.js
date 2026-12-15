
/* Moravian Daily Watchwords — independent, additive comment module.
   Does not alter app.js or the Watchword rendering logic. */
(function () {
  "use strict";

  var config = window.MORAVIAN_COMMENTS_CONFIG || {};
  var endpoint = String(config.endpoint || "").trim();
  var root = document.getElementById("watchwordContent");
  if (!root) return;

  var widget = null;
  var toggleButton = null;
  var observer = null;
  var responseFrame = null;
  var pendingSubmission = null;

  function getClientId() {
    var key = "moravianCommentsClientId";
    try {
      var value = localStorage.getItem(key);
      if (!value) {
        value = (window.crypto && crypto.randomUUID)
          ? crypto.randomUUID()
          : "mw-" + Date.now().toString(36) + "-" +
            Math.random().toString(36).slice(2);
        localStorage.setItem(key, value);
      }
      return value;
    } catch (e) {
      return "session-" + Date.now().toString(36);
    }
  }

  function el(tag, attrs, text) {
    var node = document.createElement(tag);

    Object.keys(attrs || {}).forEach(function (key) {
      if (key === "className") node.className = attrs[key];
      else node.setAttribute(key, attrs[key]);
    });

    if (text !== undefined) node.textContent = text;
    return node;
  }

  function setStatus(message, kind) {
    var status = widget &&
      widget.querySelector(".mw-comment-status");

    if (!status) return;

    status.textContent = message;
    status.setAttribute("data-kind", kind || "");
  }

  function selectedCategory() {
    var checked = widget.querySelector(
      'input[name="mw-category"]:checked'
    );
    return checked ? checked.value : "daily";
  }

  function ensureResponseFrame() {
    if (responseFrame) return responseFrame;

    responseFrame = el("iframe", {
      name: "mw-comment-response-frame",
      title: "Comment submission response",
      "aria-hidden": "true"
    });

    responseFrame.style.display = "none";
    responseFrame.setAttribute("tabindex", "-1");
    document.body.appendChild(responseFrame);

    window.addEventListener("message", function (event) {
      if (!responseFrame ||
          event.source !== responseFrame.contentWindow) return;

      var data = event.data;

      if (!data ||
          data.type !== "mw-comment-response" ||
          !pendingSubmission) return;

      var pending = pendingSubmission;
      pendingSubmission = null;

      if (data.payload && data.payload.ok) {
        pending.message.value = "";
        pending.verse.value = "";

        setStatus(
          "Thank you. Your message has been submitted for review.",
          "success"
        );

      } else if (data.payload && data.payload.blocked) {

        var messages = {
          daily:
            "You have already submitted a comment on today's Watchword. Please try again after midnight IST.",

          verse:
            "You have already commented on this Bible verse. Please try again after 24 hours.",

          general:
            "Please wait 5 minutes before submitting another general comment."
        };

        setStatus(
          messages[data.payload.reason] ||
          "Your comment cannot be submitted yet. Please try again later.",
          "error"
        );

      } else {
        setStatus(
          "We could not submit your comment. Please check your connection and try again.",
          "error"
        );
      }

      pending.submit.disabled = false;
      pending.submit.textContent = "Send Comment";

      if (widget) {
        widget._formStartedAt = Date.now();
      }

      if (pending.hiddenForm &&
          pending.hiddenForm.parentNode) {
        pending.hiddenForm.remove();
      }
    });

    return responseFrame;
  }

  function sendThroughHiddenFrame(
    payload,
    submit,
    message,
    verse
  ) {
    var frame = ensureResponseFrame();

    if (pendingSubmission) {
      setStatus(
        "A submission is already being processed. Please wait.",
        "error"
      );
      return;
    }

    var hiddenForm = el("form", {
      method: "POST",
      action: endpoint,
      target: frame.name,
      enctype: "application/x-www-form-urlencoded"
    });

    hiddenForm.style.display = "none";

    Object.keys(payload).forEach(function (key) {
      hiddenForm.appendChild(el("input", {
        type: "hidden",
        name: key,
        value: String(payload[key])
      }));
    });

    pendingSubmission = {
      submit: submit,
      message: message,
      verse: verse,
      hiddenForm: hiddenForm
    };

    document.body.appendChild(hiddenForm);
    hiddenForm.submit();
  }

  function createWidget() {
    var box = el("section", {
      id: "mw-comments",
      "aria-labelledby": "mw-comments-heading"
    });

    box.appendChild(el(
      "h2",
      {
        id: "mw-comments-heading",
        className: "mw-comments-title"
      },
      "Share Your Thoughts"
    ));

    box.appendChild(el(
      "p",
      { className: "mw-comments-intro" },
      "You are welcome to comment on today's Watchword, reflect on a Bible verse, or leave a general message."
    ));

    var form = el("form", {
      className: "mw-comment-form",
      novalidate: "novalidate"
    });

    var choices = el("div", {
      className: "mw-comment-options",
      role: "group",
      "aria-label": "Comment type"
    });

    [
      ["daily", "Comment on today's Watchword"],
      ["verse", "Comment on a specific Bible verse"],
      ["general", "General comment or feedback"]
    ].forEach(function (item, index) {
      var label = el("label", {
        className: "mw-comment-option"
      });

      var radio = el("input", {
        type: "radio",
        name: "mw-category",
        value: item[0]
      });

      if (index === 0) radio.checked = true;

      label.appendChild(radio);
      label.appendChild(el("span", {}, item[1]));
      choices.appendChild(label);
    });

    form.appendChild(choices);

    var verseWrap = el("div", {});
    verseWrap.hidden = true;

    var verseLabel = el(
      "label",
      {
        className: "mw-field-label",
        for: "mw-comment-verse"
      },
      "Bible reference"
    );

    var verse = el("input", {
      id: "mw-comment-verse",
      type: "text",
      maxlength: "80",
      placeholder: "e.g. John 3:16"
    });

    verseWrap.appendChild(verseLabel);
    verseWrap.appendChild(verse);
    form.appendChild(verseWrap);

    var messageLabel = el(
      "label",
      {
        className: "mw-field-label",
        for: "mw-comment-message"
      },
      "Your message"
    );

    var message = el("textarea", {
      id: "mw-comment-message",
      maxlength: "1500",
      required: "required",
      placeholder: "Write your thoughts or comment here..."
    });

    form.appendChild(messageLabel);
    form.appendChild(message);

    var hpWrap = el("div", {
      className: "mw-hp-wrap",
      "aria-hidden": "true"
    });

    hpWrap.appendChild(el(
      "label",
      { for: "mw-website" },
      "Leave this field empty"
    ));

    hpWrap.appendChild(el("input", {
      id: "mw-website",
      name: "website",
      type: "text",
      tabindex: "-1",
      autocomplete: "off"
    }));

    form.appendChild(hpWrap);

    var submit = el(
      "button",
      {
        type: "submit",
        className: "mw-comment-submit"
      },
      "Send Comment"
    );

    form.appendChild(submit);

    form.appendChild(el(
      "p",
      {
        className: "mw-comment-status",
        role: "status",
        "aria-live": "polite"
      }
    ));

    form.appendChild(el(
      "p",
      { className: "mw-comment-privacy" },
      "No name, email address or account is required. Comments are sent privately to the site administrator for review and are not published automatically."
    ));

    box.appendChild(form);

    form.addEventListener("change", function (event) {
      if (event.target &&
          event.target.name === "mw-category") {
        verseWrap.hidden =
          selectedCategory() !== "verse";
      }
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      submitComment(
        form,
        submit,
        message,
        verse,
        verseWrap,
        hpWrap
      );
    });

    box._formStartedAt = Date.now();

    return box;
  }

  function submitComment(
    form,
    submit,
    message,
    verse,
    verseWrap,
    hpWrap
  ) {
    var text = String(message.value || "").trim();
    var category = selectedCategory();
    var reference = String(verse.value || "").trim();

    var entry = root.querySelector(".entry");

    var readingDate = entry
      ? (entry.getAttribute("data-reading-date") || "")
      : "";

    var language = document.getElementById("language");

    var languageName =
      language && language.options[language.selectedIndex]
        ? language.options[language.selectedIndex].text
        : "";

    if (!endpoint ||
        endpoint.indexOf(
          "YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL"
        ) !== -1) {
      setStatus(
        "The comment service has not been connected yet. Please try again later.",
        "error"
      );
      return;
    }

    if (!text) {
      setStatus(
        "Please write a message before sending.",
        "error"
      );
      message.focus();
      return;
    }

    if (text.length > 1500) {
      setStatus(
        "Please keep your message under 1,500 characters.",
        "error"
      );
      return;
    }

    if (category === "verse" && !reference) {
      setStatus(
        "Please enter the Bible reference.",
        "error"
      );
      verse.focus();
      return;
    }

    if (hpWrap.querySelector("input").value) {
      setStatus(
        "Your submission could not be accepted.",
        "error"
      );
      return;
    }

    var startedAt =
      widget && widget._formStartedAt
        ? widget._formStartedAt
        : Date.now();

    var payload = {
      category: category,
      verse: category === "verse" ? reference : "",
      message: text,
      readingDate: category === "daily" ? readingDate : "",
      language: languageName,
      clientId: getClientId(),
      startedAt: String(startedAt),
      website: ""
    };

    submit.disabled = true;
    submit.textContent = "Sending…";

    setStatus(
      "Sending your message securely…",
      ""
    );

    sendThroughHiddenFrame(
      payload,
      submit,
      message,
      verse
    );
  }

  function syncWidget() {
    var entry = root.querySelector(".entry");

    if (!entry) {
      if (toggleButton && toggleButton.parentNode) {
        toggleButton.remove();
      }

      if (widget && widget.parentNode) {
        widget.remove();
      }

      toggleButton = null;
      widget = null;
      return;
    }

    if (!widget) {
      widget = createWidget();
      widget.hidden = true;
    }

    if (!toggleButton) {
      toggleButton = el("button", {
        type: "button",
        id: "mw-comment-toggle",
        "aria-expanded": "false"
      }, "💬 Comment");

      toggleButton.addEventListener("click", function () {
        widget.hidden = !widget.hidden;

        toggleButton.textContent =
          widget.hidden
            ? "💬 Comment"
            : "Close Comments";

        toggleButton.setAttribute(
          "aria-expanded",
          String(!widget.hidden)
        );
      });
    }

    if (toggleButton.parentNode !== root ||
        toggleButton.previousElementSibling !== entry) {
      entry.insertAdjacentElement(
        "afterend",
        toggleButton
      );
    }

    if (widget.parentNode !== root ||
        widget.previousElementSibling !== toggleButton) {
      toggleButton.insertAdjacentElement(
        "afterend",
        widget
      );
    }
  }

  if (window.MutationObserver) {
    observer = new MutationObserver(syncWidget);

    observer.observe(root, {
      childList: true,
      subtree: false
    });
  }

  syncWidget();
}());
