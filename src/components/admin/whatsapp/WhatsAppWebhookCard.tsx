import { Check } from "lucide-react";
import type { WhatsAppConfig } from "../../../api/admin-whatsapp.ts";
import CopyField from "./CopyField.tsx";

/** Where to point Meta's webhook, so delivery statuses and STOP replies reach the platform. */
export default function WhatsAppWebhookCard({ config }: { config: WhatsAppConfig }) {
  return (
    <div className="space-y-4 rounded-xl border border-line bg-surface p-6 shadow-xs">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-ink">Webhook</h3>
        {config.appSecretSet ? (
          <span className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-600">
            <Check className="size-3" aria-hidden /> App secret saved
          </span>
        ) : (
          <span className="rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-600">
            App secret missing
          </span>
        )}
      </div>
      <p className="text-xs leading-relaxed text-ink-muted">
        Optional, but it shows whether each message was delivered and read, and lets clients reply STOP to turn
        notices off. In the Meta app go to <strong>WhatsApp → Configuration → Webhook</strong>, enter these, then
        subscribe to the <code className="font-mono text-ink">messages</code> field.
      </p>
      <CopyField label="Callback URL" value={config.webhookUrl} />
      {config.webhookVerifyToken ? (
        <CopyField label="Verify token" value={config.webhookVerifyToken} />
      ) : (
        <p className="text-[11px] text-ink-muted">The verify token appears after you save the connection.</p>
      )}
      <p className="text-[10px] text-ink-muted">Meta must be able to reach this URL, so it only works once the API is public.</p>
    </div>
  );
}
