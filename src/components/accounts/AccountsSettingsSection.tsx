import { useState } from "react";
import { Button } from "@heroui/react";
import type { AccountsApi, AccountsSettings } from "../../api/accounts.ts";
import { ApiError, errorMessage } from "../../api/http.ts";
import { websitesApi, type WebsiteDetail } from "../../api/websites.ts";
import ShopInvoiceTemplatePanel from "../shop/ShopInvoiceTemplatePanel.tsx";
import FormAlert from "../ui/FormAlert.tsx";
import TextAreaInput from "../ui/TextAreaInput.tsx";
import TextInput from "../ui/TextInput.tsx";
import { Card } from "./accounts-ui.tsx";

type Message = { status: "success" | "danger"; text: string } | null;

/** Accounts → Settings: who the invoices are from, how they're numbered, and how they look. */
export default function AccountsSettingsSection({
  api,
  website,
  settings,
  onSaved,
  onWebsiteChange,
}: {
  api: AccountsApi;
  website: WebsiteDetail;
  settings: AccountsSettings;
  onSaved: (settings: AccountsSettings) => void;
  onWebsiteChange: (website: WebsiteDetail) => void;
}) {
  return (
    <div className="space-y-6">
      <BusinessForm
        website={website}
        settings={settings}
        onSaved={(next) => {
          onWebsiteChange(next);
          void api.settings().then(onSaved);
        }}
      />
      <NumberingForm api={api} settings={settings} onSaved={onSaved} />
      <ShopInvoiceTemplatePanel
        websiteId={website.id}
        clientId={website.clientId}
        websiteName={website.name}
        businessName={settings.business.businessName}
        businessAddress={settings.business.address}
      />
    </div>
  );
}

function BusinessForm({ website, settings, onSaved }: { website: WebsiteDetail; settings: AccountsSettings; onSaved: (website: WebsiteDetail) => void }) {
  const [form, setForm] = useState({
    businessName: settings.business.businessName ?? "",
    gstin: settings.business.gstin ?? "",
    contactPhone: settings.business.contactPhone ?? "",
    contactEmail: settings.business.contactEmail ?? "",
    address: settings.business.address ?? "",
  });
  const [errors, setErrors] = useState<Partial<Record<string, string>>>({});
  const [message, setMessage] = useState<Message>(null);
  const [saving, setSaving] = useState(false);
  const setField = (key: keyof typeof form) => (value: string) => setForm((current) => ({ ...current, [key]: value }));

  async function save() {
    setSaving(true);
    setMessage(null);
    setErrors({});
    try {
      onSaved(await websitesApi.update(website.id, form));
      setMessage({ status: "success", text: "Business details saved." });
    } catch (err) {
      if (err instanceof ApiError) setErrors(err.fieldErrors());
      setMessage({ status: "danger", text: errorMessage(err) });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card title="Business details" text="Printed on every invoice. These are your website's business details, so the website uses them too.">
      <div className="grid gap-4 p-5 sm:grid-cols-2">
        <TextInput label="Business name" name="businessName" value={form.businessName} onChange={setField("businessName")} error={errors.businessName} />
        <TextInput label="GSTIN" name="gstin" value={form.gstin} onChange={(value) => setField("gstin")(value.toUpperCase())} error={errors.gstin} />
        <TextInput label="Phone" name="contactPhone" type="tel" value={form.contactPhone} onChange={setField("contactPhone")} error={errors.contactPhone} />
        <TextInput label="Email" name="contactEmail" type="email" value={form.contactEmail} onChange={setField("contactEmail")} error={errors.contactEmail} />
        <div className="sm:col-span-2">
          <TextAreaInput label="Address" name="address" rows={2} value={form.address} onChange={setField("address")} error={errors.address} />
        </div>
        <SaveRow saving={saving} message={message} onSave={save} />
      </div>
    </Card>
  );
}

function NumberingForm({ api, settings, onSaved }: { api: AccountsApi; settings: AccountsSettings; onSaved: (settings: AccountsSettings) => void }) {
  const [prefix, setPrefix] = useState(settings.invoicePrefix);
  const [next, setNext] = useState(String(settings.nextInvoiceNumber));
  const [low, setLow] = useState(String(settings.lowStockAt));
  const [message, setMessage] = useState<Message>(null);
  const [saving, setSaving] = useState(false);
  const ready = prefix.trim() !== "" && /^[1-9]\d{0,6}$/.test(next.trim()) && /^\d{1,6}$/.test(low.trim());

  async function save() {
    setSaving(true);
    setMessage(null);
    try {
      onSaved(await api.saveSettings({ invoicePrefix: prefix.trim(), nextInvoiceNumber: Number(next), lowStockAt: Number(low) }));
      setMessage({ status: "success", text: "Saved." });
    } catch (err) {
      setMessage({ status: "danger", text: errorMessage(err) });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card title="Numbering and stock" text={`The next invoice will be ${settings.nextInvoiceLabel}.`}>
      <div className="grid gap-4 p-5 sm:grid-cols-3">
        <TextInput
          label="Invoice prefix"
          name="invoicePrefix"
          value={prefix}
          onChange={(value) => setPrefix(value.toUpperCase().slice(0, 9))}
          description="Plain INV- is taken by shop orders."
        />
        <TextInput label="Next invoice number" name="nextInvoiceNumber" value={next} onChange={setNext} description="Numbers already used are skipped." />
        <TextInput label="Low stock at" name="lowStockAt" value={low} onChange={setLow} description="Units left when an item counts as low." />
        <SaveRow saving={saving} message={message} onSave={save} isDisabled={!ready} />
      </div>
    </Card>
  );
}

function SaveRow({ saving, message, onSave, isDisabled = false }: { saving: boolean; message: Message; onSave: () => Promise<void>; isDisabled?: boolean }) {
  return (
    <div className="col-span-full space-y-3">
      {message && <FormAlert status={message.status}>{message.text}</FormAlert>}
      <Button size="sm" onPress={() => void onSave()} isPending={saving} isDisabled={saving || isDisabled}>
        Save
      </Button>
    </div>
  );
}
