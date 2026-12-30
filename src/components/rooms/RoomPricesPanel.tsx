import { useEffect, useState } from "react";
import { Button, Spinner } from "@heroui/react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { errorMessage } from "../../api/http.ts";
import { rupees, type RoomsApi, type RoomType } from "../../api/rooms.ts";
import { EXTRA_UNIT_LABEL, type RoomExtra, type RoomOfferRule, type RoomPricing, type RoomRate } from "../../api/rooms-pricing.ts";
import FormAlert from "../ui/FormAlert.tsx";
import RoomExtraDialog from "./RoomExtraDialog.tsx";
import RoomOfferDialog from "./RoomOfferDialog.tsx";
import RoomRateDialog from "./RoomRateDialog.tsx";
import { shortDay, typesText, WEEKDAYS } from "./RoomPricingParts.tsx";

type Open = { kind: "rate"; item: RoomRate | null } | { kind: "offer"; item: RoomOfferRule | null } | { kind: "extra"; item: RoomExtra | null };

function Section({ title, hint, onAdd, addLabel, empty, children }: { title: string; hint: string; onAdd: () => void; addLabel: string; empty: boolean; children: React.ReactNode }) {
  return (
    <section className="space-y-2">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h3 className="text-base font-semibold text-ink">{title}</h3>
          <p className="text-sm text-ink-muted">{hint}</p>
        </div>
        <Button size="sm" onPress={onAdd}>
          <Plus className="size-4" aria-hidden /> {addLabel}
        </Button>
      </div>
      {empty ? <p className="rounded-xl border border-dashed border-line p-4 text-center text-sm text-ink-muted">None yet.</p> : <ul className="divide-y divide-line rounded-xl border border-line bg-surface">{children}</ul>}
    </section>
  );
}

function Item({ title, lines, off, onEdit, onRemove, busy }: { title: string; lines: string[]; off: boolean; onEdit: () => void; onRemove: () => void; busy: boolean }) {
  return (
    <li className="flex items-start justify-between gap-3 px-4 py-3">
      <div className="min-w-0 text-sm">
        <p className="font-medium text-ink">
          {title}
          {off && <span className="ml-2 rounded bg-gray-100 px-1.5 py-0.5 text-xs font-normal text-ink-muted">Not in use</span>}
        </p>
        {lines.filter(Boolean).map((line) => (
          <p key={line} className="text-ink-muted">
            {line}
          </p>
        ))}
      </div>
      <div className="flex shrink-0 gap-1">
        <Button isIconOnly size="sm" variant="ghost" aria-label={`Edit ${title}`} onPress={onEdit}>
          <Pencil className="size-4" aria-hidden />
        </Button>
        <Button isIconOnly size="sm" variant="ghost" aria-label={`Remove ${title}`} onPress={onRemove} isDisabled={busy}>
          <Trash2 className="size-4" aria-hidden />
        </Button>
      </div>
    </li>
  );
}

const range = (from: string, to: string) => (from === to ? shortDay(from) : `${shortDay(from)} → ${shortDay(to)}`);

/** Prices & offers tab: date and season prices, offers (discounts) and extra charges. */
export default function RoomPricesPanel({ api, rooms }: { api: RoomsApi; rooms: RoomType[] }) {
  const [pricing, setPricing] = useState<RoomPricing | null>(null);
  const [open, setOpen] = useState<Open | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    api.pricing().then(setPricing).catch((err: unknown) => setError(errorMessage(err)));
  }, [api]);

  async function remove(id: string, action: () => Promise<RoomPricing>, name: string) {
    if (!window.confirm(`Remove ${name}? Bookings already made keep their price.`)) return;
    setBusy(id);
    setError(null);
    try {
      setPricing(await action());
      setNotice(`${name} removed.`);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(null);
    }
  }

  async function saved(action: Promise<RoomPricing>, message: string) {
    setPricing(await action);
    setOpen(null);
    setNotice(message);
  }

  if (error && !pricing) return <FormAlert status="danger">{error}</FormAlert>;
  if (!pricing) return <Spinner />;

  return (
    <div className="space-y-8">
      {error && <FormAlert status="danger">{error}</FormAlert>}
      {notice && <FormAlert status="success">{notice}</FormAlert>}

      <Section
        title="Date prices"
        hint="Charge more (or less) on chosen nights: seasons, festivals, weekends. Other nights use the room type's own price."
        onAdd={() => setOpen({ kind: "rate", item: null })}
        addLabel="Add date price"
        empty={!pricing.rates.length}
      >
        {pricing.rates.map((rate) => (
          <Item
            key={rate.id}
            title={rate.name}
            off={!rate.active}
            busy={busy !== null}
            lines={[
              `${range(rate.from, rate.to)}${rate.weekdays.length ? ` · ${rate.weekdays.map((day) => WEEKDAYS[day]).join(", ")} only` : ""}`,
              `${rupees(rate.singlePaise)} single · ${rupees(rate.doublePaise)} double, per night · ${typesText(rate.roomTypeIds, rooms)}`,
            ]}
            onEdit={() => setOpen({ kind: "rate", item: rate })}
            onRemove={() => remove(rate.id, () => api.removeRate(rate.id), rate.name)}
          />
        ))}
      </Section>

      <Section
        title="Offers"
        hint="Discounts on the room charges, by themselves or with a code. Each booking gets the best one for the guest."
        onAdd={() => setOpen({ kind: "offer", item: null })}
        addLabel="Add offer"
        empty={!pricing.promotions.length}
      >
        {pricing.promotions.map((offer) => (
          <Item
            key={offer.id}
            title={offer.name}
            off={!offer.active}
            busy={busy !== null}
            lines={[
              `${offer.kind === "PERCENT" ? `${offer.value / 100}% off` : `${rupees(offer.value)} off`} · ${offer.code ? `code ${offer.code}` : "applied by itself"}${offer.minNights > 1 ? ` · ${offer.minNights}+ nights` : ""}`,
              [
                typesText(offer.roomTypeIds, rooms),
                offer.stayFrom || offer.stayTo ? `check-in ${offer.stayFrom ? shortDay(offer.stayFrom) : "any time"} → ${offer.stayTo ? shortDay(offer.stayTo) : "any time"}` : "",
                `used ${offer.used}${offer.maxUses ? ` of ${offer.maxUses}` : ""}`,
              ]
                .filter(Boolean)
                .join(" · "),
            ]}
            onEdit={() => setOpen({ kind: "offer", item: offer })}
            onRemove={() => remove(offer.id, () => api.removeOffer(offer.id), offer.name)}
          />
        ))}
      </Section>

      <Section
        title="Extra charges"
        hint="Added on top of the rooms: guests tick the optional ones when they book; the others are always added."
        onAdd={() => setOpen({ kind: "extra", item: null })}
        addLabel="Add charge"
        empty={!pricing.extras.length}
      >
        {pricing.extras.map((extra) => (
          <Item
            key={extra.id}
            title={extra.name}
            off={!extra.active}
            busy={busy !== null}
            lines={[`${rupees(extra.pricePaise)} ${EXTRA_UNIT_LABEL[extra.per]} · ${extra.optional ? "guest chooses" : "always added"}`, extra.description ?? ""]}
            onEdit={() => setOpen({ kind: "extra", item: extra })}
            onRemove={() => remove(extra.id, () => api.removeExtra(extra.id), extra.name)}
          />
        ))}
      </Section>

      <p className="text-xs text-ink-muted">Tax is worked out on rooms + extras − offer. Changes apply to new bookings and to bookings whose dates or rooms are edited.</p>

      {open?.kind === "rate" && (
        <RoomRateDialog rate={open.item} rooms={rooms} onClose={() => setOpen(null)} onSave={(input) => saved(api.saveRate(open.item?.id ?? null, input), "Date price saved.")} />
      )}
      {open?.kind === "offer" && (
        <RoomOfferDialog offer={open.item} rooms={rooms} onClose={() => setOpen(null)} onSave={(input) => saved(api.saveOffer(open.item?.id ?? null, input), "Offer saved.")} />
      )}
      {open?.kind === "extra" && <RoomExtraDialog extra={open.item} onClose={() => setOpen(null)} onSave={(input) => saved(api.saveExtra(open.item?.id ?? null, input), "Extra charge saved.")} />}
    </div>
  );
}
