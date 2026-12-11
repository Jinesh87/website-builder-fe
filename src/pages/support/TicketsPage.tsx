import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Spinner } from "@heroui/react";
import { LifeBuoy } from "lucide-react";
import { errorMessage } from "../../api/http.ts";
import { supportApi, type SavedReply, type SupportOverview } from "../../api/support.ts";
import PageHeader from "../../components/app/PageHeader.tsx";
import DeskSettingsCard from "../../components/support/DeskSettingsCard.tsx";
import SavedRepliesPanel from "../../components/support/SavedRepliesPanel.tsx";
import TicketDetailView from "../../components/support/TicketDetailView.tsx";
import TicketList from "../../components/support/TicketList.tsx";
import FormAlert from "../../components/ui/FormAlert.tsx";
import { emitSupportUnreadChanged } from "../../hooks/use-support-unread.ts";

type View = "tickets" | "settings" | "replies";
const OWNER_VIEWS: { key: View; label: string }[] = [
  { key: "tickets", label: "Tickets" },
  { key: "settings", label: "Website settings" },
  { key: "replies", label: "Saved replies" },
];

/** Support tickets of the company's websites, for the owner and their staff. `?ticket=` opens one. */
export default function TicketsPage() {
  const [params, setParams] = useSearchParams();
  const [overview, setOverview] = useState<SupportOverview | null>(null);
  const [replies, setReplies] = useState<SavedReply[]>([]);
  const [error, setError] = useState<string | null>(null);
  const ticketId = params.get("ticket");
  const requested = params.get("view") as View | null;
  const isOwner = overview?.me.isOwner ?? false;
  const view: View = isOwner && requested && OWNER_VIEWS.some((v) => v.key === requested) ? requested : "tickets";

  const loadOverview = useCallback(() => {
    supportApi
      .overview()
      .then(setOverview)
      .catch((err: unknown) => setError(errorMessage(err)));
  }, []);

  useEffect(() => {
    loadOverview();
    supportApi
      .savedReplies()
      .then(setReplies)
      .catch(() => undefined);
  }, [loadOverview]);

  function go(next: { view?: View; ticket?: string | null }) {
    setParams((prev) => {
      const search = new URLSearchParams(prev);
      if (next.view !== undefined) (next.view === "tickets" ? search.delete("view") : search.set("view", next.view));
      if (next.ticket !== undefined) (next.ticket ? search.set("ticket", next.ticket) : search.delete("ticket"));
      return search;
    });
  }

  const noDeskOn = overview && overview.websites.every((website) => !website.enabled);

  return (
    <div className="px-6 py-8 sm:px-8">
      {!ticketId && <PageHeader title="Support tickets" description="Tickets your customers raise on your websites." />}

      {error && (
        <div className="mt-6 max-w-2xl">
          <FormAlert status="danger">{error}</FormAlert>
        </div>
      )}
      {!overview && !error && (
        <div className="grid place-items-center py-20">
          <Spinner aria-label="Loading" />
        </div>
      )}

      {overview && ticketId && (
        <TicketDetailView
          key={ticketId}
          ticketId={ticketId}
          overview={overview}
          savedReplies={replies}
          onBack={() => {
            go({ ticket: null });
            emitSupportUnreadChanged();
          }}
        />
      )}

      {overview && !ticketId && (
        <>
          {isOwner && (
            <div role="tablist" aria-label="Support sections" className="mt-6 flex gap-2 overflow-x-auto border-b border-line pb-px">
              {OWNER_VIEWS.map(({ key, label }) => (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={view === key}
                  onClick={() => go({ view: key })}
                  className={`-mb-px shrink-0 whitespace-nowrap rounded-t-lg border-b-2 px-4 py-2.5 text-center text-sm sm:flex-1 ${
                    view === key ? "border-brand bg-brand-soft/40 font-semibold text-brand" : "border-transparent font-medium text-ink-muted hover:text-ink"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          )}

          <div className="mt-6">
            {view === "tickets" && (
              <>
                {noDeskOn && isOwner && (
                  <div className="mb-4 flex items-start gap-3 rounded-xl border border-brand/20 bg-brand-soft/40 p-4 text-sm text-ink-body">
                    <LifeBuoy className="mt-0.5 size-5 shrink-0 text-brand" aria-hidden />
                    <p>
                      Tickets aren't on for any of your websites yet.{" "}
                      <button type="button" onClick={() => go({ view: "settings" })} className="font-medium text-brand hover:underline">
                        Turn them on in Website settings
                      </button>
                      .
                    </p>
                  </div>
                )}
                <TicketList overview={overview} onOpen={(id) => go({ ticket: id })} />
              </>
            )}
            {view === "settings" && (
              <div className="space-y-4">
                {overview.websites.length === 0 && <p className="text-sm text-ink-muted">Create a website first.</p>}
                {overview.websites.map((website) => (
                  <DeskSettingsCard key={website.id} website={website} onChanged={loadOverview} />
                ))}
              </div>
            )}
            {view === "replies" && <SavedRepliesPanel replies={replies} onChange={setReplies} />}
          </div>
        </>
      )}
    </div>
  );
}
