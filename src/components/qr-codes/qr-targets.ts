/** Works out the address a QR code holds from what the owner picked: a page, a product, a link, WhatsApp or a phone. */
import type { QrKind } from "../../api/qr-codes.ts";
import type { WebsiteDetail } from "../../api/websites.ts";
import { getLiveSiteUrl } from "../../utils/live-url.ts";

export type QrSite = {
  /** The live site's address: its custom domain when one is connected. */
  baseUrl: string;
  pages: { name: string; slug: string }[];
  /** The page that shows one product: /<this>/<product-slug>. */
  productPage: string;
  logoUrl: string | null;
  brandColor: string | null;
  phone: string | null;
};

export const KIND_LABELS: Record<QrKind, string> = {
  page: "A page of your website",
  product: "A product",
  link: "Any link",
  whatsapp: "WhatsApp chat",
  phone: "Phone call",
};

function trimSlashes(value: string): string {
  return value.replace(/^\/+|\/+$/g, "");
}

export function qrSiteOf(website: WebsiteDetail): QrSite {
  const pages = website.draft.pages.filter((page) => page.visible !== false);
  const productPage = pages.find((page) => page.sections.some((section) => section.type === "product_detail"));
  const color = website.draft.theme?.colors?.primary;
  return {
    baseUrl: getLiveSiteUrl(website.subdomain, website.customDomain).replace(/\/+$/, ""),
    pages: pages.map((page) => ({ name: page.name, slug: page.slug })),
    productPage: trimSlashes(productPage?.slug ?? "") || "product",
    logoUrl: website.draft.header.logo?.url?.trim() || null,
    brandColor: typeof color === "string" && /^#[0-9a-f]{6}$/i.test(color) ? color.toLowerCase() : null,
    phone: website.info?.contactPhone?.trim() || null,
  };
}

export function pageUrl(site: QrSite, slug: string): string {
  const path = trimSlashes(slug);
  return path ? `${site.baseUrl}/${path}` : `${site.baseUrl}/`;
}

export function productUrl(site: QrSite, productSlug: string): string {
  return `${site.baseUrl}/${site.productPage}/${encodeURIComponent(productSlug)}`;
}

/** Just the digits, with the country code: "+91 98470 12345" → "919847012345". */
export function phoneDigits(phone: string): string {
  return phone.replace(/\D/g, "");
}

export function validPhone(phone: string): boolean {
  const digits = phoneDigits(phone);
  return digits.length >= 8 && digits.length <= 15;
}

export function whatsappUrl(phone: string, message: string): string {
  const text = message.trim();
  return `https://wa.me/${phoneDigits(phone)}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}

/** The ready-typed message inside a wa.me link, to edit it again. */
export function whatsappMessage(url: string): string {
  try {
    return new URL(url).searchParams.get("text") ?? "";
  } catch {
    return "";
  }
}

export function phoneUrl(phone: string): string {
  return `tel:+${phoneDigits(phone)}`;
}

export function validLink(value: string): boolean {
  try {
    const url = new URL(value.trim());
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}
