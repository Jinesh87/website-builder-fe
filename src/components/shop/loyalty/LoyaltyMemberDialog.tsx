import { useCallback, useEffect, useState } from "react";
import { Spinner } from "@heroui/react";
import { errorMessage } from "../../../api/http.ts";
import { ENTRY_LABEL, formatPoints, type LoyaltyEntry, type LoyaltyMember, type ShopLoyaltyApi } from "../../../api/shop-loyalty.ts";
import CommonModal from "../../ui/AppModal.tsx";
import FormAlert from "../../ui/FormAlert.tsx";
import TextInput from "../../ui/TextInput.tsx";

const day = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

function entryText(entry: LoyaltyEntry): string {
  const parts = [entry.note || ENTRY_LABEL[entry.kind]];
  if (entry.points > 0 && entry.expiresAt && entry.remaining > 0) parts.push(`${formatPoints(entry.remaining)} left, expire ${day(entry.expiresAt)}`);
  return parts.join(" · ");
}

/** One customer's points: balance, add or remove points by hand, and their history. */
export default function LoyaltyMemberDialog({
  api,
  member,
  onClose,
  onChanged,
}: {
  api: ShopLoyaltyApi;
  member: LoyaltyMember;
  onClose: () => void;
  onChanged: () => void;
}) {
  const [data, setData] = useState<{ balance: number; entries: LoyaltyEntry[] } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<"add" | "remove">("add");
  const [points, setPoints] = useState("");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    api
      .history(member.customerId)
      .then(setData)
      .catch((err: unknown) => setError(errorMessage(err)));
  }, [api, member.customerId]);

  useEffect(load, [load]);

  const amount = /^\d+$/.test(points.trim()) ? Number(points.trim()) : 0;
  const ready = amount > 0 && note.trim().length >= 2;

  async function adjust() {
    if (!ready) return;
    setSaving(true);
    setError(null);
    try {
      await api.adjust(member.customerId, { points: mode === "add" ? amount : -amount, note: note.trim() });
      setPoints("");
      setNote("");
      load();
      onChanged();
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
      title={member.fullName || member.email}
      subtitle={member.email}
      primaryAction={{
        label: mode === "add" ? "Add points" : "Remove points",
        onPress: adjust,
        isPending: saving,
        isDisabled: !ready || saving,
      }}
      secondaryAction={{ label: "Close", onPress: onClose }}
    >
      <div className="space-y-5">
        <div className="rounded-lg bg-canvas px-4 py-3">
          <p className="text-xs text-ink-muted">Balance</p>
          <p className="text-2xl font-semibold text-ink">{data ? `${formatPoints(data.balance)} points` : "…"}</p>
        </div>

        <fieldset className="space-y-3">
          <legend className="text-sm font-semibold text-ink">Add or remove points</legend>
          <div className="flex gap-2">
            {(["add", "remove"] as const).map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={mode === option}
                onClick={() => setMode(option)}
                className={`rounded-lg border px-3 py-1.5 text-sm ${mode === option ? "border-ink bg-ink text-white" : "border-line text-ink hover:border-ink-muted"}`}
              >
                {option === "add" ? "Add" : "Remove"}
              </button>
            ))}
          </div>
          <div className="grid gap-3 sm:grid-cols-[8rem_minmax(0,1fr)]">
            <TextInput label="Points" name="points" value={points} onChange={setPoints} placeholder="100" />
            <TextInput label="Note" name="note" value={note} onChange={setNote} placeholder="e.g. Diwali bonus" description="The customer sees this in their history." />
          </div>
        </fieldset>

        {error && <FormAlert status="danger">{error}</FormAlert>}

        <div>
          <h3 className="text-sm font-semibold text-ink">History</h3>
          {!data && !error && (
            <div className="grid place-items-center py-6">
              <Spinner size="sm" />
            </div>
          )}
          {data && data.entries.length === 0 && <p className="py-4 text-sm text-ink-muted">No points yet.</p>}
          {data && data.entries.length > 0 && (
            <ul className="mt-2 max-h-72 divide-y divide-line overflow-y-auto rounded-lg border border-line">
              {data.entries.map((entry) => (
                <li key={entry.id} className="flex items-start justify-between gap-3 px-3 py-2">
                  <div className="min-w-0">
                    <p className="text-sm text-ink">{entryText(entry)}</p>
                    <p className="text-xs text-ink-muted">
                      {ENTRY_LABEL[entry.kind]} · {day(entry.createdAt)}
                    </p>
                  </div>
                  <span className={`shrink-0 text-sm font-semibold tabular-nums ${entry.points > 0 ? "text-emerald-700" : "text-ink-muted"}`}>
                    {entry.points > 0 ? "+" : "−"}
                    {formatPoints(Math.abs(entry.points))}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </CommonModal>
  );
}
