import type { TicketMessage } from "../../api/support.ts";
import { formatWhen } from "../enquiries/enquiry-labels.ts";
import TicketAttachments from "./TicketAttachments.tsx";

type Props = { messages: TicketMessage[]; loadFile: (fileId: string) => Promise<Blob>; onError: (message: string) => void };

/** The conversation, oldest first. Internal notes are yellow; changes like "Assigned to Ravi" are small lines. */
export default function TicketThread({ messages, loadFile, onError }: Props) {
  return (
    <ol className="space-y-4">
      {messages.map((message) => {
        if (message.author === "SYSTEM") {
          return (
            <li key={message.id} className="text-center text-xs text-ink-muted">
              {message.body} · {message.authorName} · {formatWhen(message.createdAt)}
            </li>
          );
        }
        const fromCustomer = message.author === "CUSTOMER";
        const tone = message.internal
          ? "border-amber-200 bg-amber-50"
          : fromCustomer
            ? "border-line bg-surface"
            : "border-brand/20 bg-brand-soft/40";
        return (
          <li key={message.id} className={`rounded-xl border p-4 ${tone}`}>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="text-sm font-semibold text-ink">
                {message.authorName}
                <span className="ml-2 text-xs font-normal text-ink-muted">
                  {message.internal ? "Internal note · only your team sees this" : fromCustomer ? "Customer" : "Reply sent to customer"}
                </span>
              </p>
              <time className="text-xs text-ink-muted" dateTime={message.createdAt}>
                {formatWhen(message.createdAt)}
              </time>
            </div>
            <p className="mt-2 text-sm leading-relaxed whitespace-pre-wrap text-ink-body">{message.body}</p>
            <TicketAttachments attachments={message.attachments} load={loadFile} onError={onError} />
          </li>
        );
      })}
    </ol>
  );
}
