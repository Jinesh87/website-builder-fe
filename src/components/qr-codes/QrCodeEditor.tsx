import { useMemo, useState } from "react";
import { Button, Label, Switch } from "@heroui/react";
import { ArrowLeft, Download, ExternalLink, Printer, Save } from "lucide-react";
import { ApiError, errorMessage } from "../../api/http.ts";
import type { QrCode, QrCodeInput, QrCodesApi, QrKind } from "../../api/qr-codes.ts";
import type { WebsiteDetail } from "../../api/websites.ts";
import FormAlert from "../ui/FormAlert.tsx";
import SelectInput from "../ui/SelectInput.tsx";
import TextInput from "../ui/TextInput.tsx";
import { downloadPng, downloadSvg, printQr, qrSvg, tooLightToScan } from "./qr-image.ts";
import QrProductPicker from "./QrProductPicker.tsx";
import {
  KIND_LABELS,
  pageUrl,
  phoneUrl,
  productUrl,
  validLink,
  validPhone,
  whatsappMessage,
  whatsappUrl,
  type QrSite,
} from "./qr-targets.ts";

type Draft = QrCodeInput & { message: string };
type Feedback = { status: "success" | "danger"; message: string } | null;

const DEFAULT_COLOR = "#111827";

function startingDraft(site: QrSite, existing: QrCode | null, hasLogo: boolean): Draft {
  if (existing) return { ...existing, message: existing.kind === "whatsapp" ? whatsappMessage(existing.url) : "" };
  const slug = site.pages[0]?.slug ?? "/";
  return {
    name: "",
    kind: "page",
    target: slug,
    url: pageUrl(site, slug),
    color: site.brandColor && !tooLightToScan(site.brandColor) ? site.brandColor : DEFAULT_COLOR,
    withLogo: hasLogo,
    caption: "",
    message: "",
  };
}

/** The address the code holds, or why it can't be made yet. */
function linkOf(draft: Draft, site: QrSite): { url: string } | { problem: string } {
  switch (draft.kind) {
    case "page":
      return { url: pageUrl(site, draft.target) };
    case "product":
      return draft.url ? { url: draft.url } : { problem: "Pick a product." };
    case "link":
      return validLink(draft.target) ? { url: draft.target.trim() } : { problem: "Enter a full link starting with https://" };
    case "whatsapp":
      return validPhone(draft.target) ? { url: whatsappUrl(draft.target, draft.message) } : { problem: "Enter the WhatsApp number with its country code." };
    case "phone":
      return validPhone(draft.target) ? { url: phoneUrl(draft.target) } : { problem: "Enter the phone number with its country code." };
  }
}

/** Make or change one QR code: what it opens, its colour, logo and caption, with a live picture to download. */
export default function QrCodeEditor({
  api,
  website,
  site,
  logo,
  existing,
  onClose,
}: {
  api: QrCodesApi;
  website: WebsiteDetail;
  site: QrSite;
  /** The website logo as a data: URL, or null when it has none (or it couldn't be read). */
  logo: string | null;
  existing: QrCode | null;
  onClose: (saved: boolean) => void;
}) {
  const [draft, setDraft] = useState<Draft>(() => startingDraft(site, existing, Boolean(logo)));
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const set = (change: Partial<Draft>) => setDraft((current) => ({ ...current, ...change }));
  const link = linkOf(draft, site);
  const url = "url" in link ? link.url : null;
  const color = /^#[0-9a-f]{6}$/i.test(draft.color) ? draft.color : DEFAULT_COLOR;
  const svg = useMemo(
    () => (url ? qrSvg({ url, color, logo: draft.withLogo ? logo : null, caption: draft.caption }) : null),
    [url, color, draft.withLogo, logo, draft.caption],
  );
  const title = draft.name.trim() || "QR code";

  const kinds = (Object.keys(KIND_LABELS) as QrKind[])
    .filter((kind) => kind !== "product" || website.shopEnabled)
    .map((kind) => ({ value: kind, label: KIND_LABELS[kind] }));

  function changeKind(kind: QrKind) {
    if (kind === draft.kind) return;
    const target = kind === "page" ? (site.pages[0]?.slug ?? "/") : kind === "whatsapp" || kind === "phone" ? (site.phone ?? "") : "";
    set({ kind, target, url: "", message: "" });
  }

  async function save() {
    setErrors({});
    setFeedback(null);
    if (!url) return setFeedback({ status: "danger", message: "problem" in link ? link.problem : "Choose what the code opens." });
    if (!draft.name.trim()) return setErrors({ name: "Give it a name, like “Table menu”." });
    setSaving(true);
    try {
      const { message: _message, ...rest } = draft;
      const input: QrCodeInput = { ...rest, url, color, caption: draft.caption?.trim() || null };
      if (existing) await api.update(existing.id, input);
      else await api.create(input);
      onClose(true);
    } catch (err) {
      setFeedback({ status: "danger", message: errorMessage(err) });
      if (err instanceof ApiError) setErrors(err.fieldErrors());
    } finally {
      setSaving(false);
    }
  }

  async function png() {
    if (!svg) return;
    try {
      await downloadPng(svg, title);
    } catch (err) {
      setFeedback({ status: "danger", message: errorMessage(err) });
    }
  }

  return (
    <div className="space-y-4">
      <Button size="sm" variant="ghost" onPress={() => onClose(false)}>
        <ArrowLeft className="size-4" aria-hidden />
        All QR codes
      </Button>
      {feedback && <FormAlert status={feedback.status}>{feedback.message}</FormAlert>}

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
        <section className="space-y-4 rounded-xl border border-line bg-surface p-6">
          <TextInput
            label="Name"
            name="name"
            value={draft.name}
            onChange={(name) => set({ name: name.slice(0, 80) })}
            placeholder="e.g. Table menu, Diwali offer"
            description="Only you see this. It names the downloaded file too."
            error={errors.name}
            isRequired
          />
          <SelectInput<QrKind> label="When scanned, open" value={draft.kind} options={kinds} onChange={changeKind} />

          {draft.kind === "page" && (
            <SelectInput<string>
              label="Page"
              value={draft.target}
              options={site.pages.map((page) => ({ value: page.slug, label: page.name }))}
              onChange={(target) => set({ target })}
            />
          )}
          {draft.kind === "product" && (
            <div className="space-y-1">
              <p className="text-sm font-medium text-ink">Product</p>
              {draft.url && <p className="text-xs text-ink-muted">Chosen: {draft.target}</p>}
              <QrProductPicker
                websiteId={website.id}
                selectedSlug={draft.url ? decodeURIComponent(draft.url.split("/").pop() ?? "") : null}
                onPick={(product) => set({ target: product.name, url: productUrl(site, product.slug) })}
              />
            </div>
          )}
          {draft.kind === "link" && (
            <TextInput
              label="Link"
              name="target"
              value={draft.target}
              onChange={(target) => set({ target })}
              placeholder="https://"
              description="An offer page, your Instagram, a Google review link — any web address."
              error={errors.url}
            />
          )}
          {(draft.kind === "whatsapp" || draft.kind === "phone") && (
            <TextInput
              label={draft.kind === "whatsapp" ? "WhatsApp number" : "Phone number"}
              name="target"
              type="tel"
              value={draft.target}
              onChange={(target) => set({ target })}
              placeholder="+91 98470 12345"
              description="Include the country code, e.g. +91 for India."
              error={errors.url}
            />
          )}
          {draft.kind === "whatsapp" && (
            <TextInput
              label="Ready-typed message (optional)"
              name="message"
              value={draft.message}
              onChange={(message) => set({ message: message.slice(0, 300) })}
              placeholder="Hi, I'd like to place an order"
              description="Appears in the chat box; they just tap send."
            />
          )}

          <div className="grid gap-4 border-t border-line pt-4 sm:grid-cols-2">
            <label className="grid gap-1 text-sm font-medium text-ink">
              Colour
              <span className="flex items-center gap-2">
                <input
                  type="color"
                  value={color}
                  onChange={(event) => set({ color: event.target.value })}
                  className="h-10 w-14 cursor-pointer rounded-lg border border-ed-border bg-surface p-1"
                  aria-label="QR colour"
                />
                <input
                  value={draft.color}
                  onChange={(event) => set({ color: event.target.value.trim().slice(0, 7) })}
                  className="h-10 w-28 rounded-lg border border-ed-border bg-surface px-2 font-mono text-sm text-ink"
                  aria-label="QR colour hex"
                />
              </span>
              {tooLightToScan(color) && (
                <span className="text-xs font-normal text-ed-danger">This colour is too light: phones may not scan it. Pick a darker one.</span>
              )}
            </label>
            <div className="grid content-start gap-1">
              <Switch isSelected={draft.withLogo && Boolean(logo)} isDisabled={!logo} onChange={(withLogo) => set({ withLogo })}>
                <Switch.Content>
                  <Switch.Control>
                    <Switch.Thumb />
                  </Switch.Control>
                  <Label className="text-sm text-ink">Logo in the middle</Label>
                </Switch.Content>
              </Switch>
              <span className="text-xs text-ink-muted">
                {logo ? "Uses your website logo." : "Add a logo to your website's header in the editor to use it here."}
              </span>
            </div>
          </div>
          <TextInput
            label="Caption under the code (optional)"
            name="caption"
            value={draft.caption ?? ""}
            onChange={(caption) => set({ caption: caption.slice(0, 80) })}
            placeholder="e.g. Scan to see our menu"
          />

          <div className="flex justify-end border-t border-line pt-4">
            <Button size="sm" onPress={() => void save()} isPending={saving}>
              <Save className="size-4" aria-hidden />
              {existing ? "Save changes" : "Save QR code"}
            </Button>
          </div>
        </section>

        <aside className="space-y-3 rounded-xl border border-line bg-surface p-4 lg:sticky lg:top-4">
          {svg ? (
            <img src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`} alt={`QR code for ${title}`} className="mx-auto w-full max-w-[300px]" />
          ) : (
            <div className="flex aspect-square items-center justify-center rounded-lg bg-canvas p-6 text-center text-sm text-ink-muted">
              {"problem" in link ? link.problem : ""}
            </div>
          )}
          {url && (
            <p className="break-all text-xs text-ink-muted">
              Opens:{" "}
              {url.startsWith("http") ? (
                <a href={url} target="_blank" rel="noreferrer" className="text-ed-accent underline">
                  {url}
                  <ExternalLink className="ml-1 inline size-3" aria-hidden />
                </a>
              ) : (
                url
              )}
            </p>
          )}
          <div className="grid grid-cols-3 gap-2">
            <Button size="sm" variant="outline" onPress={() => void png()} isDisabled={!svg}>
              <Download className="size-4" aria-hidden />
              PNG
            </Button>
            <Button size="sm" variant="outline" onPress={() => svg && downloadSvg(svg, title)} isDisabled={!svg}>
              <Download className="size-4" aria-hidden />
              SVG
            </Button>
            <Button size="sm" variant="outline" onPress={() => svg && printQr(svg, title)} isDisabled={!svg}>
              <Printer className="size-4" aria-hidden />
              Print
            </Button>
          </div>
          <p className="text-xs text-ink-muted">PNG for WhatsApp and social posts, SVG for printers and banners. Test-scan it with your phone before printing.</p>
        </aside>
      </div>
    </div>
  );
}
