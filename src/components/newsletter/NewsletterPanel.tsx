import { useCallback, useEffect, useMemo, useState } from "react";
import { Spinner } from "@heroui/react";
import { Link } from "react-router-dom";
import { errorMessage } from "../../api/http.ts";
import { newsletterApi, type NewsletterOverview } from "../../api/newsletter.ts";
import type { WebsiteDetail } from "../../api/websites.ts";
import { useAuth } from "../../auth/auth-context.ts";
import { NEWSLETTER_QUOTA_AND_SUBSCRIBERS_UI } from "../../config/features.ts";
import FormAlert from "../ui/FormAlert.tsx";
import CampaignsSection from "./CampaignsSection.tsx";
import { quotaSummary } from "./newsletter-labels.ts";
import SubscribersTable from "./SubscribersTable.tsx";

type Section = "campaigns" | "subscribers";

const SECTIONS: { id: Section; label: string }[] = [
  { id: "campaigns", label: "Newsletters" },
  { id: "subscribers", label: "Subscribers" },
];

/** Website → Newsletter: who signed up, and the newsletters sent to them. */
export default function NewsletterPanel({ website }: { website: WebsiteDetail }) {
  const { user } = useAuth();
  const [overview, setOverview] = useState<NewsletterOverview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [section, setSection] = useState<Section>("campaigns");
  const api = useMemo(() => newsletterApi(website.id), [website.id]);

  const reload = useCallback(() => {
    api
      .overview()
      .then(setOverview)
      .catch((err: unknown) => setError(errorMessage(err)));
  }, [api]);

  useEffect(reload, [reload]);

  if (!overview) return error ? <FormAlert status="danger">{error}</FormAlert> : <Spinner size="sm" />;

  const { counts, quota } = overview;
  const summary = quotaSummary(quota);
  const canSetOwnAccount = user?.role === "CLIENT" && !quota.ownAccount;
  return (
    <div className="space-y-4">
      <section className="rounded-xl border border-line bg-surface p-6">
        <h2 className="text-base font-semibold text-ink">Newsletter</h2>
        <p className="mt-1 max-w-3xl text-sm text-ink-body">
          Visitors sign up with the newsletter boxes on your website (in the footer, a newsletter section or the blog). They're
          subscribed straight away and get a welcome email. Every email has an unsubscribe link.
        </p>
        <dl className="mt-4 grid gap-3 sm:grid-cols-2">
          <Stat label="Subscribed" value={counts.subscribed} />
          <Stat label="Unsubscribed" value={counts.unsubscribed} />
        </dl>
        {NEWSLETTER_QUOTA_AND_SUBSCRIBERS_UI && (
          <div className="mt-4">
            <FormAlert status={summary.tone === "warning" ? "warning" : "success"}>
              {summary.text}{" "}
              {canSetOwnAccount && (
                <Link to="/account?tab=email" className="font-medium underline">
                  Email settings
                </Link>
              )}
            </FormAlert>
          </div>
        )}
      </section>

      {NEWSLETTER_QUOTA_AND_SUBSCRIBERS_UI && (
        <div role="tablist" aria-label="Newsletter sections" className="flex gap-1 border-b border-line">
          {SECTIONS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={section === item.id}
              onClick={() => setSection(item.id)}
              className={`-mb-px border-b-2 px-3 py-2 text-sm ${
                section === item.id ? "border-ink font-medium text-ink" : "border-transparent text-ink-muted hover:text-ink"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}

      {section === "campaigns" || !NEWSLETTER_QUOTA_AND_SUBSCRIBERS_UI ? (
        <CampaignsSection api={api} website={website} subscribed={counts.subscribed} onChanged={reload} />
      ) : (
        <SubscribersTable api={api} onChanged={reload} />
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border border-line bg-canvas/60 px-4 py-3">
      <dt className="text-xs text-ink-muted">{label}</dt>
      <dd className="mt-1 text-xl font-semibold text-ink">{value.toLocaleString("en-IN")}</dd>
    </div>
  );
}

