import { useState } from "react";
import { useMay } from "../../../auth/use-may.ts";
import { Button } from "@heroui/react";
import { ChevronDown, Sparkles } from "lucide-react";
import { errorMessage } from "../../../api/http.ts";
import { pricesHidden } from "../../../api/shop.ts";
import { formatPaise } from "../../../api/wallet.ts";
import { PRODUCT_SEO_KEYWORDS_MAX, PRODUCT_SEO_KEYWORD_LENGTH_MAX, productSeoApi } from "../../../api/shop-product-seo.ts";
import TextAreaInput from "../../ui/TextAreaInput.tsx";
import TextInput from "../../ui/TextInput.tsx";
import { rupeesToPaise, type ProductDraft } from "./product-draft.ts";

/** Google shows about this much; longer text is cut off with "…". */
const TITLE_LIMIT = 60;
const DESCRIPTION_LIMIT = 160;

type Props = {
  websiteId: string;
  draft: ProductDraft;
  categoryName: string;
  /** The shop-wide "Request a price" switch, for products that follow it. */
  shopPriceRequest?: boolean;
  onChange: (patch: Partial<ProductDraft>) => void;
};

export function parseKeywords(text: string): string[] {
  const seen = new Set<string>();
  for (const part of text.split(",")) {
    const keyword = part.trim().toLowerCase().slice(0, PRODUCT_SEO_KEYWORD_LENGTH_MAX);
    if (keyword) seen.add(keyword);
  }
  return [...seen].slice(0, PRODUCT_SEO_KEYWORDS_MAX);
}

function lengthNote(length: number, limit: number): string {
  if (length === 0) return "";
  return length > limit ? `${length}/${limit}: too long, Google will cut it off` : `${length}/${limit}`;
}

/** Search engine title, description and keywords for the product page, with an AI suggestion to review. */
export default function ProductSeoPanel({ websiteId, draft, categoryName, shopPriceRequest = false, onChange }: Props) {
  const { isStaff } = useMay();
  const [open, setOpen] = useState(false);
  const [keywordText, setKeywordText] = useState(draft.seoKeywords.join(", "));
  const [writing, setWriting] = useState(false);
  const [note, setNote] = useState<{ text: string; tone: "ok" | "error" } | null>(null);

  const isSet = Boolean(draft.seoTitle.trim() || draft.seoDescription.trim());
  const summary = isSet
    ? draft.seoTitle.trim() || "Custom description set"
    : "Not set: Google sees the product name and description";

  async function writeWithAi() {
    if (!draft.name.trim()) {
      setNote({ text: "Enter the product name first.", tone: "error" });
      return;
    }
    setWriting(true);
    setNote(null);
    try {
      const firstPrice = rupeesToPaise(draft.sets[0]?.price ?? "");
      const result = await productSeoApi.suggest(websiteId, {
        name: draft.name.trim(),
        description: draft.description.trim(),
        categoryName,
        // A hidden price must not end up in the public Google description.
        price: firstPrice !== null && !pricesHidden(draft.priceMode, shopPriceRequest) ? formatPaise(firstPrice) : "",
        details: draft.details.filter((d) => d.label.trim() && d.value.trim()).map((d) => `${d.label.trim()}: ${d.value.trim()}`),
        currentTitle: draft.seoTitle.trim() || null,
        currentDescription: draft.seoDescription.trim() || null,
        keywords: draft.seoKeywords,
      });
      onChange({ seoTitle: result.seoTitle, seoDescription: result.seoDescription, seoKeywords: result.keywords });
      setKeywordText(result.keywords.join(", "));
      setNote({ text: "Suggestion added below. Check it, edit if needed, then save the product.", tone: "ok" });
    } catch (error) {
      setNote({ text: errorMessage(error), tone: "error" });
    } finally {
      setWriting(false);
    }
  }

  return (
    <section className="rounded-xl border border-line">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
      >
        <span className="min-w-0">
          <span className="block text-sm font-semibold text-ink">Search engines (SEO)</span>
          <span className="mt-0.5 block truncate text-xs text-ink-muted">{summary}</span>
        </span>
        <ChevronDown className={`size-4 shrink-0 text-ink-muted transition-transform ${open ? "rotate-180" : ""}`} aria-hidden />
      </button>

      {open && (
        <div className="space-y-4 border-t border-line px-4 py-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-ink-muted">How this product appears in Google search results.</p>
            {!isStaff && (
            <Button size="sm" variant="secondary" onPress={() => void writeWithAi()} isPending={writing}>
              <Sparkles className="size-4" aria-hidden />
              Write with AI
            </Button>
            )}
          </div>
          {note && (
            <p className={`text-xs ${note.tone === "error" ? "text-red-600" : "text-emerald-700"}`} role="status">
              {note.text}
            </p>
          )}
          <TextInput
            label="SEO title"
            name="seoTitle"
            value={draft.seoTitle}
            onChange={(seoTitle) => onChange({ seoTitle: seoTitle.slice(0, 160) })}
            placeholder={draft.name.trim() || "e.g. Handwoven Kasavu Saree | Your Shop"}
            description={lengthNote(draft.seoTitle.trim().length, TITLE_LIMIT) || "Blank: uses the product name."}
          />
          <TextAreaInput
            label="SEO description"
            name="seoDescription"
            rows={3}
            value={draft.seoDescription}
            onChange={(seoDescription) => onChange({ seoDescription: seoDescription.slice(0, 320) })}
            placeholder="One or two sentences that make someone click."
            description={lengthNote(draft.seoDescription.trim().length, DESCRIPTION_LIMIT) || "Blank: uses the product description."}
          />
          <TextInput
            label="Keywords"
            name="seoKeywords"
            value={keywordText}
            onChange={(text) => {
              setKeywordText(text);
              onChange({ seoKeywords: parseKeywords(text) });
            }}
            placeholder="e.g. kasavu saree, onam saree kerala"
            description={`Separate with commas, up to ${PRODUCT_SEO_KEYWORDS_MAX}. Guides the AI; not shown on the page.`}
          />
        </div>
      )}
    </section>
  );
}
