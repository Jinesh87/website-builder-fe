import { useCallback, useEffect, useState } from "react";
import { Button, Spinner } from "@heroui/react";
import { ArrowLeft, MessagesSquare } from "lucide-react";
import { chatbotApi, type ChatbotSessionSummary, type ChatbotTranscriptMessage } from "../../api/chatbot.ts";
import { errorMessage } from "../../api/http.ts";
import FormAlert from "../ui/FormAlert.tsx";

const formatTime = (iso: string) => new Date(iso).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });

/** What visitors asked and what the assistant answered. Conversations are kept for 90 days. */
export default function ChatbotConversations({ websiteId }: { websiteId: string }) {
  const [items, setItems] = useState<ChatbotSessionSummary[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState<ChatbotSessionSummary | null>(null);
  const [messages, setMessages] = useState<ChatbotTranscriptMessage[] | null>(null);

  const load = useCallback(
    async (before?: string) => {
      setLoading(true);
      setError(null);
      try {
        const page = await chatbotApi(websiteId).conversations(before);
        setItems((current) => (before ? [...current, ...page.items] : page.items));
        setCursor(page.nextCursor);
      } catch (err) {
        setError(errorMessage(err));
      } finally {
        setLoading(false);
      }
    },
    [websiteId],
  );

  useEffect(() => {
    void load();
  }, [load]);

  async function show(session: ChatbotSessionSummary) {
    setOpen(session);
    setMessages(null);
    try {
      setMessages(await chatbotApi(websiteId).transcript(session.id));
    } catch (err) {
      setError(errorMessage(err));
      setOpen(null);
    }
  }

  if (open) {
    return (
      <div className="space-y-4">
        <Button size="sm" variant="ghost" onPress={() => setOpen(null)}>
          <ArrowLeft className="size-4" aria-hidden />
          All conversations
        </Button>
        <p className="text-sm text-ink-muted">
          {formatTime(open.createdAt)}
          {open.pageUrl ? ` · started on ${open.pageUrl}` : ""}
          {open.isTest ? " · your test chat" : ""}
        </p>
        {!messages ? (
          <Spinner size="sm" />
        ) : (
          <div className="flex flex-col gap-2 rounded-xl bg-canvas p-4">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3 py-2 text-sm ${
                  message.role === "user" ? "self-end bg-ink text-white" : "self-start border border-line bg-surface text-ink"
                }`}
              >
                {message.content}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {error && <FormAlert status="danger">{error}</FormAlert>}
      {!loading && items.length === 0 && !error && (
        <div className="flex flex-col items-center gap-2 py-10 text-center">
          <MessagesSquare className="size-8 text-ink-muted" aria-hidden />
          <p className="text-sm text-ink-body">No conversations yet. They appear here when visitors chat.</p>
        </div>
      )}
      <ul className="divide-y divide-line rounded-xl border border-line">
        {items.map((session) => (
          <li key={session.id}>
            <button type="button" onClick={() => void show(session)} className="flex w-full items-start gap-3 p-4 text-left hover:bg-canvas">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-ink">{session.firstMessage || "(no message)"}</p>
                <p className="text-xs text-ink-muted">
                  {formatTime(session.lastMessageAt)} · {session.messageCount} message{session.messageCount === 1 ? "" : "s"}
                  {session.pageUrl ? ` · ${session.pageUrl}` : ""}
                </p>
              </div>
              {session.isTest && <span className="rounded-full bg-canvas px-2 py-0.5 text-xs text-ink-muted">Test</span>}
            </button>
          </li>
        ))}
      </ul>
      {loading && <Spinner size="sm" />}
      {cursor && !loading && (
        <Button size="sm" variant="outline" onPress={() => void load(cursor)}>
          Load more
        </Button>
      )}
    </div>
  );
}
