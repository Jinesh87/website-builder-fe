import { useEffect, useState } from "react";
import { Button, Chip, Label, Spinner, Switch } from "@heroui/react";
import { BellRing, Plus, RefreshCw, Send, X } from "lucide-react";
import { ApiError, errorMessage } from "../../../api/http.ts";
import { MAX_ALERT_NUMBERS, shopOrderAlertsApi, type OrderAlerts } from "../../../api/shop-order-alerts.ts";
import FormAlert from "../../ui/FormAlert.tsx";
import TextInput from "../../ui/TextInput.tsx";
import { TEMPLATE_STATUS } from "./ShopOfferTemplatesCard.tsx";

type Busy = "save" | "submit" | "test" | "refresh" | null;

const MESSAGE_STATUS: Record<OrderAlerts["recent"][number]["status"], { label: string; color?: "success" | "danger" }> = {
  SENT: { label: "Sent" },
  DELIVERED: { label: "Delivered", color: "success" },
  READ: { label: "Read", color: "success" },
  FAILED: { label: "Failed", color: "danger" },
};
const when = (iso: string) => new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

/** The index of the number a validation error is about, from the API's field path ["numbers", 1]. */
function badNumber(error: unknown): { index: number; message: string } | null {
  if (!(error instanceof ApiError) || !Array.isArray(error.details)) return null;
  const issue = (error.details as { path?: unknown[]; message?: string }[]).find((item) => item.path?.[0] === "numbers" && typeof item.path[1] === "number");
  return issue ? { index: issue.path![1] as number, message: issue.message ?? "Check this number" } : null;
}

/** Shop → WhatsApp: message the shop's own numbers about every new website order, with the order in detail. */
export default function ShopOrderAlertsCard({ websiteId, connectedNumber }: { websiteId: string; connectedNumber: string | null }) {
  const api = shopOrderAlertsApi(websiteId);
  const [view, setView] = useState<OrderAlerts | null>(null);
  const [enabled, setEnabled] = useState(false);
  const [numbers, setNumbers] = useState<string[]>([""]);
  const [busy, setBusy] = useState<Busy>(null);
  const [error, setError] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<{ index: number; message: string } | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  function show(next: OrderAlerts) {
    setView(next);
    setEnabled(next.enabled);
    setNumbers(next.numbers.length ? next.numbers : [""]);
  }

  // Loaded again when the number is connected or changed: the template's review status lives on that account.
  useEffect(() => {
    shopOrderAlertsApi(websiteId)
      .get()
      .then(show)
      .catch((err: unknown) => setError(errorMessage(err)));
  }, [websiteId, connectedNumber]);

  async function run(kind: Exclude<Busy, null>, action: () => Promise<OrderAlerts>, done?: string) {
    setBusy(kind);
    setError(null);
    setFieldError(null);
    setNotice(null);
    try {
      show(await action());
      if (done) setNotice(done);
    } catch (err) {
      const field = badNumber(err);
      if (field) setFieldError(field);
      else setError(errorMessage(err));
    } finally {
      setBusy(null);
    }
  }

  if (!view) {
    return (
      <section className="rounded-xl border border-line bg-surface p-6 shadow-xs">
        {error ? <FormAlert status="danger">{error}</FormAlert> : <Spinner size="sm" aria-label="Loading order alerts" />}
      </section>
    );
  }

  const saved = view.numbers.join("|") === numbers.filter((number) => number.trim()).join("|") && view.enabled === enabled;
  const status = view.template ? TEMPLATE_STATUS[view.template.status] : null;
  const step = !view.connected
    ? "Connect your WhatsApp number below first. Alerts are sent from that number."
    : view.template?.status === "NOT_SUBMITTED"
      ? "Add your number and turn alerts on. The alert message is then sent to Meta for approval, which usually takes a few minutes."
      : view.template && view.template.status !== "APPROVED"
        ? "Waiting for Meta to approve the alert message. Orders that come in before that aren't sent on WhatsApp."
        : null;

  return (
    <section className="rounded-xl border border-line bg-surface p-6 shadow-xs">
      <div className="flex items-start justify-between gap-4 border-b border-line pb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex size-9 items-center justify-center rounded-lg bg-brand-soft text-brand">
            <BellRing className="size-5" aria-hidden />
          </div>
          <div>
            <h2 className="text-base font-semibold text-ink">New order alerts</h2>
            <p className="text-xs text-ink-muted">Get every website order on WhatsApp: customer, items, bill, payment and delivery address.</p>
          </div>
        </div>
        {view.enabled && view.connected ? <Chip color="success">On</Chip> : <Chip>Off</Chip>}
      </div>

      {step && <p className="mt-4 rounded-lg bg-canvas px-3 py-2 text-xs text-ink-body">{step}</p>}
      {error && <div className="mt-4"><FormAlert status="danger">{error}</FormAlert></div>}
      {notice && <div className="mt-4"><FormAlert status="success">{notice}</FormAlert></div>}

      <div className="mt-5 grid gap-6 xl:grid-cols-2">
        <div>
          <Switch isSelected={enabled} isDisabled={!view.connected || busy !== null} onChange={setEnabled}>
            <Switch.Content>
              <Switch.Control>
                <Switch.Thumb />
              </Switch.Control>
              <Label className="text-sm font-medium text-ink">Send me a WhatsApp message for every new order</Label>
            </Switch.Content>
          </Switch>
          <p className="mt-1.5 text-xs text-ink-muted">
            Sent when an order is paid online or placed as cash on delivery. Shop counter (POS) sales and invoices made in Accounts aren&apos;t sent.
          </p>

          <div className="mt-4 space-y-3">
            {numbers.map((number, index) => (
              <div key={index} className="flex items-end gap-2">
                <div className="min-w-0 flex-1">
                  <TextInput
                    label={index === 0 ? "Send alerts to" : `Number ${index + 1}`}
                    name={`alert-number-${index}`}
                    type="tel"
                    value={number}
                    placeholder="98470 12345"
                    isDisabled={!view.connected}
                    error={fieldError?.index === index ? fieldError.message : undefined}
                    onChange={(value) => setNumbers((current) => current.map((item, at) => (at === index ? value : item)))}
                  />
                </div>
                {numbers.length > 1 && (
                  <Button
                    isIconOnly
                    size="sm"
                    variant="ghost"
                    aria-label={`Remove number ${index + 1}`}
                    onPress={() => setNumbers((current) => current.filter((_, at) => at !== index))}
                  >
                    <X className="size-4" aria-hidden />
                  </Button>
                )}
              </div>
            ))}
          </div>
          <p className="mt-1.5 text-xs text-ink-muted">
            Your own or your manager&apos;s WhatsApp number. It must be different from the shop&apos;s WhatsApp number
            {view.displayPhone ? ` (${view.displayPhone})` : ""}. Add + and the country code for numbers outside India.
          </p>
          {numbers.length < MAX_ALERT_NUMBERS && view.connected && (
            <Button size="sm" variant="ghost" className="mt-2" onPress={() => setNumbers((current) => [...current, ""])}>
              <Plus className="size-4" strokeWidth={3} aria-hidden /> Add another number
            </Button>
          )}

          <div className="mt-5 flex flex-wrap gap-2">
            <Button
              size="sm"
              isDisabled={!view.connected || saved}
              isPending={busy === "save"}
              onPress={() => void run("save", () => api.save({ enabled, numbers }), "Saved.")}
            >
              Save
            </Button>
            {view.numbers.length > 0 && view.template?.status === "APPROVED" && (
              <Button
                size="sm"
                variant="secondary"
                isDisabled={!saved}
                isPending={busy === "test"}
                onPress={() => void run("test", api.sendTest, "Test alert sent. It should arrive on WhatsApp in a few seconds.")}
              >
                <Send className="size-3.5" aria-hidden /> Send a test alert
              </Button>
            )}
          </div>

          {view.connected && view.template && status && (
            <div className="mt-6 border-t border-line pt-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm text-ink">
                  Alert message <Chip size="sm" color={status.color}>{status.label}</Chip>
                </p>
                <div className="flex gap-2">
                  <Button size="sm" variant="ghost" isPending={busy === "refresh"} onPress={() => void run("refresh", api.get)}>
                    <RefreshCw className="size-3.5" aria-hidden /> Check status
                  </Button>
                  {view.template.status === "NOT_SUBMITTED" && (
                    <Button size="sm" variant="secondary" isPending={busy === "submit"} onPress={() => void run("submit", api.submitTemplate)}>
                      Submit for approval
                    </Button>
                  )}
                </div>
              </div>
              {view.template.rejectedReason && <p className="mt-1 text-xs text-danger">Meta: {view.template.rejectedReason}</p>}
            </div>
          )}
          {view.templateError && <p className="mt-2 text-xs text-danger">{view.templateError}</p>}
        </div>

        <div>
          <p className="mb-2 text-xs font-medium text-ink-muted">What an alert looks like</p>
          <div className="rounded-xl bg-[#e7ddd3] p-3">
            <div className="rounded-lg bg-white p-3 text-[13px] leading-relaxed whitespace-pre-line text-[#111b21] shadow-xs">
              {view.preview}
              <p className="mt-2 text-[11px] text-[#667781]">New order alert from your website</p>
            </div>
            {view.hasButton && (
              <div className="mt-1 rounded-lg bg-white py-2 text-center text-[13px] font-medium text-[#027eb5] shadow-xs">Open order</div>
            )}
          </div>
        </div>
      </div>

      {view.recent.length > 0 && (
        <div className="mt-6 border-t border-line pt-5">
          <h3 className="text-sm font-semibold text-ink">Recent alerts</h3>
          <ul className="mt-3 divide-y divide-line rounded-lg border border-line">
            {view.recent.map((alert) => {
              const sent = MESSAGE_STATUS[alert.status];
              return (
                <li key={alert.id} className="flex items-start justify-between gap-3 px-3 py-2.5 text-xs">
                  <div className="min-w-0">
                    <p className="text-sm text-ink">{alert.orderNumber ? `Order #${alert.orderNumber}` : "Test alert"}</p>
                    <p className="text-ink-muted">
                      {alert.toPhone} · {when(alert.createdAt)}
                    </p>
                    {alert.error && <p className="mt-0.5 text-danger">{alert.error}</p>}
                  </div>
                  <Chip size="sm" color={sent.color}>{sent.label}</Chip>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </section>
  );
}
