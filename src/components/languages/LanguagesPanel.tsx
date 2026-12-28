import { useEffect, useState } from "react";
import { Button, Checkbox, Label, Spinner } from "@heroui/react";
import { Languages, RefreshCw } from "lucide-react";
import { errorMessage } from "../../api/http.ts";
import {
  languageName,
  MAX_EXTRA_LANGUAGES,
  SITE_LANGUAGES,
  siteLanguagesApi,
  type SiteLanguageSettings,
  type SiteLanguagesOverview,
} from "../../api/site-languages.ts";
import type { WebsiteDetail } from "../../api/websites.ts";
import FormAlert from "../ui/FormAlert.tsx";
import SelectInput from "../ui/SelectInput.tsx";
import DefaultLanguageField from "./DefaultLanguageField.tsx";
import LanguageFontsFields from "./LanguageFontsFields.tsx";
import PageProgressTable from "./PageProgressTable.tsx";
import TranslateSettingsFields from "./TranslateSettingsFields.tsx";
import TranslationTabs from "./TranslationTabs.tsx";

/** Website → Languages: pick extra languages, translate the site with AI and fix any line by hand. */
export default function LanguagesPanel({ website }: { website: WebsiteDetail }) {
  const [overview, setOverview] = useState<SiteLanguagesOverview | null>(null);
  const [draft, setDraft] = useState<SiteLanguageSettings | null>(null);
  const [saving, setSaving] = useState(false);
  const [translating, setTranslating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    siteLanguagesApi(website.id)
      .get()
      .then((next) => {
        setOverview(next);
        setDraft(next.settings);
      })
      .catch((err: unknown) => setError(errorMessage(err)));
  }, [website.id]);

  // While the AI is translating, check back so the progress updates on its own.
  const running = overview?.status === "RUNNING";
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      siteLanguagesApi(website.id)
        .get()
        .then(setOverview)
        .catch(() => undefined);
    }, 3000);
    return () => clearInterval(timer);
  }, [running, website.id]);

  if (!overview || !draft) return error ? <FormAlert status="danger">{error}</FormAlert> : <Spinner size="sm" />;

  const api = siteLanguagesApi(website.id);
  const dirty = JSON.stringify(draft) !== JSON.stringify(overview.settings);
  const extra = SITE_LANGUAGES.filter((language) => language.code !== draft.mainLanguage);
  const full = draft.languages.length >= MAX_EXTRA_LANGUAGES;

  function toggle(code: string, on: boolean) {
    setDraft((current) => {
      if (!current) return current;
      const languages = on ? [...current.languages, code] : current.languages.filter((item) => item !== code);
      // A language that's switched off can't be the one visitors see first.
      const defaultLanguage = languages.includes(current.defaultLanguage) ? current.defaultLanguage : current.mainLanguage;
      return { ...current, languages, defaultLanguage };
    });
  }

  async function run(action: () => Promise<SiteLanguagesOverview>, setBusy: (busy: boolean) => void) {
    setBusy(true);
    setError(null);
    try {
      const next = await action();
      setOverview(next);
      setDraft(next.settings);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  const saved = overview.settings.languages;
  const noPagesPicked = !overview.settings.translateAll && overview.settings.translatePages.length === 0;
  return (
    <div className="space-y-4">
      <section className="rounded-xl border border-line bg-surface p-6">
        <h2 className="text-base font-semibold text-ink">Languages</h2>
        <p className="mt-1 max-w-2xl text-sm text-ink-body">
          Show your website in more languages. Visitors pick a language from a button on the site, and each language gets
          its own web address (like <span className="font-mono text-xs">/hi/about</span>) so Google can find it. AI
          translates the text using your connects; you can fix any line below.
        </p>

        <div className="mt-5 max-w-xs">
          <SelectInput
            label="Your website is written in"
            value={draft.mainLanguage}
            onChange={(mainLanguage) =>
              setDraft({
                ...draft,
                mainLanguage,
                languages: draft.languages.filter((code) => code !== mainLanguage),
                defaultLanguage: draft.defaultLanguage === mainLanguage || !draft.languages.includes(draft.defaultLanguage) ? mainLanguage : draft.defaultLanguage,
              })
            }
            options={SITE_LANGUAGES.map((language) => ({ value: language.code, label: language.name }))}
          />
        </div>

        <fieldset className="mt-5">
          <legend className="mb-2 text-sm font-medium text-ink">Also show it in</legend>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {extra.map((language) => {
              const on = draft.languages.includes(language.code);
              return (
                <Checkbox key={language.code} isSelected={on} isDisabled={!on && full} onChange={(value) => toggle(language.code, value)}>
                  <Checkbox.Content>
                    <Checkbox.Control>
                      <Checkbox.Indicator />
                    </Checkbox.Control>
                    <Label className="text-sm text-ink">
                      {language.name} <span className="text-ink-muted">{language.nativeName}</span>
                    </Label>
                  </Checkbox.Content>
                </Checkbox>
              );
            })}
          </div>
          <p className="mt-2 text-xs text-ink-muted">Up to {MAX_EXTRA_LANGUAGES} extra languages.</p>
        </fieldset>

        {draft.languages.length > 0 && <DefaultLanguageField draft={draft} onChange={setDraft} />}

        {draft.languages.length > 0 && <TranslateSettingsFields draft={draft} pages={overview.pages} onChange={setDraft} />}

        {draft.languages.length > 0 && <LanguageFontsFields draft={draft} catalog={overview.fontCatalog} onChange={setDraft} />}

        <div className="mt-5 flex items-center gap-3 border-t border-line pt-4">
          <Button size="sm" onPress={() => void run(() => api.update(draft), setSaving)} isPending={saving} isDisabled={!dirty}>
            Save settings
          </Button>
          {dirty && (
            <Button size="sm" variant="ghost" onPress={() => setDraft(overview.settings)}>
              Discard
            </Button>
          )}
        </div>
        {error && (
          <div className="mt-4">
            <FormAlert status="danger">{error}</FormAlert>
          </div>
        )}
      </section>

      {saved.length > 0 && (
        <section className="rounded-xl border border-line bg-surface p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex gap-3">
              <Languages className="mt-0.5 size-5 shrink-0 text-ink-muted" aria-hidden />
              <div>
                <p className="text-sm font-medium text-ink">Translation</p>
                <p className="text-sm text-ink-body">{statusText(overview)}</p>
                <p className="mt-1 text-xs text-ink-muted">
                  {overview.settings.autoTranslate
                    ? "Every time you publish, new or changed text is translated automatically."
                    : "Translating when you publish is off."}{" "}
                  Your own fixes are kept.
                </p>
              </div>
            </div>
            <Button
              size="sm"
              variant="outline"
              onPress={() => void run(() => api.translate(), setTranslating)}
              isDisabled={running || translating || !overview.published || noPagesPicked}
            >
              {running || translating ? <Spinner size="sm" /> : <RefreshCw className="size-4" aria-hidden />}
              {overview.settings.translateAll
                ? "Translate whole website"
                : `Translate picked pages (${overview.settings.translatePages.length})`}
            </Button>
          </div>
          {overview.status === "FAILED" && overview.error && (
            <div className="mt-4">
              <FormAlert status="danger">{overview.error}</FormAlert>
            </div>
          )}
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {overview.progress.map((item) => {
              const percent = item.total ? Math.round((item.translated / item.total) * 100) : 0;
              return (
                <li key={item.code}>
                  <div className="flex justify-between text-sm">
                    <span className="font-medium text-ink">{languageName(item.code)}</span>
                    <span className="text-ink-muted">
                      {item.translated} of {item.total} texts
                    </span>
                  </div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-canvas">
                    <div className="h-full rounded-full bg-ed-accent transition-all" style={{ width: `${percent}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>
          <PageProgressTable
            overview={overview}
            busy={running || translating}
            onTranslate={(pages) => void run(() => api.translate(pages), setTranslating)}
          />
        </section>
      )}

      {saved.length > 0 && overview.published && (
        <section className="rounded-xl border border-line bg-surface p-6">
          <TranslationTabs
            websiteId={website.id}
            languages={saved}
            pages={overview.pages}
            refreshKey={overview.syncedAt ?? ""}
            products={overview.settings.translateProducts}
          />
        </section>
      )}
    </div>
  );
}

function statusText(overview: SiteLanguagesOverview): string {
  if (!overview.published) return "Publish your website first; the published text is what gets translated.";
  if (overview.status === "RUNNING") return "Translating your website…";
  if (overview.status === "FAILED") return "The last translation didn't finish.";
  if (!overview.syncedAt) return "Not translated yet.";
  const when = new Date(overview.syncedAt).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
  return `Last translated ${when}.`;
}
