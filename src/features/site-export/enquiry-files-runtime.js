/*
 * Files on website forms (e.g. a bulk-order list or Bill of Quantities): `<input type="file">` fields in an
 * enquiry form. The form itself is sent as before (static-runtime.js, quote-basket-runtime.js); its reply carries an
 * upload pass, and the files are then posted to `<site>/enquiry-files` for that enquiry. Each file keeps the name of
 * its field (`data-wb-file-label`, else the field's <label>), so the owner sees "BOQ: tender.xlsx" in Enquiries.
 *
 * Exposes window.wbEnquiryFiles = { check(form), send(contactUrl, pass, form) }. No dependencies.
 */
(function () {
  "use strict";
  if (typeof window === "undefined" || window.wbEnquiryFiles) return;

  var MAX_MB = 10;
  var MAX_FILES = 6;
  var TYPES = /\.(jpe?g|png|webp|heic|heif|pdf|docx?|xlsx?|csv|txt|dwg|dxf|zip)$/i;

  function inputs(form) {
    return Array.prototype.slice.call(form.querySelectorAll('input[type="file"]'));
  }
  function labelOf(input) {
    var own = input.getAttribute("data-wb-file-label");
    if (own) return own;
    var field = input.closest(".field") || input.parentNode;
    var label = (input.id && document.querySelector('label[for="' + input.id + '"]')) || (field && field.querySelector("label"));
    var text = label ? label.textContent || "" : "";
    return text.replace(/\(optional\)/i, "").replace(/\s+/g, " ").trim() || "Attachment";
  }
  function picked(form) {
    var list = [];
    inputs(form).forEach(function (input) {
      Array.prototype.forEach.call(input.files || [], function (file) {
        list.push({ file: file, label: labelOf(input) });
      });
    });
    return list;
  }

  /** A message for the visitor when the chosen files can't be sent, else null. */
  function check(form) {
    var list = picked(form);
    if (list.length > MAX_FILES) return "You can attach at most " + MAX_FILES + " files.";
    for (var i = 0; i < list.length; i++) {
      var file = list[i].file;
      if (!TYPES.test(file.name)) return '"' + file.name + '" can\'t be sent. Use PDF, Word, Excel, CSV, pictures, CAD or ZIP files.';
      if (file.size > MAX_MB * 1024 * 1024) return '"' + file.name + '" is over ' + MAX_MB + " MB.";
      if (file.size === 0) return '"' + file.name + '" is empty.';
    }
    return null;
  }

  /** Sends the form's files for the enquiry the pass belongs to. Resolves with the number sent. */
  function send(contactUrl, pass, form) {
    var list = picked(form);
    if (!list.length || !pass) return Promise.resolve(0);
    var body = new FormData();
    body.append("pass", pass);
    body.append(
      "labels",
      JSON.stringify(
        list.map(function (item) {
          return item.label;
        }),
      ),
    );
    list.forEach(function (item) {
      body.append("files", item.file, item.file.name);
    });
    var url = String(contactUrl).replace(/\/contact$/, "/enquiry-files");
    return fetch(url, { method: "POST", body: body }).then(function (response) {
      return response
        .json()
        .catch(function () {
          return {};
        })
        .then(function (json) {
          if (!response.ok) {
            var error = json.error;
            throw new Error((typeof error === "string" ? error : error && error.message) || "Your files could not be sent.");
          }
          return json.files || list.length;
        });
    });
  }

  window.wbEnquiryFiles = { check: check, send: send };
})();
