/*
 * Website chatbot widget. Live sites load it as /_wb/chat.js next to a
 * <script type="application/json" id="wb-chat-config"> the API writes when the owner has the chatbot on;
 * the dashboard imports the same file for its live preview and test chat.
 *
 * Exposes window.WbChat = { mount(config, options), renderMarkdown(text, basePath) }.
 * Voice messages come from chat-voice.js (window.WbChatVoice) when it is loaded first.
 * Plain JS in a Shadow DOM so the site's CSS can't reach it. No dependencies.
 */
(function () {
  "use strict";
  if (typeof window === "undefined" || window.WbChat) return;

  var IDLE_MS = 30 * 60 * 1000;
  var MAX_CHARS = 4000;

  var ICONS = {
    chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>',
    send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  };

  var CSS = [
    ":host{all:initial}",
    ".wbc{--p:#2563eb;--pt:#fff;position:fixed;bottom:20px;right:20px;z-index:2147483000;font:14px/1.5 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;color:#111827;display:flex;flex-direction:column;align-items:flex-end;gap:12px}",
    ".wbc[data-pos=left],.wbc[data-pos=middle-left]{right:auto;left:20px;align-items:flex-start}",
    /* middle: halfway down the edge; the open panel is centred on the same spot */
    ".wbc[data-pos^=middle]{bottom:auto;top:50%;transform:translateY(-50%)}",
    ".wbc.inline{position:absolute}",
    ".wbc *{box-sizing:border-box}",
    "button{font:inherit;cursor:pointer}",
    /* launcher */
    ".launcher{border:0;background:var(--p);color:var(--pt);display:flex;align-items:center;gap:10px;box-shadow:0 8px 24px rgba(15,23,42,.22);transition:transform .15s ease}",
    ".launcher:hover{transform:translateY(-2px)}",
    ".launcher:focus-visible,.close:focus-visible,.send:focus-visible,.chip:focus-visible{outline:3px solid color-mix(in srgb,var(--p) 45%,transparent);outline-offset:2px}",
    ".launcher svg{width:26px;height:26px;flex:none}",
    ".launcher img{width:100%;height:100%;object-fit:cover;border-radius:inherit}",
    ".l-bubble{width:60px;height:60px;border-radius:50%;justify-content:center;padding:0;overflow:hidden}",
    ".l-pill{height:52px;border-radius:999px;padding:0 22px 0 16px;font-weight:600}",
    ".l-pill svg{width:22px;height:22px}",
    ".l-bar{border-radius:16px;padding:10px 18px 10px 10px;text-align:left;max-width:280px}",
    ".l-bar .ico{width:40px;height:40px;border-radius:50%;background:rgba(255,255,255,.18);display:flex;align-items:center;justify-content:center;overflow:hidden;flex:none}",
    ".l-bar .ico svg{width:22px;height:22px}",
    ".l-bar b{display:block;font-size:15px;line-height:1.25}",
    ".l-bar small{display:block;font-size:12px;opacity:.85}",
    ".l-minimal{width:52px;height:52px;border-radius:50%;justify-content:center;padding:0;background:#fff;color:var(--p);border:2px solid var(--p);box-shadow:0 4px 14px rgba(15,23,42,.14);overflow:hidden}",
    ".l-minimal svg{width:24px;height:24px}",
    ".open .launcher{display:none}",
    /* panel */
    ".panel{width:370px;max-width:calc(100vw - 32px);height:560px;max-height:calc(100vh - 100px);background:#fff;border-radius:18px;box-shadow:0 18px 50px rgba(15,23,42,.28);display:none;flex-direction:column;overflow:hidden;border:1px solid rgba(15,23,42,.08)}",
    ".open .panel{display:flex;animation:wbc-in .18s ease-out}",
    ".inline .panel{max-height:calc(100% - 24px)}",
    "@keyframes wbc-in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}",
    "header{background:var(--p);color:var(--pt);display:flex;align-items:center;gap:12px;padding:14px 14px 14px 16px}",
    ".av{width:38px;height:38px;border-radius:50%;background:rgba(255,255,255,.2);display:flex;align-items:center;justify-content:center;overflow:hidden;flex:none}",
    ".av img{width:100%;height:100%;object-fit:cover}",
    ".av svg{width:20px;height:20px}",
    ".who{flex:1;min-width:0}",
    ".who b{display:block;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
    ".who small{display:block;font-size:12px;opacity:.85;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
    ".close{border:0;background:transparent;color:inherit;width:34px;height:34px;border-radius:50%;display:flex;align-items:center;justify-content:center;padding:0}",
    ".close:hover{background:rgba(255,255,255,.18)}",
    ".close svg{width:20px;height:20px}",
    ".log{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:10px;background:#f8fafc}",
    ".msg{max-width:85%;padding:9px 13px;border-radius:16px;word-wrap:break-word;overflow-wrap:anywhere}",
    ".msg p{margin:0}.msg p+p,.msg p+ul,.msg ul+p,.msg p+ol,.msg ol+p{margin-top:6px}",
    ".msg ul,.msg ol{margin:0;padding-left:18px}",
    ".msg a{color:inherit;text-decoration:underline}",
    ".bot{align-self:flex-start;background:#fff;border:1px solid #e5e7eb;border-bottom-left-radius:4px}",
    ".bot a{color:var(--p)}",
    ".me{align-self:flex-end;background:var(--p);color:var(--pt);border-bottom-right-radius:4px;white-space:pre-wrap}",
    ".err{align-self:flex-start;background:#fef2f2;color:#991b1b;border:1px solid #fecaca}",
    ".dots{display:inline-flex;gap:4px;padding:4px 0}",
    ".dots i{width:7px;height:7px;border-radius:50%;background:#9ca3af;animation:wbc-dot 1.2s infinite ease-in-out}",
    ".dots i:nth-child(2){animation-delay:.15s}.dots i:nth-child(3){animation-delay:.3s}",
    "@keyframes wbc-dot{0%,80%,100%{opacity:.3;transform:translateY(0)}40%{opacity:1;transform:translateY(-3px)}}",
    ".chips{display:flex;flex-wrap:wrap;gap:6px;padding:0 16px 10px;background:#f8fafc}",
    ".chips:empty{display:none}",
    ".chip{border:1px solid color-mix(in srgb,var(--p) 40%,#e5e7eb);background:#fff;color:var(--p);border-radius:999px;padding:6px 12px;font-size:13px;text-align:left}",
    ".chip:hover{background:color-mix(in srgb,var(--p) 8%,#fff)}",
    "form{display:flex;align-items:flex-end;gap:8px;padding:10px 12px;border-top:1px solid #e5e7eb;background:#fff;margin:0}",
    "textarea{flex:1;resize:none;border:1px solid #d1d5db;border-radius:12px;padding:9px 12px;font:inherit;color:inherit;max-height:110px;min-height:40px;outline:none;background:#fff}",
    "textarea:focus{border-color:var(--p);box-shadow:0 0 0 3px color-mix(in srgb,var(--p) 18%,transparent)}",
    ".send{border:0;width:40px;height:40px;border-radius:12px;background:var(--p);color:var(--pt);display:flex;align-items:center;justify-content:center;padding:0;flex:none}",
    ".send:disabled{opacity:.45;cursor:default}",
    ".send svg{width:20px;height:20px}",
    "@media (max-width:480px){.wbc:not(.inline).open{inset:0;align-items:stretch;transform:none}.wbc:not(.inline) .panel{width:100%;max-width:none;height:100%;max-height:none;border-radius:0}}",
    "@media (max-width:640px){.wbc.hide-mobile:not(.inline){display:none}}",
    "@media (prefers-reduced-motion:reduce){.launcher,.open .panel,.dots i{animation:none;transition:none}}",
  ].join("\n");

  /* ---------- helpers ---------- */

  /** The widget sits above everything, so step aside while the site's own menu drawer is open. */
  function hideUnderSiteMenu() {
    if (document.querySelector("style[data-wb-chat-menu]")) return;
    var style = document.createElement("style");
    style.setAttribute("data-wb-chat-menu", "");
    style.textContent = "body:has([data-wb-menu]:not([hidden])) [data-wb-chat]{display:none}";
    document.head.appendChild(style);
  }

  function escapeHtml(text) {
    return String(text).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  /** Readable text colour (#fff or near-black) on a #rrggbb background. */
  function contrastText(hex) {
    var match = /^#([0-9a-f]{6})$/i.exec(hex || "");
    if (!match) return "#fff";
    var value = parseInt(match[1], 16);
    var channel = function (shift) {
      var c = ((value >> shift) & 255) / 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    };
    var luminance = 0.2126 * channel(16) + 0.7152 * channel(8) + 0.0722 * channel(0);
    return luminance > 0.5 ? "#111827" : "#fff";
  }

  function safeHref(url, basePath) {
    var clean = String(url).trim();
    if (/^(https?:|mailto:|tel:)/i.test(clean)) return clean;
    if (clean.charAt(0) === "/" && clean.charAt(1) !== "/") return (basePath || "") + clean;
    return null;
  }

  function link(href, label) {
    var external = /^https?:/i.test(href);
    return (
      '<a href="' + escapeHtml(href) + '"' + (external ? ' target="_blank" rel="noopener noreferrer"' : "") + ">" + label + "</a>"
    );
  }

  /** **bold**, [text](url) and bare links inside one line; everything else is escaped. */
  function inline(text, basePath) {
    var pattern = /\[([^\]\n]+)\]\(([^)\s]+)\)|\*\*([^*\n]+)\*\*|(https?:\/\/[^\s<]+[^\s<.,;:!?)\]])/g;
    var out = "";
    var last = 0;
    var match;
    while ((match = pattern.exec(text))) {
      out += escapeHtml(text.slice(last, match.index));
      if (match[1] !== undefined) {
        var href = safeHref(match[2], basePath);
        out += href ? link(href, escapeHtml(match[1])) : escapeHtml(match[1]);
      } else if (match[3] !== undefined) {
        out += "<strong>" + escapeHtml(match[3]) + "</strong>";
      } else {
        out += link(match[4], escapeHtml(match[4]));
      }
      last = pattern.lastIndex;
    }
    return out + escapeHtml(text.slice(last));
  }

  /** The small Markdown subset the assistant is told to use: paragraphs, lists, bold and links. */
  function renderMarkdown(text, basePath) {
    var lines = String(text || "").replace(/\r/g, "").split("\n");
    var html = "";
    var paragraph = [];
    var list = null;
    function flushParagraph() {
      if (paragraph.length) html += "<p>" + paragraph.join("<br>") + "</p>";
      paragraph = [];
    }
    function flushList() {
      if (list) html += "<" + list.tag + ">" + list.items.join("") + "</" + list.tag + ">";
      list = null;
    }
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i];
      var bullet = /^\s*[-*•]\s+(.*)$/.exec(line);
      var numbered = /^\s*\d+[.)]\s+(.*)$/.exec(line);
      if (bullet || numbered) {
        flushParagraph();
        var tag = bullet ? "ul" : "ol";
        if (!list || list.tag !== tag) {
          flushList();
          list = { tag: tag, items: [] };
        }
        list.items.push("<li>" + inline((bullet || numbered)[1], basePath) + "</li>");
      } else if (!line.trim()) {
        flushParagraph();
        flushList();
      } else {
        flushList();
        paragraph.push(inline(line, basePath));
      }
    }
    flushParagraph();
    flushList();
    return html;
  }

  function readSaved(key) {
    try {
      var saved = JSON.parse(window.localStorage.getItem(key) || "null");
      if (saved && typeof saved.token === "string" && Date.now() - saved.at < IDLE_MS) return saved.token;
    } catch {
      /* storage blocked */
    }
    return null;
  }

  function writeSaved(key, token) {
    try {
      if (token) window.localStorage.setItem(key, JSON.stringify({ token: token, at: Date.now() }));
      else window.localStorage.removeItem(key);
    } catch {
      /* storage blocked */
    }
  }

  function el(tag, className, html) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (html !== undefined) node.innerHTML = html;
    return node;
  }

  function avatarHtml(url) {
    return url ? '<img alt="" src="' + escapeHtml(url) + '">' : ICONS.chat;
  }

  /* ---------- widget ---------- */

  /**
   * config:  { botName, welcomeMessage, appearance, basePath, messageUrl, historyUrl, voiceUrl?, storageKey }
   * options: { container?: HTMLElement (preview inside an element instead of the page corner),
   *            credentials?: RequestCredentials, open?: boolean }
   */
  function mount(config, options) {
    options = options || {};
    var host = document.createElement("div");
    host.setAttribute("data-wb-chat", "");
    var root = host.attachShadow ? host.attachShadow({ mode: "open" }) : host;
    root.appendChild(el("style", "", CSS));
    var Voice = window.WbChatVoice;
    if (Voice) root.appendChild(el("style", "", Voice.CSS));

    var wrap = el("div", "wbc");
    var panel = el("div", "panel");
    panel.setAttribute("role", "dialog");
    var header = el("header");
    var avatar = el("div", "av");
    var who = el("div", "who");
    var closeButton = el("button", "close", ICONS.close);
    closeButton.type = "button";
    closeButton.setAttribute("aria-label", "Close chat");
    header.append(avatar, who, closeButton);
    var log = el("div", "log");
    log.setAttribute("aria-live", "polite");
    var chips = el("div", "chips");
    var form = el("form");
    var input = el("textarea");
    input.rows = 1;
    input.maxLength = MAX_CHARS;
    input.placeholder = "Type your message…";
    input.setAttribute("aria-label", "Your message");
    var sendButton = el("button", "send", ICONS.send);
    sendButton.type = "submit";
    sendButton.setAttribute("aria-label", "Send");
    form.append(input, sendButton);
    var voice = Voice
      ? Voice.attach({
          form: form,
          input: input,
          before: sendButton,
          credentials: options.credentials,
          onText: function (text) {
            input.value = input.value.trim() ? input.value.trim() + " " + text : text;
            input.value = input.value.slice(0, MAX_CHARS);
            resize();
            input.focus({ preventScroll: Boolean(options.container) });
          },
          onError: function (message) {
            addBubble("err").textContent = message;
          },
          onBusy: function (busy) {
            sendButton.disabled = busy || Boolean(state && state.busy);
          },
        })
      : null;
    panel.append(header, log, chips, form);
    var launcher = el("button", "launcher");
    launcher.type = "button";
    wrap.append(panel, launcher);
    root.appendChild(wrap);
    (options.container || document.body).appendChild(host);
    hideUnderSiteMenu();

    var state = { open: false, loaded: false, busy: false, userSent: false, token: readSaved(config.storageKey) };
    var welcomeNode = null;

    function apply() {
      var look = config.appearance || {};
      wrap.style.setProperty("--p", look.primaryColor || "#2563eb");
      wrap.style.setProperty("--pt", contrastText(look.primaryColor));
      var positions = ["right", "left", "middle-right", "middle-left"];
      wrap.setAttribute("data-pos", positions.indexOf(look.position) >= 0 ? look.position : "right");
      wrap.classList.toggle("inline", Boolean(options.container));
      wrap.classList.toggle("hide-mobile", Boolean(look.hideOnMobile));
      // No message URL (a look-only preview): nothing to send to, so no message box.
      form.style.display = config.messageUrl ? "" : "none";
      if (voice) voice.setUrl(look.voiceInput === false ? "" : config.voiceUrl);
      panel.setAttribute("aria-label", "Chat with " + (config.botName || "Assistant"));
      avatar.innerHTML = avatarHtml(look.avatarUrl);
      who.innerHTML = "<b>" + escapeHtml(config.botName || "Assistant") + "</b>" + (look.subtitle ? "<small>" + escapeHtml(look.subtitle) + "</small>" : "");

      var style = ["bubble", "pill", "bar", "minimal"].indexOf(look.launcherStyle) >= 0 ? look.launcherStyle : "bubble";
      var label = look.buttonLabel || "Chat with us";
      launcher.className = "launcher l-" + style;
      launcher.setAttribute("aria-label", label);
      if (style === "pill") launcher.innerHTML = ICONS.chat + "<span>" + escapeHtml(label) + "</span>";
      else if (style === "bar")
        launcher.innerHTML =
          '<span class="ico">' + avatarHtml(look.avatarUrl) + "</span><span><b>" + escapeHtml(label) + "</b>" +
          (look.subtitle ? "<small>" + escapeHtml(look.subtitle) + "</small>" : "") + "</span>";
      else launcher.innerHTML = style === "bubble" ? avatarHtml(look.avatarUrl) : ICONS.chat;

      if (welcomeNode) welcomeNode.innerHTML = renderMarkdown(config.welcomeMessage, config.basePath);
      renderChips();
    }

    function renderChips() {
      chips.innerHTML = "";
      var suggestions = (config.appearance && config.appearance.suggestions) || [];
      if (state.userSent || state.busy) return;
      suggestions.forEach(function (text) {
        var chip = el("button", "chip");
        chip.type = "button";
        chip.textContent = text;
        chip.addEventListener("click", function () {
          send(text);
        });
        chips.appendChild(chip);
      });
    }

    function scrollDown() {
      log.scrollTop = log.scrollHeight;
    }

    function addBubble(kind, html) {
      var node = el("div", "msg " + kind, html);
      log.appendChild(node);
      scrollDown();
      return node;
    }

    function addUser(text) {
      var node = addBubble("me");
      node.textContent = text;
    }

    function start() {
      log.innerHTML = "";
      welcomeNode = addBubble("bot", renderMarkdown(config.welcomeMessage, config.basePath));
    }

    function restore() {
      start();
      if (!state.token || !config.historyUrl) return;
      fetch(config.historyUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: options.credentials || "same-origin",
        body: JSON.stringify({ token: state.token }),
      })
        .then(function (response) {
          return response.ok ? response.json() : null;
        })
        .then(function (data) {
          if (!data || !data.active) {
            state.token = null;
            writeSaved(config.storageKey, null);
            return;
          }
          data.messages.forEach(function (message) {
            if (message.role === "user") addUser(message.content);
            else addBubble("bot", renderMarkdown(message.content, config.basePath));
          });
          if (data.messages.length) {
            state.userSent = true;
            renderChips();
          }
        })
        .catch(function () {
          /* start fresh */
        });
    }

    /** `moveFocus` is false when the widget opens itself (the dashboard preview), so the page doesn't jump to it. */
    function setOpen(open, moveFocus) {
      state.open = open;
      wrap.classList.toggle("open", open);
      if (open && !state.loaded) {
        state.loaded = true;
        restore();
      }
      if (moveFocus === false) return;
      if (open) {
        setTimeout(function () {
          input.focus({ preventScroll: Boolean(options.container) });
        }, 50);
      } else if (!options.container) {
        launcher.focus();
      }
    }

    function fail(bubble, message) {
      bubble.className = "msg err";
      bubble.textContent = message || "Sorry, something went wrong. Please try again.";
    }

    function send(text) {
      var message = String(text || "").trim();
      if (!message || state.busy || (voice && voice.busy())) return;
      if (message.length > MAX_CHARS) message = message.slice(0, MAX_CHARS);
      state.busy = true;
      state.userSent = true;
      sendButton.disabled = true;
      renderChips();
      addUser(message);
      input.value = "";
      resize();
      var bubble = addBubble("bot", '<span class="dots" aria-label="Typing"><i></i><i></i><i></i></span>');
      var schedule = window.requestAnimationFrame ? window.requestAnimationFrame.bind(window) : function (fn) { return setTimeout(fn, 16); };
      var reply = "";
      var failed = false;
      var frame = 0;
      function paint() {
        frame = 0;
        bubble.innerHTML = renderMarkdown(reply, config.basePath);
        scrollDown();
      }
      function handle(event) {
        if (event.type === "session") {
          state.token = event.token;
        } else if (event.type === "delta") {
          reply += event.text;
          if (!frame) frame = schedule(paint);
        } else if (event.type === "error") {
          failed = true;
          // Keep the part of the reply that arrived; the error goes in its own bubble.
          fail(reply ? addBubble("err") : bubble, event.message);
          if (event.code === "CHAT_FULL") {
            state.token = null;
            writeSaved(config.storageKey, null);
          }
        }
      }
      fetch(config.messageUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/x-ndjson" },
        credentials: options.credentials || "same-origin",
        body: JSON.stringify({ token: state.token, message: message, page: window.location.pathname }),
      })
        .then(function (response) {
          if (!response.ok || !response.body) {
            return response
              .json()
              .catch(function () {
                return {};
              })
              .then(function (body) {
                failed = true;
                var text = body && body.error && (body.error.message || body.error);
                fail(bubble, response.status === 429 ? "You're sending messages too fast. Please wait a moment." : typeof text === "string" ? text : null);
              });
          }
          var reader = response.body.getReader();
          var decoder = new TextDecoder();
          var buffer = "";
          function pump() {
            return reader.read().then(function (chunk) {
              if (chunk.value) buffer += decoder.decode(chunk.value, { stream: !chunk.done });
              var lines = buffer.split("\n");
              buffer = chunk.done ? "" : lines.pop();
              lines.forEach(function (line) {
                if (!line.trim()) return;
                try {
                  handle(JSON.parse(line));
                } catch {
                  /* ignore a broken line */
                }
              });
              if (!chunk.done) return pump();
            });
          }
          return pump();
        })
        .catch(function () {
          failed = true;
          fail(bubble, null);
        })
        .then(function () {
          if (!failed) {
            if (!reply) fail(bubble, null);
            else paint();
          }
          if (state.token) writeSaved(config.storageKey, state.token);
          state.busy = false;
          sendButton.disabled = false;
          if (state.open) input.focus({ preventScroll: Boolean(options.container) });
        });
    }

    function resize() {
      input.style.height = "auto";
      input.style.height = Math.min(input.scrollHeight, 110) + "px";
    }

    launcher.addEventListener("click", function () {
      setOpen(true);
    });
    closeButton.addEventListener("click", function () {
      setOpen(false);
    });
    wrap.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && state.open) setOpen(false);
    });
    input.addEventListener("input", resize);
    input.addEventListener("keydown", function (event) {
      if (event.key === "Enter" && !event.shiftKey && !event.isComposing) {
        event.preventDefault();
        send(input.value);
      }
    });
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      send(input.value);
    });

    apply();
    if (options.open) setOpen(true, false);

    return {
      /** Re-applies name, welcome text and look without losing the conversation (dashboard preview). */
      update: function (next) {
        config = next;
        apply();
      },
      open: function () {
        setOpen(true);
      },
      close: function () {
        setOpen(false);
      },
      /** Forgets the conversation and starts again. */
      reset: function () {
        state.token = null;
        state.userSent = false;
        writeSaved(config.storageKey, null);
        if (state.loaded) start();
        renderChips();
      },
      destroy: function () {
        host.remove();
      },
    };
  }

  window.WbChat = { mount: mount, renderMarkdown: renderMarkdown };

  function autoMount() {
    var node = document.getElementById("wb-chat-config");
    if (!node) return;
    try {
      mount(JSON.parse(node.textContent || "{}"), {});
    } catch {
      /* bad config: no widget */
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", autoMount);
  else autoMount();
})();
