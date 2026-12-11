import { useCallback, useEffect, useState } from "react";
import { Spinner, toast } from "@heroui/react";
import { ArrowLeft, Mail, Phone, UserCheck } from "lucide-react";
import { ApiError, errorMessage } from "../../api/http.ts";
import { supportApi, type SavedReply, type SupportOverview, type TicketDetail, type TicketUpdate } from "../../api/support.ts";
import { formatWhen } from "../enquiries/enquiry-labels.ts";
import FormAlert from "../ui/FormAlert.tsx";
import SelectInput, { type SelectOption } from "../ui/SelectInput.tsx";
import StatusBadge from "./StatusBadge.tsx";
import { PRIORITY_OPTIONS, STATUS_OPTIONS } from "./support-labels.ts";
import TicketReplyBox from "./TicketReplyBox.tsx";
import TicketThread from "./TicketThread.tsx";

const NONE = "";

type Props = { ticketId: string; overview: SupportOverview; savedReplies: SavedReply[]; onBack: () => void };

/** One ticket: the conversation and reply box, with its status, priority, category and assignee on the side. */
export default function TicketDetailView({ ticketId, overview, savedReplies, onBack }: Props) {
  const [ticket, setTicket] = useState<TicketDetail | null>(null);
  const [categories, setCategories] = useState<{ id: string; name: string }[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    supportApi
      .get(ticketId)
      .then(async (loaded) => {
        if (cancelled) return;
        setTicket(loaded);
        const desk = await supportApi.desk(loaded.website.id);
        if (!cancelled) setCategories(desk.categories);
      })
      .catch((err: unknown) => !cancelled && setError(errorMessage(err)));
    return () => {
      cancelled = true;
    };
  }, [ticketId]);

  const loadFile = useCallback((fileId: string) => supportApi.file(ticketId, fileId), [ticketId]);

  async function change(input: TicketUpdate) {
    setSaving(true);
    setError(null);
    try {
      setTicket(await supportApi.update(ticketId, input));
    } catch (err) {
      // Staff limited to their own tickets lose sight of one they hand on.
      if (err instanceof ApiError && err.code === "TICKET_NOT_FOUND") {
        toast.success("Ticket handed over");
        onBack();
        return;
      }
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  if (!ticket) {
    return (
      <div>
        <BackLink onBack={onBack} />
        <div className="mt-6">{error ? <FormAlert status="danger">{error}</FormAlert> : <Spinner aria-label="Loading ticket" />}</div>
      </div>
    );
  }

  const categoryOptions: SelectOption<string>[] = [{ value: NONE, label: "No category" }, ...categories.map((c) => ({ value: c.id, label: c.name }))];
  const assigneeOptions: SelectOption<string>[] = [
    { value: NONE, label: "Unassigned" },
    ...overview.people.map((p) => ({ value: p.id, label: p.id === overview.me.id ? `${p.fullName} (me)` : p.fullName })),
  ];

  return (
    <div>
      <BackLink onBack={onBack} />
      <div className="mt-4 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm text-ink-muted">
            {ticket.reference} · {ticket.website.name} · opened {formatWhen(ticket.createdAt)}
          </p>
          <h2 className="mt-1 text-xl font-semibold text-ink">{ticket.subject}</h2>
        </div>
        <StatusBadge status={ticket.status} />
      </div>

      {error && (
        <div className="mt-4 max-w-2xl">
          <FormAlert status="danger">{error}</FormAlert>
        </div>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="min-w-0 space-y-6">
          <TicketThread messages={ticket.messages} loadFile={loadFile} onError={setError} />
          <TicketReplyBox ticket={ticket} savedReplies={savedReplies} onSent={setTicket} />
        </div>

        <aside className="space-y-5 lg:sticky lg:top-6 lg:self-start">
          <section className="rounded-xl border border-line bg-surface p-4">
            <h3 className="text-xs font-semibold tracking-wide text-ink-muted uppercase">Customer</h3>
            <p className="mt-2 font-medium text-ink">{ticket.customerName}</p>
            <a href={`mailto:${ticket.customerEmail}`} className="mt-1 flex items-center gap-1.5 text-sm text-brand hover:underline">
              <Mail className="size-3.5" aria-hidden /> {ticket.customerEmail}
            </a>
            {ticket.customerPhone && (
              <a href={`tel:${ticket.customerPhone}`} className="mt-1 flex items-center gap-1.5 text-sm text-ink-body hover:underline">
                <Phone className="size-3.5" aria-hidden /> {ticket.customerPhone}
              </a>
            )}
            <p className="mt-2 flex items-center gap-1.5 text-xs text-ink-muted">
              <UserCheck className="size-3.5" aria-hidden />
              {ticket.hasAccount ? "Raised while signed in" : "Raised as a guest"}
            </p>
          </section>

          <section className="space-y-4 rounded-xl border border-line bg-surface p-4">
            <SelectInput label="Status" value={ticket.status} onChange={(status) => void change({ status })} options={STATUS_OPTIONS} />
            <SelectInput label="Priority" value={ticket.priority} onChange={(priority) => void change({ priority })} options={PRIORITY_OPTIONS} />
            <SelectInput
              label="Category"
              value={ticket.category?.id ?? NONE}
              onChange={(value) => void change({ categoryId: value || null })}
              options={categoryOptions}
            />
            {overview.me.assignedOnly ? (
              <div>
                <p className="text-sm font-medium text-ink">Assigned to</p>
                <p className="mt-1 text-sm text-ink-body">{ticket.assignee?.fullName ?? "Unassigned"}</p>
              </div>
            ) : (
              <SelectInput
                label="Assigned to"
                value={ticket.assignee?.id ?? NONE}
                onChange={(value) => void change({ assigneeId: value || null })}
                options={assigneeOptions}
              />
            )}
            {saving && <Spinner size="sm" aria-label="Saving" />}
          </section>
        </aside>
      </div>
    </div>
  );
}

function BackLink({ onBack }: { onBack: () => void }) {
  return (
    <button type="button" onClick={onBack} className="flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink">
      <ArrowLeft className="size-4" aria-hidden />
      All tickets
    </button>
  );
}
