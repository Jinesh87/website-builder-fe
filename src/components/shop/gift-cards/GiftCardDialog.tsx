import { useCallback, useEffect, useState } from "react";
import { Button, Spinner } from "@heroui/react";
import { errorMessage } from "../../../api/http.ts";
import { GIFT_ENTRY_LABEL, GIFT_STATUS_TONE, type GiftCardDetail, type ShopGiftCardsApi } from "../../../api/shop-gift-cards.ts";
import CommonModal from "../../ui/AppModal.tsx";
import FormAlert from "../../ui/FormAlert.tsx";
import TextInput from "../../ui/TextInput.tsx";
import { formatInr } from "../shop-format.ts";

const day = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—");
const isoDay = (iso: string | null) => (iso ? new Date(new Date(iso).getTime() + 330 * 60_000).toISOString().slice(0, 10) : "");

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4 py-1.5 text-sm">
      <span className="text-ink-muted">{label}</span>
      <span className="text-right text-ink">{children}</span>
    </div>
  );
}

/** One gift card for the owner: who it's for, its balance and history; resend, fix the email, extend or disable. */
export default function GiftCardDialog({
  api,
  cardId,
  onClose,
  onChanged,
}: {
  api: ShopGiftCardsApi;
  cardId: string;
  onClose: () => void;
  onChanged: () => void;
}) {
  const [card, setCard] = useState<GiftCardDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [expiry, setExpiry] = useState("");

  const load = useCallback(() => {
    api
      .detail(cardId)
      .then((next) => {
        setCard(next);
        setEmail(next.recipientEmail ?? "");
        setExpiry(isoDay(next.expiresAt));
      })
      .catch((err: unknown) => setError(errorMessage(err)));
  }, [api, cardId]);

  useEffect(load, [load]);

  async function run(label: string, action: () => Promise<GiftCardDetail>, done: string) {
    setBusy(label);
    setError(null);
    setNotice(null);
    try {
      const next = await action();
      setCard(next);
      setEmail(next.recipientEmail ?? "");
      setExpiry(isoDay(next.expiresAt));
      setNotice(done);
      onChanged();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(null);
    }
  }

  const emailChanged = card && email.trim().toLowerCase() !== (card.recipientEmail ?? "");
  const expiryChanged = card && expiry !== isoDay(card.expiresAt);
  const active = card && card.status !== "disabled";

  return (
    <CommonModal
      isOpen
      onClose={onClose}
      size="md"
      title={card ? `${formatInr(card.initialPaise)} gift card` : "Gift card"}
      subtitle={card?.code}
      secondaryAction={{ label: "Close", onPress: onClose }}
    >
      {!card && !error && (
        <div className="grid place-items-center py-10">
          <Spinner size="sm" />
        </div>
      )}
      {card && (
        <div className="space-y-5">
          <div className="flex items-center justify-between rounded-lg bg-canvas px-4 py-3">
            <div>
              <p className="text-xs text-ink-muted">Balance</p>
              <p className="text-2xl font-semibold text-ink">{formatInr(card.balancePaise)}</p>
            </div>
            <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${GIFT_STATUS_TONE[card.status]}`}>{card.statusText}</span>
          </div>

          <div className="divide-y divide-line">
            <Row label="For">
              {card.recipientName}
              {card.recipientEmail ? ` · ${card.recipientEmail}` : ""}
            </Row>
            <Row label="From">{card.source === "manual" ? "Issued by the shop" : `${card.buyerName ?? ""}${card.buyerEmail ? ` · ${card.buyerEmail}` : ""}`}</Row>
            {card.message && <Row label="Message">“{card.message}”</Row>}
            <Row label={card.status === "scheduled" ? "Sends on" : "Sent"}>{card.status === "scheduled" ? day(card.sendAt) : day(card.sentAt)}</Row>
            <Row label="Expires">{card.expiresAt ? day(card.expiresAt) : card.status === "scheduled" ? "Set when it's sent" : "Never"}</Row>
            {card.deliveryError && <Row label="Email problem">{card.deliveryError}</Row>}
          </div>

          {error && <FormAlert status="danger">{error}</FormAlert>}
          {notice && <FormAlert status="success">{notice}</FormAlert>}

          {active && (
            <div className="space-y-3 rounded-lg border border-line p-4">
              <div className="grid items-end gap-2 sm:grid-cols-[minmax(0,1fr)_auto]">
                <TextInput label="Recipient's email" name="recipientEmail" type="email" value={email} onChange={setEmail} />
                <Button
                  size="sm"
                  variant="outline"
                  isDisabled={!emailChanged || busy !== null}
                  isPending={busy === "email"}
                  onPress={() => void run("email", () => api.update(card.id, { recipientEmail: email.trim() || null }), "Email address saved.")}
                >
                  Save email
                </Button>
              </div>
              {card.recipientEmail && (
                <Button
                  size="sm"
                  variant="outline"
                  isDisabled={busy !== null || Boolean(emailChanged)}
                  isPending={busy === "send"}
                  onPress={() =>
                    void run("send", () => api.resend(card.id), card.status === "scheduled" ? "Sent now." : "Sent again.")
                  }
                >
                  {card.status === "scheduled" ? "Send now" : "Resend email"}
                </Button>
              )}
              {card.status !== "scheduled" && (
                <div className="grid items-end gap-2 sm:grid-cols-[minmax(0,1fr)_auto_auto]">
                  <div>
                    <label htmlFor="gift-expiry" className="mb-1 block text-sm font-medium text-ink">Expires on</label>
                    <input
                      id="gift-expiry"
                      type="date"
                      value={expiry}
                      onChange={(event) => setExpiry(event.target.value)}
                      className="h-9 w-full rounded-lg border border-ed-border bg-surface px-3 text-sm text-ink"
                    />
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    isDisabled={!expiryChanged || !expiry || busy !== null}
                    isPending={busy === "expiry"}
                    onPress={() => void run("expiry", () => api.update(card.id, { expiresOn: expiry }), "Expiry date saved.")}
                  >
                    Save date
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    isDisabled={!card.expiresAt || busy !== null}
                    isPending={busy === "never"}
                    onPress={() => void run("never", () => api.update(card.id, { expiresOn: null }), "The card no longer expires.")}
                  >
                    Never expire
                  </Button>
                </div>
              )}
            </div>
          )}

          <div className="flex justify-end">
            <Button
              size="sm"
              variant={active ? "danger-soft" : "outline"}
              isDisabled={busy !== null}
              isPending={busy === "disable"}
              onPress={() =>
                void run(
                  "disable",
                  () => api.update(card.id, { disabled: Boolean(active) }),
                  active ? "Card disabled. It can't be used until you turn it back on." : "Card turned back on.",
                )
              }
            >
              {active ? "Disable card" : "Turn card back on"}
            </Button>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-ink">History</h3>
            {card.entries.length === 0 ? (
              <p className="py-4 text-sm text-ink-muted">Nothing yet. The card's value is added once it's paid.</p>
            ) : (
              <ul className="mt-2 max-h-64 divide-y divide-line overflow-y-auto rounded-lg border border-line">
                {card.entries.map((entry) => (
                  <li key={entry.id} className="flex items-start justify-between gap-3 px-3 py-2">
                    <div className="min-w-0">
                      <p className="text-sm text-ink">{entry.note || GIFT_ENTRY_LABEL[entry.kind]}</p>
                      <p className="text-xs text-ink-muted">
                        {GIFT_ENTRY_LABEL[entry.kind]} · {day(entry.createdAt)} · {formatInr(entry.balancePaise)} left
                      </p>
                    </div>
                    <span className={`shrink-0 text-sm font-semibold tabular-nums ${entry.amountPaise > 0 ? "text-emerald-700" : "text-ink-muted"}`}>
                      {entry.amountPaise > 0 ? "+" : "−"}
                      {formatInr(Math.abs(entry.amountPaise))}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </CommonModal>
  );
}
