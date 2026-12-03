import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Button, Chip, Spinner } from "@heroui/react";
import { RefreshCw, Send } from "lucide-react";
import { adminWhatsAppApi, type WhatsAppMessage, type WhatsAppMessageStatus } from "../../../api/admin-whatsapp.ts";
import { ApiError, errorMessage } from "../../../api/http.ts";
import FormAlert from "../../ui/FormAlert.tsx";
import TextInput from "../../ui/TextInput.tsx";

type Feedback = { status: "success" | "danger"; message: string } | null;

const STATUS_CHIP: Record<WhatsAppMessageStatus, { label: string; color?: "success" | "danger" | "accent" }> = {
  SENT: { label: "Sent" },
  DELIVERED: { label: "Delivered", color: "accent" },
  READ: { label: "Read", color: "success" },
  FAILED: { label: "Failed", color: "danger" },
};

const KIND_LABEL: Record<string, string> = {
  TEST: "Test",
  HOSTING_RENEWAL_REMINDER: "Renewal coming up",
  HOSTING_OVERDUE_REMINDER: "Renewal overdue",
  HOSTING_PAID: "Payment received",
  HOSTING_EXPIRED: "Hosting expired",
  HOSTING_SUSPENDED: "Site taken offline",
  HOSTING_AUTOPAY_STOPPED: "Autopay stopped",
};

const TIME = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

/** Sends Meta's hello_world sample to check the setup, and lists the latest messages with delivery status. */
export default function WhatsAppActivityCard({ configured }: { configured: boolean }) {
  const [phone, setPhone] = useState("");
  const [phoneError, setPhoneError] = useState<string | undefined>();
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [messages, setMessages] = useState<WhatsAppMessage[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const load = useCallback(() => {
    setLoadError(null);
    adminWhatsAppApi
      .messages()
      .then(setMessages)
      .catch((err: unknown) => setLoadError(errorMessage(err)));
  }, []);

  useEffect(load, [load]);

  async function sendTest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSending(true);
    setFeedback(null);
    setPhoneError(undefined);
    try {
      const result = await adminWhatsAppApi.sendTest(phone);
      setFeedback({ status: "success", message: `Sent "${result.template}" to +${result.to}. It should arrive within a minute.` });
      load();
    } catch (err) {
      if (err instanceof ApiError) setPhoneError(err.fieldErrors().phone);
      setFeedback({ status: "danger", message: errorMessage(err) });
      load();
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="rounded-xl border border-line bg-surface p-6 shadow-xs">
      <form onSubmit={sendTest} noValidate className="flex flex-col gap-3">
        <h3 className="text-sm font-semibold text-ink">Send a test message</h3>
        <p className="text-xs text-ink-muted">
          Sends Meta's "hello_world" sample when the account has it, otherwise one of the approved templates below
          with example values.
        </p>
        <TextInput label="Phone" name="phone" type="tel" placeholder="+91 98765 43210" value={phone} onChange={setPhone} error={phoneError} />
        <div>
          <Button type="submit" variant="outline" size="sm" isPending={sending} isDisabled={!configured || !phone.trim()}>
            <Send className="size-4" aria-hidden />
            Send test
          </Button>
        </div>
        {feedback && <FormAlert status={feedback.status}>{feedback.message}</FormAlert>}
      </form>

      <div className="mt-6 border-t border-line pt-5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-ink">Recent messages</h3>
          <Button size="sm" variant="ghost" onPress={load}>
            <RefreshCw className="size-3.5" aria-hidden />
            Refresh
          </Button>
        </div>
        {loadError && <FormAlert status="danger">{loadError}</FormAlert>}
        {!messages && !loadError && (
          <div className="grid place-items-center py-8">
            <Spinner size="sm" aria-label="Loading messages" />
          </div>
        )}
        {messages?.length === 0 && <p className="mt-3 text-xs text-ink-muted">No WhatsApp messages sent yet.</p>}
        {messages && messages.length > 0 && (
          <ul className="mt-3 divide-y divide-line">
            {messages.map((message) => (
              <li key={message.id} className="flex items-start justify-between gap-3 py-2.5">
                <div className="min-w-0">
                  <p className="text-sm text-ink">
                    {KIND_LABEL[message.kind] ?? message.kind}
                    <span className="text-ink-muted"> · {message.recipientName ?? "—"} · +{message.toPhone}</span>
                  </p>
                  <p className="text-[11px] text-ink-muted">{TIME.format(new Date(message.createdAt))}</p>
                  {message.error && <p className="mt-0.5 text-[11px] text-danger">{message.error}</p>}
                </div>
                <Chip size="sm" color={STATUS_CHIP[message.status].color}>
                  {STATUS_CHIP[message.status].label}
                </Chip>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
