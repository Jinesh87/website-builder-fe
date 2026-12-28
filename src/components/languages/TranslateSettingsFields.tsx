import { Checkbox, Label, Switch } from "@heroui/react";
import type { SiteLanguageSettings, TranslatablePage } from "../../api/site-languages.ts";
import SelectInput from "../ui/SelectInput.tsx";

type Props = {
  draft: SiteLanguageSettings;
  /** The live site's pages; empty before the first publish. */
  pages: TranslatablePage[];
  onChange: (draft: SiteLanguageSettings) => void;
};

type Coverage = "all" | "some";

/** Which pages get translated, and whether publishing translates them by itself. */
export default function TranslateSettingsFields({ draft, pages, onChange }: Props) {
  function togglePage(key: string, on: boolean) {
    const translatePages = on ? [...draft.translatePages, key] : draft.translatePages.filter((item) => item !== key);
    onChange({ ...draft, translatePages });
  }

  return (
    <div className="mt-5 space-y-4">
      <div className="max-w-xs">
        <SelectInput<Coverage>
          label="Pages to translate"
          value={draft.translateAll ? "all" : "some"}
          onChange={(value) => onChange({ ...draft, translateAll: value === "all" })}
          options={[
            { value: "all", label: "Whole website" },
            { value: "some", label: "Only the pages I pick" },
          ]}
        />
      </div>

      {!draft.translateAll && (
        <fieldset>
          <legend className="mb-2 text-sm font-medium text-ink">Pick pages</legend>
          {pages.length === 0 ? (
            <p className="text-xs text-ink-muted">Publish your website first to pick its pages.</p>
          ) : (
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {pages.map((page) => (
                <Checkbox
                  key={page.key}
                  isSelected={draft.translatePages.includes(page.key)}
                  onChange={(on) => togglePage(page.key, on)}
                >
                  <Checkbox.Content>
                    <Checkbox.Control>
                      <Checkbox.Indicator />
                    </Checkbox.Control>
                    <Label className="text-sm text-ink">{page.name}</Label>
                  </Checkbox.Content>
                </Checkbox>
              ))}
            </div>
          )}
          <p className="mt-2 text-xs text-ink-muted">Pages you don't pick stay in your main language.</p>
        </fieldset>
      )}

      <div>
        <Switch isSelected={draft.translateMenu} onChange={(translateMenu) => onChange({ ...draft, translateMenu })}>
          <Switch.Content>
            <Switch.Control>
              <Switch.Thumb />
            </Switch.Control>
            <Label className="text-sm text-ink">Translate the header menu</Label>
          </Switch.Content>
        </Switch>
        <p className="mt-1 text-xs text-ink-muted">
          {draft.translateMenu
            ? "The menu links in your header are translated like the rest of the page."
            : "The menu links in your header keep their original words in every language. The rest of the page is still translated."}
        </p>
      </div>

      <div>
        <Switch isSelected={draft.translateFooter} onChange={(translateFooter) => onChange({ ...draft, translateFooter })}>
          <Switch.Content>
            <Switch.Control>
              <Switch.Thumb />
            </Switch.Control>
            <Label className="text-sm text-ink">Translate the footer</Label>
          </Switch.Content>
        </Switch>
        <p className="mt-1 text-xs text-ink-muted">
          {draft.translateFooter
            ? "The footer is translated like the rest of the page."
            : "The footer keeps its original words in every language. The rest of the page is still translated."}
        </p>
      </div>

      <div>
        <Switch isSelected={draft.translateProducts} onChange={(translateProducts) => onChange({ ...draft, translateProducts })}>
          <Switch.Content>
            <Switch.Control>
              <Switch.Thumb />
            </Switch.Control>
            <Label className="text-sm text-ink">Translate shop products</Label>
          </Switch.Content>
        </Switch>
        <p className="mt-1 text-xs text-ink-muted">
          {draft.translateProducts
            ? "Product names, descriptions, categories and choices (like Birth star) show in each language. Orders and invoices keep your own wording. Check them in the Shop products tab below."
            : "Products show the names you typed in your shop in every language."}
        </p>
      </div>

      <div>
        <Switch
          isSelected={draft.blockBrowserTranslate}
          onChange={(blockBrowserTranslate) => onChange({ ...draft, blockBrowserTranslate })}
        >
          <Switch.Content>
            <Switch.Control>
              <Switch.Thumb />
            </Switch.Control>
            <Label className="text-sm text-ink">Stop the browser offering to translate</Label>
          </Switch.Content>
        </Switch>
        <p className="mt-1 text-xs text-ink-muted">
          {draft.blockBrowserTranslate
            ? "Chrome and Edge won't pop up \"Translate this page?\". Visitors use your language button instead."
            : "Browsers like Chrome and Edge may offer to translate your pages with their own translation."}
        </p>
      </div>

      <div>
        <Switch isSelected={draft.autoTranslate} onChange={(autoTranslate) => onChange({ ...draft, autoTranslate })}>
          <Switch.Content>
            <Switch.Control>
              <Switch.Thumb />
            </Switch.Control>
            <Label className="text-sm text-ink">Translate automatically when I publish</Label>
          </Switch.Content>
        </Switch>
        <p className="mt-1 text-xs text-ink-muted">
          {draft.autoTranslate
            ? "New or changed text on the pages above is translated each time you publish."
            : "Publishing won't translate anything. Use the Translate buttons below when you're ready."}
        </p>
      </div>
    </div>
  );
}
