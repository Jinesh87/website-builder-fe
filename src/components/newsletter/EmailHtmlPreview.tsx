import { useEffect, useState } from "react";
import { Spinner } from "@heroui/react";
import { errorMessage } from "../../api/http.ts";
import type { CampaignContent, NewsletterApi } from "../../api/newsletter.ts";

const WAIT_MS = 450;

/**
 * The newsletter exactly as subscribers get it: the server draws the real email (design, logo, brand
 * colour) and it's shown in a sandboxed frame, so links and scripts in it can't run here.
 */
export default function EmailHtmlPreview({ api, content }: { api: NewsletterApi; content: CampaignContent }) {
  const [html, setHtml] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const key = JSON.stringify(content);

  useEffect(() => {
    let live = true;
    setLoading(true);
    const timer = setTimeout(() => {
      api
        .preview(JSON.parse(key) as CampaignContent)
        .then((next) => {
          if (!live) return;
          setHtml(next);
          setError(null);
        })
        .catch((err: unknown) => live && setError(errorMessage(err)))
        .finally(() => live && setLoading(false));
    }, WAIT_MS);
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [api, key]);

  return (
    <div className="rounded-xl border border-line bg-[#f3f4f6] p-3">
      <div className="mb-2 flex items-center justify-between gap-2 px-1">
        <p className="truncate text-xs text-ink-muted">
          <span className="font-medium text-ink">Subject:</span> {content.subject.trim() || "(no subject yet)"}
        </p>
        {loading && <Spinner size="sm" aria-label="Updating preview" />}
      </div>
      {error && <p className="px-1 pb-2 text-xs text-red-700">{error}</p>}
      {html ? (
        <iframe title="Email preview" sandbox="" srcDoc={html} className="h-[640px] w-full rounded-lg border border-[#e3e5ea] bg-white" />
      ) : (
        <div className="grid h-[640px] place-items-center rounded-lg border border-[#e3e5ea] bg-white">
          <Spinner aria-label="Loading preview" />
        </div>
      )}
    </div>
  );
}
