import { Button } from "@heroui/react";
import { Check } from "lucide-react";
import { languageName, type SiteLanguagesOverview } from "../../api/site-languages.ts";

type Props = {
  overview: SiteLanguagesOverview;
  /** Turns off the Translate buttons while a run is going. */
  busy: boolean;
  onTranslate: (pages: string[]) => void;
};

/** One row per page: how much of it is translated in each language, with a button to translate just that page. */
export default function PageProgressTable({ overview, busy, onTranslate }: Props) {
  if (!overview.pages.length) return null;
  const languages = overview.progress;

  return (
    <div className="mt-5 overflow-x-auto rounded-lg border border-line">
      <table className="w-full text-sm">
        <thead className="bg-canvas text-left text-xs text-ink-muted">
          <tr>
            <th className="px-3 py-2 font-medium">Page</th>
            {languages.map((language) => (
              <th key={language.code} className="px-3 py-2 font-medium">
                {languageName(language.code)}
              </th>
            ))}
            <th className="px-3 py-2" aria-label="Actions" />
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {overview.pages.map((page) => {
            const cells = languages.map((language) => language.pages.find((item) => item.key === page.key));
            const complete = cells.every((cell) => !cell || cell.translated >= cell.total);
            return (
              <tr key={page.key}>
                <td className="px-3 py-2 font-medium text-ink">{page.name}</td>
                {cells.map((cell, index) => (
                  <td key={languages[index].code} className="px-3 py-2 text-ink-body">
                    {!cell || cell.total === 0 ? (
                      <span className="text-ink-muted">No text</span>
                    ) : cell.translated >= cell.total ? (
                      <span className="inline-flex items-center gap-1 text-green-700">
                        <Check className="size-4" aria-hidden /> Done
                      </span>
                    ) : (
                      `${cell.translated} of ${cell.total}`
                    )}
                  </td>
                ))}
                <td className="px-3 py-2 text-right">
                  {!complete && (
                    <Button size="sm" variant="ghost" isDisabled={busy} onPress={() => onTranslate([page.key])}>
                      Translate
                    </Button>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
