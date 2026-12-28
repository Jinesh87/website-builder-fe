import { useEffect, useState } from "react";
import { Button, Spinner } from "@heroui/react";
import { Check, ChevronDown, Copy, Download, Trash2 } from "lucide-react";
import { errorMessage } from "../../api/http.ts";
import type { ConnectKey, ProductionApi } from "../../api/production.ts";
import { downloadBlob } from "../../utils/download.ts";
import CommonModal from "../ui/AppModal.tsx";
import FormAlert from "../ui/FormAlert.tsx";
import TextInput from "../ui/TextInput.tsx";

const when = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }) : "Never");

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <li className="flex gap-3">
      <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">{n}</span>
      <div className="min-w-0 flex-1 space-y-2">
        <p className="font-medium text-ink">{title}</p>
        {children}
      </div>
    </li>
  );
}

/** How to install our SketchUp extension and connect it to this website with a code, plus the codes made so far. */
export default function ConnectSketchUpDialog({ api, onClose }: { api: ProductionApi; onClose: () => void }) {
  const [keys, setKeys] = useState<ConnectKey[] | null>(null);
  const [name, setName] = useState("");
  const [code, setCode] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [withCode, setWithCode] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .connectKeys()
      .then(setKeys)
      .catch((err: unknown) => setError(errorMessage(err)));
  }, [api]);

  async function act(action: () => Promise<void>) {
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  const create = () =>
    act(async () => {
      const made = await api.createConnectKey(name.trim() || "SketchUp");
      setCode(made.code);
      setKeys(made.keys);
      setName("");
    });

  const download = () =>
    act(async () => {
      downloadBlob(await api.downloadExtension(), "SketchUp-QR.rbz");
      setDownloaded(true);
      setKeys(await api.connectKeys());
    });

  async function copy() {
    if (!code) return;
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <CommonModal isOpen onClose={onClose} size="lg" title="Connect SketchUp" subtitle="Send panels from SketchUp straight to this website." secondaryAction={{ label: "Close", onPress: onClose }}>
      <div className="space-y-5 text-sm text-ink-body">
        {error && <FormAlert status="danger">{error}</FormAlert>}
        <ol className="space-y-5">
          <Step n={1} title="Download the extension">
            <Button size="sm" variant="outline" onPress={() => void download()} isPending={busy && !withCode} isDisabled={busy}>
              <Download className="size-4" aria-hidden /> Download SketchUp QR (.rbz)
            </Button>
            <p className="text-xs text-ink-muted">
              {downloaded
                ? "Downloaded. It is already connected to this website, so keep the file to yourself: anyone with it can upload here."
                : "Each download is already connected to this website. Don't share the file: anyone with it can upload here."}
            </p>
          </Step>
          <Step n={2} title="Install it in SketchUp">
            <p>
              In SketchUp open <b>Extensions › Extension Manager</b>, press <b>Install Extension</b> and choose the downloaded file. Works with
              SketchUp 2017 and newer.
            </p>
          </Step>
          <Step n={3} title="Open it and upload">
            <p>
              Open <b>Extensions › SketchUp QR</b> (or its toolbar button). It shows this website as connected. Type a job name and press{" "}
              <b>Upload to website</b>.
            </p>
          </Step>
        </ol>

        <div className="rounded-lg border border-line">
          <button type="button" onClick={() => setWithCode(!withCode)} className="flex w-full items-center justify-between px-3 py-2.5 text-left font-medium text-ink">
            Connect with a code instead
            <ChevronDown className={`size-4 text-ink-muted transition ${withCode ? "rotate-180" : ""}`} aria-hidden />
          </button>
          {withCode && (
            <div className="space-y-2 border-t border-line px-3 py-3">
              <p className="text-xs text-ink-muted">For an extension that was disconnected, or one someone else downloaded. Paste the code in the extension once.</p>
              {code ? (
                <div className="space-y-2 rounded-lg border border-primary/30 bg-primary/5 p-3">
                  <p className="text-xs text-ink-muted">Copy it now: it won't be shown again. Anyone with it can upload to this website.</p>
                  <div className="flex items-center gap-2">
                    <code className="min-w-0 flex-1 truncate rounded bg-surface px-2 py-1.5 font-mono text-xs text-ink">{code}</code>
                    <Button size="sm" onPress={() => void copy()}>
                      {copied ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />} {copied ? "Copied" : "Copy"}
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex items-end gap-2">
                  <div className="min-w-0 flex-1">
                    <TextInput name="keyName" label="Which computer is it for?" placeholder="e.g. Office computer" value={name} onChange={setName} />
                  </div>
                  <Button onPress={() => void create()} isPending={busy} isDisabled={busy}>
                    Make code
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="border-t border-line pt-4">
          <p className="mb-2 font-medium text-ink">Connected downloads and computers</p>
          {keys === null ? (
            !error && <Spinner size="sm" />
          ) : keys.length === 0 ? (
            <p className="text-ink-muted">None yet.</p>
          ) : (
            <ul className="divide-y divide-line rounded-lg border border-line">
              {keys.map((key) => (
                <li key={key.id} className="flex items-center gap-3 px-3 py-2">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-ink">{key.name}</p>
                    <p className="text-xs text-ink-muted">
                      Code ending …{key.hint} · Last used {when(key.lastUsedAt)}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    isDisabled={busy}
                    aria-label={`Disconnect ${key.name}`}
                    onPress={() => void act(async () => setKeys(await api.removeConnectKey(key.id)))}
                  >
                    <Trash2 className="size-4" aria-hidden /> Disconnect
                  </Button>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-2 text-xs text-ink-muted">Disconnecting stops that download or computer from uploading. Releases already uploaded keep working.</p>
        </div>
      </div>
    </CommonModal>
  );
}
