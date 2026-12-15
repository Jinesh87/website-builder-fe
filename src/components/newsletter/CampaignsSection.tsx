import { useCallback, useEffect, useState } from "react";
import { Button, Spinner } from "@heroui/react";
import { CalendarClock, Copy, Newspaper, Pencil, Plus, Trash2 } from "lucide-react";
import { errorMessage } from "../../api/http.ts";
import type { Campaign, CampaignContent, NewsletterApi } from "../../api/newsletter.ts";
import type { WebsiteDetail } from "../../api/websites.ts";
import { getLiveSiteUrl } from "../../utils/live-url.ts";
import { formatWhen } from "../enquiries/enquiry-labels.ts";
import ConfirmDialog from "../ui/ConfirmDialog.tsx";
import FormAlert from "../ui/FormAlert.tsx";
import CampaignEditor from "./CampaignEditor.tsx";
import { designLabel } from "./newsletter-designs.ts";
import { CAMPAIGN_STATUS, plural } from "./newsletter-labels.ts";
import NewNewsletterPicker from "./NewNewsletterPicker.tsx";
import { formatSendTime } from "./ScheduleDialog.tsx";

/** "picking" = choosing a design for a new one; then the editor opens with that start. */
type Editing = { id: string | null; initial?: CampaignContent } | "picking" | null;

/** The website's newsletters: drafts to finish, and sent ones with how many went out. */
export default function CampaignsSection({
  api,
  website,
  subscribed,
  onChanged,
}: {
  api: NewsletterApi;
  website: WebsiteDetail;
  subscribed: number;
  onChanged: () => void;
}) {
  const [campaigns, setCampaigns] = useState<Campaign[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<Editing>(null);
  const [pendingDelete, setPendingDelete] = useState<Campaign | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    api
      .campaigns()
      .then((list) => {
        setCampaigns(list);
        setError(null);
      })
      .catch((err: unknown) => setError(errorMessage(err)));
  }, [api]);

  useEffect(load, [load]);

  // While one is sending, check back so its progress moves on its own.
  const sending = campaigns?.some((campaign) => campaign.status === "SENDING") ?? false;
  useEffect(() => {
    if (!sending) return;
    const timer = setInterval(() => {
      load();
      onChanged();
    }, 4000);
    return () => clearInterval(timer);
  }, [sending, load, onChanged]);

  async function duplicate(campaign: Campaign) {
    setBusy(true);
    try {
      const copy = await api.duplicateCampaign(campaign.id);
      load();
      setEditing({ id: copy.id });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function confirmDelete() {
    if (!pendingDelete) return;
    setBusy(true);
    try {
      await api.removeCampaign(pendingDelete.id);
      setPendingDelete(null);
      load();
    } catch (err) {
      setError(errorMessage(err));
      setPendingDelete(null);
    } finally {
      setBusy(false);
    }
  }

  if (editing === "picking") {
    return (
      <NewNewsletterPicker
        api={api}
        siteUrl={getLiveSiteUrl(website.subdomain, website.customDomain)}
        onPick={(initial) => setEditing({ id: null, initial })}
        onCancel={() => setEditing(null)}
      />
    );
  }

  if (editing) {
    return (
      <CampaignEditor
        api={api}
        website={website}
        campaignId={editing.id}
        initial={editing.initial}
        subscribed={subscribed}
        onClose={() => {
          setEditing(null);
          load();
          onChanged();
        }}
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink-body">
          {subscribed > 0 ? `A newsletter goes to your ${plural(subscribed, "subscriber")}.` : "No subscribers yet."}
        </p>
        <Button size="sm" onPress={() => setEditing("picking")}>
          <Plus className="size-4" aria-hidden />
          New newsletter
        </Button>
      </div>

      {error && <FormAlert status="danger">{error}</FormAlert>}

      <section className="overflow-hidden rounded-xl border border-line bg-surface">
        {!campaigns ? (
          <div className="grid place-items-center py-16">
            <Spinner aria-label="Loading newsletters" />
          </div>
        ) : campaigns.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <span className="mx-auto grid size-12 place-items-center rounded-full bg-brand-soft text-brand">
              <Newspaper className="size-6" aria-hidden />
            </span>
            <h2 className="mt-4 text-base font-semibold text-ink">No newsletters yet</h2>
            <p className="mt-1 text-sm text-ink-body">Write your first one: news, offers or your latest blog post.</p>
          </div>
        ) : (
          <ul className="divide-y divide-line">
            {campaigns.map((campaign) => (
              <CampaignRow
                key={campaign.id}
                campaign={campaign}
                busy={busy}
                onEdit={() => setEditing({ id: campaign.id })}
                onDuplicate={() => void duplicate(campaign)}
                onDelete={() => setPendingDelete(campaign)}
              />
            ))}
          </ul>
        )}
      </section>

      <ConfirmDialog
        isOpen={pendingDelete !== null}
        title="Delete this newsletter?"
        subtitle={pendingDelete?.subject}
        confirmLabel="Delete"
        tone="danger"
        isPending={busy}
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      >
        {pendingDelete?.status === "SCHEDULED"
          ? "It won't be sent, and it's removed for good."
          : pendingDelete?.status === "DRAFT"
            ? "The draft is removed for good."
          : "It's removed from this list. Emails already sent stay in your subscribers' inboxes."}
      </ConfirmDialog>
    </div>
  );
}

function CampaignRow({
  campaign,
  busy,
  onEdit,
  onDuplicate,
  onDelete,
}: {
  campaign: Campaign;
  busy: boolean;
  onEdit: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
}) {
  const meta = CAMPAIGN_STATUS[campaign.status];
  const draft = campaign.status === "DRAFT" || campaign.status === "SCHEDULED";
  const done = campaign.sentCount + campaign.failedCount;
  const unsubscribed = campaign.unsubscribedAfter === null ? "" : ` · ${plural(campaign.unsubscribedAfter, "unsubscribe")} since`;
  const detail =
    campaign.status === "SCHEDULED" && campaign.scheduledAt
      ? `Goes out ${formatSendTime(campaign.scheduledAt)}`
      : campaign.status === "DRAFT"
        ? `Last edited ${formatWhen(campaign.updatedAt)}`
        : campaign.status === "SENDING"
          ? `Sending… ${done.toLocaleString("en-IN")} of ${campaign.recipientCount.toLocaleString("en-IN")}`
          : campaign.startedAt
            ? `Sent ${formatSendTime(campaign.startedAt)} · ${plural(campaign.sentCount, "email")} delivered${campaign.failedCount ? `, ${campaign.failedCount} failed` : ""}${unsubscribed}`
            : `Stopped before sending · ${formatWhen(campaign.updatedAt)}`;
  return (
    <li className="flex flex-wrap items-center gap-3 px-5 py-4">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="truncate font-medium text-ink">{campaign.subject}</span>
          <span className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-medium ${meta.pill}`}>{meta.label}</span>
          <span className="text-xs text-ink-muted">{designLabel(campaign.design)}</span>
          {campaign.sender === "OWN_ACCOUNT" && <span className="text-xs text-ink-muted">· via your email account</span>}
        </div>
        <p className="mt-1 flex items-center gap-1 text-xs text-ink-muted">
          {campaign.status === "SCHEDULED" && <CalendarClock className="size-3.5 text-amber-700" aria-hidden />}
          {detail}
        </p>
        {campaign.status === "SENDING" && campaign.recipientCount > 0 && (
          <div className="mt-2 h-1.5 max-w-sm overflow-hidden rounded-full bg-canvas">
            <div className="h-full bg-brand" style={{ width: `${Math.round((done / campaign.recipientCount) * 100)}%` }} />
          </div>
        )}
        {campaign.lastError && campaign.status !== "SENDING" && (
          <p className="mt-1 text-xs text-red-700">{campaign.lastError}</p>
        )}
      </div>
      <div className="flex items-center gap-1">
        {draft ? (
          <Button size="sm" variant="outline" onPress={onEdit} isDisabled={busy}>
            <Pencil className="size-4" aria-hidden />
            Edit
          </Button>
        ) : (
          <Button size="sm" variant="ghost" onPress={onEdit}>
            View
          </Button>
        )}
        <Button size="sm" variant="ghost" aria-label="Make a copy" onPress={onDuplicate} isDisabled={busy}>
          <Copy className="size-4" aria-hidden />
        </Button>
        {campaign.status !== "SENDING" && (
          <Button size="sm" variant="ghost" aria-label="Delete" onPress={onDelete} isDisabled={busy}>
            <Trash2 className="size-4" aria-hidden />
          </Button>
        )}
      </div>
    </li>
  );
}
