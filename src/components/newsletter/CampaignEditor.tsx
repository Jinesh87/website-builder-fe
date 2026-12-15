import { useEffect, useState } from "react";
import { Button, Spinner } from "@heroui/react";
import { ArrowLeft, BookmarkPlus, CalendarClock, Send } from "lucide-react";
import { ApiError, errorMessage } from "../../api/http.ts";
import type { Campaign, CampaignContent, NewsletterApi } from "../../api/newsletter.ts";
import type { WebsiteDetail } from "../../api/websites.ts";
import ConfirmDialog from "../ui/ConfirmDialog.tsx";
import FormAlert from "../ui/FormAlert.tsx";
import TextInput from "../ui/TextInput.tsx";
import CustomHtmlFields from "./CustomHtmlFields.tsx";
import DesignFields from "./DesignFields.tsx";
import EmailHtmlPreview from "./EmailHtmlPreview.tsx";
import { EMPTY_CONTENT, contentOf } from "./newsletter-designs.ts";
import { CAMPAIGN_STATUS, plural } from "./newsletter-labels.ts";
import SaveTemplateDialog from "./SaveTemplateDialog.tsx";
import StandardContentFields from "./StandardContentFields.tsx";
import ScheduleDialog, { formatSendTime } from "./ScheduleDialog.tsx";

type Feedback = { status: "success" | "danger" | "warning"; message: string } | null;
type Busy = "save" | "test" | "send" | "schedule" | "unschedule" | "template" | null;

/** Write a newsletter in one of the designs, see the real email, test it, then send it now or schedule it. */
export default function CampaignEditor({
  api,
  website,
  campaignId,
  initial,
  subscribed,
  onClose,
}: {
  api: NewsletterApi;
  website: WebsiteDetail;
  campaignId: string | null;
  /** What a new newsletter starts with (the design picked). */
  initial?: CampaignContent;
  subscribed: number;
  onClose: () => void;
}) {
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [draft, setDraft] = useState<CampaignContent>(initial ?? EMPTY_CONTENT);
  const [loading, setLoading] = useState(campaignId !== null);
  const [busy, setBusy] = useState<Busy>(null);
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirmSend, setConfirmSend] = useState(false);
  const [scheduling, setScheduling] = useState(false);
  const [savingTemplate, setSavingTemplate] = useState(false);
  const [dialogError, setDialogError] = useState<string | null>(null);

  useEffect(() => {
    if (!campaignId) return;
    api
      .campaign(campaignId)
      .then((loaded) => {
        setCampaign(loaded);
        setDraft(contentOf(loaded));
      })
      .catch((err: unknown) => setFeedback({ status: "danger", message: errorMessage(err) }))
      .finally(() => setLoading(false));
  }, [api, campaignId]);

  const scheduled = campaign?.status === "SCHEDULED";
  const readOnly = Boolean(campaign && campaign.status !== "DRAFT" && !scheduled);
  const dirty = !campaign || JSON.stringify(contentOf(campaign)) !== JSON.stringify(draft);

  const set = (change: Partial<CampaignContent>) => setDraft((current) => ({ ...current, ...change }));

  /** Saves when there are changes; returns the saved newsletter, or null when it couldn't be saved. */
  async function save(): Promise<Campaign | null> {
    if (campaign && !dirty) return campaign;
    setErrors({});
    try {
      const saved = campaign ? await api.updateCampaign(campaign.id, draft) : await api.createCampaign(draft);
      setCampaign(saved);
      setDraft(contentOf(saved));
      return saved;
    } catch (err) {
      setFeedback({ status: "danger", message: errorMessage(err) });
      if (err instanceof ApiError) setErrors(err.fieldErrors());
      return null;
    }
  }

  async function run(kind: Exclude<Busy, null>, action: (saved: Campaign) => Promise<void>) {
    setBusy(kind);
    setFeedback(null);
    try {
      const saved = await save();
      if (saved) await action(saved);
    } catch (err) {
      setFeedback({ status: "danger", message: errorMessage(err) });
    } finally {
      setBusy(null);
    }
  }

  const saveDraft = () => run("save", async () => setFeedback({ status: "success", message: "Draft saved." }));
  const sendTest = () =>
    run("test", async (saved) => {
      const to = await api.sendTest(saved.id);
      setFeedback({ status: "success", message: `Test sent to ${to}. Check your inbox (and spam folder).` });
    });
  const sendNow = () =>
    run("send", async (saved) => {
      setConfirmSend(false);
      await api.send(saved.id);
      onClose();
    });

  /** Dialog actions keep their error inside the dialog, so it stays open to fix. */
  async function inDialog(kind: "schedule" | "template", action: () => Promise<void>) {
    setBusy(kind);
    setDialogError(null);
    try {
      await action();
    } catch (err) {
      setDialogError(errorMessage(err));
    } finally {
      setBusy(null);
    }
  }

  const schedule = (sendAt: Date) =>
    inDialog("schedule", async () => {
      const saved = await save();
      if (!saved) return setScheduling(false);
      await api.schedule(saved.id, sendAt);
      setScheduling(false);
      onClose();
    });

  const saveTemplate = (name: string) =>
    inDialog("template", async () => {
      await api.createTemplate(name, draft);
      setSavingTemplate(false);
      setFeedback({ status: "success", message: `Saved as "${name}". Find it under New newsletter → My templates.` });
    });

  const unschedule = () =>
    run("unschedule", async (saved) => {
      const back = await api.unschedule(saved.id);
      setCampaign(back);
      setFeedback({ status: "success", message: "Schedule cancelled. It's a draft again; nothing was sent." });
    });

  const openDialog = (open: (value: boolean) => void) => {
    setDialogError(null);
    open(true);
  };

  if (loading) return <Spinner size="sm" />;

  const meta = campaign ? CAMPAIGN_STATUS[campaign.status] : null;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <Button size="sm" variant="ghost" onPress={onClose}>
          <ArrowLeft className="size-4" aria-hidden />
          All newsletters
        </Button>
        {meta && <span className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-medium ${meta.pill}`}>{meta.label}</span>}
      </div>

      {feedback && <FormAlert status={feedback.status}>{feedback.message}</FormAlert>}
      {readOnly && (
        <FormAlert status="warning">This newsletter was already sent, so it can't be changed. Make a copy to send an updated version.</FormAlert>
      )}
      {scheduled && campaign?.scheduledAt && (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-brand/25 bg-brand-soft px-4 py-3 text-sm text-ink">
          <CalendarClock className="size-4 text-brand" aria-hidden />
          <span className="flex-1">
            Scheduled to go out on <strong>{formatSendTime(campaign.scheduledAt)}</strong>. Changes you save here go out then.
          </span>
          <Button size="sm" variant="outline" onPress={() => void unschedule()} isPending={busy === "unschedule"} isDisabled={busy !== null}>
            Cancel schedule
          </Button>
        </div>
      )}

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_420px]">
        <section className="space-y-4 rounded-xl border border-line bg-surface p-6">
          <DesignFields draft={draft} errors={errors} readOnly={readOnly} onChange={set} />
          <TextInput
            label="Subject"
            name="subject"
            value={draft.subject}
            onChange={(subject) => set({ subject })}
            placeholder="e.g. New arrivals this week"
            description="The line people see in their inbox."
            error={errors.subject}
            isRequired
            isDisabled={readOnly}
          />
          {draft.design === "custom" ? (
            <CustomHtmlFields website={website} draft={draft} errors={errors} readOnly={readOnly} onChange={set} />
          ) : (
            <StandardContentFields website={website} draft={draft} errors={errors} readOnly={readOnly} onChange={set} />
          )}

          {!readOnly && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
              <div className="flex flex-wrap items-center gap-2">
                <Button size="sm" variant="outline" onPress={() => void saveDraft()} isPending={busy === "save"} isDisabled={busy !== null || !dirty}>
                  Save draft
                </Button>
                <Button size="sm" variant="outline" onPress={() => void sendTest()} isPending={busy === "test"} isDisabled={busy !== null}>
                  Send me a test
                </Button>
                <Button size="sm" variant="ghost" onPress={() => openDialog(setSavingTemplate)} isDisabled={busy !== null}>
                  <BookmarkPlus className="size-4" aria-hidden />
                  Save as my template
                </Button>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Button size="sm" variant="outline" onPress={() => openDialog(setScheduling)} isDisabled={busy !== null || subscribed === 0}>
                  <CalendarClock className="size-4" aria-hidden />
                  {scheduled ? "Change time" : "Schedule"}
                </Button>
                <Button size="sm" onPress={() => setConfirmSend(true)} isDisabled={busy !== null || subscribed === 0}>
                  <Send className="size-4" aria-hidden />
                  {subscribed > 0 ? `Send now to ${plural(subscribed, "subscriber")}` : "No subscribers yet"}
                </Button>
              </div>
            </div>
          )}
        </section>

        <div className="xl:sticky xl:top-4">
          <EmailHtmlPreview api={api} content={draft} />
        </div>
      </div>

      {scheduling && (
        <ScheduleDialog
          isOpen
          current={campaign?.scheduledAt ?? null}
          subscribed={subscribed}
          isPending={busy === "schedule"}
          error={dialogError}
          onSchedule={(sendAt) => void schedule(sendAt)}
          onClose={() => setScheduling(false)}
        />
      )}
      {savingTemplate && (
        <SaveTemplateDialog
          isOpen
          suggestedName={draft.subject.trim() || "My newsletter"}
          isPending={busy === "template"}
          error={dialogError}
          onSave={(name) => void saveTemplate(name)}
          onClose={() => setSavingTemplate(false)}
        />
      )}

      <ConfirmDialog
        isOpen={confirmSend}
        title={`Send to ${plural(subscribed, "subscriber")}?`}
        subtitle={draft.subject}
        confirmLabel="Send now"
        tone="brand"
        isPending={busy === "send"}
        onConfirm={sendNow}
        onCancel={() => setConfirmSend(false)}
      >
        Once sending starts it can't be stopped or changed. Send yourself a test first if you haven't.
      </ConfirmDialog>
    </div>
  );
}
