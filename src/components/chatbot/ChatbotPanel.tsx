import { useCallback, useEffect, useState } from "react";
import { Button, Label, Spinner, Switch } from "@heroui/react";
import { chatbotApi, type ChatbotOverview, type ChatbotSettings } from "../../api/chatbot.ts";
import { ApiError, errorMessage } from "../../api/http.ts";
import type { WebsiteDetail } from "../../api/websites.ts";
import { getLiveSiteUrl } from "../../utils/live-url.ts";
import FormAlert from "../ui/FormAlert.tsx";
import ChatbotConnectsNotice from "./ChatbotConnectsNotice.tsx";
import ChatbotConversations from "./ChatbotConversations.tsx";
import ChatbotKnowledgeForm from "./ChatbotKnowledgeForm.tsx";
import ChatbotLookForm from "./ChatbotLookForm.tsx";
import ChatbotPreview from "./ChatbotPreview.tsx";
import ChatbotProblemActions from "./ChatbotProblemActions.tsx";
import ChatbotProblemsAlert from "./ChatbotProblemsAlert.tsx";
import ChatbotSetupForm from "./ChatbotSetupForm.tsx";

export type ChatbotSection = "setup" | "look" | "knowledge" | "conversations";

const SECTIONS: { id: ChatbotSection; label: string }[] = [
  { id: "setup", label: "Setup" },
  { id: "look", label: "Look" },
  { id: "knowledge", label: "Knowledge" },
  { id: "conversations", label: "Conversations" },
];

/** Website → AI Chatbot: turn the assistant on, set it up, style it, teach it, read its chats. */
export default function ChatbotPanel({ website }: { website: WebsiteDetail }) {
  const api = chatbotApi(website.id);
  const [overview, setOverview] = useState<ChatbotOverview | null>(null);
  const [draft, setDraft] = useState<ChatbotSettings | null>(null);
  const [section, setSection] = useState<ChatbotSection>("setup");
  const [saving, setSaving] = useState(false);
  const [toggling, setToggling] = useState(false);
  const [rebuilding, setRebuilding] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);

  const dirty = Boolean(overview && draft && JSON.stringify(cleanDraft(draft)) !== JSON.stringify(overview.settings));

  const apply = useCallback((next: ChatbotOverview, resetDraft: boolean) => {
    setOverview(next);
    if (resetDraft) setDraft(next.settings);
  }, []);

  useEffect(() => {
    chatbotApi(website.id)
      .get()
      .then((next) => apply(next, true))
      .catch((err: unknown) => setError(errorMessage(err)));
  }, [website.id, apply]);

  // While the knowledge is being built, check back so the status updates on its own.
  const syncing = overview?.knowledge.status === "SYNCING";
  useEffect(() => {
    if (!syncing) return;
    const timer = setInterval(() => {
      chatbotApi(website.id)
        .get()
        .then((next) =>
          setOverview((current) => (current ? { ...current, knowledge: next.knowledge, problems: next.problems } : next)),
        )
        .catch(() => undefined);
    }, 3000);
    return () => clearInterval(timer);
  }, [syncing, website.id]);

  if (!overview || !draft) {
    return error ? <FormAlert status="danger">{error}</FormAlert> : <Spinner size="sm" />;
  }

  const patch = (change: Partial<ChatbotSettings>) => {
    setSaved(false);
    setDraft((current) => (current ? { ...current, ...change } : current));
  };

  async function setEnabled(enabled: boolean) {
    setToggling(true);
    setError(null);
    try {
      apply(await api.update({ enabled }), false);
      setDraft((current) => (current ? { ...current, enabled } : current));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setToggling(false);
    }
  }

  async function save() {
    if (!draft) return;
    setSaving(true);
    setError(null);
    setFieldErrors({});
    try {
      apply(await api.update(cleanDraft(draft)), true);
      setSaved(true);
    } catch (err) {
      setError(errorMessage(err));
      if (err instanceof ApiError) setFieldErrors(err.fieldErrors());
    } finally {
      setSaving(false);
    }
  }

  async function rebuild() {
    setRebuilding(true);
    setError(null);
    try {
      apply(await api.rebuild(), false);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setRebuilding(false);
    }
  }

  const on = overview.settings.enabled;
  const siteUrl = getLiveSiteUrl(website.subdomain, website.customDomain);
  return (
    <div className="space-y-4">
      <section className="rounded-xl border border-line bg-surface p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <h2 className="text-base font-semibold text-ink">AI Chatbot</h2>
            <p className="mt-1 text-sm text-ink-body">
              {on
                ? overview.published
                  ? `The assistant is on your live website. ${overview.usage.today} of ${overview.usage.limit} visitor messages used today.`
                  : "The assistant is on. Publish your website so visitors can see it."
                : "Add an AI assistant that answers visitors' questions using your website's content. Chats use your connects."}
            </p>
          </div>
          <Switch isSelected={on} onChange={setEnabled} isDisabled={toggling}>
            <Switch.Content>
              <Switch.Control>
                <Switch.Thumb />
              </Switch.Control>
              <Label className="text-sm text-ink">{on ? "Chatbot on" : "Chatbot off"}</Label>
            </Switch.Content>
          </Switch>
        </div>
        {overview.problems.length > 0 && (
          <div className="mt-4">
            <ChatbotProblemsAlert
              problems={overview.problems}
              actions={
                <ChatbotProblemActions
                  problems={overview.problems}
                  clientId={website.clientId}
                  rebuilding={rebuilding}
                  onOpenSection={setSection}
                  onRebuild={() => void rebuild()}
                />
              }
            />
          </div>
        )}
        <div className="mt-4">
          <ChatbotConnectsNotice
            connects={overview.connects}
            clientId={website.clientId}
            shortageShownAbove={overview.problems.some((problem) => problem.code === "NO_CONNECTS")}
          />
        </div>
        {error && (
          <div className="mt-4">
            <FormAlert status="danger">{error}</FormAlert>
          </div>
        )}
      </section>

      <div role="tablist" aria-label="Chatbot sections" className="flex gap-1 border-b border-line">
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

      {section === "conversations" ? (
        <section className="rounded-xl border border-line bg-surface p-6">
          <ChatbotConversations websiteId={website.id} />
        </section>
      ) : (
        <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_420px]">
          <section className="rounded-xl border border-line bg-surface p-6">
            {section === "setup" && (
              <ChatbotSetupForm value={draft} onChange={patch} pages={overview.pages} errors={fieldErrors} />
            )}
            {section === "look" && (
              <ChatbotLookForm value={draft} onChange={patch} clientId={website.clientId} websiteId={website.id} />
            )}
            {section === "knowledge" && (
              <ChatbotKnowledgeForm
                value={draft}
                onChange={patch}
                knowledge={overview.knowledge}
                published={overview.published}
                rebuilding={rebuilding}
                onRebuild={() => void rebuild()}
              />
            )}
            <div className="mt-6 flex items-center gap-3 border-t border-line pt-4">
              <Button size="sm" onPress={() => void save()} isPending={saving} isDisabled={!dirty}>
                Save changes
              </Button>
              {dirty && (
                <Button size="sm" variant="ghost" onPress={() => setDraft(overview.settings)}>
                  Discard
                </Button>
              )}
              {saved && !dirty && <span className="text-sm text-emerald-700">Saved</span>}
            </div>
          </section>
          <div className="xl:sticky xl:top-4">
            <ChatbotPreview websiteId={website.id} settings={draft} siteUrl={siteUrl} />
          </div>
        </div>
      )}
    </div>
  );
}

/** Drops empty suggestion and FAQ rows so they neither block saving nor count as changes. */
function cleanDraft(draft: ChatbotSettings): ChatbotSettings {
  return {
    ...draft,
    appearance: { ...draft.appearance, suggestions: draft.appearance.suggestions.map((item) => item.trim()).filter(Boolean) },
    faqs: draft.faqs
      .map((faq) => ({ question: faq.question.trim(), answer: faq.answer.trim() }))
      .filter((faq) => faq.question || faq.answer),
  };
}
