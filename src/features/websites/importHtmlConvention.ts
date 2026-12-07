/**
 * Guide shown on the "Import HTML" step. The markers it documents are read by:
 *  - backend html-import-components.ts (pages, blocks, header/footer detection, block names), and
 *  - site-kit/imported-html-convert.ts (data-wb-section type, data-wb-field / data-wb-item hints
 *    used when a block is converted to a builder section), and
 *  - features/site-export/imported-menu-runtime.js (data-wb-nav-toggle / data-wb-nav / data-wb-nav-open-class
 *    for mobile menus).
 */
import { CONVERTIBLE_TYPES, type ConvertibleType } from "../../site-kit/imported-html-convert.ts";

/** What happens to any HTML, tagged or not. */
export const IMPORT_MARKUP_SUMMARY = [
  "Each top-level block inside <main> becomes one editable block, keeping its look.",
  "<header> and <footer> outside <main> become the site-wide header and footer.",
  "Pages: put each page in its own .html file (index.html is Home, about.html becomes /about), or wrap pages in data-wb-page=\"slug\" inside one file.",
  "Use relative paths for CSS, images and fonts; they're uploaded together in a .zip.",
  "Scripts are removed from the published site, so don't rely on JavaScript for anything people click: no JS sliders, tabs or accordions (use <details>/<summary> for show/hide). Content your script builds is kept as it first appears.",
] as const;

/** Optional markers: they make the split and the conversion to builder sections exact. */
export const IMPORT_MARKER_RULES = [
  'data-wb-section="TYPE" on a block chooses the builder section it converts to (types listed below). Without it, the type is guessed from the content.',
  'data-wb-field="…" marks a part of a block: heading, eyebrow, subheading, primaryCta, secondaryCta, image.',
  'data-wb-item marks each repeated card; inside it use data-wb-field: title, description, image, link, price, role.',
] as const;

/**
 * Mobile menu contract, read by features/site-export/imported-menu-runtime.js (the only script that
 * opens imported menus) and backend html-import-css.ts (keeps the declared open-class and
 * [aria-expanded] rules). The runtime only toggles one class on the menu and aria-expanded on the
 * button, so the rules below make the CSS rely on nothing else.
 */
export const IMPORT_MENU_RULES = [
  'Menu button inside the <header>: <button type="button" data-wb-nav-toggle aria-label="Open menu" aria-expanded="false">.',
  'On the element holding the menu links (usually the <nav>): data-wb-nav data-wb-nav-open-class="open". Write every link in the HTML.',
  'We only add the class open to the menu and set aria-expanded="true" on the button (removed on the next tap, a link tap or Escape). Don\'t open the menu with inline styles, <body>/<header> classes or scripts.',
  'CSS: in a mobile media query hide the menu and show it with .menu.open; hide the button on desktop; switch ☰ to ✕ with [aria-expanded="true"] on the button.',
  "Sub-menus: <details><summary>Products</summary> …links… </details>.",
  'Current page: we set aria-current="page" on the menu link of the page being viewed, so style it with a[aria-current="page"] (or add data-wb-nav-current-class="active" on the menu to also get that class).',
] as const;

/** The header used by the template; follows IMPORT_MENU_RULES. */
export const IMPORT_MENU_HTML = `<header class="site-header">
    <a href="index.html" class="logo"><img src="images/logo.png" alt="My business"></a>
    <button type="button" class="menu-button" data-wb-nav-toggle aria-label="Open menu" aria-expanded="false">
      <span class="bars">☰</span><span class="close">✕</span>
    </button>
    <nav class="menu" data-wb-nav data-wb-nav-open-class="open">
      <a href="index.html">Home</a>
      <details>
        <summary>Products</summary>
        <a href="plywood.html">Plywood</a>
        <a href="doors.html">Doors</a>
      </details>
      <a href="contact.html">Contact</a>
    </nav>
  </header>`;

/** CSS for the template's header (css/style.css). */
export const IMPORT_MENU_CSS = `.site-header { position: relative; display: flex; align-items: center; justify-content: space-between; }
.menu { display: flex; gap: 24px; }
.menu-button, .menu-button .close { display: none; }
@media (max-width: 768px) {
  .menu-button { display: block; }
  .menu { display: none; position: absolute; top: 100%; left: 0; right: 0; flex-direction: column; background: #fff; padding: 16px; }
  .menu.open { display: flex; }
  .menu-button[aria-expanded="true"] .bars { display: none; }
  .menu-button[aria-expanded="true"] .close { display: inline; }
}`;

/**
 * What a form needs to send enquiries on the published site. Read by backend html-import-forms.ts
 * (field list the contact endpoint validates against), site-kit/imported-html-convert.ts (fields of
 * a converted contact section) and features/site-export/static-runtime.js (posting on submit).
 */
export const IMPORT_FORM_RULES = [
  "Put every field and the send button inside one real <form>. Inputs in plain <div>s are not sent.",
  'Use real controls (<input>, <select>, <textarea>): radio buttons for one choice, checkboxes for several. Send with <button type="submit">; buttons or <div>s driven by JavaScript do nothing.',
  'Give each field a name, e.g. name="email". Radio buttons and checkboxes in the same group share one name.',
  'Label each field with a <label> (wrapping the input or using for="id"). Put a group of radio buttons or checkboxes in a <fieldset> with a <legend>.',
  'Mark required fields with the required attribute or a * in the label. Use type="email", type="tel", type="number" or type="date" where it fits.',
  "Include an email or phone field so the shop can reply.",
] as const;

/** What each builder section type is for; `satisfies` makes a new type fail to compile until documented. */
const SECTION_TYPE_USES = {
  hero: "Main banner: heading, text, buttons, image or video",
  features: "Grid of short benefits (title + description)",
  services: "Cards for products or services, with image, price and link",
  faq: "Questions and answers (<details>/<summary> works)",
  cta: "Call-to-action band with one or two buttons",
  contact: "Contact details and an enquiry <form>",
  testimonials: "Customer quotes (<blockquote> + name)",
  team: "People with photo, name and role",
  pricing: "Plans with price, features and button",
  text: "Heading and paragraphs",
  split: "Text and bullet points beside an image",
  gallery: "Image grid",
  logos: "Row of client or partner logos",
  media: "Single image or video",
  stats: "Big numbers with labels",
} satisfies Record<ConvertibleType, string>;

/** Builder section types a block can convert to (`data-wb-section` values). */
export const IMPORT_SECTION_TYPES = CONVERTIBLE_TYPES.map((type) => ({ type, use: SECTION_TYPE_USES[type] }));

/** Starter template users can copy. Opens correctly in a browser as-is. */
export const IMPORT_MARKUP_TEMPLATE = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>My business</title>
  <link rel="stylesheet" href="css/style.css">
</head>
<body>

  <!-- Site header: shared by every page. The menu follows the mobile menu rules. -->
  ${IMPORT_MENU_HTML}

  <main>
    <!-- Each top-level block here becomes one block on the page -->
    <section data-wb-section="hero">
      <span data-wb-field="eyebrow">Since 1998</span>
      <h1 data-wb-field="heading">Furniture for every home</h1>
      <p data-wb-field="subheading">Quality plywood and custom furniture.</p>
      <a data-wb-field="primaryCta" href="contact.html">Get a quote</a>
      <img data-wb-field="image" src="images/hero.jpg" alt="Showroom">
    </section>

    <section data-wb-section="services">
      <h2 data-wb-field="heading">Our products</h2>
      <article data-wb-item>
        <img data-wb-field="image" src="images/plywood.jpg" alt="Plywood">
        <h3 data-wb-field="title">Plywood</h3>
        <p data-wb-field="description">Everyday boards for furniture.</p>
      </article>
      <article data-wb-item>
        <img data-wb-field="image" src="images/doors.jpg" alt="Doors">
        <h3 data-wb-field="title">Doors</h3>
        <p data-wb-field="description">Made to your size.</p>
      </article>
    </section>

    <section data-wb-section="faq">
      <h2 data-wb-field="heading">Questions</h2>
      <details><summary>Do you deliver?</summary><p>Yes, across the city.</p></details>
      <details><summary>Custom sizes?</summary><p>Yes, any size.</p></details>
    </section>

    <section data-wb-section="contact">
      <h2 data-wb-field="heading">Send an enquiry</h2>
      <p>Phone: <a href="tel:+919876543210">+91 98765 43210</a></p>
      <form>
        <label>Your name * <input name="name" required></label>
        <label>Phone * <input type="tel" name="phone" required></label>
        <fieldset>
          <legend>Interested in</legend>
          <label><input type="checkbox" name="interest" value="Doors"> Doors</label>
          <label><input type="checkbox" name="interest" value="Plywood"> Plywood</label>
        </fieldset>
        <label>Message <textarea name="message"></textarea></label>
        <button type="submit">Send</button>
      </form>
    </section>
  </main>

  <!-- Site footer: shared by every page -->
  <footer>
    <div><h4>Quick links</h4><a href="index.html">Home</a> <a href="contact.html">Contact</a></div>
    <p>© 2026 My business</p>
  </footer>

</body>
</html>
`;

/** Rules + types + template for the clipboard. */
export const IMPORT_MARKUP_COPY_TEXT = [
  "How import works",
  ...IMPORT_MARKUP_SUMMARY.map((rule) => `• ${rule}`),
  "",
  "Optional markers",
  ...IMPORT_MARKER_RULES.map((rule) => `• ${rule}`),
  "",
  "Mobile menu (required when the header has a menu button)",
  ...IMPORT_MENU_RULES.map((rule) => `• ${rule}`),
  "",
  "Menu CSS for the template's header (css/style.css):",
  "",
  IMPORT_MENU_CSS,
  "",
  "Forms",
  ...IMPORT_FORM_RULES.map((rule) => `• ${rule}`),
  "",
  "Section types (data-wb-section)",
  ...IMPORT_SECTION_TYPES.map(({ type, use }) => `• ${type}: ${use}`),
  "",
  "Template (index.html):",
  "",
  IMPORT_MARKUP_TEMPLATE.trimEnd(),
].join("\n");
