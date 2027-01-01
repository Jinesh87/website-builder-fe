import { useState } from "react";
import { Button, Chip, Label, Switch } from "@heroui/react";
import { MessageCircle, RefreshCw } from "lucide-react";
import { errorMessage } from "../../api/http.ts";
import FormAlert from "../ui/FormAlert.tsx";
import { TEMPLATE_STATUS } from "../shop/whatsapp/ShopOfferTemplatesCard.tsx";

type TemplateStatus = keyof typeof TEMPLATE_STATUS;
type MessageStatus = "SENT" | "DELIVERED" | "READ" | "FAILED";

/** What every "updates on WhatsApp" feature (appointments, room bookings) shows the owner. */
export type WhatsAppUpdatesView = {
  enabled: boolean;
  connected: boolean;
  templates: { kind: string; label: string; body: string; status: TemplateStatus; rejectedReason: string | null }[];
  templatesError: string | null;
};
export type WhatsAppUpdateRow = { id: string; who: string; what: string; toPhone: string; at: string; status: MessageStatus; error: string | null };

const MESSAGE_STATUS: Record<MessageStatus, { label: string; color?: "success" | "warning" | "danger" }> = {
  SENT: { label: "Sent" },
  DELIVERED: { label: "Delivered", color: "success" },
  READ: { label: "Read", color: "success" },
  FAILED: { label: "Failed", color: "danger" },
};
const when = (iso: string) => new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

type Props<V extends WhatsAppUpdatesView> = {
  view: V;
  title: string;
  subtitle: string;
  switchLabel: string;
  switchHelp: string;
  /** The template text with sample values in place of {{1}}, {{2}}… */
  preview: (body: string) => string;
  recent: WhatsAppUpdateRow[];
  actions: { refresh: () => Promise<V>; setEnabled: (on: boolean) => Promise<V>; submitTemplates: () => Promise<V> };
  onChange: (view: V) => void;
};

/** Turn updates on, get the message templates approved by Meta, and see what was sent. */
export default function WhatsAppUpdatesCard<V extends WhatsAppUpdatesView>({ view, title, subtitle, switchLabel, switchHelp, preview, recent, actions, onChange }: Props<V>) {
  const [busy, setBusy] = useState<"toggle" | "submit" | "refresh" | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function run(kind: "toggle" | "submit" | "refresh", action: () => Promise<V>) {
    setBusy(kind);
    setError(null);
    try {
      onChange(await action());
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(null);
    }
  }

  const approved = view.templates.filter((template) => template.status === "APPROVED").length;
  const missing = view.templates.some((template) => template.status === "NOT_SUBMITTED");
  const step = !view.connected
    ? "Step 1: connect your WhatsApp number below."
    : missing
      ? "Step 2: submit the message templates to Meta. Reviews usually take a few minutes, sometimes up to a day."
      : approved < view.templates.length
        ? "Waiting for Meta to approve the templates. Messages that aren't approved yet are skipped."
        : !view.enabled
          ? "Ready. Turn the updates on below."
          : null;

  return (
    <section className="rounded-xl border border-line bg-surface p-6 shadow-xs">
      <div className="flex items-start justify-between gap-4 border-b border-line pb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex size-9 items-center justify-center rounded-lg bg-brand-soft text-brand">
            <MessageCircle className="size-5" aria-hidden />
          </div>
          <div>
            <h2 className="text-base font-semibold text-ink">{title}</h2>
            <p className="text-xs text-ink-muted">{subtitle}</p>
          </div>
        </div>
        {view.enabled && view.connected ? <Chip color="success">On</Chip> : <Chip>Off</Chip>}
      </div>

      {step && <p className="mt-4 rounded-lg bg-canvas px-3 py-2 text-xs text-ink-body">{step}</p>}

      <div className="mt-5">
        <Switch isSelected={view.enabled} isDisabled={busy !== null || (!view.connected && !view.enabled)} onChange={(on: boolean) => void run("toggle", () => actions.setEnabled(on))}>
          <Switch.Content>
            <Switch.Control>
              <Switch.Thumb />
            </Switch.Control>
            <Label className="text-sm font-medium text-ink">{switchLabel}</Label>
          </Switch.Content>
        </Switch>
        <p className="mt-1.5 text-xs text-ink-muted">{switchHelp}</p>
      </div>

      {view.connected && (
        <div className="mt-6 border-t border-line pt-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-sm font-semibold text-ink">
              Message templates <span className="font-normal text-ink-muted">· {approved} of {view.templates.length} approved</span>
            </h3>
            <div className="flex gap-2">
              <Button size="sm" variant="ghost" isPending={busy === "refresh"} onPress={() => void run("refresh", actions.refresh)}>
                <RefreshCw className="size-3.5" aria-hidden /> Check status
              </Button>
              {missing && (
                <Button size="sm" isPending={busy === "submit"} onPress={() => void run("submit", actions.submitTemplates)}>
                  Submit templates for review
                </Button>
              )}
            </div>
          </div>
          {view.templatesError && <p className="mt-2 text-xs text-danger">{view.templatesError}</p>}
          <ul className="mt-3 divide-y divide-line rounded-lg border border-line">
            {view.templates.map((template) => {
              const status = TEMPLATE_STATUS[template.status];
              return (
                <li key={template.kind} className="flex items-start justify-between gap-3 px-3 py-2.5">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-ink">{template.label}</p>
                    <p className="mt-0.5 text-xs text-ink-muted">{preview(template.body)}</p>
                    {template.rejectedReason && <p className="mt-0.5 text-xs text-danger">Meta: {template.rejectedReason}</p>}
                  </div>
                  <Chip size="sm" color={status.color}>
                    {status.label}
                  </Chip>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {recent.length > 0 && (
        <div className="mt-6 border-t border-line pt-5">
          <h3 className="text-sm font-semibold text-ink">Recent messages</h3>
          <ul className="mt-3 divide-y divide-line rounded-lg border border-line">
            {recent.map((message) => {
              const status = MESSAGE_STATUS[message.status];
              return (
                <li key={message.id} className="flex items-start justify-between gap-3 px-3 py-2.5 text-xs">
                  <div className="min-w-0">
                    <p className="text-sm text-ink">
                      {message.who} <span className="text-ink-muted">· {message.what}</span>
                    </p>
                    <p className="text-ink-muted">
                      {message.toPhone} · {when(message.at)}
                    </p>
                    {message.error && <p className="mt-0.5 text-danger">{message.error}</p>}
                  </div>
                  <Chip size="sm" color={status.color}>
                    {status.label}
                  </Chip>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {error && (
        <div className="mt-4">
          <FormAlert status="danger">{error}</FormAlert>
        </div>
      )}
    </section>
  );
}
