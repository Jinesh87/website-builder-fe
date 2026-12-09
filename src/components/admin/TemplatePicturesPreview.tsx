import { useEffect, useState } from "react";
import { Spinner } from "@heroui/react";
import { adminTemplatesApi } from "../../api/admin-templates.ts";
import { errorMessage } from "../../api/http.ts";
import type { TemplatePreview } from "../../api/websites.ts";
import { SitePage } from "../../site-kit/index.ts";
import { resolvePageLink } from "../../site-kit/links.ts";
import { PreviewProductProvider } from "../../site-kit/preview-products.tsx";
import { PreviewFrame } from "../websites/DevicePreview.tsx";
import FormAlert from "../ui/FormAlert.tsx";

type Props = {
  templateId: string;
  /** Changes after every replace or reset, to show the new pictures. */
  version: number;
  /** Page to show (by name), e.g. where the picture just picked appears. */
  pageName: string | null;
  onPageChange: (pageName: string) => void;
};

/** Live preview of a template as new websites will get it, with the pictures replaced so far. */
export default function TemplatePicturesPreview({ templateId, version, pageName, onPageChange }: Props) {
  const [preview, setPreview] = useState<TemplatePreview | null>(null);
  const [error, setError] = useState<string | null>(null);
  // The product card last clicked, for the product page.
  const [productSlug, setProductSlug] = useState<string | undefined>();

  useEffect(() => {
    let cancelled = false;
    adminTemplatesApi
      .preview(templateId)
      .then((next) => !cancelled && setPreview(next))
      .catch((err: unknown) => !cancelled && setError(errorMessage(err)));
    return () => {
      cancelled = true;
    };
  }, [templateId, version]);

  if (error) return <FormAlert status="danger">{error}</FormAlert>;
  if (!preview) {
    return (
      <div className="grid h-full place-items-center">
        <Spinner aria-label="Loading preview" />
      </div>
    );
  }

  const pages = preview.site.pages;
  const page = pages.find((candidate) => candidate.name === pageName) ?? pages[0];
  if (!page) return <p className="text-sm text-ink-muted">This template has no pages.</p>;

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div role="tablist" aria-label="Template pages" className="flex shrink-0 gap-1 overflow-x-auto border-b border-line pb-px">
        {pages.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={item.id === page.id}
            onClick={() => onPageChange(item.name)}
            className={`-mb-px whitespace-nowrap border-b-2 px-3 py-1.5 text-sm ${
              item.id === page.id ? "border-ink font-medium text-ink" : "border-transparent text-ink-muted hover:text-ink"
            }`}
          >
            {item.name}
          </button>
        ))}
      </div>
      <div className="mt-3 min-h-0 flex-1 overflow-y-auto rounded-lg border border-line bg-canvas">
        <PreviewFrame
          device="desktop"
          fit
          scrollResetKey={`${page.id}:${productSlug ?? ""}`}
          theme={preview.site.theme}
          onLinkClick={(href) => {
            const target = resolvePageLink(pages, href, page);
            if (target) {
              setProductSlug(target.productSlug);
              onPageChange(target.page.name);
            }
            return Boolean(target);
          }}
        >
          <PreviewProductProvider slug={productSlug}>
            <SitePage key={productSlug} site={preview.site} page={page} />
          </PreviewProductProvider>
        </PreviewFrame>
      </div>
    </div>
  );
}
