/*
 * Small interactions of imported HTML designs (their own JavaScript is stripped for safety):
 *
 *   data-wb-filter="name"              a grid whose children carry data-wb-filter-item="Category"
 *   data-wb-filter-chips="name"        its chip row; each chip has data-wb-filter-chip="Category" ("" = All).
 *                                      The pressed chip gets aria-pressed="true" and the class "on".
 *   data-wb-lightbox                   a click on a picture inside opens it full screen (← → keys, swipe, Esc)
 *   data-wb-prefill="param"            a select / input set from ?param= in the address (matches option text or value)
 *   data-wb-form-next="step"           after an enquiry form is sent, scrolls to data-wb-form-step="step"
 *
 * Plain script with no imports: inlined into published sites and exported code, imported once by the in-app
 * preview. Installing it twice is a no-op.
 */
(function () {
  if (typeof document === "undefined" || typeof window === "undefined" || window.__wbImportedUi) return;
  window.__wbImportedUi = true;

  function closest(node, selector) {
    return node instanceof Element ? node.closest(selector) : null;
  }

  /* ---------- Filter chips ---------- */
  function applyFilter(chips, value) {
    var name = chips.getAttribute("data-wb-filter-chips");
    chips.querySelectorAll("[data-wb-filter-chip]").forEach(function (chip) {
      var on = chip.getAttribute("data-wb-filter-chip") === value;
      chip.setAttribute("aria-pressed", on ? "true" : "false");
      chip.classList.toggle("on", on);
    });
    document.querySelectorAll('[data-wb-filter="' + name + '"]').forEach(function (grid) {
      grid.querySelectorAll("[data-wb-filter-item]").forEach(function (item) {
        item.hidden = value !== "" && item.getAttribute("data-wb-filter-item") !== value;
      });
    });
  }

  document.addEventListener("click", function (event) {
    var chip = closest(event.target, "[data-wb-filter-chip]");
    var chips = chip && chip.closest("[data-wb-filter-chips]");
    if (!chips) return;
    event.preventDefault();
    applyFilter(chips, chip.getAttribute("data-wb-filter-chip") || "");
  });

  /* ---------- Lightbox ---------- */
  var box = null;
  var shown = [];
  var index = 0;

  function caption(img) {
    var figure = img.closest("figure");
    var text = figure && figure.querySelector("figcaption");
    // "Title · Category" for a caption with a <small> line inside.
    var parts = text
      ? Array.prototype.map.call(text.childNodes, function (n) { return (n.textContent || "").replace(/\s+/g, " ").trim(); }).filter(Boolean)
      : [];
    return parts.join(" · ") || img.getAttribute("alt") || "";
  }

  function draw() {
    var img = shown[index];
    if (!box || !img) return;
    var big = box.querySelector("img");
    big.src = img.currentSrc || img.src;
    big.alt = img.alt || "";
    box.querySelector("p").textContent = caption(img) + (shown.length > 1 ? "  ·  " + (index + 1) + " / " + shown.length : "");
  }

  function step(by) {
    if (!shown.length) return;
    index = (index + by + shown.length) % shown.length;
    draw();
  }

  function close() {
    if (!box) return;
    box.remove();
    box = null;
    document.documentElement.style.overflow = "";
  }

  function button(label, text, onClick, css) {
    var b = document.createElement("button");
    b.type = "button";
    b.setAttribute("aria-label", label);
    b.textContent = text;
    b.style.cssText =
      "position:absolute;background:rgba(255,255,255,.12);color:#fff;border:0;width:48px;height:48px;border-radius:50%;font:28px/1 system-ui,sans-serif;cursor:pointer;" +
      css;
    b.addEventListener("click", function (e) {
      e.stopPropagation();
      onClick();
    });
    return b;
  }

  function open(grid, img) {
    shown = Array.prototype.filter.call(grid.querySelectorAll("img"), function (i) {
      var item = i.closest("[data-wb-filter-item]");
      return !(item && item.hidden);
    });
    index = Math.max(0, shown.indexOf(img));
    close();
    box = document.createElement("div");
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.setAttribute("aria-label", "Picture viewer");
    box.style.cssText =
      "position:fixed;inset:0;z-index:2147483000;background:rgba(10,9,8,.94);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:56px 16px 24px";
    var big = document.createElement("img");
    big.style.cssText = "max-width:100%;max-height:calc(100% - 48px);object-fit:contain;display:block";
    var text = document.createElement("p");
    text.style.cssText = "color:#efe9df;font:15px/1.4 system-ui,sans-serif;margin:14px 0 0;text-align:center";
    box.appendChild(big);
    box.appendChild(text);
    box.appendChild(button("Close", "×", close, "top:12px;right:12px"));
    if (shown.length > 1) {
      box.appendChild(button("Previous picture", "‹", function () { step(-1); }, "left:12px;top:50%;transform:translateY(-50%)"));
      box.appendChild(button("Next picture", "›", function () { step(1); }, "right:12px;top:50%;transform:translateY(-50%)"));
    }
    box.addEventListener("click", function (e) {
      if (e.target === box) close();
    });
    var startX = null;
    box.addEventListener("touchstart", function (e) { startX = e.touches[0].clientX; }, { passive: true });
    box.addEventListener("touchend", function (e) {
      if (startX === null) return;
      var dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1);
      startX = null;
    });
    document.body.appendChild(box);
    document.documentElement.style.overflow = "hidden";
    draw();
  }

  document.addEventListener("click", function (event) {
    var grid = closest(event.target, "[data-wb-lightbox]");
    if (!grid || closest(event.target, "a[href], button")) return;
    // The editor canvas uses clicks to select things: no viewer there.
    if (closest(event.target, "[data-wb-editor-canvas], .wb-editor-section-wrap")) return;
    var holder = closest(event.target, "figure, [data-wb-filter-item]") || event.target;
    var img = holder instanceof Element ? (holder.tagName === "IMG" ? holder : holder.querySelector("img")) : null;
    if (!img || !grid.contains(img)) return;
    open(grid, img);
  });

  document.addEventListener("keydown", function (event) {
    if (!box) return;
    if (event.key === "Escape") close();
    else if (event.key === "ArrowRight") step(1);
    else if (event.key === "ArrowLeft") step(-1);
  });

  /* ---------- ?param= prefill ---------- */
  function prefill() {
    var params = new URLSearchParams(window.location.search);
    document.querySelectorAll("[data-wb-prefill]").forEach(function (field) {
      var wanted = params.get(field.getAttribute("data-wb-prefill"));
      if (!wanted) return;
      if (field.tagName === "SELECT") {
        var lower = wanted.trim().toLowerCase();
        Array.prototype.some.call(field.options, function (option) {
          if (option.value.trim().toLowerCase() === lower || option.text.trim().toLowerCase() === lower) {
            field.value = option.value;
            return true;
          }
          return false;
        });
      } else field.value = wanted;
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", prefill);
  else prefill();

  /* ---------- Next step after an enquiry form is sent ---------- */
  document.addEventListener("wb:form-sent", function (event) {
    var form = event.target;
    var next = form instanceof Element && form.getAttribute("data-wb-form-next");
    var target = next && document.querySelector('[data-wb-form-step="' + next + '"]');
    if (!target) return;
    target.hidden = false;
    target.scrollIntoView({ behavior: "smooth", block: "start" });
    var first = target.querySelector("input, select, textarea");
    if (first) setTimeout(function () { try { first.focus({ preventScroll: true }); } catch (_e) { first.focus(); } }, 400);
  });
})();
