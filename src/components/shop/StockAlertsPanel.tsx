import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Spinner } from "@heroui/react";
import { BellRing, Trash2 } from "lucide-react";
import { errorMessage } from "../../api/http.ts";
import {
  stockAlertsApi,
  type StockAlert,
  type StockAlertsOverview,
} from "../../api/stock-alerts.ts";
import ConfirmDialog from "../ui/ConfirmDialog.tsx";
import FormAlert from "../ui/FormAlert.tsx";
import StockAlertEmailCard from "./StockAlertEmailCard.tsx";

function formatWhen(iso: string): string {
  return new Date(iso).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

/** "Default" / "Standard" is the name of a product without options; say nothing then. */
function optionText(name: string): string {
  return /^(default|standard)$/i.test(name.trim()) ? "" : name;
}

/** Sub tabs, kept in the address as ?view= so a reload stays on the same one. */
const VIEWS = [
  { key: "signups", label: "Sign-ups" },
  { key: "email", label: "Email templates" },
] as const;
type View = (typeof VIEWS)[number]["key"];

const STATUS: Record<
  StockAlert["status"],
  { label: string; className: string }
> = {
  waiting: { label: "Waiting", className: "bg-amber-50 text-amber-700" },
  sent: { label: "Emailed", className: "bg-emerald-50 text-emerald-700" },
  failed: { label: "Email failed", className: "bg-red-50 text-danger" },
};

/**
 * Shop → Stock alerts: shoppers who tapped "Notify me when it's back" on an out-of-stock item. When the item
 * has stock again they get one email within a minute; this page shows what people want and who was told.
 */
export default function StockAlertsPanel({ websiteId }: { websiteId: string }) {
  const api = useMemo(() => stockAlertsApi(websiteId), [websiteId]);
  const [data, setData] = useState<StockAlertsOverview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [removing, setRemoving] = useState<StockAlert | null>(null);
  const [busy, setBusy] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const view: View = searchParams.get("view") === "email" ? "email" : "signups";

  function openView(next: View) {
    setSearchParams(
      (current) => {
        const params = new URLSearchParams(current);
        if (next === "signups") params.delete("view");
        else params.set("view", next);
        return params;
      },
      { replace: true },
    );
  }

  const load = useCallback(() => {
    setError(null);
    api
      .overview()
      .then(setData)
      .catch((err: unknown) => setError(errorMessage(err)));
  }, [api]);

  useEffect(load, [load]);

  async function remove() {
    if (!removing) return;
    setBusy(true);
    try {
      await api.remove(removing.id);
      setRemoving(null);
      load();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div
        role="tablist"
        aria-label="Stock alerts"
        className="flex items-center gap-1 overflow-x-auto border-b border-line pb-px"
      >
        {VIEWS.map(({ key, label }) => {
          const active = view === key;
          return (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => openView(key)}
              className={`-mb-px flex shrink-0 items-center gap-2 rounded-t-lg border-b-2 px-4 py-2.5 text-sm whitespace-nowrap ${
                active
                  ? "border-primary bg-surface font-semibold text-ink"
                  : "border-transparent font-medium text-ink-muted hover:text-ink"
              }`}
            >
              {label}
              {key === "signups" && data && data.totals.waiting > 0 && (
                <span className="rounded-full bg-amber-50 px-2 py-0.5 text-xs text-amber-700">
                  {data.totals.waiting} waiting
                </span>
              )}
            </button>
          );
        })}
      </div>

      {view === "email" ? (
        <StockAlertEmailCard api={api} />
      ) : (
        <>
          <section className="rounded-xl border border-line bg-surface p-6">
            <div className="flex items-start gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-brand/10 text-brand">
                <BellRing className="size-5" aria-hidden />
              </span>
              <div className="max-w-2xl">
                <h2 className="text-base font-semibold text-ink">
                  Back-in-stock alerts
                </h2>
                <p className="mt-1 text-sm text-ink-body">
                  When something is out of stock, shoppers can tap “Notify me
                  when it’s back” and leave their email. As soon as you add
                  stock, each of them gets one email with a Buy now link. The
                  list below also shows what’s worth restocking.
                </p>
              </div>
            </div>
            {data && (
              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                <Stat label="Waiting" value={data.totals.waiting} />
                <Stat label="Emailed" value={data.totals.sent} />
                <Stat label="Email failed" value={data.totals.failed} />
              </div>
            )}
          </section>

          {error && <FormAlert status="danger">{error}</FormAlert>}
          {!data && !error && (
            <div className="grid place-items-center py-12">
              <Spinner size="sm" />
            </div>
          )}

          {data && (
            <section className="rounded-xl border border-line bg-surface">
              <div className="border-b border-line px-5 py-4">
                <h3 className="text-sm font-semibold text-ink">
                  What people are waiting for
                </h3>
                <p className="mt-0.5 text-xs text-ink-muted">
                  Most wanted first. Add stock in Inventory and the emails go
                  out on their own.
                </p>
              </div>
              {data.groups.length === 0 ? (
                <p className="px-5 py-10 text-center text-sm text-ink-muted">
                  No one has asked yet. The button shows on out-of-stock items
                  on your website.
                </p>
              ) : (
                <ul className="divide-y divide-line">
                  {data.groups.map((group) => (
                    <li
                      key={`${group.productId}|${group.variantName}`}
                      className="grid gap-1 px-5 py-3 sm:grid-cols-[minmax(0,1fr)_8rem_7rem_7rem] sm:items-center sm:gap-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-ink">
                          {group.productName}
                          {optionText(group.variantName) && (
                            <span className="font-normal text-ink-muted">
                              {" "}
                              · {group.variantName}
                            </span>
                          )}
                        </p>
                        <p className="text-xs text-ink-muted">
                          Last asked {formatWhen(group.lastSignupAt)}
                        </p>
                      </div>
                      <p
                        className={`text-sm ${group.stock === null ? "text-ink-muted" : group.stock > 0 ? "text-emerald-700" : "text-danger"}`}
                      >
                        {group.stock === null
                          ? "Option removed"
                          : group.stock > 0
                            ? `${group.stock} in stock`
                            : "Out of stock"}
                      </p>
                      <p className="text-sm font-semibold text-ink">
                        {group.waiting} waiting
                      </p>
                      <p className="text-sm text-ink-muted">
                        {group.sent} emailed
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}

          {data && data.recent.length > 0 && (
            <section className="rounded-xl border border-line bg-surface">
              <div className="border-b border-line px-5 py-4">
                <h3 className="text-sm font-semibold text-ink">
                  Latest sign-ups
                </h3>
                <p className="mt-0.5 text-xs text-ink-muted">
                  Each person gets one email. Remove someone to stop their
                  email.
                </p>
              </div>
              <ul className="divide-y divide-line">
                {data.recent.map((alert) => (
                  <li
                    key={alert.id}
                    className="grid gap-1 px-5 py-3 sm:grid-cols-[11rem_minmax(0,1fr)_8rem_2.5rem] sm:items-center sm:gap-3"
                  >
                    <p className="text-xs text-ink-muted">
                      {formatWhen(alert.createdAt)}
                    </p>
                    <div className="min-w-0">
                      <p className="truncate text-sm text-ink">{alert.email}</p>
                      <p className="truncate text-xs text-ink-muted">
                        {alert.productName}
                        {optionText(alert.variantName) &&
                          ` · ${alert.variantName}`}
                      </p>
                      {alert.status === "failed" && alert.error && (
                        <p className="truncate text-xs text-danger">
                          {alert.error}
                        </p>
                      )}
                    </div>
                    <span
                      className={`w-fit rounded-full px-2 py-0.5 text-xs font-medium ${STATUS[alert.status].className}`}
                    >
                      {STATUS[alert.status].label}
                      {alert.sentAt && alert.status === "sent"
                        ? ` ${formatWhen(alert.sentAt)}`
                        : ""}
                    </span>
                    <button
                      type="button"
                      onClick={() => setRemoving(alert)}
                      className="grid size-8 place-items-center rounded-lg text-ink-muted hover:bg-danger/10 hover:text-danger"
                      aria-label={`Remove ${alert.email}`}
                    >
                      <Trash2 className="size-4" aria-hidden />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}

      <ConfirmDialog
        isOpen={removing !== null}
        title="Remove this sign-up?"
        confirmLabel="Remove"
        tone="danger"
        isPending={busy}
        onConfirm={() => void remove()}
        onCancel={() => setRemoving(null)}
      >
        {removing && (
          <p className="text-sm text-ink-body">
            {removing.email} won’t be emailed about {removing.productName}
            {optionText(removing.variantName)
              ? ` (${removing.variantName})`
              : ""}
            .
          </p>
        )}
      </ConfirmDialog>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border border-line px-4 py-3">
      <p className="text-xs text-ink-muted">{label}</p>
      <p className="mt-1 text-xl font-semibold text-ink">{value}</p>
    </div>
  );
}
