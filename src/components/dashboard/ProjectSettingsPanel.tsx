import { useState, type FormEvent } from "react";
import { Button } from "@heroui/react";
import { CloudOff, Trash2 } from "lucide-react";
import { ApiError, errorMessage } from "../../api/http.ts";
import { websitesApi, type UpdateWebsiteInput, type WebsiteDetail } from "../../api/websites.ts";
import FormAlert from "../ui/FormAlert.tsx";
import TextAreaInput from "../ui/TextAreaInput.tsx";
import TextInput from "../ui/TextInput.tsx";
import { getLiveSiteDomain } from "../../utils/live-url.ts";
import AddressChangeDialog, { type AddressQuestion } from "./AddressChangeDialog.tsx";

/** "Fab Fashion Technology" → "fab-fashion-technology" (same rule the server uses for new websites). */
function addressFrom(name: string): string {
  return name.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 32).replace(/-+$/g, "");
}
const ADDRESS_PATTERN = /^[a-z0-9](?:[a-z0-9-]{1,38}[a-z0-9])$/;

type SettingsForm = {
  name: string;
  subdomain: string;
  businessName: string;
  description: string;
  contactEmail: string;
  contactPhone: string;
  address: string;
  gstin: string;
};

function toForm(website: WebsiteDetail): SettingsForm {
  return {
    name: website.name,
    subdomain: website.subdomain,
    businessName: website.info.businessName ?? "",
    description: website.info.description ?? "",
    contactEmail: website.info.contactEmail ?? "",
    contactPhone: website.info.contactPhone ?? "",
    address: website.info.address ?? "",
    gstin: website.info.gstin ?? "",
  };
}

type ProjectSettingsPanelProps = {
  website: WebsiteDetail;
  onSaved: (website: WebsiteDetail) => void;
  onDelete: () => void;
  onUnpublish: () => void;
};

export default function ProjectSettingsPanel({ website, onSaved, onDelete, onUnpublish }: ProjectSettingsPanelProps) {
  const [form, setForm] = useState<SettingsForm>(() => toForm(website));
  const [errors, setErrors] = useState<Partial<Record<keyof SettingsForm, string>>>({});
  const [status, setStatus] = useState<{ tone: "success" | "danger"; message: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const [question, setQuestion] = useState<AddressQuestion | null>(null);

  const initial = toForm(website);
  const dirty = (Object.keys(form) as (keyof SettingsForm)[]).some((key) => form[key] !== initial[key]);

  function update(key: keyof SettingsForm, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
    setStatus(null);
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (form.name.trim().length < 2) {
      setErrors({ name: "Name must be at least 2 characters" });
      return;
    }
    const subdomain = form.subdomain.trim().toLowerCase();
    const moved = subdomain !== website.subdomain;
    if (moved && !ADDRESS_PATTERN.test(subdomain)) {
      setErrors({ subdomain: "Use 3-40 lowercase letters, numbers or hyphens (not at the start or end)" });
      return;
    }
    // An address typed in by hand is confirmed; a new name asks whether the address should follow it.
    const suggested = addressFrom(form.name.trim());
    if (moved) {
      setQuestion({ kind: "move", to: subdomain });
      return;
    }
    if (form.name.trim() !== website.name && suggested.length >= 3 && suggested !== website.subdomain) {
      setQuestion({ kind: "rename", name: form.name.trim(), suggested });
      return;
    }
    await save(null);
  }

  /** Saves the form; subdomain = the new address, or null to keep the current one. */
  async function save(subdomain: string | null) {
    setQuestion(null);
    setSaving(true);
    setStatus(null);
    const { subdomain: _ignored, ...rest } = form;
    const input: UpdateWebsiteInput = { ...rest, name: form.name.trim(), ...(subdomain ? { subdomain } : {}) };
    try {
      const saved = await websitesApi.update(website.id, input);
      onSaved(saved);
      setForm(toForm(saved));
      setStatus({ tone: "success", message: "Settings saved." });
    } catch (err) {
      if (err instanceof ApiError) setErrors(err.fieldErrors());
      setStatus({ tone: "danger", message: errorMessage(err) });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-3xl space-y-6">
      <form onSubmit={handleSubmit} className="rounded-xl border border-line bg-surface shadow-xs" noValidate>
        <div className="border-b border-line px-6 py-4">
          <h2 className="text-base font-semibold text-ink">General</h2>
          <p className="mt-0.5 text-sm text-ink-muted">Name and business details used across your website.</p>
        </div>

        <div className="grid gap-5 px-6 py-6 sm:grid-cols-2">
          <TextInput label="Website name" name="name" value={form.name} onChange={(value) => update("name", value)} error={errors.name} isRequired />
          <TextInput
            label="Business name"
            name="businessName"
            value={form.businessName}
            onChange={(value) => update("businessName", value)}
            error={errors.businessName}
          />
          <div className="sm:col-span-2">
            <TextInput
              label="Address"
              name="subdomain"
              value={form.subdomain}
              onChange={(value) => update("subdomain", value.toLowerCase().replace(/s+/g, "-"))}
              error={errors.subdomain}
              description={`The website opens at ${getLiveSiteDomain(form.subdomain || website.subdomain)}. Changing it breaks links to the old address.`}
            />
            {addressFrom(form.name).length >= 3 && addressFrom(form.name) !== form.subdomain && (
              <button
                type="button"
                className="mt-1.5 text-sm font-medium text-ed-accent hover:underline"
                onClick={() => update("subdomain", addressFrom(form.name))}
              >
                Use the website name: {addressFrom(form.name)}
              </button>
            )}
          </div>
          <div className="sm:col-span-2">
            <TextAreaInput
              label="Description"
              name="description"
              value={form.description}
              onChange={(value) => update("description", value)}
              error={errors.description}
              placeholder="What this business does, in a sentence or two."
            />
          </div>
          <TextInput
            label="Contact email"
            name="contactEmail"
            type="email"
            value={form.contactEmail}
            onChange={(value) => update("contactEmail", value)}
            error={errors.contactEmail}
          />
          <TextInput
            label="Contact phone"
            name="contactPhone"
            type="tel"
            value={form.contactPhone}
            onChange={(value) => update("contactPhone", value)}
            error={errors.contactPhone}
          />
          <div className="sm:col-span-2">
            <TextAreaInput
              label="Business address"
              name="address"
              rows={2}
              value={form.address}
              onChange={(value) => update("address", value)}
              error={errors.address}
            />
          </div>
          <TextInput
            label="GSTIN"
            name="gstin"
            value={form.gstin}
            onChange={(value) => update("gstin", value)}
            error={errors.gstin}
            description="Optional. Shown on shop invoices when set."
            placeholder="e.g. 22AAAAA0000A1Z5"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-canvas/50 px-6 py-3.5">
          <div className="min-w-0 flex-1">
            {status && <FormAlert status={status.tone}>{status.message}</FormAlert>}
          </div>
          <Button type="submit" size="sm" isPending={saving} isDisabled={!dirty}>
            Save changes
          </Button>
        </div>
      </form>

      {question && (
        <AddressChangeDialog question={question} current={website.subdomain} onAnswer={(subdomain) => void save(subdomain)} onCancel={() => setQuestion(null)} />
      )}

      {website.status === "PUBLISHED" && (
        <section className="rounded-xl border border-line bg-surface shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-5">
            <div>
              <h2 className="text-base font-semibold text-ink">Unpublish website</h2>
              <p className="mt-0.5 text-sm text-ink-muted">
                Takes the live site offline on every address. Your draft and deployments are kept.
              </p>
            </div>
            <Button size="sm" variant="outline" onPress={onUnpublish}>
              <CloudOff className="size-4" aria-hidden /> Unpublish
            </Button>
          </div>
        </section>
      )}

      <section className="rounded-xl border border-ed-danger/30 bg-surface shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-5">
          <div>
            <h2 className="text-base font-semibold text-ink">Delete website</h2>
            <p className="mt-0.5 text-sm text-ink-muted">Permanently removes all pages and deployments. This can't be undone.</p>
          </div>
          <Button
            size="sm"
            variant="outline"
            onPress={onDelete}
            className="border-ed-danger/40 text-ed-danger hover:bg-ed-danger-soft"
          >
            <Trash2 className="size-4" aria-hidden /> Delete
          </Button>
        </div>
      </section>
    </div>
  );
}
