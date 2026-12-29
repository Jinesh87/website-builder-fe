/**
 * Picture sliders (data-wb-slider) inside the editor canvas: one slide at a time like the live site, no autoplay,
 * with "‹ Slide 1 of 3 ›" arrows to flip between them. The live page and preview use imported-ui-runtime.js.
 * `current` keeps the slide shown across re-renders of the block (its markup is replaced on every edit).
 */
const slidesOf = (box: Element) => Array.from(box.children).filter((el) => el.hasAttribute("data-wb-slide"));

function show(box: Element, index: number, current: { value: number }) {
  const slides = slidesOf(box);
  const at = ((index % slides.length) + slides.length) % slides.length;
  // Same movement as the live page: › always comes in from the right, also from the last slide to the first.
  const back = index < current.value;
  current.value = at;
  const next = slides[at] as HTMLElement;
  if (!next.classList.contains("is-active")) {
    next.classList.add("wb-slide-set");
    next.classList.toggle("is-before", back);
    void next.offsetWidth;
    next.classList.remove("wb-slide-set");
  }
  slides.forEach((slide, n) => {
    if (n !== at && slide.classList.contains("is-active")) slide.classList.toggle("is-before", !back);
    slide.classList.toggle("is-active", n === at);
  });
  const label = box.querySelector(":scope > .wb-slider-editnav span");
  if (label) label.textContent = `Slide ${at + 1} of ${slides.length}`;
}

export function attachEditorSliders(root: HTMLElement | null, current: { value: number }): () => void {
  if (!root || !root.closest(".wb-editor-section-wrap")) return () => {};
  const added: Element[] = [];
  root.querySelectorAll("[data-wb-slider]").forEach((box) => {
    box.querySelector(":scope > .wb-slider-editnav")?.remove();
    const slides = slidesOf(box);
    if (slides.length < 2) {
      box.classList.remove("wb-slider-on");
      slides.forEach((slide) => slide.classList.remove("is-active", "is-before"));
      return;
    }
    const doc = box.ownerDocument;
    const nav = doc.createElement("div");
    nav.className = "wb-slider-editnav";
    nav.setAttribute("contenteditable", "false");
    const button = (text: string, label: string, step: number) => {
      const el = doc.createElement("button");
      el.type = "button";
      el.textContent = text;
      el.setAttribute("aria-label", label);
      el.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        show(box, current.value + step, current);
      });
      return el;
    };
    nav.append(button("‹", "Previous slide", -1), doc.createElement("span"), button("›", "Next slide", 1));
    box.appendChild(nav);
    added.push(nav);
    box.classList.add("wb-slider-on");
    show(box, Math.min(current.value, slides.length - 1), current);
  });
  return () => added.forEach((nav) => nav.remove());
}
