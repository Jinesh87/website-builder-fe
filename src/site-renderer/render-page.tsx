import { createHash } from "node:crypto";
import { SHOP_DESIGN_HOOKS_SCRIPT } from "../site-kit/shop-design-hooks.ts";
import { renderToStaticMarkup } from "react-dom/server";
import { SitePage, SiteRenderModeProvider, SITE_CSS, type SiteData } from "../site-kit/index.ts";
import { EXPORT_BASE_CSS, STATIC_STATE_CSS } from "../features/site-export/export-css.ts";
import { googleFontLinks, toGoogleFontNames, usedFonts } from "../features/site-export/export-fonts.ts";
import siteRuntimeJs from "../features/site-export/static-runtime.js?raw";
import importedMenuJs from "../features/site-export/imported-menu-runtime.js?raw";
import importedUiJs from "../features/site-export/imported-ui-runtime.js?raw";
import importedFormsJs from "../features/site-export/imported-forms-runtime.js?raw";
import importedTrackJs from "../features/site-export/imported-track-runtime.js?raw";
import contactGuardJs from "../features/site-export/contact-guard-runtime.js?raw";
import enquiryFilesJs from "../features/site-export/enquiry-files-runtime.js?raw";
import newsletterJs from "../features/site-export/newsletter-runtime.js?raw";
import productAskJs from "../features/site-export/product-ask-runtime.js?raw";
import loyaltyJs from "../features/site-export/loyalty-runtime.js?raw";
import schoolPortalJs from "../features/site-export/school-portal-runtime.js?raw";
import quoteBasketJs from "../features/site-export/quote-basket-runtime.js?raw";
import chatVoiceJs from "../features/chat-widget/chat-voice.js?raw";
import chatWidgetJsOnly from "../features/chat-widget/chat-widget.js?raw";

// Voice messages first: the widget picks up window.WbChatVoice when it mounts.
const chatWidgetJs = `${chatVoiceJs}\n${chatWidgetJsOnly}`;

// The newsletter script goes before the site runtime: it handles its forms first (see newsletter-runtime.js).
// The quote basket goes before product-ask: on sites with a basket it takes the price-on-request buttons.
const runtimeJs = `${importedMenuJs}\n${importedUiJs}\n${importedFormsJs}\n${importedTrackJs}\n${contactGuardJs}\n${enquiryFilesJs}\n${newsletterJs}\n${quoteBasketJs}\n${productAskJs}\n${loyaltyJs}\n${schoolPortalJs}\n${siteRuntimeJs}`;
import type { WebsitePage } from "../api/websites.ts";

export type RenderedPage = {
  /** Font stylesheets and image preloads for <head> */
  head: string;
  body: string;
  assetsVersion: string;
};

const CSS = `${EXPORT_BASE_CSS}\n${STATIC_STATE_CSS}\n${SITE_CSS.trim()}\n`;

export const ASSETS = {
  css: CSS,
  js: runtimeJs,
  /** Website chatbot widget, served as /_wb/chat.js only on sites that have the chatbot on. */
  chat: chatWidgetJs,
  // The shop script sits inside the pages themselves, so a change to it must renew saved pages too.
  version: createHash("sha256").update(CSS).update(runtimeJs).update(chatWidgetJs).update(SHOP_DESIGN_HOOKS_SCRIPT).digest("hex").slice(0, 12),
};

/** React emits image preload hints ahead of the markup; they belong in <head>. */
const LEADING_LINKS = /^(?:<link [^>]*>)+/;

function escapeAttribute(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}

/** Renders one published page with the same components the editor previews. */
export function renderLivePage(site: SiteData, slug: string): RenderedPage | null {
  const page = site.pages.find((candidate) => candidate.slug === slug);
  if (!page) return null;

  const markup = renderToStaticMarkup(
    <SiteRenderModeProvider mode="static">
      <SitePage site={site} page={page} />
    </SiteRenderModeProvider>,
  );
  const preloads = markup.match(LEADING_LINKS)?.[0] ?? "";
  const fontLinks = googleFontLinks(usedFonts(site.theme, [page as WebsitePage], [site.header, site.footer]));
  const head = [
    ...(fontLinks.length > 0
      ? [
          `<link rel="preconnect" href="https://fonts.googleapis.com" />`,
          `<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />`,
          ...fontLinks.map((href) => `<link rel="stylesheet" href="${escapeAttribute(href)}" />`),
        ]
      : []),
    preloads,
  ]
    .filter(Boolean)
    .join("\n");

  return { head, body: toGoogleFontNames(markup.slice(preloads.length)), assetsVersion: ASSETS.version };
}
