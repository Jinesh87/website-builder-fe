import { Button, Spinner } from "@heroui/react";
import { BookOpen, Plus, RefreshCw, Trash2 } from "lucide-react";
import { CHATBOT_LIMITS, type ChatbotOverview, type ChatbotSettings } from "../../api/chatbot.ts";
import { CHATBOT_EXTRAS_ENABLED } from "../../config/features.ts";
import FormAlert from "../ui/FormAlert.tsx";
import TextAreaInput from "../ui/TextAreaInput.tsx";

type Props = {
  value: ChatbotSettings;
  onChange: (patch: Partial<ChatbotSettings>) => void;
  knowledge: ChatbotOverview["knowledge"];
  published: boolean;
  rebuilding: boolean;
  onRebuild: () => void;
};

function statusText(knowledge: ChatbotOverview["knowledge"], published: boolean): string {
  if (knowledge.status === "SYNCING") return "Learning your website…";
  if (knowledge.status === "FAILED") return knowledge.error ?? "Learning failed.";
  if (!knowledge.syncedAt) return published ? "Not learned yet. Turn the assistant on or press Rebuild." : "Publish your website so the assistant can learn its pages.";
  const when = new Date(knowledge.syncedAt).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
  const pages = `${knowledge.pagesLearned} page${knowledge.pagesLearned === 1 ? "" : "s"}`;
  return `${knowledge.upToDate ? "Up to date" : "Updating after your last publish"} · ${pages} learned · ${when}`;
}

/** What the assistant knows: the published pages (automatic), the owner's notes and FAQs. */
export default function ChatbotKnowledgeForm({ value, onChange, knowledge, published, rebuilding, onRebuild }: Props) {
  const syncing = knowledge.status === "SYNCING" || rebuilding;

  function setFaq(index: number, patch: Partial<{ question: string; answer: string }>) {
    onChange({ faqs: value.faqs.map((faq, at) => (at === index ? { ...faq, ...patch } : faq)) });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3 rounded-lg border border-line bg-canvas p-4">
        <div className="flex gap-3">
          <BookOpen className="mt-0.5 size-5 shrink-0 text-ink-muted" aria-hidden />
          <div>
            <p className="text-sm font-medium text-ink">Your website</p>
            <p className="text-sm text-ink-body">{statusText(knowledge, published)}</p>
            <p className="mt-1 text-xs text-ink-muted">The assistant re-learns your pages every time you publish.</p>
          </div>
        </div>
        <Button size="sm" variant="outline" onPress={onRebuild} isDisabled={syncing}>
          {syncing ? <Spinner size="sm" /> : <RefreshCw className="size-4" aria-hidden />}
          Rebuild
        </Button>
      </div>
      {knowledge.status === "FAILED" && <FormAlert status="danger">{knowledge.error ?? "Learning failed."}</FormAlert>}

      <TextAreaInput
        label="Extra information"
        name="extraKnowledge"
        rows={6}
        value={value.extraKnowledge}
        onChange={(extraKnowledge) => onChange({ extraKnowledge })}
        placeholder={"Things that aren't on your website, e.g.\nWe're closed on Sundays.\nFree delivery on orders above ₹999.\nWe accept UPI and cards."}
        description={`${value.extraKnowledge.length.toLocaleString()} / ${CHATBOT_LIMITS.extraKnowledgeChars.toLocaleString()} characters`}
      />

      {CHATBOT_EXTRAS_ENABLED && (
        <fieldset>
          <legend className="mb-1 text-sm font-medium text-ink">Frequently asked questions</legend>
          <p className="mb-3 text-xs text-ink-muted">The assistant answers these the way you write them.</p>
          <div className="space-y-3">
            {value.faqs.map((faq, index) => (
              <div key={index} className="space-y-2 rounded-lg border border-line p-3">
                <div className="flex items-center gap-2">
                  <input
                    value={faq.question}
                    maxLength={300}
                    onChange={(event) => setFaq(index, { question: event.target.value })}
                    placeholder="Question, e.g. Do you offer refunds?"
                    aria-label={`Question ${index + 1}`}
                    className="h-9 flex-1 rounded-lg border border-ed-border bg-surface px-3 text-sm text-ink focus:border-ed-accent focus:outline-none focus:ring-2 focus:ring-ed-accent/15"
                  />
                  <Button
                    size="sm"
                    variant="ghost"
                    isIconOnly
                    aria-label="Remove question"
                    onPress={() => onChange({ faqs: value.faqs.filter((_, at) => at !== index) })}
                  >
                    <Trash2 className="size-4" aria-hidden />
                  </Button>
                </div>
                <textarea
                  value={faq.answer}
                  maxLength={2000}
                  rows={2}
                  onChange={(event) => setFaq(index, { answer: event.target.value })}
                  placeholder="Answer, e.g. Yes, within 7 days of delivery."
                  aria-label={`Answer ${index + 1}`}
                  className="w-full resize-y rounded-lg border border-ed-border bg-surface p-3 text-sm text-ink focus:border-ed-accent focus:outline-none focus:ring-2 focus:ring-ed-accent/15"
                />
              </div>
            ))}
            {value.faqs.length < CHATBOT_LIMITS.faqs && (
              <Button size="sm" variant="outline" onPress={() => onChange({ faqs: [...value.faqs, { question: "", answer: "" }] })}>
                <Plus className="size-4" aria-hidden />
                Add question
              </Button>
            )}
          </div>
        </fieldset>
      )}
    </div>
  );
}
