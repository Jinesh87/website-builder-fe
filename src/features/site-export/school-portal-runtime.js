/*
 * Parent Portal of the school template (data-wb-school-portal): a logged-in parent's admission applications, campus
 * visits, documents, messages and admission letter, from /api/shop/:id/auth/school. Does nothing on other websites.
 * Also fills the school fee form when the parent comes from "Pay" in the portal.
 * The page's sample content (seen in the editor and template preview) is replaced here.
 */
(function () {
  "use strict";
  if (typeof document === "undefined" || typeof window === "undefined" || window.__wbSchoolPortal) return;
  window.__wbSchoolPortal = true;

  var FEE_KEY = "wb:school:fee";
  var root, data;

  /** h("div", { class: "card" }, child, "text", [more]): text is always text, never HTML. */
  function h(tag, attrs) {
    var el = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (key) {
      var value = attrs[key];
      if (key === "on") Object.keys(value).forEach(function (name) { el.addEventListener(name, value[name]); });
      else if (value !== undefined && value !== null && value !== false) el.setAttribute(key, value === true ? "" : value);
    });
    (function add(list) {
      list.forEach(function (child) {
        if (Array.isArray(child)) add(child);
        else if (child !== null && child !== undefined && child !== false) el.appendChild(typeof child === "object" ? child : document.createTextNode(String(child)));
      });
    })([].slice.call(arguments, 2));
    return el;
  }
  function site(path) {
    var match = window.location.pathname.match(/^\/live\/([^/]+)/);
    return match ? "/live/" + match[1] + path : path;
  }
  function apiBase() {
    var meta = document.querySelector('meta[name="wb-api"]');
    var content = meta && meta.getAttribute("content");
    var shop = document.querySelector(".wb-site");
    var id = shop && shop.getAttribute("data-wb-shop-website");
    return id ? (content ? content.replace(/\/$/, "") : "/api") + "/shop/" + id + "/auth" : null;
  }
  /** The parent portal's API; a session that ran out is renewed once. */
  function api(path, options, renewed) {
    var base = apiBase();
    var init = { credentials: "include", cache: "no-store" };
    Object.keys(options || {}).forEach(function (key) { init[key] = options[key]; });
    return fetch(base + "/school" + path, init).then(function (response) {
      if (response.status === 401 && !renewed) {
        return fetch(base + "/refresh", { method: "POST", credentials: "include", cache: "no-store" }).then(function () { return api(path, options, true); });
      }
      return response.json().catch(function () { return {}; }).then(function (json) {
        if (response.ok) return json;
        var problem = new Error((json.error && json.error.message) || (typeof json.error === "string" && json.error) || "Something went wrong. Please try again.");
        problem.status = response.status;
        throw problem;
      });
    });
  }
  function post(path, body) {
    return api(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body || {}) });
  }

  function day(value, options) {
    return value ? new Date(String(value).length === 10 ? value + "T00:00:00" : value).toLocaleDateString("en-IN", options || { day: "numeric", month: "short", year: "numeric" }) : "";
  }
  function rupees(paise) { return "₹" + (paise / 100).toLocaleString("en-IN"); }
  var COLOURS = { good: "#1e8449", wait: "#b45309", bad: "#b91c1c", plain: "#12305a" };
  function pill(text, tone) {
    return h("span", { class: "pill", style: "background:color-mix(in srgb," + COLOURS[tone] + " 14%,transparent);color:" + COLOURS[tone] }, text);
  }
  function stageLabel(record) {
    if (record.stage === "REJECTED") return "Not admitted";
    if (record.stage === "CANCELLED") return "Cancelled";
    var step = data.steps[record.kind].filter(function (item) { return item[0] === record.stage; })[0];
    return step ? step[1] : record.stage;
  }
  function stagePill(record) {
    return pill(stageLabel(record), /^(REJECTED|CANCELLED)$/.test(record.stage) ? "bad" : /^(APPROVED|CONFIRMED|DONE)$/.test(record.stage) ? "good" : "wait");
  }
  function timeline(record) {
    var steps = data.steps[record.kind];
    var at = steps.map(function (step) { return step[0]; }).indexOf(record.stage);
    if (at < 0) return null;
    return h("div", { class: "tl" }, steps.map(function (step, i) {
      var done = i < at || at === steps.length - 1;
      return h("div", { class: done ? "is-done" : i === at ? "is-current" : null }, h("i", {}, done ? "✓" : i + 1), h("b", {}, step[1]));
    }));
  }
  function initials(name) { return name.split(/\s+/).slice(0, 2).map(function (word) { return word.charAt(0); }).join("").toUpperCase(); }
  function ofKind(kind) { return data.records.filter(function (r) { return r.kind === kind; }); }
  function fromSchool(record) { return record.messages.filter(function (m) { return m.fromSchool; }); }
  function unread() { return data.records.reduce(function (sum, r) { return sum + fromSchool(r).filter(function (m) { return m.unread; }).length; }, 0); }
  function paid(record, name) { return record.fees.some(function (fee) { return fee.name.toLowerCase() === name.toLowerCase(); }); }
  function about(record) { return [record.className, record.year, record.reference].filter(Boolean).join(" · "); }

  /** What the parent should do next: a requested document or an unpaid fee. */
  function nextSteps(record) {
    if (record.kind !== "APPLICATION" || record.stage === "REJECTED") return [];
    var list = record.documents.filter(function (d) { return d.status === "REQUESTED"; }).map(function (d) { return { text: "Upload: " + d.label, label: "Upload" }; });
    if (record.stage === "APPROVED" && record.payable.admission && !paid(record, "Admission fee")) list.push({ text: "Pay the admission fee of " + rupees(record.payable.admission * 100) + " to confirm the seat", fee: "Admission fee" });
    else if (/^(SUBMITTED|REVIEW)$/.test(record.stage) && record.payable.application && !paid(record, "Application fee")) list.push({ text: "Pay the application fee of " + rupees(record.payable.application * 100), fee: "Application fee" });
    return list;
  }
  function payButton(record, fee) {
    return h("button", { class: "btn sun sm", type: "button", on: { click: function () {
      try {
        window.sessionStorage.setItem(FEE_KEY, JSON.stringify({ fee: fee, cls: record.className, student: record.name, ref: record.reference, at: Date.now() }));
      } catch (_e) { /* the parent fills the form */ }
      window.location.href = site("/pay-fees");
    } } }, "Pay now");
  }
  function nextRow(record, step) {
    return h("div", { class: "next" }, h("span", {}, step.text), step.fee ? payButton(record, step.fee) : h("a", { class: "btn sun sm", href: "#application-" + record.id }, step.label));
  }

  /* ---------- Pages of the portal (the part after # in the address) ---------- */
  function head(title, text, action) {
    return h("div", { class: "phead" }, h("div", {}, h("h2", {}, title), text && h("p", { class: "muted" }, text)), action);
  }
  function childCard(record) {
    return h("div", { class: "card child" },
      h("div", { class: "ch-top" }, h("span", { class: "av big" }, initials(record.name)),
        h("div", {}, h("h3", { style: "margin:0" }, record.name), h("small", { class: "muted" }, about(record))), stagePill(record)),
      timeline(record), h("p", { class: "sp-text" }, record.text),
      nextSteps(record).map(function (step) { return nextRow(record, step); }),
      h("div", { class: "sp-links" }, h("a", { class: "btn light sm", href: "#application-" + record.id }, "Open application"),
        record.stage === "CONFIRMED" && h("a", { class: "btn navy sm", href: "#letter-" + record.id }, "Admission letter")));
  }
  function updates(limit) {
    var list = [];
    data.records.forEach(function (record) { fromSchool(record).forEach(function (m) { list.push({ m: m, record: record }); }); });
    list.sort(function (a, b) { return a.m.createdAt < b.m.createdAt ? 1 : -1; });
    if (!list.length) return h("p", { class: "muted" }, "Updates from the school show here.");
    return list.slice(0, limit).map(function (item) {
      return h("div", { class: "nt" + (item.m.unread ? " unread" : "") }, h("small", { class: "muted" }, day(item.m.createdAt) + " · " + item.record.name), h("p", {}, item.m.body),
        h("a", { class: "more", href: item.record.kind === "VISIT" ? "#visits" : "#application-" + item.record.id }, "Open"));
    });
  }
  function canCancel(record) { return record.stage === "REQUESTED" || record.stage === "CONFIRMED"; }
  function visitCard(record) {
    return h("div", { class: "card" },
      h("div", { class: "appt" }, h("div", { class: "dt" }, h("b", {}, day(record.visitDate, { day: "numeric" })), h("small", {}, day(record.visitDate, { month: "short" }))),
        h("div", {}, h("b", {}, record.visitType), h("div", { class: "muted" }, day(record.visitDate) + " · " + (record.visitTime || "")), stagePill(record))),
      h("p", { class: "sp-text" }, record.text),
      canCancel(record) && h("button", { class: "btn light sm", type: "button", on: { click: function (event) {
        if (window.confirm("Cancel this visit?")) act(event.currentTarget, post("/" + record.id + "/cancel"), "The visit is cancelled.");
      } } }, "Cancel visit"));
  }
  function home() {
    var list = ofKind("APPLICATION");
    var coming = ofKind("VISIT").filter(canCancel)[0];
    var todo = list.reduce(function (sum, r) { return sum + nextSteps(r).length; }, 0);
    var fees = list.reduce(function (sum, r) { return sum + r.fees.reduce(function (s, f) { return s + f.amountPaise; }, 0); }, 0);
    var kpi = function (value, label, mark, colour) { return h("div", { class: "kpi" }, h("span", { style: "background:" + colour }, mark), h("b", {}, value), h("small", {}, label)); };
    return [
      head("Hello, " + data.parent, "Follow your child's admission here.", h("a", { class: "btn sun", href: site("/apply-online") }, "New application")),
      h("div", { class: "kpis" }, kpi(list.length, "Applications", "A", "var(--navy)"), kpi(todo, "Actions needed", "!", "#b45309"), kpi(rupees(fees), "Fees paid", "₹", "var(--teal)"), kpi(unread(), "New updates", "✉", "#7c3aed")),
      h("div", { class: "pgrid" },
        h("div", { class: "sp-stack" }, list.length ? list.map(childCard) : h("div", { class: "card" }, h("h3", {}, "No applications yet"),
          h("p", {}, "Applications sent with your email address, " + data.email + ", show here by themselves."), h("a", { class: "btn sun", href: site("/apply-online") }, "Apply online"))),
        h("div", { class: "sp-stack" },
          h("div", { class: "card" }, h("h3", {}, "Next visit"),
            coming ? h("p", {}, h("b", {}, day(coming.visitDate) + " · " + (coming.visitTime || "")), h("br"), stageLabel(coming)) : h("p", { class: "muted" }, "No visit booked."),
            h("a", { class: "more", href: coming ? "#visits" : site("/book-campus-visit") }, coming ? "See visits" : "Book a visit")),
          h("div", { class: "card" }, h("h3", {}, "Updates"), updates(4)))),
    ];
  }
  var DOCUMENT_STATE = { VERIFIED: ["Verified", "good"], RECEIVED: ["Being checked", "wait"], REQUESTED: ["Please upload", "bad"], MISSING: ["Not sent", "plain"] };
  function documentRow(record, doc) {
    var state = DOCUMENT_STATE[doc.status];
    var button = h("button", { class: "btn light sm", type: "button", "aria-label": (doc.file ? "Replace " : "Upload ") + doc.label, on: { click: function () { input.click(); } } }, doc.file ? "Replace" : "Upload");
    var input = h("input", { type: "file", accept: ".pdf,.jpg,.jpeg,.png", hidden: true, "aria-label": doc.label, on: { change: function () {
      var file = input.files[0];
      if (!file) return;
      if (file.size > 10 * 1024 * 1024) { say("The file can be at most 10 MB.", true); return; }
      var form = new FormData();
      form.append("label", doc.label);
      form.append("files", file);
      act(button, api("/" + record.id + "/files", { method: "POST", body: form }), doc.label + " is sent.");
    } } });
    var open = record.stage !== "CONFIRMED" && record.stage !== "REJECTED" && doc.status !== "VERIFIED";
    return h("div", { class: "doc" }, h("div", { class: "sp-grow" }, h("b", {}, doc.label), h("br"), h("small", { class: "muted" }, doc.note || (doc.file ? doc.file.name : "PDF, JPG or PNG, up to 10 MB"))), pill(state[0], state[1]), open && [button, input]);
  }
  function conversation(record) {
    var box = h("textarea", { rows: "3", maxlength: "2000", required: true, "aria-label": "Your message", placeholder: "Write to the admission office" });
    var send = h("button", { class: "btn navy sm", type: "submit" }, "Send message");
    return h("div", { class: "card" }, h("h3", {}, "Messages and updates"),
      record.messages.length ? record.messages.map(function (m) {
        return h("div", { class: "sp-msg" + (m.fromSchool ? "" : " is-mine") }, h("small", { class: "muted" }, (m.fromSchool ? data.school : "You") + " · " + day(m.createdAt)), h("p", {}, m.body));
      }) : h("p", { class: "muted" }, "No messages yet."),
      h("form", { class: "field", on: { submit: function (event) {
        event.preventDefault();
        if (box.value.trim()) act(send, post("/" + record.id + "/messages", { body: box.value.trim() }), "Message sent.");
      } } }, box, h("div", { class: "sp-links" }, send)));
  }
  function application(record) {
    return [
      head(record.name, about(record) + " · sent " + day(record.sentAt), record.stage === "CONFIRMED" ? h("a", { class: "btn navy", href: "#letter-" + record.id }, "Admission letter") : stagePill(record)),
      h("div", { class: "sp-stack" },
        h("div", { class: "card" }, timeline(record), h("p", { class: "sp-text" }, record.text), nextSteps(record).filter(function (step) { return step.fee; }).map(function (step) { return nextRow(record, step); })),
        h("div", { class: "card" }, h("h3", {}, "Documents"), h("div", { class: "docs" }, record.documents.map(function (doc) { return documentRow(record, doc); }))),
        h("div", { class: "card" }, h("h3", {}, "Fees paid"), record.fees.length ? record.fees.map(function (fee) {
          return h("div", { class: "payrow" }, h("span", {}, h("b", {}, fee.name), h("br"), h("small", { class: "muted" }, day(fee.paidAt) + " · Order #" + fee.orderNumber)), h("b", {}, rupees(fee.amountPaise)));
        }) : h("p", { class: "muted" }, "No fees paid for this application yet."), h("a", { class: "more", href: site("/account?panel=orders") }, "All payments and receipts")),
        conversation(record)),
    ];
  }
  function visitsPage() {
    var list = ofKind("VISIT");
    return [head("Campus visits", "The admission office confirms the date and time.", h("a", { class: "btn sun", href: site("/book-campus-visit") }, "Book a visit")),
      h("div", { class: "sp-stack" }, list.length ? list.map(visitCard) : h("div", { class: "card" }, h("p", {}, "Visits booked with your email address, " + data.email + ", show here.")))];
  }
  /** The letter carries its own styles, so the printed copy looks the same without the page around it. */
  function letterPaper(record) {
    var l = data.letter;
    var logo = document.querySelector(".site-top img");
    var cell = "padding:8px 10px;border:1px solid #cfd8e3";
    var row = function (name, value) { return value ? h("tr", {}, h("td", { style: cell }, name), h("td", { style: cell }, h("b", {}, value))) : null; };
    return h("div", { style: "max-width:780px;background:#fff;color:#14213d;padding:28px;border:1px solid #cfd8e3;border-radius:12px;line-height:1.6" },
      h("div", { style: "display:flex;gap:12px;align-items:center;border-bottom:3px solid #12305a;padding-bottom:12px;margin-bottom:16px" }, logo && h("img", { src: logo.src, alt: "", width: "54", height: "54" }),
        h("div", {}, h("b", { style: "font-size:20px" }, data.school), h("br"), h("small", {}, l.address))),
      h("p", { style: "text-align:right" }, "Date: " + day(record.confirmedAt)),
      h("p", {}, "To", h("br"), h("b", {}, record.parents), record.address && [h("br"), record.address]),
      h("h3", { style: "text-align:center" }, "ADMISSION CONFIRMATION LETTER"), h("p", {}, "Dear Parent,"),
      h("p", {}, "We are delighted to confirm the admission of ", h("b", {}, record.name), " to ", h("b", {}, record.className), record.year && [" for the academic year ", h("b", {}, record.year)], "."),
      h("table", { style: "width:100%;border-collapse:collapse;margin:14px 0" }, h("tbody", {}, row("Admission number", record.admissionNumber), row("Application reference", record.reference), row("Academic year begins", l.yearStarts), row("Orientation day", l.orientation))),
      l.note && h("p", { style: "white-space:pre-line" }, l.note), h("p", { style: "margin-top:28px" }, h("b", {}, l.signatory), h("br"), l.role));
  }
  function print(paper) {
    var css = "[data-wb-school-print]{display:none}@media print{body>*:not([data-wb-school-print]){display:none!important}[data-wb-school-print]{display:block}}";
    var sheet = h("div", { "data-wb-school-print": "" }, h("style", {}, css), paper.cloneNode(true));
    document.body.appendChild(sheet);
    window.addEventListener("afterprint", function () { sheet.remove(); }, { once: true });
    window.print();
  }
  function letter(record) {
    var paper = letterPaper(record);
    return [head("Admission letter", record.name, h("button", { class: "btn navy", type: "button", on: { click: function () { print(paper); } } }, "Print / save as PDF")), paper];
  }

  /* ---------- Showing it ---------- */
  function say(text, bad) {
    var note = root.querySelector("[data-wb-school-note]");
    if (!note) return;
    note.textContent = text;
    note.hidden = !text;
    note.classList.toggle("is-bad", Boolean(bad));
    if (text) note.scrollIntoView({ block: "center" });
  }
  /** Runs a change, then shows the portal again with the new state. */
  function act(button, work, done) {
    button.disabled = true;
    say("");
    work.then(load).then(function () { say(done); }).catch(function (error) { button.disabled = false; say(error.message, true); });
  }
  function show() {
    var place = window.location.hash.slice(1);
    var match = /^(application|letter)-(.+)$/.exec(place);
    var record = match ? ofKind("APPLICATION").filter(function (r) { return r.id === match[2]; })[0] : null;
    var overview = !record && place !== "visits" && place !== "updates";
    var count = unread();
    var tab = function (href, label, on, badge) { return h("a", { href: href, class: on ? "is-on" : null, "aria-current": on ? "page" : null }, label, badge ? h("em", {}, badge) : null); };
    var content = record ? (match[1] === "letter" && record.stage === "CONFIRMED" ? letter(record) : application(record))
      : place === "visits" ? visitsPage()
      : place === "updates" ? [head("Updates", "Everything the school told you."), h("div", { class: "card" }, updates(100))]
      : home();
    root.textContent = "";
    root.appendChild(h("div", { class: "pbody" },
      h("nav", { class: "pside", "aria-label": "Parent Portal" }, tab("#overview", "Overview", overview),
        ofKind("APPLICATION").map(function (r) { return tab("#application-" + r.id, r.name, r === record); }),
        tab("#visits", "Campus visits", place === "visits"), tab("#updates", "Updates", place === "updates", count),
        h("a", { href: site("/account?panel=orders") }, "Payments"), h("a", { href: site("/account") }, "Account and log out")),
      h("div", { class: "pmain" }, h("p", { class: "info sp-note", role: "status", "data-wb-school-note": "", hidden: true }), content)));
    if (!count || overview || place === "visits") return;
    post("/read").then(function () {
      data.records.forEach(function (r) { fromSchool(r).forEach(function (m) { m.unread = false; }); });
      var badge = root.querySelector(".pside em");
      if (badge) badge.remove();
    }).catch(function () { /* still new next time */ });
  }
  function load() { return api("").then(function (json) { data = json; show(); }); }
  function start() {
    fillFee();
    root = document.querySelector("[data-wb-school-portal]");
    // In the editor and previews (no data-wb-contact on the page) the sample stays.
    if (!root || !document.body.hasAttribute("data-wb-contact") || !apiBase()) return;
    load().then(function () {
      window.addEventListener("hashchange", function () { show(); root.scrollIntoView({ block: "start" }); });
    }).catch(function (error) {
      if (error.status !== 401) {
        root.textContent = "";
        root.appendChild(h("div", { class: "card" }, h("p", {}, error.message), h("button", { class: "btn navy", type: "button", on: { click: function () { window.location.reload(); } } }, "Try again")));
        return;
      }
      try {
        window.sessionStorage.setItem("wb_return_to", JSON.stringify({ path: window.location.pathname + window.location.hash, at: Date.now() }));
      } catch (_e) { /* the account page opens instead */ }
      window.location.replace(site("/login"));
    });
  }

  /** "Pay" in the portal: the fee form opens with this child's fee, class, name and reference. */
  function fillFee() {
    var form = document.querySelector("form[data-wb-booking-checkout]");
    if (!form || form.closest("[data-wb-form-step]")) return;
    var wanted;
    try {
      wanted = JSON.parse(window.sessionStorage.getItem(FEE_KEY) || "null");
      window.sessionStorage.removeItem(FEE_KEY);
    } catch (_e) { return; }
    if (!wanted || Date.now() - wanted.at > 10 * 60 * 1000) return;
    var note = function (name, value) { var el = form.querySelector('[data-wb-booking-note="' + name + '"]'); if (el) el.value = value || ""; };
    note("Student", wanted.student);
    note("Application", wanted.ref);
    var pick = function (select, matches) {
      var option = select && [].slice.call(select.options).filter(matches)[0];
      if (!option) return false;
      select.value = option.value;
      select.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    };
    var tries = 0;
    // The fees come from the shop a moment after the page opens.
    var timer = window.setInterval(function () {
      var products = form.querySelector("select[data-wb-booking-product]");
      var ready = products && products.options.length > 1 && pick(products, function (o) { return o.textContent.trim().toLowerCase().indexOf(wanted.fee.toLowerCase()) === 0; });
      if (ready) pick(form.querySelector("select[data-wb-booking-option]"), function (o) { return o.value === wanted.cls; });
      if (ready || ++tries > 50) window.clearInterval(timer);
    }, 200);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
