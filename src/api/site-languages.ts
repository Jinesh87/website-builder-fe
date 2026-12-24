import { request } from "./http.ts";

/** Languages a website can be shown in; keep in step with the backend's SITE_LANGUAGES. */
export const SITE_LANGUAGES = [
  { code: "en", name: "English", nativeName: "English" },
  { code: "hi", name: "Hindi", nativeName: "हिन्दी" },
  { code: "ml", name: "Malayalam", nativeName: "മലയാളം" },
  { code: "ta", name: "Tamil", nativeName: "தமிழ்" },
  { code: "te", name: "Telugu", nativeName: "తెలుగు" },
  { code: "kn", name: "Kannada", nativeName: "ಕನ್ನಡ" },
  { code: "mr", name: "Marathi", nativeName: "मराठी" },
  { code: "bn", name: "Bengali", nativeName: "বাংলা" },
  { code: "gu", name: "Gujarati", nativeName: "ગુજરાતી" },
] as const;

export const MAX_EXTRA_LANGUAGES = 5;

export function languageName(code: string): string {
  return SITE_LANGUAGES.find((language) => language.code === code)?.name ?? code;
}

export type SiteLanguageSettings = {
  mainLanguage: string;
  languages: string[];
  /** Language visitors see first, at the plain address: mainLanguage or one of `languages`. */
  defaultLanguage: string;
  /** Translate new or changed text by itself after every publish. */
  autoTranslate: boolean;
  /** Translate every page, or only `translatePages`. */
  translateAll: boolean;
  /** Page ids, plus HEADER_FOOTER_KEY. */
  translatePages: string[];
  /** Translate the header's menu links; off keeps them in the written-in language everywhere. */
  translateMenu: boolean;
  /** Ask browsers (Chrome, Edge) not to offer their own "Translate this page" popup. */
  blockBrowserTranslate: boolean;
  /** Translate shop products (names, descriptions, categories, option values) on translated pages. */
  translateProducts: boolean;
};

/** Key of the shop products among the Languages page's groups; keep in step with the backend. */
export const SHOP_PRODUCTS_KEY = "shop-products";

/** Key of the header and footer among page choices; keep in step with the backend. */
export const HEADER_FOOTER_KEY = "header-footer";

export type TranslatablePage = { key: string; name: string };
export type PageProgress = { key: string; translated: number; total: number };

export type SiteLanguagesOverview = {
  settings: SiteLanguageSettings;
  published: boolean;
  status: "IDLE" | "RUNNING" | "READY" | "FAILED";
  error: string | null;
  syncedAt: string | null;
  progress: { code: string; translated: number; total: number; pages: PageProgress[] }[];
  /** The live site's pages in order, then the header and footer. */
  pages: TranslatablePage[];
};

export type SiteTranslationRow = {
  hash: string;
  source: string;
  text: string;
  manual: boolean;
  /** Keys of the pages the text appears on. */
  pages: string[];
};

export function siteLanguagesApi(websiteId: string) {
  const base = `/websites/${websiteId}/languages`;
  return {
    get: () => request<SiteLanguagesOverview>(base),
    update: (settings: SiteLanguageSettings) => request<SiteLanguagesOverview>(base, { method: "PUT", body: settings }),
    /** Translates the given pages, or the saved choice of pages when none are given. */
    translate: (pages?: string[]) =>
      request<SiteLanguagesOverview>(`${base}/translate`, { method: "POST", body: pages ? { pages } : {} }),
    texts: (language: string) => request<{ texts: SiteTranslationRow[] }>(`${base}/${language}/texts`).then((data) => data.texts),
    saveText: (language: string, hash: string, text: string) =>
      request<SiteTranslationRow>(`${base}/${language}/texts/${hash}`, { method: "PUT", body: { text } }),
  };
}
