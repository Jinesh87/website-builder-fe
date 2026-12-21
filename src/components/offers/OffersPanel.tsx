import { useCallback, useEffect, useState } from "react";
import { Button, Chip, Spinner } from "@heroui/react";
import { Megaphone, PanelBottom, Plus, SquareStack, Tag } from "lucide-react";
import { errorMessage } from "../../api/http.ts";
import { offersApi, type Offer, type OfferStatus } from "../../api/offers.ts";
import ConfirmDialog from "../ui/ConfirmDialog.tsx";
import FormAlert from "../ui/FormAlert.tsx";
import RowActionsMenu from "../ui/RowActionsMenu.tsx";
import OfferFormModal from "./OfferFormModal.tsx";
import { formatWhen, fromNow } from "./offer-dates.ts";

const STATUS: Record<OfferStatus, { label: string; color: "success" | "accent" | "warning" | "default" }> = {
  live: { label: "Live now", color: "success" },
  scheduled: { label: "Scheduled", color: "accent" },
  paused: { label: "Paused", color: "warning" },
  ended: { label: "Ended", color: "default" },
};

type Action = "edit" | "pause" | "resume" | "delete";

function timing(offer: Offer): string {
  if (offer.status === "scheduled") return `Starts ${fromNow(offer.startsAt)}`;
  if (offer.status === "live") return `Ends ${fromNow(offer.endsAt)}`;
  if (offer.status === "paused") return offer.startsAt > new Date().toISOString() ? `Would start ${fromNow(offer.startsAt)}` : `Would end ${fromNow(offer.endsAt)}`;
  return "Taken down automatically";
}

type Props = { websiteId: string; clientId: string; shopOn: boolean };

/** "20% off · 3 products" for an offer that discounts the shop. */
function discountText(offer: Offer): string {
  const scope =
    offer.appliesTo === "categories"
      ? `${offer.categoryIds.length} ${offer.categoryIds.length === 1 ? "category" : "categories"}`
      : offer.appliesTo === "products"
        ? `${offer.productIds.length} ${offer.productIds.length === 1 ? "product" : "products"}`
        : "all products";
  return `${offer.discountPercent}% off ${scope}`;
}

/** The website's offers: each goes live at its start time and comes down by itself at its end time. */
export default function OffersPanel({ websiteId, clientId, shopOn }: Props) {
  const [offers, setOffers] = useState<Offer[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<Offer | "new" | null>(null);
  const [removing, setRemoving] = useState<Offer | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(() => {
    offersApi(websiteId)
      .list()
      .then(setOffers)
      .catch((err: unknown) => setError(errorMessage(err)));
  }, [websiteId]);

  useEffect(load, [load]);

  const onAction = async (offer: Offer, action: Action) => {
    if (action === "edit") return setEditing(offer);
    if (action === "delete") return setRemoving(offer);
    setBusyId(offer.id);
    setError(null);
    try {
      await offersApi(websiteId).setPaused(offer.id, action === "pause");
      setNotice(action === "pause" ? `"${offer.title}" is paused.` : `"${offer.title}" is on again.`);
      load();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  const remove = async () => {
    if (!removing) return;
    try {
      await offersApi(websiteId).remove(removing.id);
      setNotice(`"${removing.title}" is deleted.`);
      setRemoving(null);
      load();
    } catch (err) {
      setError(errorMessage(err));
      setRemoving(null);
    }
  };

  return (
    <section className="rounded-xl border border-line bg-surface p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-ink">Offers</h2>
          <p className="mt-1 text-sm text-ink-muted">Set a start and end time. The offer goes live on your website by itself and comes down when it ends.</p>
        </div>
        <Button variant="primary" onPress={() => setEditing("new")}>
          <Plus className="size-4" aria-hidden /> Add offer
        </Button>
      </div>

      <div className="mt-4 space-y-3">
        {error && <FormAlert status="danger">{error}</FormAlert>}
        {notice && <FormAlert status="success">{notice}</FormAlert>}
      </div>

      {offers === null && !error ? (
        <div className="flex justify-center py-12">
          <Spinner aria-label="Loading offers" />
        </div>
      ) : offers && offers.length === 0 ? (
        <div className="mt-6 flex flex-col items-center rounded-xl border border-dashed border-line px-6 py-12 text-center">
          <Megaphone className="size-8 text-ink-muted" aria-hidden />
          <p className="mt-3 font-medium text-ink">No offers yet</p>
          <p className="mt-1 max-w-md text-sm text-ink-muted">Add a sale, festival offer or announcement. Choose a banner or a popup, make it match your brand, and pick when it starts and ends.</p>
        </div>
      ) : (
        <ul className="mt-5 divide-y divide-line rounded-xl border border-line">
          {offers?.map((offer) => {
            const status = STATUS[offer.status];
            const DisplayIcon = offer.display === "popup" ? SquareStack : PanelBottom;
            return (
              <li key={offer.id} className={`flex flex-wrap items-center gap-4 p-4 ${offer.status === "ended" ? "opacity-70" : ""}`}>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-ink">{offer.title}</span>
                    <Chip size="sm" color={status.color}>
                      {status.label}
                    </Chip>
                  </div>
                  {offer.message && <p className="mt-0.5 line-clamp-1 text-sm text-ink-muted">{offer.message}</p>}
                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-muted">
                    <span className="inline-flex items-center gap-1">
                      <DisplayIcon className="size-3.5" aria-hidden /> {offer.display === "popup" ? "Popup" : "Banner"}
                    </span>
                    <span>
                      {formatWhen(offer.startsAt)} → {formatWhen(offer.endsAt)}
                    </span>
                    {offer.discountPercent ? (
                      <span className="inline-flex items-center gap-1 font-medium text-ink">
                        <Tag className="size-3.5" aria-hidden /> {discountText(offer)}
                      </span>
                    ) : null}
                    <span className="font-medium text-ink">{timing(offer)}</span>
                  </div>
                </div>
                <RowActionsMenu<Action>
                  ariaLabel={`Actions for ${offer.title}`}
                  busy={busyId === offer.id}
                  items={[
                    { id: "edit", label: offer.status === "ended" ? "Edit or run again" : "Edit" },
                    ...(offer.status === "ended" ? [] : offer.paused ? [{ id: "resume" as const, label: "Turn on" }] : [{ id: "pause" as const, label: "Pause" }]),
                    { id: "delete", label: "Delete", danger: true },
                  ]}
                  onAction={(action) => void onAction(offer, action)}
                />
              </li>
            );
          })}
        </ul>
      )}

      {editing && (
        <OfferFormModal
          websiteId={websiteId}
          clientId={clientId}
          shopOn={shopOn}
          offer={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={(saved) => {
            setNotice(editing === "new" ? `"${saved.title}" is added.` : `"${saved.title}" is saved.`);
            setEditing(null);
            load();
          }}
        />
      )}
      <ConfirmDialog
        isOpen={Boolean(removing)}
        title="Delete this offer?"
        confirmLabel="Delete"
        tone="danger"
        onConfirm={remove}
        onCancel={() => setRemoving(null)}
      >
        <p className="text-sm text-ink-muted">"{removing?.title}" is removed from your website and from this list. This can't be undone.</p>
      </ConfirmDialog>
    </section>
  );
}
