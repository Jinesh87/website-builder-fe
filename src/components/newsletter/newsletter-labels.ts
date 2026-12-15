import type { CampaignStatus, NewsletterQuota, SubscriberStatus } from "../../api/newsletter.ts";

type Meta = { label: string; pill: string };

export const SUBSCRIBER_STATUS: Record<SubscriberStatus, Meta & { hint: string }> = {
  SUBSCRIBED: { label: "Subscribed", hint: "Gets your newsletters", pill: "border-emerald-200 bg-emerald-50 text-emerald-700" },
  UNSUBSCRIBED: { label: "Unsubscribed", hint: "Asked to stop getting emails", pill: "border-line bg-canvas text-ink-muted" },
};

export const CAMPAIGN_STATUS: Record<CampaignStatus, Meta> = {
  DRAFT: { label: "Draft", pill: "border-line bg-canvas text-ink-muted" },
  SCHEDULED: { label: "Scheduled", pill: "border-amber-200 bg-amber-50 text-amber-800" },
  SENDING: { label: "Sending", pill: "border-brand/25 bg-brand-soft text-brand" },
  SENT: { label: "Sent", pill: "border-emerald-200 bg-emerald-50 text-emerald-700" },
  FAILED: { label: "Stopped", pill: "border-red-200 bg-red-50 text-red-700" },
};

export const SOURCE_LABEL: Record<string, string> = {
  footer: "Footer box",
  section: "Newsletter section",
  blog: "Blog page",
};

export function plural(count: number, word: string): string {
  return `${count.toLocaleString("en-IN")} ${word}${count === 1 ? "" : "s"}`;
}

function resetDay(iso: string): string {
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "long" });
}

/** One line on how many newsletter emails the website can still send, and why. */
export function quotaSummary(quota: NewsletterQuota): { text: string; tone: "ok" | "warning" } {
  if (quota.ownAccount) {
    return { text: "Sent through your own email account: free and unlimited.", tone: "ok" };
  }
  if (quota.monthlyLimit === null) {
    return { text: `Your ${quota.planName ?? "hosting"} plan includes unlimited newsletter emails.`, tone: "ok" };
  }
  if (quota.monthlyLimit === 0) {
    return {
      text: quota.planName
        ? `Your ${quota.planName} plan doesn't include newsletter emails. Connect your own Resend or Brevo account to send for free.`
        : "This website has no active hosting plan with newsletter emails. Connect your own Resend or Brevo account to send for free.",
      tone: "warning",
    };
  }
  const left = quota.remaining ?? 0;
  return {
    text: `${plural(left, "email")} left of ${quota.monthlyLimit.toLocaleString("en-IN")} this month on your ${quota.planName} plan. Resets on ${resetDay(quota.resetsAt)}.`,
    tone: left === 0 ? "warning" : "ok",
  };
}
