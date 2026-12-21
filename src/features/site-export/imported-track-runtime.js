/*
 * "Track application" of imported HTML designs:
 *   data-wb-track-form    reference + phone → data-wb-track-result with the stage of that enquiry
 *   data-wb-track="name"  the name, reference or date sent; data-wb-track-stage="1" a step; data-wb-track-text="1" its words
 * A site with its own steps (school admissions) answers with their names and words. Plain script, no imports; safe to
 * install twice.
 */
(function () {
  if (typeof document === "undefined" || typeof window === "undefined" || window.__wbImportedTrack) return;
  window.__wbImportedTrack = true;

  function all(selector, root) {
    return [].slice.call((root || document).querySelectorAll(selector));
  }

  /* ---------- Track by reference and phone ---------- */
  function trackUrl() {
    var contact = document.body.getAttribute("data-wb-contact");
    return contact ? contact.replace(/\/contact$/, "/enquiry-status") : null;
  }
  /** Steps named by the site: { steps: ["Submitted", …], stage: 2, text }; no steps once it is closed. */
  function showSteps(result, found) {
    var marks = all("[data-wb-track-stage]", result);
    var list = marks[0].parentNode;
    list.style.display = found.steps.length ? "" : "none";
    list.style.gridTemplateColumns = "repeat(" + Math.max(1, found.steps.length) + ", minmax(0, 1fr))";
    found.steps.forEach(function (name, index) {
      var mark = marks[index] || list.appendChild(marks[0].cloneNode(true));
      var done = index + 1 < found.stage || found.stage === found.steps.length;
      mark.querySelector("i").textContent = index + 1;
      mark.querySelector("b").textContent = name;
      mark.classList.toggle("is-done", done);
      mark.classList.toggle("is-current", !done && index + 1 === found.stage);
    });
    marks.slice(found.steps.length || marks.length).forEach(function (mark) { mark.remove(); });
    all("[data-wb-track-text]", result).forEach(function (el, index) { el.hidden = index > 0; if (!index) el.textContent = found.text; });
  }
  document.addEventListener("submit", function (event) {
    var form = event.target;
    if (!(form instanceof HTMLFormElement) || !form.hasAttribute("data-wb-track-form")) return;
    event.preventDefault();
    var url = trackUrl();
    var result = document.querySelector("[data-wb-track-result]");
    var status = form.querySelector("[data-wb-track-status]");
    var button = form.querySelector('[type="submit"]');
    if (!url || !result) return;
    result.hidden = true;
    if (status) status.textContent = "Checking…";
    if (button) button.disabled = true;
    var value = function (name) { var el = form.querySelector('[name="' + name + '"]'); return el ? el.value : ""; };
    fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reference: value("reference"), phone: value("phone") }),
    })
      .then(function (response) {
        return response.json().catch(function () { return {}; }).then(function (json) {
          if (!response.ok) throw new Error(typeof json.error === "string" ? json.error : (json.error && json.error.message) || "Please try again in a moment.");
          return json;
        });
      })
      .then(function (found) {
        if (status) status.textContent = "";
        var put = function (name, text) { all('[data-wb-track="' + name + '"]', result).forEach(function (el) { el.textContent = text; }); };
        put("name", found.name);
        put("reference", found.reference);
        put("sent", new Date(found.sentAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }));
        // A school site answers with its own steps and words (see backend modules/school).
        if (found.text) showSteps(result, found);
        else all("[data-wb-track-stage]", result).forEach(function (el) {
          var stage = Number(el.getAttribute("data-wb-track-stage"));
          el.classList.toggle("is-done", stage < found.stage || found.stage === 3);
          el.classList.toggle("is-current", stage === found.stage && found.stage < 3);
        });
        if (!found.text) all("[data-wb-track-text]", result).forEach(function (el) { el.hidden = Number(el.getAttribute("data-wb-track-text")) !== found.stage; });
        result.hidden = false;
        result.scrollIntoView({ behavior: "smooth", block: "nearest" });
      })
      .catch(function (error) { if (status) status.textContent = error.message; })
      .then(function () { if (button) button.disabled = false; });
  });
})();
