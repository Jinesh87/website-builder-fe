import { useState } from "react";
import { errorMessage } from "../../../api/http.ts";
import type { GiftCardDetail, ShopGiftCardsApi } from "../../../api/shop-gift-cards.ts";
import CommonModal from "../../ui/AppModal.tsx";
import FormAlert from "../../ui/FormAlert.tsx";
import TextInput from "../../ui/TextInput.tsx";

const todayInIndia = () => new Date(Date.now() + 330 * 60_000).toISOString().slice(0, 10);

/** Issue a card without payment: one sold in the shop for cash, or a goodwill gesture. */
export default function GiftCardIssueDialog({
  api,
  onClose,
  onIssued,
}: {
  api: ShopGiftCardsApi;
  onClose: () => void;
  onIssued: (card: GiftCardDetail) => void;
}) {
  const [amount, setAmount] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [sendEmail, setSendEmail] = useState(true);
  const [date, setDate] = useState(todayInIndia());
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const rupees = /^\d+$/.test(amount.trim()) ? Number(amount.trim()) : 0;
  const ready = rupees >= 1 && name.trim().length > 0 && (!sendEmail || email.trim().includes("@"));

  async function issue() {
    if (!ready) return;
    setSaving(true);
    setError(null);
    try {
      const card = await api.issue({
        amountPaise: rupees * 100,
        recipientName: name.trim(),
        recipientEmail: email.trim() || null,
        message: message.trim() || null,
        sendEmail,
        sendDate: sendEmail ? date : undefined,
      });
      onIssued(card);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <CommonModal
      isOpen
      onClose={onClose}
      size="md"
      title="Issue a gift card"
      subtitle="No payment is taken. Use this for a card sold in the shop, or as a goodwill gesture."
      primaryAction={{ label: "Issue card", onPress: issue, isPending: saving, isDisabled: !ready || saving }}
      secondaryAction={{ label: "Cancel", onPress: onClose }}
    >
      <div className="space-y-4">
        <TextInput label="Amount (₹)" name="amount" value={amount} onChange={setAmount} placeholder="1000" />
        <TextInput label="Recipient's name" name="recipientName" value={name} onChange={setName} />
        <label className="flex items-center gap-2 text-sm text-ink">
          <input type="checkbox" checked={sendEmail} onChange={(event) => setSendEmail(event.target.checked)} className="size-4 accent-ink" />
          Email the card to them
        </label>
        {sendEmail ? (
          <>
            <TextInput label="Recipient's email" name="recipientEmail" type="email" value={email} onChange={setEmail} />
            <div>
              <label htmlFor="issue-date" className="mb-1 block text-sm font-medium text-ink">Send on</label>
              <input
                id="issue-date"
                type="date"
                min={todayInIndia()}
                value={date}
                onChange={(event) => setDate(event.target.value)}
                className="h-9 w-full rounded-lg border border-ed-border bg-surface px-3 text-sm text-ink"
              />
              <p className="mt-1 text-xs text-ink-muted">Today sends it now; a later date sends it at 9 am that day.</p>
            </div>
          </>
        ) : (
          <p className="rounded-lg bg-canvas px-3 py-2 text-sm text-ink-body">
            The card works straight away. You'll see its code here to write on a card or tell the customer.
          </p>
        )}
        <div>
          <label htmlFor="issue-message" className="mb-1 block text-sm font-medium text-ink">Message (optional)</label>
          <textarea
            id="issue-message"
            rows={2}
            maxLength={500}
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            className="w-full rounded-lg border border-ed-border bg-surface px-3 py-2 text-sm text-ink"
          />
        </div>
        {error && <FormAlert status="danger">{error}</FormAlert>}
      </div>
    </CommonModal>
  );
}
