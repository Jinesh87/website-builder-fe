/**
 * Imported HTML: icon-only links that come one after another (Instagram, Facebook, WhatsApp…) can sit
 * side by side in one row or stay one per line. Runs in the editor (needs `document`); the result is
 * saved in the HTML, so published pages need no script.
 *
 * - Row: the run is wrapped in `[data-wb-icon-row]` (a <div>, or one <li> holding `[data-wb-icon-cell]`
 *   spans when the links were list items). Global CSS lays the row out.
 * - One per line: the row is undone and the links get `data-wb-icon-stack` so it isn't redone by itself.
 */

export type IconLinkLayout = "row" | "stack";

const ROW = "data-wb-icon-row";
const CELL = "data-wb-icon-cell";
const STACK = "data-wb-icon-stack";
const ICON_ONLY = "data-wb-icon-only";

function parse(html: string): HTMLTemplateElement {
  const template = document.createElement("template");
  template.innerHTML = html;
  return template;
}

const isBlank = (node: Node) => node.nodeType === Node.TEXT_NODE && !node.textContent?.trim();
const isComment = (node: Node) => node.nodeType === Node.COMMENT_NODE;
const meaningful = (parent: Element) => Array.from(parent.childNodes).filter((node) => !isBlank(node) && !isComment(node));

/** The element that holds just this link (e.g. its <li>, <p> or wrapper div), or the link itself. */
function unitOf(anchor: Element): Element {
  let unit = anchor;
  for (;;) {
    const parent = unit.parentElement;
    if (!parent || parent.hasAttribute(ROW) || parent.hasAttribute(CELL)) return unit;
    if (/^(ul|ol|nav|footer|header|section|body)$/i.test(parent.tagName)) return unit;
    const kids = meaningful(parent);
    if (kids.length !== 1 || kids[0] !== unit) return unit;
    unit = parent;
  }
}

function iconAnchorOf(unit: Element): Element | null {
  const anchors = unit.matches("a[href]") ? [unit] : Array.from(unit.querySelectorAll("a[href]"));
  if (anchors.length !== 1 || !anchors[0]!.hasAttribute(ICON_ONLY)) return null;
  return unitOf(anchors[0]!) === unit ? anchors[0]! : null;
}

/** Next/previous element sibling, but only if nothing but whitespace or comments sits in between. */
function neighbour(el: Element, dir: "next" | "previous"): Element | null {
  let node = dir === "next" ? el.nextSibling : el.previousSibling;
  while (node && (isBlank(node) || isComment(node))) node = dir === "next" ? node.nextSibling : node.previousSibling;
  return node && node.nodeType === Node.ELEMENT_NODE ? (node as Element) : null;
}

/** All link units in the unbroken run of icon-only links around `unit` (document order). */
function runAround(unit: Element): Element[] {
  const run = [unit];
  for (let el = neighbour(unit, "previous"); el && iconAnchorOf(el); el = neighbour(el, "previous")) run.unshift(el);
  for (let el = neighbour(unit, "next"); el && iconAnchorOf(el); el = neighbour(el, "next")) run.push(el);
  return run;
}

function wrap(run: Element[]): void {
  const first = run[0]!;
  const parent = first.parentNode!;
  run.forEach((unit) => unit.removeAttribute(STACK));
  if (first.tagName.toLowerCase() === "li") {
    const row = first.cloneNode(false) as Element;
    row.setAttribute(ROW, "li");
    for (const unit of run) {
      const cell = first.ownerDocument.createElement("span");
      cell.setAttribute(CELL, "");
      while (unit.firstChild) cell.appendChild(unit.firstChild);
      row.appendChild(cell);
    }
    parent.insertBefore(row, first);
    run.forEach((unit) => unit.remove());
    return;
  }
  const row = first.ownerDocument.createElement("div");
  row.setAttribute(ROW, "div");
  parent.insertBefore(row, first);
  run.forEach((unit) => row.appendChild(unit));
}

function unwrap(row: Element): void {
  const parent = row.parentNode!;
  if (row.getAttribute(ROW) === "li") {
    for (const cell of Array.from(row.children)) {
      const li = row.cloneNode(false) as Element;
      li.removeAttribute(ROW);
      li.setAttribute(STACK, "");
      while (cell.firstChild) li.appendChild(cell.firstChild);
      parent.insertBefore(li, row);
    }
  } else {
    for (const unit of Array.from(row.children)) {
      unit.setAttribute(STACK, "");
      parent.insertBefore(unit, row);
    }
  }
  row.remove();
}

function anchorAt(template: HTMLTemplateElement, index: number): Element | undefined {
  return template.content.querySelectorAll("a[href]")[index];
}

/** How link #index's run of icon-only links shows, or null when there's no run (not icon-only, or alone). */
export function readIconLinkLayout(html: string, index: number): IconLinkLayout | null {
  if (typeof document === "undefined") return null;
  const anchor = anchorAt(parse(html), index);
  if (!anchor?.hasAttribute(ICON_ONLY)) return null;
  if (anchor.closest(`[${ROW}]`)) return "row";
  return runAround(unitOf(anchor)).length > 1 ? "stack" : null;
}

/** Puts link #index's run of icon-only links side by side, or back to one per line. */
export function setIconLinkLayout(html: string, index: number, layout: IconLinkLayout): string {
  if (typeof document === "undefined") return html;
  const template = parse(html);
  const anchor = anchorAt(template, index);
  if (!anchor) return html;
  const row = anchor.closest(`[${ROW}]`);
  if (layout === "stack") {
    if (row) unwrap(row);
    else runAround(unitOf(anchor)).forEach((unit) => unit.setAttribute(STACK, ""));
  } else if (!row && anchor.hasAttribute(ICON_ONLY)) {
    const run = runAround(unitOf(anchor));
    if (run.length > 1) wrap(run);
  }
  return template.innerHTML;
}

/** After a link becomes icon-only: join it to neighbouring icon-only links, unless they were set to one per line. */
export function autoRowIconLink(html: string, index: number): string {
  if (typeof document === "undefined") return html;
  const template = parse(html);
  const anchor = anchorAt(template, index);
  if (!anchor?.hasAttribute(ICON_ONLY) || anchor.closest(`[${ROW}]`)) return html;
  const run = runAround(unitOf(anchor));
  if (run.length < 2 || run.some((unit) => unit.hasAttribute(STACK))) return html;
  return setIconLinkLayout(html, index, "row");
}
