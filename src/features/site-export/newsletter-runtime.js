/*
 * Newsletter signup on published websites. Forms marked `data-wb-newsletter` (see site-kit/newsletter-signup.ts)
 * post the email to `<site>/newsletter` with the contact form's anti-bot proof (contact-guard-runtime.js),
 * then show the server's reply ("check your inbox to confirm").
 *
 * Runs before static-runtime.js in the page bundle; it marks the submit handled (preventDefault), so the
 * generic form handler there leaves these forms alone. Plain JS, no dependencies.
 */
(function () {
  "use strict";
  if (typeof window === "undefined" || window.wbNewsletterReady) return;
  window.wbNewsletterReady = true;

  var FAILED = "Something went wrong. Please try again.";

  function contactUrl() {
    return document.body && document.body.getAttribute("data-wb-contact");
  }

  function newsletterForm(target) {
    var form = target instanceof Element ? target.closest("form[data-wb-newsletter]") : null;
    return form && contactUrl() ? form : null;
  }

  function showError(form, text) {
    var status = form.querySelector("[data-wb-newsletter-status]");
    if (!status) {
      status = document.createElement("p");
      status.setAttribute("data-wb-newsletter-status", "");
      status.setAttribute("role", "alert");
      status.style.cssText = "margin:6px 0 0;font-size:0.85rem;font-weight:600;color:#dc2626;width:100%;";
      form.append(status);
    }
    status.textContent = text;
  }

  function showDone(form, text) {
    var done = document.createElement("p");
    done.className = form.getAttribute("data-wb-newsletter") === "blog" ? "wb-vr-newsletter-success" : "wb-newsletter-thanks";
    done.setAttribute("role", "status");
    done.textContent = text;
    form.replaceWith(done);
  }

  async function subscribe(form) {
    var contact = contactUrl();
    var input = form.querySelector('input[type="email"]');
    var button = form.querySelector('[type="submit"]');
    var email = input ? String(input.value || "").trim() : "";
    if (!email) return;
    if (button) button.disabled = true;
    try {
      var guard = window.wbContactProof;
      var proof = guard ? await guard.take(contact) : null;
      var response = await fetch(contact.replace(/\/contact$/, "/newsletter"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email,
          source: form.getAttribute("data-wb-newsletter"),
          pagePath: window.location.pathname,
          _wb_pow: proof || undefined,
        }),
      });
      var result = await response.json().catch(function () {
        return {};
      });
      if (!response.ok) {
        var reason = typeof result.error === "string" ? result.error : result.error && result.error.message;
        throw new Error(reason || FAILED);
      }
      showDone(form, result.message || "Thank you for subscribing!");
    } catch (error) {
      showError(form, error instanceof Error && error.message ? error.message : FAILED);
      if (button) button.disabled = false;
    }
  }

  // Start the anti-bot check as soon as someone clicks into the email box.
  document.addEventListener("focusin", function (event) {
    var form = newsletterForm(event.target);
    if (form && window.wbContactProof) window.wbContactProof.prime(contactUrl());
  });

  document.addEventListener("submit", function (event) {
    var form = newsletterForm(event.target);
    if (!form) return;
    event.preventDefault();
    void subscribe(form);
  });
})();
