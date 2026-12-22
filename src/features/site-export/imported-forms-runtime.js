/*
 * Longer forms of imported HTML designs (their own JavaScript is stripped for safety), e.g. a school admission:
 *
 *   data-wb-wizard                    a form shown one step at a time; its steps carry data-wb-wizard-step,
 *                                     its buttons data-wb-wizard-go="back" | "next" | "save"
 *   data-wb-wizard-bar                progress bar: child n gets "is-current" / "is-done" at step n
 *   data-wb-wizard-review             filled with every answer, on the step that holds it
 *   data-wb-age-on="2027-03-31"       the date ages are counted on (a form, or a data-wb-age-check box) for a
 *   data-wb-age-dob / data-wb-age-for date of birth and a select whose options have data-min="6" (years)
 *   data-wb-age-run / data-wb-age-out the check button and where its answer goes
 *   data-wb-visit-date                a date field: tomorrow or later, closed on Sundays
 *   data-wb-upload-row                row around a file field: "is-attached" and the file's name in its <small>
 *   data-wb-form-hide                 the form disappears once it is sent (with data-wb-form-next, imported-ui-runtime)
 *   data-wb-form-reference            filled with the enquiry's reference (ENQ-12) once a form is sent
 *   data-wb-form-carry="field"        a field of the next step filled with the sent form's answer to "field"
 *   data-wb-scroller                  a sideways list; buttons with data-wb-scroll="-1" | "1" move it
 *   data-wb-count="1850"              a number that counts up when it comes into view
 *
 * Without this script every step is visible and the form still works. Plain script, no imports; safe to install twice.
 */
(function () {
  if (typeof document === "undefined" || typeof window === "undefined" || window.__wbImportedForms) return;
  window.__wbImportedForms = true;

  function all(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }
  function closest(node, selector) {
    return node instanceof Element ? node.closest(selector) : null;
  }
  function make(tag, text, className) {
    var el = document.createElement(tag);
    if (text) el.textContent = text;
    if (className) el.className = className;
    return el;
  }
  function inEditor(el) {
    return Boolean(closest(el, "[data-wb-editor-canvas], .wb-editor-section-wrap"));
  }

  /* ---------- Age on a date ---------- */
  function ageOn(dob, on) {
    var born = new Date(dob + "T00:00:00");
    var day = new Date(on + "T00:00:00");
    if (isNaN(born) || isNaN(day)) return null;
    var years = day.getFullYear() - born.getFullYear();
    if (day.getMonth() < born.getMonth() || (day.getMonth() === born.getMonth() && day.getDate() < born.getDate())) years -= 1;
    return years;
  }
  /** { age, min, ok, name } for the box's date of birth and chosen class; null when there is nothing to check. */
  function checkAge(box) {
    var dob = box.querySelector("[data-wb-age-dob]");
    var pick = box.querySelector("[data-wb-age-for]");
    var option = pick && pick.options[pick.selectedIndex];
    if (!dob || !dob.value || !option) return null;
    var age = ageOn(dob.value, box.getAttribute("data-wb-age-on"));
    if (age === null) return null;
    var min = option.getAttribute("data-min");
    if (min === null || min === "") return { age: age, min: null, ok: true, name: option.text, field: dob };
    return { age: age, min: Number(min), ok: age >= Number(min) && age <= Number(min) + 1, name: option.text, field: dob };
  }
  /** A wrong age stays marked, with the reason under the date, until the date or the class changes. */
  function markAge(field, text) {
    field.setCustomValidity(text);
    var note = field.parentNode.querySelector("[data-wb-age-note]");
    if (!text) { if (note) note.remove(); return; }
    if (!note) {
      note = document.createElement("p");
      note.setAttribute("data-wb-age-note", "");
      note.setAttribute("role", "alert");
      note.style.cssText = "margin:6px 0 0;color:#b42318;font-size:14px;line-height:1.4";
      field.insertAdjacentElement("afterend", note);
    }
    note.textContent = text;
  }
  function onDate(box) {
    return new Date(box.getAttribute("data-wb-age-on") + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
  }
  function runAgeCheck(box) {
    var out = box.querySelector("[data-wb-age-out]");
    if (!out) return;
    var result = checkAge(box);
    var text = !result
      ? "Please enter the date of birth."
      : "Age on " + onDate(box) + ": " + result.age + " years. " +
        (result.ok ? "Your child is eligible for " + result.name + "." : result.name + " needs a child of " + result.min + " or " + (result.min + 1) + " years.");
    out.textContent = text;
    out.classList.toggle("is-good", Boolean(result && result.ok));
    out.classList.toggle("is-bad", !result || !result.ok);
  }

  /* ---------- One step at a time ---------- */
  function fieldsOf(root) {
    return all("input, select, textarea", root).filter(function (el) {
      return el.name && el.name !== "_wb_hp" && el.type !== "hidden";
    });
  }
  function labelOf(el) {
    var own = el.getAttribute("data-wb-label") || el.getAttribute("data-wb-file-label");
    if (own) return own;
    var label = (el.id && document.querySelector('label[for="' + CSS.escape(el.id) + '"]')) || (closest(el, ".field") || el).querySelector("label");
    return label ? (label.textContent || "").replace(/\(optional\)/i, "").replace(/\s+/g, " ").trim() : el.name;
  }
  function answerOf(el) {
    if (el.type === "file") return el.files && el.files[0] ? el.files[0].name : "";
    if (el.type === "radio" || el.type === "checkbox") return el.checked ? el.value : "";
    if (el.tagName === "SELECT") return el.value ? el.options[el.selectedIndex].text : "";
    if (el.type === "date" && el.value) return new Date(el.value + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
    return el.value.trim();
  }

  function wizard(form) {
    if (inEditor(form) || form.hasAttribute("data-wb-wizard-on")) return;
    form.setAttribute("data-wb-wizard-on", "");
    var steps = all("[data-wb-wizard-step]", form);
    if (steps.length < 2) return;
    var bar = document.querySelector("[data-wb-wizard-bar]");
    var back = form.querySelector('[data-wb-wizard-go="back"]');
    var next = form.querySelector('[data-wb-wizard-go="next"]');
    var submit = form.querySelector('[type="submit"]');
    var last = steps.length - 1;
    var current = 0;
    var KEY = "wb:form:" + window.location.pathname;

    function drawReview() {
      var box = form.querySelector("[data-wb-wizard-review]");
      if (!box) return;
      box.textContent = "";
      steps.forEach(function (step, index) {
        if (step.contains(box)) return;
        var card = make("div", "", "card");
        var head = make("div");
        head.style.cssText = "display:flex;justify-content:space-between;align-items:center;gap:10px";
        var title = make("h3", (step.querySelector("h2, h3, legend") || step).textContent.trim());
        title.style.margin = "0";
        var edit = make("button", "Edit", "btn light sm");
        edit.type = "button";
        edit.addEventListener("click", function () { show(index); });
        head.appendChild(title);
        head.appendChild(edit);
        card.appendChild(head);
        var list = make("dl");
        list.style.marginTop = "10px";
        fieldsOf(step).forEach(function (el) {
          var value = answerOf(el);
          if (!value) return;
          list.appendChild(make("dt", labelOf(el)));
          list.appendChild(make("dd", value));
        });
        card.appendChild(list);
        box.appendChild(card);
      });
    }
    function show(index, still) {
      current = Math.max(0, Math.min(last, index));
      steps.forEach(function (step, i) { step.hidden = i !== current; });
      markBar(bar, current);
      if (back) back.hidden = current === 0;
      if (next) next.hidden = current === last;
      if (submit) submit.hidden = current !== last;
      if (steps[current].querySelector("[data-wb-wizard-review]")) drawReview();
      if (!still) (bar || form).scrollIntoView({ behavior: "smooth", block: "center" });
    }
    /** Shows the browser's own message on the first wrong field of the step. */
    function valid(step) {
      var dobField = step.querySelector("[data-wb-age-dob]");
      if (dobField) markAge(dobField, "");
      var bad = fieldsOf(step).filter(function (el) { return !el.checkValidity(); })[0];
      if (bad) {
        var row = bad.type === "file" ? closest(bad, "[data-wb-upload-row]") : null;
        if (row) { row.classList.add("is-missing"); row.scrollIntoView({ behavior: "smooth", block: "center" }); }
        else bad.reportValidity();
        return false;
      }
      if (step.querySelector("[data-wb-age-dob]")) {
        var age = checkAge(form);
        if (age && !age.ok) {
          markAge(age.field, "For " + age.name + " the child should be " + age.min + " or " + (age.min + 1) + " years old on " + onDate(form) + " (this date of birth gives " + age.age + "). Check the date, or go Back and choose another class.");
          age.field.reportValidity();
          return false;
        }
      }
      return true;
    }
    // Answers come back after a reload of this tab; "Save draft" keeps them on the device until the form is sent.
    // Never the files.
    function save(onDevice) {
      var data = {};
      fieldsOf(form).forEach(function (el) {
        if (el.type === "file") return;
        if (el.type === "checkbox") return;
        if (el.type === "radio") { if (el.checked) data[el.name] = el.value; } else data[el.name] = el.value;
      });
      try { (onDevice ? window.localStorage : window.sessionStorage).setItem(KEY, JSON.stringify(data)); return true; } catch (_e) { return false; }
    }
    function restore() {
      try {
        var data = JSON.parse(window.sessionStorage.getItem(KEY) || window.localStorage.getItem(KEY) || "{}");
        fieldsOf(form).forEach(function (el) {
          if (el.type === "file" || el.type === "checkbox" || typeof data[el.name] !== "string") return;
          if (el.type === "radio") el.checked = el.value === data[el.name];
          else el.value = data[el.name];
        });
      } catch (_e) { /* no storage: start empty */ }
    }

    form.addEventListener("click", function (event) {
      var button = closest(event.target, "[data-wb-wizard-go]");
      if (!button) return;
      event.preventDefault();
      var go = button.getAttribute("data-wb-wizard-go");
      if (go === "back") show(current - 1);
      else if (go === "save") {
        var label = button.textContent;
        button.textContent = save(true) ? "Saved" : "Couldn't save";
        setTimeout(function () { button.textContent = label; }, 1800);
      } else if (valid(steps[current])) { save(); show(current + 1); }
    });
    form.addEventListener("change", function () { save(); });
    // Enter in an early step moves on instead of sending a half-filled form; hidden steps are checked too.
    form.noValidate = true;
    form.addEventListener("submit", function (event) {
      if (current < last) {
        event.preventDefault();
        event.stopImmediatePropagation();
        if (valid(steps[current])) { save(); show(current + 1); }
        return;
      }
      for (var i = 0; i <= last; i++) {
        var hiddenStep = steps[i].hidden;
        steps[i].hidden = false;
        var fine = valid(steps[i]);
        steps[i].hidden = hiddenStep;
        if (!fine) {
          event.preventDefault();
          event.stopImmediatePropagation();
          if (i !== current) show(i);
          valid(steps[i]);
          return;
        }
      }
    });
    form.addEventListener("wb:form-sent", function () {
      try { window.sessionStorage.removeItem(KEY); window.localStorage.removeItem(KEY); } catch (_e) { /* nothing saved */ }
      markBar(bar, steps.length);
    });
    restore();
    show(0, true);
  }
  function markBar(bar, current) {
    if (!bar) return;
    Array.prototype.forEach.call(bar.children, function (item, i) {
      item.classList.toggle("is-current", i === current);
      item.classList.toggle("is-done", i < current);
    });
    // On phones the bar scrolls sideways: keep the current step in sight.
    var item = bar.children[Math.min(current, bar.children.length - 1)];
    if (item) bar.scrollLeft += item.getBoundingClientRect().left - bar.getBoundingClientRect().left - (bar.clientWidth - item.clientWidth) / 2;
  }

  /* ---------- After a form is sent ---------- */
  var answers = new WeakMap(); // the form is reset before wb:form-sent
  document.addEventListener("submit", function (event) {
    var form = event.target;
    if (!(form instanceof HTMLFormElement) || !form.hasAttribute("data-wb-form-next")) return;
    var sent = {};
    fieldsOf(form).forEach(function (el) { var value = answerOf(el); if (value) sent[el.name] = value; });
    answers.set(form, sent);
  }, true);
  document.addEventListener("wb:form-sent", function (event) {
    var form = event.target;
    if (!(form instanceof Element) || !form.hasAttribute("data-wb-form-next")) return;
    var reference = (event.detail && event.detail.reference) || "";
    var step = document.querySelector('[data-wb-form-step="' + form.getAttribute("data-wb-form-next") + '"]');
    if (!step) return;
    all("[data-wb-form-reference]", step).forEach(function (el) {
      if (el.matches("input")) el.value = reference;
      else el.textContent = reference;
    });
    all("[data-wb-form-reference-box]", step).forEach(function (el) { el.hidden = !reference; });
    // "Thank you" plus, when some files failed, how to send them: the form's own message moves with it.
    var status = form.querySelector(".wb-form-status");
    var note = step.querySelector("[data-wb-form-message]");
    if (note && status && /could not be sent/.test(status.textContent)) { note.textContent = status.textContent; note.hidden = false; }
    var sent = answers.get(form) || {};
    all("[data-wb-form-carry]", step).forEach(function (el) {
      var value = sent[el.getAttribute("data-wb-form-carry")];
      if (!value) return;
      if (el.tagName === "SELECT") {
        var option = all("option", el).filter(function (o) { return o.value === value || o.text === value; })[0];
        if (!option) return;
        el.value = option.value;
      } else el.value = value;
      el.dispatchEvent(new Event("change", { bubbles: true }));
    });
    if (form.hasAttribute("data-wb-form-hide")) {
      form.hidden = true;
      // The page just got shorter: bring the confirmation back into view.
      setTimeout(function () { step.scrollIntoView({ behavior: "auto", block: "center" }); }, 60);
    }
  });

  /* ---------- Small helpers ---------- */
  document.addEventListener("click", function (event) {
    var run = closest(event.target, "[data-wb-age-run]");
    if (run) {
      var box = run.closest("[data-wb-age-on]");
      if (box) runAgeCheck(box);
      return;
    }
    var arrow = closest(event.target, "[data-wb-scroll]");
    if (!arrow) return;
    var section = arrow.closest("section") || document;
    var list = section.querySelector("[data-wb-scroller]");
    if (!list || !list.firstElementChild) return;
    list.scrollBy({ left: (list.firstElementChild.getBoundingClientRect().width + 18) * Number(arrow.getAttribute("data-wb-scroll")), behavior: "smooth" });
  });
  document.addEventListener("change", function (event) {
    var input = event.target;
    var ageField = input instanceof Element && input.hasAttribute("data-wb-age-for") ? (input.closest("form") || document).querySelector("[data-wb-age-dob]") : input;
    if (ageField instanceof HTMLInputElement && ageField.hasAttribute("data-wb-age-dob")) markAge(ageField, "");
    if (!(input instanceof HTMLInputElement)) return;
    if (input.hasAttribute("data-wb-visit-date")) {
      var sunday = input.value && new Date(input.value + "T00:00:00").getDay() === 0;
      input.setCustomValidity(sunday ? "We are closed on Sundays. Please choose another day." : "");
      if (sunday) input.reportValidity();
      return;
    }
    if (input.type !== "file") return;
    var row = input.closest("[data-wb-upload-row]");
    if (!row) return;
    var file = input.files && input.files[0];
    row.classList.remove("is-missing");
    row.classList.toggle("is-attached", Boolean(file));
    var note = row.querySelector("small");
    if (!note) return;
    if (!note.hasAttribute("data-wb-was")) note.setAttribute("data-wb-was", note.textContent);
    note.textContent = file ? "✓ " + file.name + " (" + Math.max(1, Math.round(file.size / 1024)) + " KB)" : note.getAttribute("data-wb-was");
  });
  function countUp() {
    var list = all("[data-wb-count]").filter(function (el) { return !inEditor(el); });
    if (!list.length || !("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var watcher = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        watcher.unobserve(entry.target);
        var el = entry.target;
        var end = el.textContent;
        var target = Number(el.getAttribute("data-wb-count"));
        // The words are the truth: an owner who edits "1,850+" to "2,000+" sees their own number.
        if (!target || Number(end.replace(/\D/g, "")) !== target) return;
        var suffix = end.replace(/^[\d,]+/, "");
        var start = performance.now();
        (function step(now) {
          var part = Math.min(1, Math.max(0, (now - start) / 1400));
          if (part >= 1) { el.textContent = end; return; }
          el.textContent = Math.round(target * (1 - Math.pow(1 - part, 3))).toLocaleString("en-IN") + suffix;
          requestAnimationFrame(step);
        })(start);
      });
    }, { threshold: 0.4 });
    list.forEach(function (el) { watcher.observe(el); });
  }

  function start() {
    all("form[data-wb-wizard]").forEach(wizard);
    var tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    var min = tomorrow.getFullYear() + "-" + String(tomorrow.getMonth() + 1).padStart(2, "0") + "-" + String(tomorrow.getDate()).padStart(2, "0");
    all("[data-wb-visit-date]").forEach(function (input) { input.min = min; });
    countUp();
    // In the app's previews (no live contact address) pages are drawn later: set up their step forms as they appear.
    if (!document.body.hasAttribute("data-wb-contact")) {
      new MutationObserver(function () { all("form[data-wb-wizard]:not([data-wb-wizard-on])").forEach(wizard); }).observe(document.body, { childList: true, subtree: true });
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
