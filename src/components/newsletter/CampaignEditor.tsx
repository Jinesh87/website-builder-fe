import { useEffect, useState } from "react";
import { Button, Spinner } from "@heroui/react";
import { ArrowLeft, ImagePlus, Send, X } from "lucide-react";
import { ApiError, errorMessage } from "../../api/http.ts";
import type { Campaign, CampaignContent, NewsletterApi } from "../../api/newsletter.ts";
import type { WebsiteDetail } from "../../api/websites.ts";
import MediaPickerDialog from "../media/MediaPickerDialog.tsx";
import ConfirmDialog from "../ui/ConfirmDialog.tsx";
import FormAlert from "../ui/FormAlert.tsx";
import TextAreaInput from "../ui/TextAreaInput.tsx";
import TextInput from "../ui/TextInput.tsx";
import { CAMPAIGN_STATUS, plural } from "./newsletter-labels.ts";
import NewsletterPreview from "./NewsletterPreview.tsx";

const EMPTY: CampaignContent = { subject: "", heading: "", body: "", imageUrl: null, buttonLabel: "", buttonUrl: "" };

type Feedback = { status: "success" | "danger" | "warning"; message: string } | null;

function contentOf(campaign: Campaign): CampaignContent {
  return {
    subject: campaign.subject,
    heading: campaign.heading ?? "",
    body: campaign.body,
    imageUrl: campaign.imageUrl,
    buttonLabel: campaign.buttonLabel ?? "",
    buttonUrl: campaign.buttonUrl ?? "",
  };
}

/** Write a newsletter, see a preview, email a test to yourself, then send it to every subscriber. */
export default function CampaignEditor({
  api,
  website,
  campaignId,
  subscribed,
  onClose,
}: {
  api: NewsletterApi;
  website: WebsiteDetail;
  campaignId: string | null;
  subscribed: number;
  onClose: () => void;
}) {
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [draft, setDraft] = useState<CampaignContent>(EMPTY);
  const [loading, setLoading] = useState(campaignId !== null);
  const [busy, setBusy] = useState<"save" | "test" | "send" | null>(null);
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [picking, setPicking] = useState(false);
  const [confirmSend, setConfirmSend] = useState(false);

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

  const readOnly = Boolean(campaign && campaign.status !== "DRAFT");
  const dirty = !campaign || JSON.stringify(contentOf(campaign)) !== JSON.stringify(draft);
  const siteName = website.info.businessName?.trim() || website.name;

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

  async function run(kind: "save" | "test" | "send", action: (saved: Campaign) => Promise<void>) {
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

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_420px]">
        <section className="space-y-4 rounded-xl border border-line bg-surface p-6">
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
          <TextInput
            label="Heading (optional)"
            name="heading"
            value={draft.heading ?? ""}
            onChange={(heading) => set({ heading })}
            placeholder="A big title at the top of the email"
            error={errors.heading}
            isDisabled={readOnly}
          />
          <TextAreaInput
            label="Message"
            name="body"
            value={draft.body}
            onChange={(body) => set({ body })}
            rows={10}
            placeholder="Write your news here. Leave an empty line between paragraphs."
            error={errors.body}
            isRequired
            isDisabled={readOnly}
          />

          <div>
            <p className="text-sm font-medium text-ink">Picture (optional)</p>
            {draft.imageUrl ? (
              <div className="mt-2 flex items-start gap-3">
                <img src={draft.imageUrl} alt="" className="h-24 w-40 rounded-md border border-line object-cover" />
                {!readOnly && (
                  <div className="flex flex-col gap-1">
                    <Button size="sm" variant="outline" onPress={() => setPicking(true)}>
                      Change
                    </Button>
                    <Button size="sm" variant="ghost" onPress={() => set({ imageUrl: null })}>
                      <X className="size-4" aria-hidden />
                      Remove
                    </Button>
                  </div>
                )}
              </div>
            ) : (
              <Button size="sm" variant="outline" className="mt-2" onPress={() => setPicking(true)} isDisabled={readOnly}>
                <ImagePlus className="size-4" aria-hidden />
                Choose a picture
              </Button>
            )}
            {errors.imageUrl && <p className="mt-1 text-xs text-ed-danger">{errors.imageUrl}</p>}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <TextInput
              label="Button text (optional)"
              name="buttonLabel"
              value={draft.buttonLabel ?? ""}
              onChange={(buttonLabel) => set({ buttonLabel })}
              placeholder="e.g. Shop now"
              error={errors.buttonLabel}
              isDisabled={readOnly}
            />
            <TextInput
              label="Button link"
              name="buttonUrl"
              value={draft.buttonUrl ?? ""}
              onChange={(buttonUrl) => set({ buttonUrl })}
              placeholder="https://"
              error={errors.buttonUrl}
              isDisabled={readOnly}
            />
          </div>

          {!readOnly && (
            <div className="flex flex-wrap items-center gap-3 border-t border-line pt-4">
              <Button size="sm" variant="outline" onPress={() => void saveDraft()} isPending={busy === "save"} isDisabled={busy !== null || !dirty}>
                Save draft
              </Button>
              <Button size="sm" variant="outline" onPress={() => void sendTest()} isPending={busy === "test"} isDisabled={busy !== null}>
                Send me a test
              </Button>
              <Button size="sm" onPress={() => setConfirmSend(true)} isDisabled={busy !== null || subscribed === 0}>
                <Send className="size-4" aria-hidden />
                {subscribed > 0 ? `Send to ${plural(subscribed, "subscriber")}` : "No subscribers yet"}
              </Button>
            </div>
          )}
        </section>

        <div className="xl:sticky xl:top-4">
          <NewsletterPreview content={draft} siteName={siteName} />
        </div>
      </div>

      {picking && (
        <MediaPickerDialog
          clientId={website.clientId}
          websiteId={website.id}
          kind="IMAGE"
          onPick={(file) => {
            set({ imageUrl: file.url });
            setPicking(false);
          }}
          onClose={() => setPicking(false)}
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
