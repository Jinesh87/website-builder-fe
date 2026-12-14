import { useState, type FormEvent } from "react";
import { Button, Chip, Label, Switch } from "@heroui/react";
import { MessageCircle } from "lucide-react";
import { ApiError, errorMessage } from "../../../api/http.ts";
import { shopWhatsAppApi, type ShopWhatsApp, type ShopWhatsAppInput } from "../../../api/shop-whatsapp.ts";
import FormAlert from "../../ui/FormAlert.tsx";
import TextInput from "../../ui/TextInput.tsx";

type Errors = Partial<Record<keyof ShopWhatsAppInput, string>>;
type Feedback = { status: "success" | "danger"; message: string } | null;

const META_ID = /^\d{5,30}$/;

function toForm(view: ShopWhatsApp): ShopWhatsAppInput {
  return {
    phoneNumberId: view.phoneNumberId,
    businessAccountId: view.businessAccountId,
    appId: view.appId,
    accessToken: "",
    appSecret: "",
    enabled: view.configured ? view.enabled : true,
  };
}

/**
 * The website's own WhatsApp number: IDs and keys copied from the owner's Meta app. Shops use it for offers;
 * booking websites (purpose "bookings") use the same connection for appointment updates.
 */
export default function ShopWhatsAppConnectCard({
  websiteId,
  view,
  onChange,
  purpose = "offers",
}: {
  websiteId: string;
  view: ShopWhatsApp;
  onChange: (view: ShopWhatsApp) => void;
  purpose?: "offers" | "bookings";
}) {
  const bookings = purpose === "bookings";
  const [form, setForm] = useState<ShopWhatsAppInput>(() => toForm(view));
  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [feedback, setFeedback] = useState<Feedback>(null);

  const set = <K extends keyof ShopWhatsAppInput>(key: K) => (value: ShopWhatsAppInput[K]) =>
    setForm((current) => ({ ...current, [key]: value }));

  function validate(): Errors {
    const next: Errors = {};
    if (!META_ID.test(form.phoneNumberId.trim())) next.phoneNumberId = "Digits only, copied from Meta";
    if (!META_ID.test(form.businessAccountId.trim())) next.businessAccountId = "Digits only, copied from Meta";
    if (!META_ID.test(form.appId.trim())) next.appId = "Digits only, copied from Meta";
    if (!view.configured && !form.accessToken.trim()) next.accessToken = "Paste the permanent access token";
    if (!view.appSecretSet && !form.appSecret.trim()) next.appSecret = "Paste the app secret";
    return next;
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = validate();
    setErrors(next);
    setFeedback(null);
    if (Object.keys(next).length) return;
    setSaving(true);
    try {
      const saved = await shopWhatsAppApi.save(websiteId, form);
      onChange(saved);
      setForm(toForm(saved));
      setFeedback({ status: "success", message: `Connected ${saved.displayPhone || "your number"}.` });
    } catch (err) {
      if (err instanceof ApiError) setErrors(err.fieldErrors());
      setFeedback({ status: "danger", message: errorMessage(err) });
    } finally {
      setSaving(false);
    }
  }

  async function disconnect() {
    const warning = bookings
      ? "Disconnect this WhatsApp number? Booking updates on WhatsApp stop until you connect again."
      : "Disconnect this WhatsApp number? Shoppers' choices are kept; offers stop until you connect again.";
    if (!window.confirm(warning)) return;
    setRemoving(true);
    try {
      const cleared = await shopWhatsAppApi.disconnect(websiteId);
      onChange(cleared);
      setForm(toForm(cleared));
      setFeedback(null);
    } catch (err) {
      setFeedback({ status: "danger", message: errorMessage(err) });
    } finally {
      setRemoving(false);
    }
  }

  return (
    <form onSubmit={save} noValidate className="rounded-xl border border-line bg-surface p-6 shadow-xs">
      <div className="flex items-start justify-between gap-4 border-b border-line pb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex size-9 items-center justify-center rounded-lg bg-brand-soft text-brand">
            <MessageCircle className="size-5" aria-hidden />
          </div>
          <div>
            <h2 className="text-base font-semibold text-ink">Your WhatsApp number</h2>
            <p className="text-xs text-ink-muted">
              {view.configured
                ? `${view.displayPhone}${view.verifiedName ? ` · ${view.verifiedName}` : ""}`
                : bookings
                  ? "Connect your WhatsApp Business number from your Meta app to send booking updates."
                  : "Connect the shop's WhatsApp Business number from your Meta app to send offers."}
            </p>
          </div>
        </div>
        {!view.configured ? (
          <Chip color="warning">Not connected</Chip>
        ) : bookings ? (
          <Chip color="success">Connected</Chip>
        ) : view.enabled ? (
          <Chip color="success">On</Chip>
        ) : (
          <Chip>Off</Chip>
        )}
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <TextInput label="Phone number ID" name="phoneNumberId" autoComplete="off" description="Meta app → WhatsApp → API Setup. Not the phone number itself." value={form.phoneNumberId} onChange={set("phoneNumberId")} error={errors.phoneNumberId} />
        <TextInput label="WhatsApp Business Account ID" name="businessAccountId" autoComplete="off" description="On the same API Setup page." value={form.businessAccountId} onChange={set("businessAccountId")} error={errors.businessAccountId} />
        <TextInput label="App ID" name="appId" autoComplete="off" description="Top of the Meta app's dashboard." value={form.appId} onChange={set("appId")} error={errors.appId} />
        <TextInput
          label="App secret"
          name="appSecret"
          type="password"
          autoComplete="off"
          placeholder={view.appSecretSet ? "••••••••" : ""}
          description={view.appSecretSet ? "Leave blank to keep the saved secret." : "App settings → Basic → App secret."}
          value={form.appSecret}
          onChange={set("appSecret")}
          error={errors.appSecret}
        />
        <div className="sm:col-span-2">
          <TextInput
            label="Permanent access token"
            name="accessToken"
            type="password"
            autoComplete="off"
            placeholder={view.accessTokenMasked ?? ""}
            description={
              view.configured
                ? "Leave blank to keep the saved token."
                : "Business settings → System users → Generate token, with whatsapp_business_messaging and whatsapp_business_management."
            }
            value={form.accessToken}
            onChange={set("accessToken")}
            error={errors.accessToken}
          />
        </div>
      </div>

      <div className="mt-5 border-t border-line pt-5" hidden={bookings}>
        <Switch isSelected={form.enabled} onChange={set("enabled")}>
          <Switch.Content>
            <Switch.Control>
              <Switch.Thumb />
            </Switch.Control>
            <Label className="text-sm font-medium text-ink">Offer WhatsApp messages to shoppers</Label>
          </Switch.Content>
        </Switch>
        <p className="mt-1.5 text-xs text-ink-muted">
          When on, shoppers see "Send me offers on WhatsApp" in their account. Only those who tick it get offers.
        </p>
      </div>

      {feedback && (
        <div className="mt-4">
          <FormAlert status={feedback.status}>{feedback.message}</FormAlert>
        </div>
      )}

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Button type="submit" isPending={saving}>
          {view.configured ? "Save" : "Connect WhatsApp"}
        </Button>
        {view.configured && (
          <Button variant="ghost" isPending={removing} onPress={() => void disconnect()}>
            Disconnect
          </Button>
        )}
        <span className="text-xs text-ink-muted">The token and app secret are checked with Meta and stored encrypted.</span>
      </div>
    </form>
  );
}
