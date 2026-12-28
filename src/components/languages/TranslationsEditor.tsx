import { useEffect, useMemo, useState } from "react";
import { Button, Spinner } from "@heroui/react";
import { errorMessage } from "../../api/http.ts";
import { languageName, SHOP_PRODUCTS_KEY, siteLanguagesApi, type SiteTranslationRow, type TranslatablePage } from "../../api/site-languages.ts";
import FormAlert from "../ui/FormAlert.tsx";
import SelectInput from "../ui/SelectInput.tsx";
import TextStyleControl from "./TextStyleControl.tsx";

const PAGE_SIZE = 40;

type Show = "all" | "missing" | "manual";
const SHOW_OPTIONS: { value: Show; label: string }[] = [
  { value: "all", label: "All text" },
  { value: "missing", label: "Not translated yet" },
  { value: "manual", label: "Edited by you" },
];

function matchesShow(row: SiteTranslationRow, show: Show): boolean {
  if (show === "missing") return !row.text;
  if (show === "manual") return row.manual;
  return true;
}

type Props = {
  websiteId: string;
  languages: string[];
  /** The live site's pages, for the page filter. */
  pages: TranslatablePage[];
  /** Changes when a translation run finishes, to reload the texts. */
  refreshKey: string;
  /** "products": only the shop products' words (their own tab); "pages": the rest. */
  part?: "pages" | "products";
};

const onlyProducts = (row: SiteTranslationRow) => row.pages.length > 0 && row.pages.every((key) => key === SHOP_PRODUCTS_KEY);

/** Every text of the live site next to its translation; the owner fixes lines one at a time. */
export default function TranslationsEditor({ websiteId, languages, pages: allPages, refreshKey, part = "pages" }: Props) {
  const products = part === "products";
  const pages = allPages.filter((item) => item.key !== SHOP_PRODUCTS_KEY);
  const [language, setLanguage] = useState(languages[0]);
  const [rows, setRows] = useState<SiteTranslationRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState("all");
  const [show, setShow] = useState<Show>("all");
  const [shown, setShown] = useState(PAGE_SIZE);
  const current = languages.includes(language) ? language : languages[0];
  // A page removed in a later publish drops back to all pages.
  const pageKey = pages.some((item) => item.key === page) ? page : "all";

  useEffect(() => {
    let cancelled = false;
    setRows(null);
    siteLanguagesApi(websiteId)
      .texts(current)
      .then((next) => !cancelled && setRows(next))
      .catch((err: unknown) => !cancelled && setError(errorMessage(err)));
    return () => {
      cancelled = true;
    };
  }, [websiteId, current, refreshKey]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return (rows ?? []).filter(
      (row) =>
        (products ? row.pages.includes(SHOP_PRODUCTS_KEY) : !onlyProducts(row)) &&
        (products || pageKey === "all" || row.pages.includes(pageKey)) &&
        matchesShow(row, show) &&
        (!query || row.source.toLowerCase().includes(query) || row.text.toLowerCase().includes(query)),
    );
  }, [rows, search, pageKey, show, products]);

  function replace(row: SiteTranslationRow) {
    setRows((current) => current?.map((item) => (item.hash === row.hash ? row : item)) ?? current);
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-ink">{products ? "Shop product translations" : "Check translations"}</h3>
          <p className="mt-1 text-xs text-ink-muted">
            {products
              ? "Product names, descriptions, categories and choices as typed in your shop on the left, the translation on the right. Saved fixes go live straight away."
              : "Your text on the left, the translation on the right. Saved fixes go live straight away."}
          </p>
        </div>
        <div className="flex flex-wrap items-end gap-2">
          {!products && <SelectInput
            ariaLabel="Page"
            value={pageKey}
            onChange={(next) => {
              setPage(next);
              setShown(PAGE_SIZE);
            }}
            options={[{ value: "all", label: "All pages" }, ...pages.map((item) => ({ value: item.key, label: item.name }))]}
          />}
          <SelectInput<Show>
            ariaLabel="Show"
            value={show}
            onChange={(next) => {
              setShow(next);
              setShown(PAGE_SIZE);
            }}
            options={SHOW_OPTIONS}
          />
          <input
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setShown(PAGE_SIZE);
            }}
            placeholder="Search text"
            aria-label="Search text"
            className="h-9 w-48 rounded-lg border border-ed-border bg-surface px-3 text-sm text-ink focus:border-ed-accent focus:outline-none focus:ring-2 focus:ring-ed-accent/15"
          />
          {languages.length > 1 && (
            <SelectInput
              ariaLabel="Language"
              value={current}
              onChange={(next) => {
                setLanguage(next);
                setShown(PAGE_SIZE);
              }}
              options={languages.map((code) => ({ value: code, label: languageName(code) }))}
            />
          )}
        </div>
      </div>

      {error && (
        <div className="mt-4">
          <FormAlert status="danger">{error}</FormAlert>
        </div>
      )}
      {!rows && !error && (
        <div className="mt-4">
          <Spinner size="sm" />
        </div>
      )}
      {rows && (
        <>
          <ul className="mt-4 divide-y divide-line rounded-lg border border-line">
            {filtered.slice(0, shown).map((row) => (
              <TranslationRow key={row.hash} row={row} websiteId={websiteId} language={current} onSaved={replace} />
            ))}
            {filtered.length === 0 && <li className="p-4 text-sm text-ink-muted">No text matches.</li>}
          </ul>
          {filtered.length > shown && (
            <Button size="sm" variant="outline" className="mt-3" onPress={() => setShown(shown + PAGE_SIZE)}>
              Show more ({filtered.length - shown} left)
            </Button>
          )}
        </>
      )}
    </div>
  );
}

function TranslationRow({
  row,
  websiteId,
  language,
  onSaved,
}: {
  row: SiteTranslationRow;
  websiteId: string;
  language: string;
  onSaved: (row: SiteTranslationRow) => void;
}) {
  const [value, setValue] = useState(row.text);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => setValue(row.text), [row.text]);
  const dirty = value.trim() !== row.text;

  async function save(text: string) {
    setSaving(true);
    setError(null);
    try {
      onSaved(await siteLanguagesApi(websiteId).saveText(language, row.hash, text));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <li className="grid gap-3 p-3 md:grid-cols-2">
      <p className="whitespace-pre-wrap text-sm text-ink-body">{row.source}</p>
      <div>
        <textarea
          value={value}
          onChange={(event) => setValue(event.target.value)}
          rows={Math.min(6, Math.max(1, Math.ceil(row.source.length / 60)))}
          placeholder="Not translated yet"
          aria-label={`Translation of: ${row.source.slice(0, 60)}`}
          className="w-full resize-y rounded-lg border border-ed-border bg-surface px-3 py-2 text-sm text-ink focus:border-ed-accent focus:outline-none focus:ring-2 focus:ring-ed-accent/15"
        />
        <div className="mt-1 flex min-h-7 flex-wrap items-center gap-2">
          {row.manual && !dirty && <span className="text-xs text-ink-muted">Edited by you</span>}
          {dirty && (
            <>
              <Button size="sm" onPress={() => void save(value)} isPending={saving}>
                Save
              </Button>
              <Button size="sm" variant="ghost" onPress={() => setValue(row.text)}>
                Cancel
              </Button>
            </>
          )}
          {row.manual && !dirty && (
            <Button size="sm" variant="ghost" onPress={() => void save("")} isPending={saving}>
              Let AI translate it again
            </Button>
          )}
          {error && <span className="text-xs text-red-700">{error}</span>}
          {!dirty && <TextStyleControl row={row} websiteId={websiteId} language={language} onSaved={onSaved} />}
        </div>
      </div>
    </li>
  );
}
