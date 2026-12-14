import { Check, ExternalLink } from "lucide-react";
import type { ShopWhatsApp } from "../../../api/shop-whatsapp.ts";
import CopyField from "../../admin/whatsapp/CopyField.tsx";

type Step = { text: string; href?: string; link?: string };

const STEPS: Step[] = [
  { text: "Create a Meta Business account for the shop and a Meta developer app with WhatsApp added.", href: "https://developers.facebook.com/apps/", link: "My apps" },
  { text: "Add the shop's number in WhatsApp Manager. It can't stay on the normal WhatsApp app.", href: "https://business.facebook.com/wa/manage/phone-numbers/", link: "Phone numbers" },
  { text: "Make a system user, assign it the app and WhatsApp account, and generate a permanent token.", href: "https://business.facebook.com/settings/system-users", link: "System users" },
  { text: "Add a payment card. Meta bills each offer to the shop (marketing rate, about ₹0.90 per message in India).", href: "https://business.facebook.com/billing_hub/", link: "Billing" },
  { text: "Paste the IDs and keys here, then point the app's webhook at the address below." },
];

/** The same steps for a booking website: its own number, billed at Meta's utility rate. */
const BOOKING_STEPS: Step[] = [
  { ...STEPS[0], text: "Create a Meta Business account for the business and a Meta developer app with WhatsApp added." },
  { ...STEPS[1], text: "Add the business number in WhatsApp Manager. It can't stay on the normal WhatsApp app." },
  STEPS[2],
  { ...STEPS[3], text: "Add a payment card. Meta bills each booking update to you at its utility rate, which is lower than offers." },
  STEPS[4],
];

/** How an owner gets their keys, and where Meta's webhook should point. */
export default function ShopWhatsAppSetupCard({ view, purpose = "offers" }: { view: ShopWhatsApp; purpose?: "offers" | "bookings" }) {
  const steps = purpose === "bookings" ? BOOKING_STEPS : STEPS;
  return (
    <div className="space-y-5 rounded-xl border border-line bg-surface p-6 shadow-xs">
      <div>
        <h3 className="text-sm font-semibold text-ink">Setting up</h3>
        <ol className="mt-3 space-y-2.5">
          {steps.map((step, index) => (
            <li key={step.text} className="flex gap-2.5 text-xs leading-relaxed text-ink-body">
              <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-canvas text-[11px] font-semibold text-ink">{index + 1}</span>
              <span>
                {step.text}{" "}
                {step.href && (
                  <a href={step.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-0.5 font-medium text-brand hover:underline">
                    {step.link}
                    <ExternalLink className="size-3" aria-hidden />
                  </a>
                )}
              </span>
            </li>
          ))}
        </ol>
      </div>

      <div className="space-y-3 border-t border-line pt-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-ink">Webhook</h3>
          {view.webhookSeenAt ? (
            <span className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-600">
              <Check className="size-3" aria-hidden /> Receiving
            </span>
          ) : (
            <span className="rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-600">Not heard from yet</span>
          )}
        </div>
        <p className="text-xs leading-relaxed text-ink-muted">
          In the Meta app: <strong>WhatsApp → Configuration → Webhook</strong>. Enter these, then subscribe to{" "}
          <code className="font-mono text-ink">messages</code>. It reports delivered and read, and {purpose === "bookings" ? "stops booking updates for anyone who replies STOP" : "turns offers off for anyone who taps Stop offers"}.
        </p>
        <CopyField label="Callback URL" value={view.webhookUrl} />
        {view.webhookVerifyToken ? (
          <CopyField label="Verify token" value={view.webhookVerifyToken} />
        ) : (
          <p className="text-[11px] text-ink-muted">The verify token appears once the number is connected.</p>
        )}
      </div>
    </div>
  );
}
