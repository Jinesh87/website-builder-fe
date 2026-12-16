/*
 * "Request a price" / "Enquire now" and "Notify me when it's back" on published shop pages. Buttons marked
 * `data-wb-ask="price|stock"` (see site-kit/ShopCartActions.tsx) open a small form, which posts to
 * `<site>/product-ask` with the contact form's anti-bot proof (contact-guard-runtime.js).
 *
 * Signed-in shoppers get their name, email and phone filled in; others get what they typed last time.
 * Plain JS, no dependencies.
 */
(function () {
  "use strict";
  if (typeof window === "undefined" || window.wbProductAskReady) return;
  window.wbProductAskReady = true;

  var FAILED = "Something went wrong. Please try again.";
  var MEMORY = "wb-ask-contact";

  function contactUrl() {
    return document.body && document.body.getAttribute("data-wb-contact");
  }

  function apiBase() {
    var meta = document.querySelector('meta[name="wb-api"]');
    var content = meta && meta.getAttribute("content");
    return content ? String(content).replace(/\/$/, "") : "/api";
  }

  function websiteId() {
    var site = document.querySelector(".wb-site");
    return (site && site.getAttribute("data-wb-shop-website")) || "";
  }

  function remembered() {
    try {
      return JSON.parse(window.localStorage.getItem(MEMORY) || "{}") || {};
    } catch (_e) {
      return {};
    }
  }

  function remember(values) {
    try {
      window.localStorage.setItem(MEMORY, JSON.stringify(values));
    } catch (_e) {
      /* private mode */
    }
  }

  var signedIn = null;
  /** The signed-in shopper, or null. Asked once per page. */
  function shopper() {
    if (!signedIn) {
      var id = websiteId();
      signedIn = !id
        ? Promise.resolve(null)
        : fetch(apiBase() + "/shop/" + encodeURIComponent(id) + "/auth/me", { credentials: "include", cache: "no-store" })
            .then(function (r) {
              return r.ok ? r.json() : null;
            })
            .then(function (json) {
              return (json && json.customer) || null;
            })
            .catch(function () {
              return null;
            });
    }
    return signedIn;
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function field(label, name, type, optional) {
    var wrap = el("label", "wb-ask-field");
    var title = el("span", "", label);
    if (optional) title.appendChild(el("span", "wb-ask-optional", " (optional)"));
    wrap.appendChild(title);
    var input = el(type === "textarea" ? "textarea" : "input");
    input.name = name;
    if (type !== "textarea") input.type = type;
    if (!optional) input.required = true;
    if (name === "name") input.autocomplete = "name";
    if (name === "email") input.autocomplete = "email";
    if (name === "phone") input.autocomplete = "tel";
    if (name === "phone") input.inputMode = "tel";
    wrap.appendChild(input);
    return wrap;
  }

  function fill(form, values) {
    ["name", "email", "phone"].forEach(function (key) {
      var input = form.elements.namedItem(key);
      if (input && !input.value && values[key]) input.value = values[key];
    });
  }

  function close(modal) {
    if (modal && modal.parentNode) modal.parentNode.removeChild(modal);
  }

  function open(button) {
    document.querySelectorAll("[data-wb-ask-modal]").forEach(close);
    var kind = button.getAttribute("data-wb-ask") === "stock" ? "stock" : "price";
    var product = button.getAttribute("data-wb-product-name") || "this product";
    var option = button.getAttribute("data-wb-option-name") || "";
    var shown = option && !/^(default|standard)$/i.test(option.trim()) ? product + " (" + option + ")" : product;

    var modal = el("div", "wb-cart-qty-modal is-open");
    modal.setAttribute("data-wb-ask-modal", "");
    var site = button.closest(".wb-site");
    var theme = site && site.getAttribute("style");
    if (theme) modal.setAttribute("style", theme);

    var backdrop = el("button", "wb-cart-login-backdrop");
    backdrop.type = "button";
    backdrop.setAttribute("aria-label", "Close");
    var dialog = el("div", "wb-cart-login-dialog is-qty");
    dialog.setAttribute("role", "dialog");
    dialog.setAttribute("aria-modal", "true");
    dialog.setAttribute("aria-label", kind === "price" ? "Request a price" : "Notify me when it's back");
    var x = el("button", "wb-cart-login-close", "×");
    x.type = "button";
    x.setAttribute("aria-label", "Close");

    dialog.appendChild(x);
    dialog.appendChild(el("p", "wb-cart-login-kicker", kind === "price" ? button.textContent.trim() || "Request a price" : "Back in stock alert"));
    dialog.appendChild(el("p", "wb-cart-login-title", shown));
    dialog.appendChild(
      el(
        "p",
        "wb-cart-login-text",
        kind === "price"
          ? "Leave your details and the shop will get back to you with the price."
          : "It's out of stock right now. Leave your email and we'll write once when it's back.",
      ),
    );

    var form = el("form", "wb-ask-form");
    form.noValidate = true;
    if (kind === "price") {
      form.appendChild(field("Your name", "name", "text", false));
      form.appendChild(field("Phone", "phone", "tel", true));
      form.appendChild(field("Email", "email", "email", true));
      var note = field("Message", "message", "textarea", true);
      note.querySelector("textarea").placeholder = "Quantity, size, delivery place…";
      form.appendChild(note);
    } else {
      form.appendChild(field("Email", "email", "email", false));
    }
    var trap = el("div", "wb-ask-trap");
    trap.setAttribute("aria-hidden", "true");
    var trapInput = el("input");
    trapInput.name = "_wb_hp";
    trapInput.tabIndex = -1;
    trapInput.autocomplete = "off";
    trap.appendChild(trapInput);
    form.appendChild(trap);
    var status = el("p", "wb-ask-status");
    status.setAttribute("role", "alert");
    status.hidden = true;
    form.appendChild(status);
    var actions = el("div", "wb-cart-login-actions is-stacked");
    var send = el("button", "wb-shop-btn is-buy", kind === "price" ? "Send request" : "Notify me");
    send.type = "submit";
    var cancel = el("button", "wb-shop-btn is-cart", "Cancel");
    cancel.type = "button";
    actions.appendChild(send);
    actions.appendChild(cancel);
    form.appendChild(actions);
    dialog.appendChild(form);

    modal.appendChild(backdrop);
    modal.appendChild(dialog);
    document.body.appendChild(modal);

    function shut() {
      close(modal);
      document.removeEventListener("keydown", onKey);
      if (button.focus) button.focus();
    }
    function onKey(event) {
      if (event.key === "Escape") shut();
    }
    document.addEventListener("keydown", onKey);
    backdrop.addEventListener("click", shut);
    x.addEventListener("click", shut);
    cancel.addEventListener("click", shut);

    fill(form, remembered());
    shopper().then(function (customer) {
      if (customer) fill(form, { name: customer.fullName, email: customer.email, phone: customer.phone || "" });
    });
    var guard = window.wbContactProof;
    if (guard && contactUrl()) guard.prime(contactUrl());
    var first = form.querySelector("input:not([name=_wb_hp]), textarea");
    if (first) first.focus();

    function showError(text) {
      status.textContent = text;
      status.className = "wb-ask-status is-error";
      status.hidden = false;
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var value = function (key) {
        var input = form.elements.namedItem(key);
        return input ? String(input.value || "").trim() : "";
      };
      var body = {
        kind: kind,
        productId: button.getAttribute("data-wb-product-id") || "",
        variantId: button.getAttribute("data-wb-variant-id") || "",
        name: value("name"),
        phone: value("phone"),
        email: value("email"),
        message: value("message"),
        _wb_hp: value("_wb_hp"),
      };
      if (kind === "price" && !body.name) return showError("Your name is required.");
      if (kind === "price" && !body.phone && !body.email) return showError("Add your phone number or email so the shop can reply.");
      if (body.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email)) return showError("Enter a valid email address.");
      if (kind === "stock" && !body.email) return showError("Enter your email address.");
      status.hidden = true;
      send.disabled = true;
      send.textContent = "Sending…";
      var contact = contactUrl();
      var proof = guard && contact ? guard.take(contact) : Promise.resolve(null);
      proof
        .then(function (token) {
          if (token) body._wb_pow = token;
          return fetch(contact.replace(/\/contact$/, "/product-ask"), {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
          });
        })
        .then(function (response) {
          return response
            .json()
            .catch(function () {
              return {};
            })
            .then(function (result) {
              if (!response.ok) {
                var reason = typeof result.error === "string" ? result.error : result.error && result.error.message;
                throw new Error(reason || FAILED);
              }
              return result;
            });
        })
        .then(function (result) {
          var saved = remembered();
          remember({
            name: body.name || saved.name || "",
            email: body.email || saved.email || "",
            phone: body.phone || saved.phone || "",
          });
          var done = el("p", "wb-ask-done", result.message || "Thanks! We'll be in touch.");
          done.setAttribute("role", "status");
          var ok = el("button", "wb-shop-btn is-buy", "Close");
          ok.type = "button";
          ok.addEventListener("click", shut);
          var row = el("div", "wb-cart-login-actions is-stacked");
          row.appendChild(ok);
          form.replaceWith(done);
          done.after(row);
          ok.focus();
        })
        .catch(function (error) {
          send.disabled = false;
          send.textContent = kind === "price" ? "Send request" : "Notify me";
          showError((error && error.message) || FAILED);
        });
    });
  }

  document.addEventListener("click", function (event) {
    var target = event.target;
    var button = target && target.closest ? target.closest("[data-wb-ask]") : null;
    if (!button || !contactUrl()) return;
    event.preventDefault();
    open(button);
  });
})();
