import { useState } from "react";
import { Button } from "@heroui/react";
import { errorMessage } from "../../api/http.ts";
import { supportApi, type SavedReply, type TicketDetail, type TicketStatus } from "../../api/support.ts";
import FormAlert from "../ui/FormAlert.tsx";
import SelectInput from "../ui/SelectInput.tsx";
import AttachmentPicker from "./AttachmentPicker.tsx";

type Mode = "reply" | "note";

type Props = {
  ticket: TicketDetail;
  savedReplies: SavedReply[];
  onSent: (ticket: TicketDetail) => void;
};

/** Reply to the customer (emailed to them) or add an internal note, with saved replies and files. */
export default function TicketReplyBox({ ticket, savedReplies, onSent }: Props) {
  const [mode, setMode] = useState<Mode>("reply");
  const [body, setBody] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [sending, setSending] = useState<TicketStatus | "default" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const firstName = ticket.customerName.split(" ")[0];

  function insertSaved(id: string) {
    const reply = savedReplies.find((item) => item.id === id);
    if (!reply) return;
    const text = reply.body.replaceAll("{name}", firstName ?? "");
    setBody((current) => (current.trim() ? `${current.trimEnd()}\n\n${text}` : text));
  }

  async function send(status?: TicketStatus) {
    if (!body.trim()) return;
    setSending(status ?? "default");
    setError(null);
    try {
      const updated = await supportApi.reply(ticket.id, { body: body.trim(), internal: mode === "note", status, files });
      setBody("");
      setFiles([]);
      onSent(updated);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSending(null);
    }
  }

  const note = mode === "note";
  return (
    <section className={`rounded-xl border p-4 ${note ? "border-amber-200 bg-amber-50/60" : "border-line bg-surface"}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label="Reply or note" className="flex gap-1 rounded-lg bg-canvas p-1">
          {(["reply", "note"] as const).map((key) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={mode === key}
              onClick={() => setMode(key)}
              className={`rounded-md px-3 py-1.5 text-sm ${mode === key ? "bg-surface font-semibold text-ink shadow-xs" : "text-ink-muted hover:text-ink"}`}
            >
              {key === "reply" ? "Reply to customer" : "Internal note"}
            </button>
          ))}
        </div>
        {savedReplies.length > 0 && (
          <SelectInput
            ariaLabel="Insert a saved reply"
            value=""
            onChange={insertSaved}
            options={[{ value: "", label: "Insert saved reply…" }, ...savedReplies.map((reply) => ({ value: reply.id, label: reply.title }))]}
            className="w-56"
          />
        )}
      </div>

      <textarea
        aria-label={note ? "Internal note" : "Reply"}
        value={body}
        onChange={(event) => setBody(event.target.value)}
        rows={6}
        placeholder={note ? "Only your team sees this note." : `Write to ${ticket.customerName}. They get it by email and on the website.`}
        className="mt-3 w-full resize-y rounded-lg border border-ed-border bg-surface p-3 text-sm text-ink placeholder:text-ink-muted/60 focus:border-ed-accent focus:ring-2 focus:ring-ed-accent/15 focus:outline-none"
      />

      {error && (
        <div className="mt-3">
          <FormAlert status="danger">{error}</FormAlert>
        </div>
      )}

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <AttachmentPicker files={files} onChange={setFiles} onError={setError} isDisabled={sending !== null} />
        <div className="flex flex-wrap gap-2">
          {note ? (
            <Button onPress={() => void send()} isPending={sending === "default"} isDisabled={!body.trim() || sending !== null}>
              Add note
            </Button>
          ) : (
            <>
              <Button variant="outline" onPress={() => void send("RESOLVED")} isPending={sending === "RESOLVED"} isDisabled={!body.trim() || sending !== null}>
                Send and resolve
              </Button>
              <Button onPress={() => void send()} isPending={sending === "default"} isDisabled={!body.trim() || sending !== null}>
                Send reply
              </Button>
            </>
          )}
        </div>
      </div>
      {!note && <p className="mt-2 text-xs text-ink-muted">After a reply the ticket waits on the customer until they answer.</p>}
    </section>
  );
}
