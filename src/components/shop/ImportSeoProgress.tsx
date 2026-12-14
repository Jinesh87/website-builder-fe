import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import { shopImportApi, type ImportSeoStatus } from "../../api/shop-import.ts";

const POLL_MS = 2500;
/** A finished run is shown when the import window opens if it ended this recently. */
const RECENT_MS = 30 * 60 * 1000;

/** Live progress of the import's "Write SEO with AI" run. `start` is the status the import returned, if it started one. */
export default function ImportSeoProgress({ websiteId, start }: { websiteId: string; start: ImportSeoStatus | null }) {
  const [status, setStatus] = useState<ImportSeoStatus | null>(start);

  useEffect(() => {
    let stopped = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    async function poll() {
      try {
        const next = await shopImportApi.seoStatus(websiteId);
        if (stopped) return;
        setStatus(next);
        if (next?.state === "running") timer = setTimeout(() => void poll(), POLL_MS);
      } catch {
        if (!stopped) timer = setTimeout(() => void poll(), POLL_MS * 2);
      }
    }
    void poll();
    return () => {
      stopped = true;
      if (timer) clearTimeout(timer);
    };
  }, [websiteId, start]);

  if (!status) return null;
  if (!start && status.state !== "running" && Date.now() - Date.parse(status.updatedAt) > RECENT_MS) return null;

  const handled = status.written + status.skipped + status.failed;
  const percent = status.total > 0 ? Math.round((handled / status.total) * 100) : 100;
  const tone =
    status.state === "stopped" ? "border-amber-500/40 bg-amber-500/5" : status.state === "done" ? "border-emerald-500/30 bg-emerald-500/5" : "border-line";

  return (
    <div className={`rounded-lg border p-3 ${tone}`} role="status">
      <p className="flex items-center gap-2 text-sm font-medium text-ink">
        <Sparkles className="size-4 text-brand" aria-hidden />
        {status.state === "running"
          ? `Writing SEO with AI: ${handled} of ${status.total}`
          : status.state === "done"
            ? `SEO written for ${status.written} ${status.written === 1 ? "product" : "products"}`
            : `SEO stopped after ${status.written} of ${status.total}`}
      </p>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line">
        <div className="h-full rounded-full bg-brand transition-[width]" style={{ width: `${percent}%` }} />
      </div>
      <p className="mt-1.5 text-xs text-ink-muted">
        {status.state === "running" && "You can close this window; it keeps going. "}
        {status.skipped > 0 && `${status.skipped} already had SEO. `}
        {status.failed > 0 && `${status.failed} couldn't be written; fix them from Check whole site in the editor. `}
        {status.error && `${status.error} `}
      </p>
    </div>
  );
}
