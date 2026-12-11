import { useEffect, useState } from "react";
import { Download, FileText, Film, Image as ImageIcon } from "lucide-react";
import { errorMessage } from "../../api/http.ts";
import type { TicketAttachment } from "../../api/support.ts";
import { downloadBlob } from "../../utils/download.ts";
import { formatSize } from "./support-labels.ts";

type Props = { attachments: TicketAttachment[]; load: (fileId: string) => Promise<Blob>; onError: (message: string) => void };

/** A message's files: picture thumbnails and download chips. */
export default function TicketAttachments({ attachments, load, onError }: Props) {
  if (attachments.length === 0) return null;
  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {attachments.map((file) => (
        <AttachmentChip key={file.id} file={file} load={load} onError={onError} />
      ))}
    </div>
  );
}

const PREVIEWABLE = /^image\/(jpeg|png|gif|webp)$/;

function AttachmentChip({ file, load, onError }: { file: TicketAttachment; load: Props["load"]; onError: Props["onError"] }) {
  const [thumb, setThumb] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!PREVIEWABLE.test(file.mimeType)) return;
    let url: string | null = null;
    let cancelled = false;
    load(file.id)
      .then((blob) => {
        if (cancelled) return;
        url = URL.createObjectURL(blob);
        setThumb(url);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [file.id, file.mimeType, load]);

  async function download() {
    setBusy(true);
    try {
      downloadBlob(await load(file.id), file.fileName);
    } catch (err) {
      onError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  const Icon = file.mimeType.startsWith("video/") ? Film : file.mimeType.startsWith("image/") ? ImageIcon : FileText;
  return (
    <button
      type="button"
      onClick={() => void download()}
      disabled={busy}
      title={`Download ${file.fileName}`}
      className="group flex max-w-64 items-center gap-2 rounded-lg border border-line bg-surface p-1.5 pr-3 text-left text-xs hover:border-ed-border-strong disabled:cursor-wait"
    >
      {thumb ? (
        <img src={thumb} alt="" className="size-10 shrink-0 rounded-md object-cover" />
      ) : (
        <span className="grid size-10 shrink-0 place-items-center rounded-md bg-canvas text-ink-muted">
          <Icon className="size-5" aria-hidden />
        </span>
      )}
      <span className="min-w-0">
        <span className="block truncate font-medium text-ink">{file.fileName}</span>
        <span className="text-ink-muted">{formatSize(file.sizeBytes)}</span>
      </span>
      <Download className="size-3.5 shrink-0 text-ink-muted group-hover:text-ink" aria-hidden />
    </button>
  );
}
