import { useRef, useState } from "react";
import { Button } from "@heroui/react";
import { Download, FileText, Image as ImageIcon, Paperclip, Trash2 } from "lucide-react";
import { crmApi, type CrmMeta, type Lead, type LeadFile } from "../../api/crm.ts";
import { crmExtrasApi } from "../../api/crm-extras.ts";
import { errorMessage } from "../../api/http.ts";
import { downloadBlob } from "../../utils/download.ts";
import { formatSize } from "../support/support-labels.ts";
import ConfirmDialog from "../ui/ConfirmDialog.tsx";

const ACCEPT = ".jpg,.jpeg,.png,.webp,.heic,.heif,.pdf,.doc,.docx,.xls,.xlsx,.csv,.txt,.dwg,.dxf,.zip";
const MAX_MB = 10;
const AT_ONCE = 10;

type Props = { lead: Lead; files: LeadFile[]; meta: CrmMeta; onChanged: () => void; onError: (message: string | null) => void };

/** Files the visitor sent, plus site photos, drawings and price lists staff add. Staff remove only their own. */
export default function LeadFiles({ lead, files, meta, onChanged, onError }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [removing, setRemoving] = useState<LeadFile | null>(null);
  const manager = meta.role !== "STAFF";

  async function upload(list: FileList | null) {
    const chosen = [...(list ?? [])];
    if (input.current) input.current.value = "";
    if (chosen.length === 0) return;
    if (chosen.length > AT_ONCE) return onError(`Add up to ${AT_ONCE} files at a time.`);
    const big = chosen.find((file) => file.size > MAX_MB * 1024 * 1024);
    if (big) return onError(`"${big.name}" is bigger than ${MAX_MB} MB.`);
    setUploading(true);
    onError(null);
    try {
      await crmExtrasApi.addFiles(lead.id, chosen);
      onChanged();
    } catch (err) {
      onError(errorMessage(err));
    } finally {
      setUploading(false);
    }
  }

  async function run(fileId: string, action: () => Promise<void>) {
    setBusy(fileId);
    onError(null);
    try {
      await action();
    } catch (err) {
      onError(errorMessage(err));
    } finally {
      setBusy(null);
    }
  }

  return (
    <section>
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-xs font-medium uppercase tracking-wide text-ink-muted">Files {files.length > 0 && `(${files.length})`}</h3>
        <Button size="sm" variant="secondary" isPending={uploading} onPress={() => input.current?.click()}>
          <Paperclip className="size-4" aria-hidden /> Add files
        </Button>
        <input ref={input} type="file" multiple accept={ACCEPT} className="hidden" onChange={(event) => void upload(event.target.files)} />
      </div>
      {files.length === 0 ? (
        <p className="mt-2 rounded-xl border border-dashed border-line px-4 py-3 text-sm text-ink-muted">Site photos, drawings or price lists for this lead. PDF, Word, Excel, pictures, CAD or ZIP, up to {MAX_MB} MB each.</p>
      ) : (
        <ul className="mt-2 divide-y divide-line rounded-xl border border-line">
          {files.map((file) => {
            const Icon = file.mimeType.startsWith("image/") ? ImageIcon : FileText;
            const removable = manager || file.addedBy?.id === meta.me.id;
            return (
              <li key={file.id} className="flex items-center gap-3 px-3 py-2">
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-canvas text-ink-muted">
                  <Icon className="size-4" aria-hidden />
                </span>
                <div className="min-w-0 flex-1 text-sm">
                  <p className="truncate font-medium text-ink">{file.fileName}</p>
                  <p className="truncate text-xs text-ink-muted">
                    {formatSize(file.sizeBytes)} · {file.addedBy ? `Added by ${file.addedBy.fullName}` : `Sent with the form (${file.label})`} ·{" "}
                    {new Date(file.addedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                  </p>
                </div>
                <Button
                  isIconOnly
                  size="sm"
                  variant="ghost"
                  aria-label={`Download ${file.fileName}`}
                  isPending={busy === file.id}
                  onPress={() => void run(file.id, async () => downloadBlob(await crmApi.file(lead.id, file.id), file.fileName))}
                >
                  <Download className="size-4" />
                </Button>
                {removable && (
                  <Button
                    isIconOnly
                    size="sm"
                    variant="ghost"
                    className="text-ink-muted hover:text-rose-600"
                    aria-label={`Remove ${file.fileName}`}
                    onPress={() => setRemoving(file)}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
      )}
      <ConfirmDialog
        isOpen={removing !== null}
        title={`Remove ${removing?.fileName ?? "this file"}?`}
        confirmLabel="Remove"
        tone="danger"
        isPending={removing !== null && busy === removing.id}
        onCancel={() => setRemoving(null)}
        onConfirm={async () => {
          if (!removing) return;
          const file = removing;
          await run(file.id, async () => {
            await crmExtrasApi.removeFile(lead.id, file.id);
            onChanged();
          });
          setRemoving(null);
        }}
      >
        It is deleted for good and can't be downloaded again. The lead's history will say you removed it.
      </ConfirmDialog>
    </section>
  );
}
