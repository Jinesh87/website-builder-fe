/*
 * Voice messages for the website chatbot widget (chat-widget.js). Served in front of it as part of
 * /_wb/chat.js, and imported before it by the dashboard preview.
 *
 * Exposes window.WbChatVoice = { CSS, supported(), attach(options) }. The visitor taps the mic, speaks
 * (up to MAX_SECONDS), and the server turns the recording into text that lands in the message box, so
 * they can check it before sending. Plain JS, no dependencies.
 */
(function () {
  "use strict";
  if (typeof window === "undefined" || window.WbChatVoice) return;

  var MAX_SECONDS = 240;
  /** In the last seconds the bar says when the recording will stop by itself. */
  var WARN_SECONDS = 15;
  var MIN_MS = 700;
  var TYPES = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"];

  var ICONS = {
    mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
    stop: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="7" y="7" width="10" height="10" rx="2"/></svg>',
  };

  var CSS = [
    ".mic{border:1px solid #d1d5db;width:40px;height:40px;border-radius:12px;background:#fff;color:#4b5563;display:flex;align-items:center;justify-content:center;padding:0;flex:none}",
    ".mic:hover{color:var(--p);border-color:var(--p)}",
    ".mic:disabled{opacity:.45;cursor:default}",
    ".mic svg{width:20px;height:20px}",
    ".mic.on{background:#dc2626;border-color:#dc2626;color:#fff}",
    ".mic:focus-visible{outline:3px solid color-mix(in srgb,var(--p) 45%,transparent);outline-offset:2px}",
    ".recbar{flex:1;min-width:0;display:flex;align-items:center;gap:8px;min-height:40px;padding:0 4px 0 12px;border:1px solid #fecaca;border-radius:12px;background:#fef2f2;color:#991b1b;font-size:13px}",
    ".recbar[hidden]{display:none}",
    ".recbar .rdot{width:9px;height:9px;border-radius:50%;background:#dc2626;animation:wbc-pulse 1s infinite ease-in-out;flex:none}",
    ".recbar .rtime{font-variant-numeric:tabular-nums;font-weight:600}",
    ".recbar .rlabel{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
    ".recbar .rcancel{border:0;background:transparent;color:inherit;text-decoration:underline;padding:6px 8px;font-size:13px}",
    ".recbar.work{border-color:#e5e7eb;background:#f8fafc;color:#4b5563}",
    ".recbar.work .rdot{background:var(--p)}",
    "form.rec textarea{display:none}",
    "@keyframes wbc-pulse{0%,100%{opacity:1}50%{opacity:.3}}",
    "@media (prefers-reduced-motion:reduce){.recbar .rdot{animation:none}}",
  ].join("\n");

  function supported() {
    return Boolean(
      window.MediaRecorder && navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.FormData && window.fetch,
    );
  }

  function recordingType() {
    if (!window.MediaRecorder.isTypeSupported) return "";
    for (var i = 0; i < TYPES.length; i++) if (window.MediaRecorder.isTypeSupported(TYPES[i])) return TYPES[i];
    return "";
  }

  function fileName(type) {
    if (/mp4/.test(type)) return "voice.mp4";
    if (/ogg/.test(type)) return "voice.ogg";
    return "voice.webm";
  }

  function clock(seconds) {
    return Math.floor(seconds / 60) + ":" + ("0" + (seconds % 60)).slice(-2);
  }

  /**
   * options: { form, input (textarea, hidden while recording), before (node the mic goes in front of),
   *            credentials?, onText(text), onError(message), onBusy(busy) }
   * Returns { setUrl(url | ""), busy() }; no url = no mic button.
   */
  function attach(options) {
    var url = "";
    var button = document.createElement("button");
    button.type = "button";
    button.className = "mic";
    var bar = document.createElement("div");
    bar.className = "recbar";
    bar.hidden = true;
    bar.setAttribute("role", "status");
    bar.innerHTML = '<span class="rdot"></span><span class="rtime"></span><span class="rlabel"></span>';
    var time = bar.querySelector(".rtime");
    var label = bar.querySelector(".rlabel");
    var cancelButton = document.createElement("button");
    cancelButton.type = "button";
    cancelButton.className = "rcancel";
    cancelButton.textContent = "Cancel";
    bar.appendChild(cancelButton);
    options.form.insertBefore(bar, options.input);
    options.form.insertBefore(button, options.before);

    var mode = "idle"; // idle | asking | recording | working
    var recorder = null;
    var stream = null;
    var chunks = [];
    var startedAt = 0;
    var timer = 0;
    var cancelled = false;

    function show(next) {
      mode = next;
      var active = next !== "idle";
      options.form.classList.toggle("rec", active);
      bar.hidden = !active;
      bar.classList.toggle("work", next === "working");
      button.classList.toggle("on", next === "recording");
      button.innerHTML = next === "recording" ? ICONS.stop : ICONS.mic;
      button.setAttribute("aria-label", next === "recording" ? "Stop and use this voice message" : "Record a voice message");
      button.disabled = next === "working" || next === "asking";
      cancelButton.hidden = next === "working";
      if (next === "recording") label.textContent = "Listening…";
      if (next === "working") {
        time.textContent = "";
        label.textContent = "Turning your voice into text…";
      }
      if (next === "asking") {
        time.textContent = "";
        label.textContent = "Allow the microphone to start…";
      }
      options.onBusy(active);
    }

    function release() {
      clearInterval(timer);
      timer = 0;
      if (stream) stream.getTracks().forEach(function (track) { track.stop(); });
      stream = null;
      recorder = null;
    }

    function tick() {
      var seconds = Math.min(MAX_SECONDS, Math.floor((Date.now() - startedAt) / 1000));
      time.textContent = clock(seconds);
      var left = MAX_SECONDS - seconds;
      label.textContent = left <= WARN_SECONDS ? "Stops in " + left + "s" : "Listening…";
      if (Date.now() - startedAt >= MAX_SECONDS * 1000) stop();
    }

    function start() {
      cancelled = false;
      show("asking");
      navigator.mediaDevices
        .getUserMedia({ audio: true })
        .then(function (media) {
          if (cancelled) {
            media.getTracks().forEach(function (track) { track.stop(); });
            return;
          }
          stream = media;
          var type = recordingType();
          recorder = type ? new window.MediaRecorder(media, { mimeType: type }) : new window.MediaRecorder(media);
          chunks = [];
          recorder.ondataavailable = function (event) {
            if (event.data && event.data.size) chunks.push(event.data);
          };
          recorder.onstop = function () {
            var mimeType = (recorder && recorder.mimeType) || type || "audio/webm";
            var tooShort = Date.now() - startedAt < MIN_MS;
            release();
            if (cancelled) return show("idle");
            if (tooShort || !chunks.length) {
              show("idle");
              return options.onError("That was too short. Tap the mic and speak your message.");
            }
            upload(new Blob(chunks, { type: mimeType.split(";")[0] }), mimeType);
          };
          startedAt = Date.now();
          recorder.start();
          show("recording");
          tick();
          timer = setInterval(tick, 250);
        })
        .catch(function (error) {
          release();
          show("idle");
          var denied = error && (error.name === "NotAllowedError" || error.name === "SecurityError");
          options.onError(denied ? "Allow microphone access in your browser to send a voice message." : "We couldn't start your microphone.");
        });
    }

    function stop() {
      if (recorder && recorder.state !== "inactive") recorder.stop();
    }

    function cancel() {
      cancelled = true;
      if (recorder && recorder.state !== "inactive") recorder.stop();
      else {
        release();
        show("idle");
      }
    }

    function upload(blob, mimeType) {
      show("working");
      var body = new FormData();
      body.append("file", blob, fileName(mimeType));
      fetch(url, { method: "POST", body: body, credentials: options.credentials || "same-origin" })
        .then(function (response) {
          return response
            .json()
            .catch(function () { return {}; })
            .then(function (data) {
              // Show the message box again first, so it can grow to fit the text.
              show("idle");
              if (response.ok && data && typeof data.text === "string" && data.text) return options.onText(data.text);
              var message = data && data.error && data.error.message;
              options.onError(
                response.status === 429 && !message ? "You're sending voice messages too fast. Please wait a moment." : message || "We couldn't turn that into text. Please try again or type your message.",
              );
            });
        })
        .catch(function () {
          show("idle");
          options.onError("We couldn't send your voice message. Check your connection and try again.");
        });
    }

    button.addEventListener("click", function () {
      if (mode === "idle") start();
      else if (mode === "recording") stop();
    });
    cancelButton.addEventListener("click", cancel);

    show("idle");
    return {
      setUrl: function (next) {
        url = next || "";
        var visible = Boolean(url) && supported();
        button.style.display = visible ? "" : "none";
        if (!visible && mode !== "idle") cancel();
      },
      busy: function () {
        return mode !== "idle";
      },
    };
  }

  window.WbChatVoice = { CSS: CSS, supported: supported, attach: attach };
})();
