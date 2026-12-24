import { useState } from "react";
import type { TranslatablePage } from "../../api/site-languages.ts";
import TranslationsEditor from "./TranslationsEditor.tsx";

type Part = "pages" | "products";

type Props = {
  websiteId: string;
  languages: string[];
  pages: TranslatablePage[];
  refreshKey: string;
  /** Shop products are translated (Languages → Translate shop products): show their tab. */
  products: boolean;
};

/** The translations to check: page text, and the shop products in their own tab when those are translated. */
export default function TranslationTabs({ websiteId, languages, pages, refreshKey, products }: Props) {
  const [part, setPart] = useState<Part>("pages");
  const current: Part = products ? part : "pages";
  const tabs: { key: Part; label: string }[] = [
    { key: "pages", label: "Page text" },
    { key: "products", label: "Shop products" },
  ];
  return (
    <div>
      {products && (
        <div role="tablist" aria-label="Translations" className="mb-5 flex gap-1 border-b border-line">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={current === tab.key}
              onClick={() => setPart(tab.key)}
              className={`-mb-px border-b-2 px-4 py-2 text-sm font-medium transition-colors ${
                current === tab.key ? "border-ed-accent text-ink" : "border-transparent text-ink-muted hover:text-ink"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      )}
      <TranslationsEditor key={current} websiteId={websiteId} languages={languages} pages={pages} refreshKey={refreshKey} part={current} />
    </div>
  );
}
