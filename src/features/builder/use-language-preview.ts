import { useEffect, useState } from "react";
import { languageName, SITE_LANGUAGES, siteLanguagesApi } from "../../api/site-languages.ts";
import type { WebsiteDetail } from "../../api/websites.ts";
import type { PreviewLanguage } from "../../site-kit/index.ts";

function previewLanguage(code: string): PreviewLanguage {
  return { code, name: SITE_LANGUAGES.find((language) => language.code === code)?.nativeName ?? languageName(code) };
}

/**
 * The website's languages for the editor's language-menu preview: main language first, or [] when the
 * site has no extra languages (or the company doesn't have the Languages app).
 */
export function useLanguagePreview(website: WebsiteDetail): PreviewLanguage[] {
  const [languages, setLanguages] = useState<PreviewLanguage[]>([]);
  useEffect(() => {
    if (!website.languagesFeatureEnabled) {
      setLanguages([]);
      return;
    }
    let cancelled = false;
    siteLanguagesApi(website.id)
      .get()
      .then(({ settings }) => {
        if (cancelled) return;
        setLanguages(settings.languages.length ? [settings.mainLanguage, ...settings.languages].map(previewLanguage) : []);
      })
      .catch(() => !cancelled && setLanguages([]));
    return () => {
      cancelled = true;
    };
  }, [website.id, website.languagesFeatureEnabled]);
  return languages;
}
