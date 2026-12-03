import { useState } from "react";
import { Button, Chip } from "@heroui/react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { errorMessage } from "../../../api/http.ts";
import { shopWhatsAppApi, type OfferTemplate, type OfferTemplateStatus, type OfferTemplates, type ShopWhatsApp } from "../../../api/shop-whatsapp.ts";
import FormAlert from "../../ui/FormAlert.tsx";
import ShopOfferPreview from "./ShopOfferPreview.tsx";
import ShopOfferTemplateEditor from "./ShopOfferTemplateEditor.tsx";
import { SHOW_CUSTOM_OFFER_TEMPLATES } from "./offer-template-features.ts";

export const TEMPLATE_STATUS: Record<OfferTemplateStatus, { label: string; color?: "success" | "warning" | "danger" }> = {
  NOT_SUBMITTED: { label: "Not submitted", color: "warning" },
  PENDING: { label: "In review", color: "warning" },
  APPROVED: { label: "Approved", color: "success" },
  REJECTED: { label: "Rejected", color: "danger" },
  PAUSED: { label: "Paused by Meta", color: "danger" },
  DISABLED: { label: "Disabled by Meta", color: "danger" },
  UNKNOWN: { label: "Not found at Meta", color: "warning" },
};

export function templateKindText(template: OfferTemplate): string {
  return template.kind === "SINGLE" ? "Single product" : `Carousel · ${template.cardCount} products`;
}

function TemplateRow({
  template,
  shopName,
  locked,
  busy,
  onEdit,
  onSubmit,
  onRemove,
}: {
  template: OfferTemplate;
  shopName: string;
  locked: boolean;
  busy: boolean;
  onEdit: () => void;
  onSubmit: () => void;
  onRemove: () => void;
}) {
  const [open, setOpen] = useState(false);
  const { latest, live } = template;
  const status = TEMPLATE_STATUS[latest.status];
  const needsSubmit = ["NOT_SUBMITTED", "REJECTED", "UNKNOWN", "DISABLED"].includes(latest.status) || latest.linkOutdated;

  return (
    <li className="py-3.5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <button type="button" className="min-w-0 text-left" onClick={() => setOpen((value) => !value)} aria-expanded={open}>
          <span className="block text-sm font-medium text-ink">{template.label}</span>
          <span className="text-xs text-ink-muted">
            {templateKindText(template)} · version {latest.version}
            {live && live.version !== latest.version ? ` · sending version ${live.version}` : ""}
          </span>
        </button>
        <div className="flex flex-wrap items-center gap-2">
          <Chip size="sm" color={status.color}>
            {status.label}
          </Chip>
          {!locked && needsSubmit && (
            <Button size="sm" isPending={busy} onPress={onSubmit}>
              {latest.status === "NOT_SUBMITTED" ? "Submit for review" : "Submit again"}
            </Button>
          )}
          <Button size="sm" variant="ghost" isDisabled={locked || busy} onPress={onEdit} aria-label={`Edit ${template.label}`}>
            <Pencil className="size-3.5" aria-hidden /> Edit
          </Button>
          {/* Without "Add template", removing the last one would leave the shop with none. */}
          {SHOW_CUSTOM_OFFER_TEMPLATES && (
            <Button size="sm" variant="ghost" isDisabled={busy} onPress={onRemove} aria-label={`Remove ${template.label}`}>
              <Trash2 className="size-3.5" aria-hidden />
            </Button>
          )}
        </div>
      </div>
      {latest.rejectedReason && (
        <p className="mt-1.5 text-xs text-danger">Meta's reason: {latest.rejectedReason.replace(/_/g, " ").toLowerCase()}. Edit the text and save to try again.</p>
      )}
      {latest.linkOutdated && <p className="mt-1.5 text-xs text-amber-600">Your site address changed since this was submitted. Submit again so Buy now opens the new address.</p>}
      {open && (
        <div className="mt-3 max-w-md">
          <ShopOfferPreview
            kind={template.kind}
            body={latest.body}
            cardBody={latest.cardBody}
            values={{ name: "Priya", shop: shopName, offer: "Flat 20% off today with code MANGO20" }}
            cards={Array.from({ length: template.cardCount }, (_, index) => ({ product: `Product ${index + 1}`, price: "₹349", photo: null }))}
          />
        </div>
      )}
    </li>
  );
}

/** The shop's offer templates: one product or a carousel, each with its own text and Meta review. */
export default function ShopOfferTemplatesCard({
  websiteId,
  view,
  data,
  onChange,
}: {
  websiteId: string;
  view: ShopWhatsApp;
  data: OfferTemplates;
  onChange: (data: OfferTemplates) => void;
}) {
  const [editing, setEditing] = useState<OfferTemplate | "new" | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const locked = !view.configured;

  async function run(id: string | null, action: () => Promise<OfferTemplates>) {
    if (id) setBusyId(id);
    else setRefreshing(true);
    setError(null);
    try {
      onChange(await action());
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusyId(null);
      setRefreshing(false);
    }
  }

  function remove(template: OfferTemplate) {
    if (!window.confirm(`Remove "${template.label}"? Past offers stay in the history.`)) return;
    void run(template.id, () => shopWhatsAppApi.removeTemplate(websiteId, template.id));
  }

  if (editing) {
    return (
      <ShopOfferTemplateEditor
        websiteId={websiteId}
        shopName={view.shopName}
        data={data}
        template={editing === "new" ? null : editing}
        onSaved={(next) => {
          onChange(next);
          setEditing(null);
        }}
        onCancel={() => setEditing(null)}
      />
    );
  }

  return (
    <div className="rounded-xl border border-line bg-surface p-6 shadow-xs">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-xl">
          <h3 className="text-sm font-semibold text-ink">Offer templates</h3>
          <p className="mt-1 text-xs text-ink-muted">
            Meta reviews each template once (usually within a day).
            {SHOW_CUSTOM_OFFER_TEMPLATES && " A carousel sends several products as swipeable cards in one message, for the price of one."}{" "}
            Editing a text submits a new version; the approved one keeps sending meanwhile.
          </p>
        </div>
        <div className="flex gap-2">
          {!locked && (
            <Button size="sm" variant="ghost" isPending={refreshing} onPress={() => void run(null, () => shopWhatsAppApi.templates(websiteId))}>
              Check status
            </Button>
          )}
          {SHOW_CUSTOM_OFFER_TEMPLATES && (
            <Button size="sm" isDisabled={locked} onPress={() => setEditing("new")}>
              <Plus className="size-3.5" aria-hidden /> Add template
            </Button>
          )}
        </div>
      </div>
      {locked && <p className="mt-3 text-xs text-ink-muted">Connect your WhatsApp number above first, then submit templates for review.</p>}
      {data.statusError && <p className="mt-3 text-xs text-danger">{data.statusError}</p>}
      {error && (
        <div className="mt-3">
          <FormAlert status="danger">{error}</FormAlert>
        </div>
      )}
      <ul className="mt-2 divide-y divide-line">
        {data.templates.map((template) => (
          <TemplateRow
            key={template.id}
            template={template}
            shopName={view.shopName}
            locked={locked}
            busy={busyId === template.id}
            onEdit={() => setEditing(template)}
            onSubmit={() => void run(template.id, () => shopWhatsAppApi.submitTemplate(websiteId, template.id))}
            onRemove={() => remove(template)}
          />
        ))}
        {!data.templates.length && <li className="py-3 text-xs text-ink-muted">No templates. Add one to start sending offers.</li>}
      </ul>
    </div>
  );
}
