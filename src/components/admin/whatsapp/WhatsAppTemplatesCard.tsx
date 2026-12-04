import { useState } from "react";
import { Button, Chip } from "@heroui/react";
import { FileText, Pencil, RotateCcw } from "lucide-react";
import { adminWhatsAppApi, type HostingNoticeKind, type WhatsAppConfig, type WhatsAppTemplate } from "../../../api/admin-whatsapp.ts";
import { errorMessage } from "../../../api/http.ts";
import FormAlert from "../../ui/FormAlert.tsx";
import WhatsAppTemplateEditor from "./WhatsAppTemplateEditor.tsx";

type Feedback = { status: "success" | "danger" | "warning"; message: string } | null;

function StatusChip({ status }: { status: string | null }) {
  if (!status) return <Chip size="sm">Not submitted</Chip>;
  if (status === "APPROVED") return <Chip size="sm" color="success">Approved</Chip>;
  if (status === "PENDING" || status === "IN_APPEAL") return <Chip size="sm" color="warning">In review</Chip>;
  return <Chip size="sm" color="danger">{status.charAt(0) + status.slice(1).toLowerCase().replace(/_/g, " ")}</Chip>;
}

/** What's sending for this notice, when the newest text isn't the live one. */
function liveNote(template: WhatsAppTemplate): string | null {
  const { latest, live } = template;
  if (live?.version === latest.version) return null;
  const fallback = live ? `Version ${live.version} keeps sending meanwhile.` : "Nothing is sent for this notice until a version is approved.";
  if (latest.status === "REJECTED") {
    return `Meta rejected version ${latest.version}${latest.rejectedReason ? ` (${latest.rejectedReason.toLowerCase().replace(/_/g, " ")})` : ""}. ${fallback} Edit the text and submit again.`;
  }
  if (latest.status === "PENDING" || latest.status === "IN_APPEAL") return `Version ${latest.version} is in review. ${fallback}`;
  if (!latest.status) return `Version ${latest.version} isn't at Meta yet. ${fallback}`;
  return fallback;
}

/** The notice texts Meta must approve before they're sent; each can be edited (as a new version) or reset. */
export default function WhatsAppTemplatesCard({ config, onChange }: { config: WhatsAppConfig; onChange: (config: WhatsAppConfig) => void }) {
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [editing, setEditing] = useState<HostingNoticeKind | null>(null);
  const [resetting, setResetting] = useState<HostingNoticeKind | null>(null);
  const missing = config.templates.filter((template) => !template.latest.status).length;

  async function submitMissing() {
    setSubmitting(true);
    setFeedback(null);
    try {
      const result = await adminWhatsAppApi.submitTemplates();
      onChange(result.view);
      if (result.failed.length) {
        setFeedback({
          status: result.submitted.length ? "warning" : "danger",
          message: result.failed.map((item) => `${item.name}: ${item.error}`).join(" · "),
        });
      } else {
        setFeedback({
          status: "success",
          message: result.submitted.length
            ? `Sent ${result.submitted.length} for review. Meta usually approves them within minutes, sometimes up to a day.`
            : "Everything is already at Meta.",
        });
      }
    } catch (err) {
      setFeedback({ status: "danger", message: errorMessage(err) });
    } finally {
      setSubmitting(false);
    }
  }

  async function reset(kind: HostingNoticeKind) {
    setResetting(kind);
    setFeedback(null);
    try {
      onChange(await adminWhatsAppApi.resetTemplate(kind));
      setEditing(null);
    } catch (err) {
      setFeedback({ status: "danger", message: errorMessage(err) });
    } finally {
      setResetting(null);
    }
  }

  return (
    <section className="rounded-xl border border-line bg-surface p-6 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex size-9 items-center justify-center rounded-lg bg-brand-soft text-brand">
            <FileText className="size-5" aria-hidden />
          </div>
          <div>
            <h2 className="text-base font-semibold text-ink">Message templates</h2>
            <p className="text-xs text-ink-muted">
              WhatsApp only delivers texts Meta approved. Edits go to Meta as a new version; the approved one keeps
              sending until then.
            </p>
          </div>
        </div>
        {missing > 0 && (
          <Button size="sm" isPending={submitting} isDisabled={!config.configured} onPress={() => void submitMissing()}>
            Submit {missing} to Meta
          </Button>
        )}
      </div>

      {config.templatesError && (
        <div className="mt-4">
          <FormAlert status="danger">Couldn't load template statuses: {config.templatesError}</FormAlert>
        </div>
      )}
      {feedback && (
        <div className="mt-4">
          <FormAlert status={feedback.status}>{feedback.message}</FormAlert>
        </div>
      )}

      <ul className="mt-4 grid gap-3">
        {config.templates.map((template) => {
          const note = config.configured ? liveNote(template) : null;
          const isEditing = editing === template.kind;
          return (
            <li key={template.kind} className="rounded-lg border border-line bg-canvas/50 p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-ink">
                    {template.label}
                    {template.latest.version > 1 && <span className="ml-2 text-xs font-normal text-ink-muted">edited · v{template.latest.version}</span>}
                  </p>
                  <p className="truncate font-mono text-[11px] text-ink-muted">{template.latest.name}</p>
                </div>
                <div className="flex items-center gap-2">
                  {config.configured && <StatusChip status={template.latest.status} />}
                  {template.live && <Chip size="sm" color="accent">Live: v{template.live.version}</Chip>}
                  {!isEditing && (
                    <Button size="sm" variant="ghost" isDisabled={!config.configured} onPress={() => setEditing(template.kind)}>
                      <Pencil className="size-3.5" aria-hidden />
                      Edit
                    </Button>
                  )}
                  {template.latest.version > 1 && (
                    <Button size="sm" variant="ghost" isPending={resetting === template.kind} onPress={() => void reset(template.kind)}>
                      <RotateCcw className="size-3.5" aria-hidden />
                      Reset to default
                    </Button>
                  )}
                </div>
              </div>
              {isEditing ? (
                <WhatsAppTemplateEditor
                  template={template}
                  onCancel={() => setEditing(null)}
                  onSaved={(next) => {
                    onChange(next);
                    setEditing(null);
                    setFeedback({ status: "success", message: `${template.label}: new text sent to Meta for review.` });
                  }}
                />
              ) : (
                <p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-ink-body">{template.latest.body}</p>
              )}
              {note && !isEditing && <p className="mt-2 text-[11px] text-amber-700">{note}</p>}
            </li>
          );
        })}
      </ul>
      <p className="mt-3 text-[11px] text-ink-muted">
        Placeholders like {"{name}"} and {"{website}"} are filled from the notice when it's sent. Reset goes back to the
        built-in text, which must be approved to send.
      </p>
    </section>
  );
}
