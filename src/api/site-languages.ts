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
  /** Translate the site footer; off keeps it in the written-in language everywhere. */
  translateFooter: boolean;
  /** Ask browsers (Chrome, Edge) not to offer their own "Translate this page" popup. */
  blockBrowserTranslate: boolean;
  /** Translate shop products (names, descriptions, categories, option values) on translated pages. */
  translateProducts: boolean;
  /** Per language code: the fonts and sizes its letters are shown in (missing = the defaults). */
  fonts: Record<string, LanguageFontChoice>;
};

/** Kinds of text that get their own size and weight; keep in step with the backend. */
export const TEXT_KINDS = ["heading", "text", "menu", "button"] as const;
export type TextKind = (typeof TEXT_KINDS)[number];

/** Size in percent of the design (70–130) and weight. */
export type TextLook = { size?: number; weight?: number };

/** One language: one font for every page, and a size and weight per kind of text. */
export type LanguageFontChoice = { family?: string } & Partial<Record<TextKind, TextLook>>;

export const DEFAULT_LOOKS: Record<TextKind, { size: number; weight: number }> = {
  heading: { size: 100, weight: 600 },
  text: { size: 100, weight: 400 },
  menu: { size: 100, weight: 500 },
  button: { size: 100, weight: 500 },
};

/** One translated text's own size (percent of its kind, 60–140) and weight. */
export type TextStyle = { size?: number; weight?: number };

export type LanguageFontOption = {
  family: string;
  style: "Serif" | "Sans" | "Rounded" | "Handwritten" | "Display";
  weights: number[];
};

/** Fonts offered per language code (languages written in English letters have none). */
export type LanguageFontCatalog = Record<string, { sample: string; fonts: LanguageFontOption[]; family: string }>;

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
  fontCatalog: LanguageFontCatalog;
};

export type SiteTranslationRow = {
  hash: string;
  source: string;
  text: string;
  manual: boolean;
  /** The owner's own size and weight for this text on this language's pages. */
  style: TextStyle | null;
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
    /** Empty style: the text follows its kind's size and weight again. */
    saveStyle: (language: string, hash: string, style: TextStyle) =>
      request<SiteTranslationRow>(`${base}/${language}/texts/${hash}/style`, {
        method: "PUT",
        body: { size: style.size ?? null, weight: style.weight ?? null },
      }),
  };
}
