import { createContext, Fragment, useContext, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import type { LanguageButtonSettings, LanguageLabelStyle, LanguageSwitcherVariant } from "./language-switcher-types.ts";

/**
 * Editor-only preview of a multi-language site's language menu. On the live site the backend builds
 * the real menu (live-language-switcher.ts); this draws a look-alike so owners see where it goes.
 */

export type PreviewLanguage = { code: string; name: string };

/**
 * In the editor: the site's languages, main language first, or [] when it has no extra languages.
 * null outside the editor, where the live site's own script draws the menu.
 */
const SiteLanguagesPreviewContext = createContext<PreviewLanguage[] | null>(null);

export const SiteLanguagesPreviewProvider = SiteLanguagesPreviewContext.Provider;

export function useSiteLanguagesPreview(): PreviewLanguage[] | null {
  return useContext(SiteLanguagesPreviewContext);
}

const CSS = `
.wb-langp { position: relative; display: inline-flex; font-size: 14px; font-weight: 500; line-height: 1.2; }
.wb-langp summary { list-style: none; display: flex; align-items: center; gap: 6px; cursor: default; padding: 6px 10px; border-radius: 999px; border: 1px solid color-mix(in srgb, currentColor 25%, transparent); }
.wb-langp summary::-webkit-details-marker { display: none; }
.wb-langp.is-floating { position: fixed; bottom: 16px; left: 16px; z-index: 60; color: var(--wb-text, #111); }
.wb-langp.is-floating.is-right { left: auto; right: 16px; }
.wb-langp.is-floating summary { padding: 8px 12px; background: var(--wb-bg, #fff); border-color: rgba(0,0,0,.12); box-shadow: 0 4px 14px rgba(0,0,0,.12); }
.wb-langp-inline { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 10px; font-size: 14px; line-height: 1.4; }
.wb-langp-inline span[aria-current] { font-weight: 700; text-decoration: underline; text-underline-offset: 3px; }
.wb-langp-inline .sep { opacity: .4; }
.wb-langp-footer { display: flex; justify-content: center; padding: 14px 16px; }
`;

function Globe() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20" />
    </svg>
  );
}

function labelOf(language: PreviewLanguage, label: LanguageLabelStyle): string {
  return label === "code" ? language.code.toUpperCase() : language.name;
}

type MenuProps = {
  languages: PreviewLanguage[];
  variant: LanguageSwitcherVariant;
  label: LanguageLabelStyle;
  icon: boolean;
  className?: string;
};

/** The menu as visitors see it on the main language: a dropdown button or a row of languages. */
export function LanguageMenuPreview({ languages, variant, label, icon, className = "" }: MenuProps) {
  if (!languages.length) return null;
  const [current] = languages;
  if (variant === "inline") {
    return (
      <nav className={`wb-langp-inline ${className}`} aria-label="Language">
        <style dangerouslySetInnerHTML={{ __html: CSS }} />
        {icon && <Globe />}
        {languages.map((language, index) => (
          <Fragment key={language.code}>
            {index > 0 && (
              <span className="sep" aria-hidden>
                |
              </span>
            )}
            <span aria-current={index === 0 ? "true" : undefined}>{labelOf(language, label)}</span>
          </Fragment>
        ))}
      </nav>
    );
  }
  return (
    <details className={`wb-langp ${className}`}>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <summary aria-label="Change language" onClick={(event) => event.preventDefault()}>
        {icon && <Globe />}
        <span>{labelOf(current, label)}</span>
        <span aria-hidden>▾</span>
      </summary>
    </details>
  );
}

/** Header button areas, in the order the live site tries them (keep in step with live-language-switcher.ts). */
const HEADER_SPOTS = [
  "header .wb-header-actions",
  "header .wb-actions-right",
  "header .wb-header-dock-actions",
  "header .wb-stacked-actions",
  "header .wb-side-actions",
  "header .wb-header-cta",
  "header .wb-ch-centered-end",
];

function shown(node: Element): boolean {
  return node.getClientRects().length > 0 && getComputedStyle(node).visibility !== "hidden";
}

/** Where the menu goes: inside a builder header's button area, or after an imported header's last link or button. */
type Spot = { parent: Element; after: Element | null; listItem: boolean };

/** Room the menu needs beside its spot, so a full header doesn't push it off screen. */
const MENU_ROOM = 120;

/** True when the menu fits after this node: inside the window, and not cut off by a scrolling or clipped box. */
function hasRoom(node: Element): boolean {
  const view = node.ownerDocument.defaultView;
  if (!view) return false;
  const right = node.getBoundingClientRect().right + MENU_ROOM;
  if (right > view.innerWidth) return false;
  for (let box = node.parentElement; box && box !== node.ownerDocument.body; box = box.parentElement) {
    if (view.getComputedStyle(box).overflowX !== "visible" && right > box.getBoundingClientRect().right) return false;
  }
  return true;
}

/**
 * An imported (HTML) header has no button area: the menu goes after its last visible link or button, or an
 * earlier one with room (say a top bar). On phones, or when the header is full, it floats instead, like the live site.
 */
function importedSpot(root: Document, anyWidth: boolean): Spot | null {
  const header = root.querySelector(".wb-imported-html--header");
  const view = root.defaultView;
  if (!header || !view || (!anyWidth && view.innerWidth < 768)) return null;
  const items = [...header.querySelectorAll("a, button")].reverse().filter((node) => !node.closest(".wb-langp") && shown(node));
  for (const node of items.slice(0, 30)) {
    const item = node.closest("li");
    const after = item && header.contains(item) ? item : node;
    if (after.parentElement && hasRoom(after)) return { parent: after.parentElement, after, listItem: after.tagName === "LI" };
  }
  return null;
}

/** The site's own footer, not a quote's <footer> (testimonials often use one). */
function siteFooter(root: Document): Element | null {
  const builder = root.querySelector("footer.wb-footer");
  if (builder) return builder;
  const imported = root.querySelector(".wb-imported-html--footer");
  if (imported) return [...imported.querySelectorAll("footer")].pop() ?? imported;
  return [...root.querySelectorAll("footer")].filter((node) => !node.closest("blockquote, figure, article")).pop() ?? null;
}

function findSpot(root: Document, position: string): Spot | null {
  if (position === "footer") {
    const footer = siteFooter(root);
    return footer ? { parent: footer, after: null, listItem: false } : null;
  }
  for (const selector of HEADER_SPOTS) {
    // Shown (even when empty), like the live site's check.
    const spot = [...root.querySelectorAll(selector)].find(shown);
    if (spot) return { parent: spot, after: null, listItem: false };
  }
  return importedSpot(root, position === "header");
}

function sameSpot(a: Spot | null, b: Spot | null): boolean {
  return a === b || Boolean(a && b && a.parent === b.parent && a.after === b.after);
}

/** A node of our own in the chosen spot (after the imported header's last item), for the portal to draw into. */
function useSpotHost(spot: Spot | null): Element | null {
  const [host, setHost] = useState<Element | null>(null);
  useEffect(() => {
    if (!spot) {
      setHost(null);
      return;
    }
    if (!spot.after) {
      setHost(spot.parent);
      return;
    }
    const node = spot.parent.ownerDocument.createElement(spot.listItem ? "li" : "span");
    node.setAttribute("style", "list-style:none;display:inline-flex;align-items:center;margin-inline-start:12px");
    spot.parent.insertBefore(node, spot.after.nextSibling);
    setHost(node);
    return () => node.remove();
  }, [spot]);
  return host;
}

/**
 * The site-wide language button on the editor canvas, in the spot the owner chose. Header and footer
 * placements are drawn into the rendered header or footer; corners float over the canvas.
 */
export function LanguageButtonPreview({ settings }: { settings: LanguageButtonSettings | undefined }) {
  const languages = useSiteLanguagesPreview();
  const position = settings?.position ?? "auto";
  const label = settings?.label ?? "name";
  const icon = settings?.icon !== false;
  const [anchor, setAnchor] = useState<HTMLSpanElement | null>(null);
  const [spot, setSpot] = useState<Spot | null>(null);
  const host = useSpotHost(spot);

  // The header and footer re-render as the owner edits, so look for the spot again on every change.
  useEffect(() => {
    const doc = anchor?.ownerDocument;
    if (!doc || position === "manual" || position.startsWith("floating")) {
      setSpot(null);
      return;
    }
    const update = () => setSpot((current) => {
      const next = findSpot(doc, position);
      return sameSpot(current, next) ? current : next;
    });
    update();
    const observer = new MutationObserver(update);
    observer.observe(doc.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [anchor, position]);

  if (!languages?.length || position === "manual") return <span ref={setAnchor} hidden />;
  const floating = position.startsWith("floating") || !host;
  const menu = (
    <LanguageMenuPreview
      languages={languages}
      variant={position === "footer" && spot ? "inline" : "dropdown"}
      label={label}
      icon={icon}
      className={floating ? `is-floating${position === "floating-right" ? " is-right" : ""}` : ""}
    />
  );
  return (
    <>
      <span ref={setAnchor} hidden />
      {floating || !host
        ? menu
        : createPortal(position === "footer" ? <div className="wb-langp-footer">{menu}</div> : menu, host)}
    </>
  );
}
