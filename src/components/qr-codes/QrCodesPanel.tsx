import { useCallback, useEffect, useMemo, useState } from "react";
import { Button, Spinner } from "@heroui/react";
import { Download, Pencil, Plus, QrCode as QrIcon, Trash2 } from "lucide-react";
import { errorMessage } from "../../api/http.ts";
import { qrCodesApi, type QrCode } from "../../api/qr-codes.ts";
import type { WebsiteDetail } from "../../api/websites.ts";
import ConfirmDialog from "../ui/ConfirmDialog.tsx";
import FormAlert from "../ui/FormAlert.tsx";
import QrCodeEditor from "./QrCodeEditor.tsx";
import { downloadPng, imageDataUrl, qrSvg } from "./qr-image.ts";
import { KIND_LABELS, qrSiteOf } from "./qr-targets.ts";

/** "new", a saved code being changed, or null for the list. */
type Editing = "new" | QrCode | null;

/** QR codes of one website: make them, save them with a name, and download them again later. */
export default function QrCodesPanel({ website }: { website: WebsiteDetail }) {
  const api = useMemo(() => qrCodesApi(website.id), [website.id]);
  const site = useMemo(() => qrSiteOf(website), [website]);
  const [codes, setCodes] = useState<QrCode[] | null>(null);
  const [logo, setLogo] = useState<string | null>(null);
  const [logoReady, setLogoReady] = useState(!site.logoUrl);
  const [editing, setEditing] = useState<Editing>(null);
  const [removing, setRemoving] = useState<QrCode | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    api
      .list()
      .then(setCodes)
      .catch((err: unknown) => setError(errorMessage(err)));
  }, [api]);

  useEffect(load, [load]);

  useEffect(() => {
    if (!site.logoUrl) return;
    let cancelled = false;
    void imageDataUrl(site.logoUrl).then((data) => {
      if (cancelled) return;
      setLogo(data);
      setLogoReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, [site.logoUrl]);

  const svgOf = (code: QrCode) => qrSvg({ url: code.url, color: code.color, logo: code.withLogo ? logo : null, caption: code.caption });

  async function remove() {
    if (!removing) return;
    setBusy(true);
    try {
      await api.remove(removing.id);
      setRemoving(null);
      load();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  if (!codes || !logoReady) return error ? <FormAlert status="danger">{error}</FormAlert> : <Spinner size="sm" />;

  if (editing) {
    return (
      <QrCodeEditor
        key={editing === "new" ? "new" : editing.id}
        api={api}
        website={website}
        site={site}
        logo={logo}
        existing={editing === "new" ? null : editing}
        onClose={(saved) => {
          setEditing(null);
          if (saved) load();
        }}
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-line bg-surface p-6">
        <div className="max-w-2xl">
          <h2 className="text-base font-semibold text-ink">QR codes</h2>
          <p className="mt-1 text-sm text-ink-muted">
            Print them on table stands, posters, packaging and visiting cards. Scanning opens a page of your website, a product, WhatsApp, a phone call or any
            link.
          </p>
        </div>
        <Button size="sm" onPress={() => setEditing("new")}>
          <Plus className="size-4" aria-hidden />
          New QR code
        </Button>
      </div>
      {error && <FormAlert status="danger">{error}</FormAlert>}

      {codes.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-line bg-surface px-6 py-12 text-center">
          <QrIcon className="size-8 text-ink-muted" aria-hidden />
          <p className="text-sm font-medium text-ink">No QR codes yet</p>
          <p className="text-sm text-ink-muted">Make one for your menu, an offer or your WhatsApp, and save it here to download any time.</p>
        </div>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {codes.map((code) => (
            <li key={code.id} className="flex gap-3 rounded-xl border border-line bg-surface p-4">
              <img
                src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgOf(code))}`}
                alt=""
                className="size-24 shrink-0 rounded border border-line object-contain"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-ink">{code.name}</p>
                <p className="text-xs text-ink-muted">{KIND_LABELS[code.kind]}</p>
                <p className="mt-1 truncate text-xs text-ink-muted" title={code.url}>
                  {code.kind === "page" || code.kind === "link" ? code.url : code.target}
                </p>
                <div className="mt-2 flex flex-wrap gap-1">
                  <Button size="sm" variant="outline" onPress={() => void downloadPng(svgOf(code), code.name).catch((err: unknown) => setError(errorMessage(err)))}>
                    <Download className="size-4" aria-hidden />
                    PNG
                  </Button>
                  <Button size="sm" variant="ghost" onPress={() => setEditing(code)} aria-label={`Edit ${code.name}`}>
                    <Pencil className="size-4" aria-hidden />
                  </Button>
                  <Button size="sm" variant="ghost" onPress={() => setRemoving(code)} aria-label={`Delete ${code.name}`}>
                    <Trash2 className="size-4" aria-hidden />
                  </Button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        isOpen={removing !== null}
        title={`Delete “${removing?.name ?? ""}”?`}
        confirmLabel="Delete"
        tone="danger"
        isPending={busy}
        onConfirm={remove}
        onCancel={() => setRemoving(null)}
      >
        Codes you've already printed keep working: they open the address directly. This only removes it from your list.
      </ConfirmDialog>
    </div>
  );
}
