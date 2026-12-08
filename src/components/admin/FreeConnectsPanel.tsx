import { useCallback, useEffect, useMemo, useState } from "react";
import { Button } from "@heroui/react";
import { Gift } from "lucide-react";
import { freeConnectsApi, type FreeConnectsGrant, type FreeConnectsStatus } from "../../api/free-connects.ts";
import { errorMessage } from "../../api/http.ts";
import { formatConnects } from "../../api/wallet.ts";
import ConfirmDialog from "../ui/ConfirmDialog.tsx";
import FormAlert from "../ui/FormAlert.tsx";
import TextInput from "../ui/TextInput.tsx";

const PRESET_DAYS = [7, 30, 90] as const;
const MAX_RUPEES = 100_000;

const STATUS: Record<FreeConnectsStatus, { label: string; className: string }> = {
  ACTIVE: { label: "Active", className: "bg-emerald-500/10 text-emerald-700" },
  USED: { label: "Used up", className: "bg-sky-500/10 text-sky-700" },
  EXPIRED: { label: "Expired", className: "bg-zinc-500/10 text-ink-muted" },
  CANCELLED: { label: "Cancelled", className: "bg-rose-500/10 text-rose-700" },
};

/** YYYY-MM-DD for today plus `days`, in the browser's time zone. */
function dateInDays(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

const showDate = (value: string | Date) =>
  new Date(value).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

type Feedback = { status: "success" | "danger"; message: string } | null;

/** Super Admin: give a company free connects in rupees, valid until a chosen day; list and cancel them. */
export default function FreeConnectsPanel({ clientId }: { clientId: string }) {
  const api = useMemo(() => freeConnectsApi(clientId), [clientId]);
  const [grants, setGrants] = useState<FreeConnectsGrant[] | null>(null);
  const [rate, setRate] = useState(3);
  const [rupees, setRupees] = useState("");
  const [validity, setValidity] = useState<number | "custom">(30);
  const [customDate, setCustomDate] = useState(dateInDays(30));
  const [note, setNote] = useState("");
  const [giving, setGiving] = useState(false);
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [cancelling, setCancelling] = useState<FreeConnectsGrant | null>(null);
  const [cancelBusy, setCancelBusy] = useState(false);

  const load = useCallback(() => {
    api
      .list()
      .then((data) => {
        setGrants(data.grants);
        setRate(data.connectsPerRupee);
      })
      .catch((err: unknown) => setFeedback({ status: "danger", message: errorMessage(err) }));
  }, [api]);

  useEffect(load, [load]);

  const amount = Number(rupees);
  const validAmount = /^\d+$/.test(rupees.trim()) && amount >= 1 && amount <= MAX_RUPEES;
  const expiresOn = validity === "custom" ? customDate : dateInDays(validity);
  const canGive = validAmount && Boolean(expiresOn) && !giving;

  async function give() {
    setGiving(true);
    setFeedback(null);
    try {
      const grant = await api.give({ rupees: amount, expiresOn, note });
      setFeedback({
        status: "success",
        message: `Gave ${formatConnects(grant.connects)} (₹${grant.amountRupees.toLocaleString("en-IN")}), valid until ${showDate(grant.expiresAt)}. The company has been notified.`,
      });
      setRupees("");
      setNote("");
      load();
    } catch (err) {
      setFeedback({ status: "danger", message: errorMessage(err) });
    } finally {
      setGiving(false);
    }
  }

  async function cancel(grant: FreeConnectsGrant) {
    setCancelBusy(true);
    try {
      await api.cancel(grant.id);
      setFeedback({ status: "success", message: "Free connects cancelled. What was left of them was removed from the balance." });
      load();
    } catch (err) {
      setFeedback({ status: "danger", message: errorMessage(err) });
    } finally {
      setCancelBusy(false);
      setCancelling(null);
    }
  }

  return (
    <section className="rounded-xl border border-line bg-surface p-6">
      <div className="flex items-center gap-2">
        <Gift className="size-5 text-emerald-600" aria-hidden />
        <h2 className="text-base font-semibold text-ink">Free connects</h2>
      </div>
      <p className="mt-1 max-w-2xl text-sm text-ink-body">
        Give this company free connects, worth an amount in rupees (₹1 = {rate} connects). They're used before the
        connects the company bought, and whatever is left is removed at the end of the expiry day.
      </p>

      <div className="mt-5 grid max-w-2xl gap-4 sm:grid-cols-2">
        <TextInput
          label="Amount (₹)"
          name="freeConnectsRupees"
          value={rupees}
          onChange={(value) => setRupees(value.replace(/[^\d]/g, ""))}
          placeholder="500"
          description={validAmount ? `= ${formatConnects(amount * rate)}` : `Whole rupees, up to ₹${MAX_RUPEES.toLocaleString("en-IN")}`}
        />
        <TextInput label="Note (optional)" name="freeConnectsNote" value={note} onChange={setNote} placeholder="Diwali offer" />
      </div>

      <div className="mt-4 max-w-2xl">
        <span className="mb-1 block text-sm font-medium text-ink">Valid for</span>
        <div className="flex flex-wrap items-center gap-2">
          {PRESET_DAYS.map((days) => (
            <Button key={days} size="sm" variant={validity === days ? "primary" : "outline"} onPress={() => setValidity(days)}>
              {days} days
            </Button>
          ))}
          <Button size="sm" variant={validity === "custom" ? "primary" : "outline"} onPress={() => setValidity("custom")}>
            Pick a date
          </Button>
          {validity === "custom" && (
            <input
              type="date"
              aria-label="Last day"
              className="h-9 rounded-lg border border-line bg-surface px-2.5 text-sm text-ink"
              min={dateInDays(0)}
              max={dateInDays(730)}
              value={customDate}
              onChange={(event) => setCustomDate(event.target.value)}
            />
          )}
        </div>
        {expiresOn && <p className="mt-1.5 text-xs text-ink-muted">Can be used until the end of {showDate(`${expiresOn}T12:00:00`)}.</p>}
      </div>

      <div className="mt-5">
        <Button isPending={giving} isDisabled={!canGive} onPress={() => void give()}>
          Give free connects
        </Button>
      </div>

      {feedback && (
        <div className="mt-4 max-w-2xl">
          <FormAlert status={feedback.status}>{feedback.message}</FormAlert>
        </div>
      )}

      {grants && grants.length > 0 && (
        <div className="mt-6 overflow-x-auto rounded-lg border border-line">
          <table className="w-full text-sm">
            <thead className="bg-canvas text-left text-xs text-ink-muted">
              <tr>
                <th className="px-4 py-2 font-medium">Given</th>
                <th className="px-4 py-2 font-medium">Amount</th>
                <th className="px-4 py-2 font-medium">Left</th>
                <th className="px-4 py-2 font-medium">Expires</th>
                <th className="px-4 py-2 font-medium">Status</th>
                <th className="px-4 py-2" />
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {grants.map((grant) => (
                <tr key={grant.id}>
                  <td className="px-4 py-2.5 text-ink-body">
                    {showDate(grant.createdAt)}
                    {grant.note && <span className="block text-xs text-ink-muted">{grant.note}</span>}
                  </td>
                  <td className="px-4 py-2.5 text-ink">
                    ₹{grant.amountRupees.toLocaleString("en-IN")}
                    <span className="block text-xs text-ink-muted">{formatConnects(grant.connects)}</span>
                  </td>
                  <td className="px-4 py-2.5 text-ink">{grant.status === "ACTIVE" ? formatConnects(grant.remaining) : "—"}</td>
                  <td className="px-4 py-2.5 text-ink-body">{showDate(grant.expiresAt)}</td>
                  <td className="px-4 py-2.5">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS[grant.status].className}`}>
                      {STATUS[grant.status].label}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    {grant.status === "ACTIVE" && (
                      <Button size="sm" variant="ghost" onPress={() => setCancelling(grant)}>
                        Cancel
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        isOpen={cancelling !== null}
        title="Cancel these free connects?"
        tone="danger"
        confirmLabel="Cancel free connects"
        cancelLabel="Keep them"
        isPending={cancelBusy}
        onConfirm={() => cancelling && cancel(cancelling)}
        onCancel={() => setCancelling(null)}
      >
        {cancelling &&
          `The ${formatConnects(cancelling.remaining)} still left will be removed from the company's balance. Connects they bought aren't affected.`}
      </ConfirmDialog>
    </section>
  );
}
