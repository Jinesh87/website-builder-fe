import { useEffect, useState, type FormEvent } from "react";
import { Button, Chip, Label, Spinner, Switch } from "@heroui/react";
import { Check, MessageCircle } from "lucide-react";
import { adminWhatsAppApi, type HostingNoticeKind, type WhatsAppConfig, type WhatsAppConfigInput } from "../../../api/admin-whatsapp.ts";
import { ApiError, errorMessage } from "../../../api/http.ts";
import FormAlert from "../../ui/FormAlert.tsx";
import TextInput from "../../ui/TextInput.tsx";
import WhatsAppActivityCard from "./WhatsAppActivityCard.tsx";
import WhatsAppMetaLinksCard from "./WhatsAppMetaLinksCard.tsx";
import WhatsAppTemplatesCard from "./WhatsAppTemplatesCard.tsx";
import WhatsAppWebhookCard from "./WhatsAppWebhookCard.tsx";

type Feedback = { status: "success" | "danger"; message: string } | null;
type Errors = Partial<Record<keyof WhatsAppConfigInput, string>>;

const META_ID = /^\d{5,30}$/;

export function WhatsAppStatusChip({ config }: { config: WhatsAppConfig }) {
  if (!config.configured) return <Chip color="warning">Not configured</Chip>;
  return config.enabled ? <Chip color="success">Sending</Chip> : <Chip>Off</Chip>;
}

function toForm(config: WhatsAppConfig): WhatsAppConfigInput {
  return {
    phoneNumberId: config.phoneNumberId,
    businessAccountId: config.businessAccountId,
    accessToken: "",
    appSecret: "",
    enabled: config.configured ? config.enabled : true,
    events: config.events,
  };
}

/** Super Admin → Settings → WhatsApp: the platform's own number for hosting notices to clients. */
export default function WhatsAppSettingsPanel({ onLoaded }: { onLoaded?: (config: WhatsAppConfig) => void }) {
  const [config, setConfig] = useState<WhatsAppConfig | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [form, setForm] = useState<WhatsAppConfigInput | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<Feedback>(null);

  function apply(loaded: WhatsAppConfig) {
    setConfig(loaded);
    setForm(toForm(loaded));
    onLoaded?.(loaded);
  }

  useEffect(() => {
    adminWhatsAppApi
      .get()
      .then(apply)
      .catch((err: unknown) => setLoadError(errorMessage(err)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loadError) return <FormAlert status="danger">{loadError}</FormAlert>;
  if (!config || !form) {
    return (
      <div className="grid place-items-center py-20">
        <Spinner aria-label="Loading WhatsApp settings" />
      </div>
    );
  }

  const set = <K extends keyof WhatsAppConfigInput>(key: K) => (value: WhatsAppConfigInput[K]) =>
    setForm((current) => (current ? { ...current, [key]: value } : current));

  function validate(input: WhatsAppConfigInput): Errors {
    const next: Errors = {};
    if (!META_ID.test(input.phoneNumberId.trim())) next.phoneNumberId = "Digits only, from WhatsApp Manager";
    if (!META_ID.test(input.businessAccountId.trim())) next.businessAccountId = "Digits only, from WhatsApp Manager";
    if (!config?.configured && !input.accessToken.trim()) next.accessToken = "Enter the access token";
    return next;
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form) return;
    const next = validate(form);
    setErrors(next);
    setFeedback(null);
    if (Object.keys(next).length) return;
    setSaving(true);
    try {
      apply(await adminWhatsAppApi.update(form));
      setFeedback({ status: "success", message: "WhatsApp settings saved." });
    } catch (err) {
      if (err instanceof ApiError) setErrors(err.fieldErrors());
      setFeedback({ status: "danger", message: errorMessage(err) });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid w-full grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="flex flex-col gap-6 lg:col-span-7 xl:col-span-8">
        <form onSubmit={save} noValidate className="rounded-xl border border-line bg-surface p-6 shadow-xs">
          <div className="flex items-center justify-between border-b border-line pb-4">
            <div className="flex items-center gap-2.5">
              <div className="flex size-9 items-center justify-center rounded-lg bg-brand-soft text-brand">
                <MessageCircle className="size-5" aria-hidden />
              </div>
              <div>
                <h2 className="text-base font-semibold text-ink">WhatsApp Cloud API</h2>
                <p className="text-xs text-ink-muted">
                  Hosting notices to clients who turned on WhatsApp in their account settings. Email and in-app
                  notices are sent as before.
                </p>
              </div>
            </div>
            <WhatsAppStatusChip config={config} />
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <TextInput
              label="Phone number ID"
              name="phoneNumberId"
              autoComplete="off"
              description="Meta app → WhatsApp → API Setup. Not the phone number itself."
              value={form.phoneNumberId}
              onChange={set("phoneNumberId")}
              error={errors.phoneNumberId}
            />
            <TextInput
              label="WhatsApp Business Account ID"
              name="businessAccountId"
              autoComplete="off"
              description="Shown on the same API Setup page."
              value={form.businessAccountId}
              onChange={set("businessAccountId")}
              error={errors.businessAccountId}
            />
            <TextInput
              label="Permanent access token"
              name="accessToken"
              type="password"
              autoComplete="off"
              placeholder={config.accessTokenMasked ?? ""}
              description={
                config.configured
                  ? "Leave blank to keep the current token."
                  : "Meta Business settings → System users → Generate token, with whatsapp_business_messaging and whatsapp_business_management."
              }
              value={form.accessToken}
              onChange={set("accessToken")}
              error={errors.accessToken}
            />
            <TextInput
              label="App secret (for the webhook)"
              name="appSecret"
              type="password"
              autoComplete="off"
              placeholder={config.appSecretSet ? "••••••••" : ""}
              description={config.appSecretSet ? "Leave blank to keep the current secret." : "Meta app → App settings → Basic → App secret."}
              value={form.appSecret}
              onChange={set("appSecret")}
              error={errors.appSecret}
            />
          </div>

          <div className="mt-5 border-t border-line pt-5">
            <Switch isSelected={form.enabled} onChange={set("enabled")}>
              <Switch.Content>
                <Switch.Control>
                  <Switch.Thumb />
                </Switch.Control>
                <Label className="text-sm font-medium text-ink">Send WhatsApp notices</Label>
              </Switch.Content>
            </Switch>

            <h3 className="mt-5 text-sm font-semibold text-ink">Notices</h3>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {config.templates.map((template) => (
                <Switch
                  key={template.kind}
                  isDisabled={!form.enabled}
                  isSelected={form.events[template.kind]}
                  onChange={(on) => set("events")({ ...form.events, [template.kind]: on } as Record<HostingNoticeKind, boolean>)}
                >
                  <Switch.Content>
                    <Switch.Control>
                      <Switch.Thumb />
                    </Switch.Control>
                    <Label className="text-sm text-ink">{template.label}</Label>
                  </Switch.Content>
                </Switch>
              ))}
            </div>
          </div>

          <div className="mt-5 flex items-start gap-2.5 rounded-lg border border-line bg-surface-muted/20 p-3.5 text-xs text-ink-body">
            <Check className="mt-0.5 size-4 shrink-0 text-emerald-500" aria-hidden />
            <span>
              The token and app secret are encrypted at rest. A new token is checked with Meta before it's saved. Meta
              bills each notice to the WhatsApp account (utility rate, about ₹0.12 in India).
            </span>
          </div>

          {feedback && (
            <div className="mt-4">
              <FormAlert status={feedback.status}>{feedback.message}</FormAlert>
            </div>
          )}

          <div className="mt-5">
            <Button type="submit" isPending={saving}>
              Save WhatsApp settings
            </Button>
          </div>
        </form>

        <WhatsAppTemplatesCard config={config} onChange={apply} />
      </div>

      <div className="flex flex-col gap-6 lg:col-span-5 xl:col-span-4">
        <WhatsAppWebhookCard config={config} />
        <WhatsAppActivityCard configured={config.configured} />
        <WhatsAppMetaLinksCard />
      </div>
    </div>
  );
}
