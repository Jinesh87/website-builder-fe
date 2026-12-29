/*
 * Small interactions of imported HTML designs (their own JavaScript is stripped for safety):
 *
 *   data-wb-filter="name"              a grid whose children carry data-wb-filter-item="Category"
 *   data-wb-filter-chips="name"        its chip row; each chip has data-wb-filter-chip="Category" ("" = All).
 *                                      The pressed chip gets aria-pressed="true" and the class "on".
 *   data-wb-lightbox                   a click on a picture inside opens it full screen (← → keys, swipe, Esc)
 *   data-wb-prefill="param"            a select / input set from ?param= in the address (matches option text or value)
 *   data-wb-form-next="step"           after an enquiry form is sent, scrolls to data-wb-form-step="step"
 *   data-wb-slider / data-wb-slide     picture slider: each slide has its own picture and words (see below)
 *   data-wb-rise                       words that rise in slowly the first time they scroll into view. Not in the editor.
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

  /* ---------- Picture slider ----------
   * data-wb-slider holding data-wb-slide children (each with its own picture and words). Two or more slides slide sideways
   * by themselves every 5 s (data-wb-slider-ms to change, data-wb-slider-auto="off" for no autoplay), with dots under
   * the banner and swipe; one slide stays a plain banner. With data-wb-slider-text="same" (one set of words, only the
   * pictures change) the dots and ‹ › arrows sit on the picture instead. Autoplay pauses while the
   * pointer is on the dots or arrows, for a while after they are used, in a hidden tab and for visitors who turn off
   * animations. The next slide always comes in from the right, also from the last one back to the first; only ‹, a
   * swipe back and an earlier dot come from the left. Slides added or removed in the editor are picked up on the next tick. The editor canvas uses
   * site-kit/slider-editor.ts.
   */
  var SLIDE_MS = 5000;
  function slidesOf(box) {
    return Array.prototype.filter.call(box.children, function (el) { return el.hasAttribute("data-wb-slide"); });
  }
  /** Same-words sliders: every slide's picture is laid exactly over slide 1's, so the frame never moves. */
  function alignPictures(box) {
    var slides = slidesOf(box);
    var first = slides[0] && slides[0].querySelector(":scope > img");
    if (!first) return;
    var target = first.getBoundingClientRect();
    slides.slice(1).forEach(function (slide) {
      var img = slide.querySelector(":scope > img");
      if (!img) return;
      img.style.translate = "";
      var r = img.getBoundingClientRect();
      var dx = Math.round(target.left - r.left), dy = Math.round(target.top - r.top);
      if (dx || dy) img.style.translate = dx + "px " + dy + "px";
    });
  }
  /** Same-words sliders: dots along the bottom of the shown picture, arrows on its sides. Others: dots under the banner. */
  function placeControls(box) {
    var slide = box.querySelector(":scope > [data-wb-slide].is-active");
    if (box.getAttribute("data-wb-slider-text") === "same") alignPictures(box);
    var img = box.getAttribute("data-wb-slider-text") === "same" && slide && slide.querySelector(":scope img");
    var dots = box.querySelector(":scope > .wb-slider-dots");
    var arrows = box.querySelectorAll(":scope > .wb-slider-arrow");
    if (!dots) return;
    var outer = box.getBoundingClientRect();
    var r = img && img.getBoundingClientRect();
    if (!r || r.width < 40) {
      dots.removeAttribute("style");
      arrows.forEach(function (a) { a.removeAttribute("style"); });
      return;
    }
    var left = r.left - outer.left, top = r.top - outer.top;
    dots.style.cssText = "left:" + left + "px;width:" + r.width + "px;right:auto;top:" + (top + r.height - 30) + "px;bottom:auto";
    arrows.forEach(function (a) {
      var prev = a.getAttribute("data-wb-slide-step") === "-1";
      a.style.cssText = "top:" + (top + r.height / 2) + "px;" + (prev ? "left:" + (left + 12) + "px" : "left:" + (left + r.width - 12) + "px;right:auto;transform:translate(-100%,-50%)");
    });
  }
  /** Gets a slide's pictures ready before they move, so the slide doesn't stutter. */
  function warmUp(slide) {
    slide.querySelectorAll("img").forEach(function (img) {
      img.loading = "eager";
      if (img.decode) img.decode().catch(function () {});
    });
  }
  function showSlide(box, index) {
    var slides = slidesOf(box);
    if (!slides.length) return;
    var current = ((index % slides.length) + slides.length) % slides.length;
    var back = index < (box.__wbSlide || 0);
    var next = slides[current];
    if (!next.classList.contains("is-active")) {
      // Wait on the side it comes from, without being seen moving there.
      next.classList.add("wb-slide-set");
      next.classList.toggle("is-before", back);
      void next.offsetWidth;
      next.classList.remove("wb-slide-set");
    }
    slides.forEach(function (slide, n) {
      if (n !== current && slide.classList.contains("is-active")) slide.classList.toggle("is-before", !back);
      slide.classList.toggle("is-active", n === current);
      slide.setAttribute("aria-hidden", n === current ? "false" : "true");
    });
    box.__wbSlide = current;
    box.__wbWaited = 0;
    var dots = box.querySelector(":scope > .wb-slider-dots");
    if (dots) Array.prototype.forEach.call(dots.children, function (dot, n) { dot.setAttribute("aria-current", n === current ? "true" : "false"); });
    placeControls(box);
    warmUp(slides[(current + 1) % slides.length]);
  }
  function control(className, label, attr, value, text) {
    var el = document.createElement("button");
    el.type = "button";
    el.className = className;
    el.setAttribute("aria-label", label);
    el.setAttribute(attr, value);
    if (text) el.textContent = text;
    return el;
  }
  function setupSlider(box) {
    if (box.closest(".wb-editor-section-wrap")) return;
    var slides = slidesOf(box);
    if (box.__wbCount === slides.length && box.classList.contains("wb-slider-on") === slides.length > 1) return;
    box.__wbCount = slides.length;
    box.querySelectorAll(":scope > .wb-slider-dots, :scope > .wb-slider-arrow").forEach(function (el) { el.remove(); });
    if (slides.length < 2) {
      box.classList.remove("wb-slider-on");
      slides.forEach(function (slide) { slide.classList.remove("is-active", "is-before"); slide.removeAttribute("aria-hidden"); });
      return;
    }
    var dots = document.createElement("div");
    dots.className = "wb-slider-dots";
    slides.forEach(function (_slide, n) { dots.appendChild(control("", "Show slide " + (n + 1), "data-wb-slide-to", String(n))); });
    box.appendChild(control("wb-slider-arrow wb-slider-prev", "Previous slide", "data-wb-slide-step", "-1", "‹"));
    box.appendChild(control("wb-slider-arrow wb-slider-next", "Next slide", "data-wb-slide-step", "1", "›"));
    box.appendChild(dots);
    box.classList.add("wb-slider-on");
    showSlide(box, Math.min(box.__wbSlide || 0, slides.length - 1));
  }
  function setupSliders() {
    document.querySelectorAll("[data-wb-slider]").forEach(setupSlider);
  }
  document.addEventListener("click", function (event) {
    var button = closest(event.target, "[data-wb-slide-to], [data-wb-slide-step]");
    var box = button && button.closest("[data-wb-slider]");
    if (!box) return;
    var step = button.getAttribute("data-wb-slide-step");
    showSlide(box, step ? (box.__wbSlide || 0) + Number(step) : Number(button.getAttribute("data-wb-slide-to")));
    box.__wbHeldUntil = Date.now() + SLIDE_MS * 2;
  });
  var swipeStart = null;
  document.addEventListener("touchstart", function (event) {
    var box = closest(event.target, "[data-wb-slider].wb-slider-on");
    swipeStart = box && event.touches.length === 1 ? { box: box, x: event.touches[0].clientX, y: event.touches[0].clientY } : null;
  }, { passive: true });
  document.addEventListener("touchend", function (event) {
    if (!swipeStart || !event.changedTouches.length) return;
    var dx = event.changedTouches[0].clientX - swipeStart.x;
    var dy = event.changedTouches[0].clientY - swipeStart.y;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      showSlide(swipeStart.box, (swipeStart.box.__wbSlide || 0) + (dx < 0 ? 1 : -1));
      swipeStart.box.__wbHeldUntil = Date.now() + SLIDE_MS * 2;
    }
    swipeStart = null;
  }, { passive: true });
  window.addEventListener("resize", function () { document.querySelectorAll("[data-wb-slider].wb-slider-on").forEach(placeControls); });
  setInterval(function () {
    setupSliders();
    if (document.hidden || (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)) return;
    document.querySelectorAll("[data-wb-slider].wb-slider-on").forEach(function (box) {
      placeControls(box);
      if (box.getAttribute("data-wb-slider-auto") === "off") return;
      if (box.querySelector(":scope > .wb-slider-dots:hover, :scope > .wb-slider-arrow:hover")) return;
      if (box.__wbHeldUntil && Date.now() < box.__wbHeldUntil) return;
      box.__wbWaited = (box.__wbWaited || 0) + 1000;
      if (box.__wbWaited >= (Number(box.getAttribute("data-wb-slider-ms")) || SLIDE_MS)) showSlide(box, (box.__wbSlide || 0) + 1);
    });
  }, 1000);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", setupSliders);
  else setupSliders();

  /* ---------- Words that rise in slowly as the page scrolls (data-wb-rise) ---------- */
  // Hidden only once this script runs (no script = words simply show); never in the editor or with animations off.
  function setupRise() {
    var calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (calm || typeof IntersectionObserver === "undefined") return;
    var seen = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("wb-risen");
        seen.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -12% 0px", threshold: 0.15 });
    function watch() {
      document.querySelectorAll("[data-wb-rise]:not(.wb-rise-on)").forEach(function (node) {
        if (closest(node, ".wb-editor-section-wrap")) return;
        node.classList.add("wb-rise-on");
        seen.observe(node);
      });
    }
    watch();
    // Pages that render late (client navigation) get their words watched too.
    new MutationObserver(watch).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", setupRise);
  else setupRise();
})();
