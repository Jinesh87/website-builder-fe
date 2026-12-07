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

export type SiteLanguageSettings = { mainLanguage: string; languages: string[] };

export type SiteLanguagesOverview = {
  settings: SiteLanguageSettings;
  published: boolean;
  status: "IDLE" | "RUNNING" | "READY" | "FAILED";
  error: string | null;
  syncedAt: string | null;
  progress: { code: string; translated: number; total: number }[];
};

export type SiteTranslationRow = { hash: string; source: string; text: string; manual: boolean };

export function siteLanguagesApi(websiteId: string) {
  const base = `/websites/${websiteId}/languages`;
  return {
    get: () => request<SiteLanguagesOverview>(base),
    update: (settings: SiteLanguageSettings) => request<SiteLanguagesOverview>(base, { method: "PUT", body: settings }),
    translate: () => request<SiteLanguagesOverview>(`${base}/translate`, { method: "POST" }),
    texts: (language: string) => request<{ texts: SiteTranslationRow[] }>(`${base}/${language}/texts`).then((data) => data.texts),
    saveText: (language: string, hash: string, text: string) =>
      request<SiteTranslationRow>(`${base}/${language}/texts/${hash}`, { method: "PUT", body: { text } }),
  };
}
