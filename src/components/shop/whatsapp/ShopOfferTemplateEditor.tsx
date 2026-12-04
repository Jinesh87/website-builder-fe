import { useState, type FormEvent } from "react";
import { Button } from "@heroui/react";
import { ApiError, errorMessage } from "../../../api/http.ts";
import {
  shopWhatsAppApi,
  type OfferPlaceholder,
  type OfferTemplate,
  type OfferTemplateKind,
  type OfferTemplates,
} from "../../../api/shop-whatsapp.ts";
import FormAlert from "../../ui/FormAlert.tsx";
import SelectInput from "../../ui/SelectInput.tsx";
import TextAreaInput from "../../ui/TextAreaInput.tsx";
import TextInput from "../../ui/TextInput.tsx";
import ShopOfferPreview from "./ShopOfferPreview.tsx";

const KIND_OPTIONS: { value: OfferTemplateKind; label: string }[] = [
  { value: "SINGLE", label: "Single product" },
  { value: "CAROUSEL", label: "Several products (carousel)" },
];

type Errors = Partial<Record<"label" | "body" | "cardBody" | "cardCount", string>>;

function Placeholders({ items }: { items: OfferPlaceholder[] }) {
  if (!items.length) return null;
  return (
    <p className="text-[11px] leading-relaxed text-ink-muted">
      You can use:{" "}
      {items.map((item, index) => (
        <span key={item.key}>
          <code className="rounded bg-canvas px-1 font-mono text-ink">{`{${item.key}}`}</code> {item.label.toLowerCase()}
          {index < items.length - 1 ? ", " : ""}
        </span>
      ))}
    </p>
  );
}

/**
 * Adding a template, or a new text for one. Saving submits it to Meta for review; for an existing template the
 * approved text keeps sending until the new one is approved.
 */
export default function ShopOfferTemplateEditor({
  websiteId,
  shopName,
  data,
  template,
  onSaved,
  onCancel,
}: {
  websiteId: string;
  shopName: string;
  data: OfferTemplates;
  /** Null when adding a new template. */
  template: OfferTemplate | null;
  onSaved: (data: OfferTemplates) => void;
  onCancel: () => void;
}) {
  const [label, setLabel] = useState(template?.label ?? "");
  const [kind, setKind] = useState<OfferTemplateKind>(template?.kind ?? "CAROUSEL");
  const [cardCount, setCardCount] = useState(String(template?.cardCount ?? 3));
  const [body, setBody] = useState(template?.latest.body ?? data.kinds.CAROUSEL.defaults.body);
  const [cardBody, setCardBody] = useState(template?.latest.cardBody ?? data.kinds.CAROUSEL.defaults.cardBody ?? "");
  const [errors, setErrors] = useState<Errors>({});
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const info = data.kinds[kind];
  const count = kind === "SINGLE" ? 1 : Number(cardCount);
  const textChanged = !template || body.trim() !== template.latest.body || (kind === "CAROUSEL" && cardBody.trim() !== (template.latest.cardBody ?? ""));
  const labelChanged = Boolean(template && label.trim() !== template.label);

  function changeKind(next: OfferTemplateKind) {
    setKind(next);
    setBody(data.kinds[next].defaults.body);
    setCardBody(data.kinds[next].defaults.cardBody ?? "");
  }

  function resetText() {
    setBody(info.defaults.body);
    setCardBody(info.defaults.cardBody ?? "");
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next: Errors = {};
    if (label.trim().length < 2) next.label = "Give it a short name, e.g. Weekend sale";
    if (!body.trim()) next.body = "Enter the message text";
    if (kind === "CAROUSEL" && !cardBody.trim()) next.cardBody = "Enter the card text";
    setErrors(next);
    setError(null);
    if (Object.keys(next).length) return;
    setSaving(true);
    try {
      let result: OfferTemplates | null = null;
      const text = { body: body.trim(), cardBody: kind === "CAROUSEL" ? cardBody.trim() : null };
      if (!template) {
        result = await shopWhatsAppApi.createTemplate(websiteId, { label: label.trim(), kind, cardCount: count, ...text });
      } else {
        if (labelChanged) result = await shopWhatsAppApi.renameTemplate(websiteId, template.id, label.trim());
        if (textChanged) result = await shopWhatsAppApi.editTemplate(websiteId, template.id, text);
      }
      if (result) onSaved(result);
      else onCancel();
    } catch (err) {
      if (err instanceof ApiError) setErrors(err.fieldErrors());
      setError(errorMessage(err));
      // A new template is saved even when Meta refuses it; show it in the list.
      if (!template) shopWhatsAppApi.templates(websiteId).then(onSaved).catch(() => undefined);
    } finally {
      setSaving(false);
    }
  }

  const sampleCards = Array.from({ length: count }, (_, index) => ({
    product: index === 0 ? "Alphonso mangoes (1 kg)" : `Product ${index + 1}`,
    price: index === 0 ? "₹349" : `₹${(index + 1) * 100}`,
    photo: null,
  }));

  return (
    <form onSubmit={save} noValidate className="space-y-4 rounded-xl border border-brand/30 bg-surface p-6 shadow-xs">
      <h3 className="text-sm font-semibold text-ink">{template ? `Edit "${template.label}"` : "New offer template"}</h3>
      <div className="grid gap-5 md:grid-cols-2">
        <div className="space-y-4">
          <TextInput label="Name" name="label" value={label} onChange={setLabel} error={errors.label} description="Only you see this, e.g. Weekend sale." />
          {!template && (
            <div className="grid gap-4 sm:grid-cols-2">
              <SelectInput label="Type" value={kind} onChange={changeKind} options={KIND_OPTIONS} />
              {kind === "CAROUSEL" && (
                <SelectInput
                  label="Products per offer"
                  value={cardCount}
                  onChange={setCardCount}
                  error={errors.cardCount}
                  options={Array.from({ length: data.maxCards - 1 }, (_, index) => {
                    const value = String(index + 2);
                    return { value, label: `${value} products` };
                  })}
                />
              )}
            </div>
          )}
          {!template && kind === "CAROUSEL" && (
            <p className="text-[11px] text-ink-muted">Meta fixes the number of cards when it approves the template; every offer sent with it has exactly that many products.</p>
          )}
          <TextAreaInput
            label={kind === "CAROUSEL" ? "Message above the cards" : "Message"}
            name="body"
            rows={6}
            value={body}
            onChange={setBody}
            error={errors.body}
          />
          <Placeholders items={info.placeholders.body} />
          {kind === "CAROUSEL" && (
            <>
              <TextAreaInput label="Text on each card" name="cardBody" rows={2} value={cardBody} onChange={setCardBody} error={errors.cardBody} description="Up to 160 characters." />
              <Placeholders items={info.placeholders.card} />
            </>
          )}
          <p className="text-[11px] text-ink-muted">
            Wrap words in *stars* for bold. Placeholders can't be the very first or last thing, or sit right next to each other.
          </p>
        </div>
        <div className="space-y-2">
          <span className="text-sm font-medium text-ink">Preview</span>
          <ShopOfferPreview
            kind={kind}
            body={body}
            cardBody={cardBody}
            values={{ name: "Priya", shop: shopName, offer: "Flat 20% off today with code MANGO20" }}
            cards={sampleCards}
          />
        </div>
      </div>

      {error && <FormAlert status="danger">{error}</FormAlert>}

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" isPending={saving} isDisabled={Boolean(template) && !textChanged && !labelChanged}>
          {template && !textChanged ? "Save name" : "Save and submit for review"}
        </Button>
        <Button variant="ghost" onPress={resetText} isDisabled={saving}>
          Reset text to default
        </Button>
        <Button variant="ghost" onPress={onCancel} isDisabled={saving}>
          Cancel
        </Button>
      </div>
      {template?.live && textChanged && (
        <p className="text-[11px] text-ink-muted">Offers keep using the approved text (version {template.live.version}) until Meta approves this one.</p>
      )}
    </form>
  );
}
