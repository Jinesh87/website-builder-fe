import { ExternalLink } from "lucide-react";

type MetaLink = { label: string; href: string; use: string };

/**
 * Meta splits WhatsApp setup over a few sites; these are the pages this tab's settings come from, each with
 * what it's for. They open the signed-in person's own Meta account.
 */
const LINK_GROUPS: { title: string; links: MetaLink[] }[] = [
  {
    title: "Developer app",
    links: [
      {
        label: "My apps",
        href: "https://developers.facebook.com/apps/",
        use: "Open the app → WhatsApp → API Setup for the Phone number ID and Account ID; App settings → Basic for the App secret.",
      },
      {
        label: "Webhook setup",
        href: "https://developers.facebook.com/apps/",
        use: "In the app: WhatsApp → Configuration → Webhook. Paste the Callback URL and Verify token, then subscribe to messages.",
      },
    ],
  },
  {
    title: "Business settings",
    links: [
      {
        label: "System users (access token)",
        href: "https://business.facebook.com/settings/system-users",
        use: "Generate or revoke the permanent token. The system user needs the app and the WhatsApp account assigned.",
      },
      {
        label: "Business verification",
        href: "https://business.facebook.com/settings/security",
        use: "Security center. Verifying raises how many people WhatsApp lets you message per day.",
      },
      {
        label: "Billing & payments",
        href: "https://business.facebook.com/billing_hub/",
        use: "Add the card Meta charges for messages (about ₹0.12 per notice).",
      },
    ],
  },
  {
    title: "WhatsApp Manager",
    links: [
      {
        label: "Message templates",
        href: "https://business.facebook.com/wa/manage/message-templates/",
        use: "Meta's review status and rejection reasons. The same status shows below, so this is rarely needed.",
      },
      {
        label: "Phone numbers",
        href: "https://business.facebook.com/wa/manage/phone-numbers/",
        use: "Add the real sending number, its display name and quality rating. Its new Phone number ID goes in the form here.",
      },
    ],
  },
  {
    title: "Reference",
    links: [
      {
        label: "WhatsApp pricing",
        href: "https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing",
        use: "Per-message rates by country (notices are utility messages).",
      },
    ],
  },
];

export default function WhatsAppMetaLinksCard() {
  return (
    <div className="space-y-4 rounded-xl border border-line bg-surface p-6 shadow-xs">
      <div>
        <h3 className="text-sm font-semibold text-ink">Meta links</h3>
        <p className="mt-1 text-xs text-ink-muted">
          Where each setting comes from. Sign in with the Facebook account that manages the business.
        </p>
      </div>
      {LINK_GROUPS.map((group) => (
        <div key={group.title} className="space-y-2 border-t border-line pt-3">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">{group.title}</p>
          <ul className="space-y-2.5">
            {group.links.map((link) => (
              <li key={link.label}>
                <a
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-sm font-medium text-brand hover:underline"
                >
                  {link.label}
                  <ExternalLink className="size-3.5" aria-hidden />
                </a>
                <p className="text-[11px] leading-relaxed text-ink-muted">{link.use}</p>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
