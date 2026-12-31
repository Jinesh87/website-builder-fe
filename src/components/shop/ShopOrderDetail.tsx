import { useEffect, useState } from "react";
import { Button, Spinner } from "@heroui/react";
import { ArrowLeft } from "lucide-react";
import { errorMessage } from "../../api/http.ts";
import { shopApi, type ShopOrder, type ShopOrderStatus } from "../../api/shop.ts";
import { useMay } from "../../auth/use-may.ts";
import FormAlert from "../ui/FormAlert.tsx";
import { CodBadge, GuestBadge, PosBadge, RefundBadge, StatusBadge } from "./ShopOrderBadges.tsx";
import PosOrderInfo from "./pos/PosOrderInfo.tsx";
import CancelOrderConfirm, { CancelOrderPoints } from "./CancelOrderConfirm.tsx";
import ConfirmDialog from "../ui/ConfirmDialog.tsx";
import OrderRefundBox from "./OrderRefundBox.tsx";
import StartProjectLink from "../projects/StartProjectLink.tsx";
import { formatInr, formatWhen } from "./shop-format.ts";
import { awaitingRefund, statusLabel } from "./shop-order-format.ts";

const UPDATE_STATUSES: ShopOrderStatus[] = [
  "pending",
  "paid",
  "processing",
  "shipped",
  "delivered",
  "failed",
  "cancelled",
  "returned",
];

const FULFILLMENT_STEPS: { key: ShopOrderStatus; label: string }[] = [
  { key: "paid", label: "Order received" },
  { key: "processing", label: "Processing" },
  { key: "shipped", label: "Shipped" },
  { key: "delivered", label: "Delivered" },
];

function fulfillmentIndex(status: ShopOrderStatus): number {
  return FULFILLMENT_STEPS.findIndex((step) => step.key === status);
}

function OrderTimeline({ order }: { order: ShopOrder }) {
  const current = fulfillmentIndex(order.status);
  const events = order.timeline ?? [];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {FULFILLMENT_STEPS.map((step, index) => {
          const done = current >= 0 && index < current;
          const active = index === current;
          return (
            <div
              key={step.key}
              className={`rounded-lg border px-2 py-2 text-center text-xs font-semibold ${
                done || active
                  ? "border-sky-200 bg-sky-50 text-sky-800"
                  : "border-line bg-surface text-ink-muted"
              }`}
            >
              {step.label}
            </div>
          );
        })}
      </div>
      <ol className="space-y-0 border-l border-line pl-4">
        {events.length === 0 ? (
          <li className="text-sm text-ink-muted">No status history yet.</li>
        ) : (
          events.map((event) => (
            <li key={event.id} className="relative pb-4 last:pb-0">
              <span
                className="absolute -left-[1.15rem] top-1.5 size-2.5 rounded-full bg-sky-500 ring-4 ring-surface"
                aria-hidden
              />
              <p className="text-sm font-medium text-ink">{statusLabel(event.status as ShopOrderStatus)}</p>
              <p className="text-xs text-ink-muted">{formatWhen(event.createdAt)}</p>
              {event.note && <p className="mt-0.5 text-xs text-ink-muted">{event.note}</p>}
              <p className="mt-0.5 text-[11px] uppercase tracking-wide text-ink-muted/80">{event.actorType}</p>
            </li>
          ))
        )}
      </ol>
    </div>
  );
}

export default function ShopOrderDetail({
  websiteId,
  orderId,
  onBack,
  onUpdated,
}: {
  websiteId: string;
  orderId: string;
  onBack: () => void;
  onUpdated: (order: ShopOrder) => void;
}) {
  const [order, setOrder] = useState<ShopOrder | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<ShopOrderStatus>("pending");
  const [saving, setSaving] = useState(false);
  const [refundMessage, setRefundMessage] = useState<string | null>(null);
  const [confirmCancel, setConfirmCancel] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setOrder(null);
    setError(null);
    setRefundMessage(null);
    shopApi
      .order(websiteId, orderId)
      .then((next) => {
        if (!cancelled) {
          setOrder(next);
          setStatus(next.status);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(errorMessage(err));
      });
    return () => {
      cancelled = true;
    };
  }, [websiteId, orderId]);

  async function saveStatus() {
    if (!order || saving || status === order.status) return;
    setSaving(true);
    setError(null);
    try {
      const next = await shopApi.updateOrderStatus(websiteId, order.id, status);
      setOrder(next);
      setStatus(next.status);
      onUpdated(next);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  // Cancelling from here refunds a paid order and restocks it, so it asks first.
  const cancelNeedsConfirm =
    !!order && status === "cancelled" && order.status !== "cancelled" && order.status !== "returned";
  const cancelRefunds =
    !!order && !!order.razorpayPaymentId && (order.refundStatus === "none" || order.refundStatus === "failed");

  const isPos = order?.channel === "pos";
  const { may } = useMay();
  const statuses = UPDATE_STATUSES.filter((value) => may("sales.refunds") || value === order?.status || !["failed", "cancelled", "returned"].includes(value));
  const posCancellable = may("sales.refunds") && isPos && (order.status === "delivered" || order.status === "paid");

  function applyRefund(next: ShopOrder, message: string) {
    setOrder(next);
    setStatus(next.status);
    setRefundMessage(message);
    onUpdated(next);
  }

  return (
    <section className="rounded-xl border border-line bg-surface">
      <div className="flex flex-wrap items-center gap-3 border-b border-line px-5 py-4">
        <Button size="sm" variant="outline" onPress={onBack}>
          <ArrowLeft className="size-4" aria-hidden /> Back
        </Button>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate text-sm font-semibold text-ink">{order ? `Order #${order.number}` : "Order"}</h3>
            {order?.customer.isGuest && <GuestBadge />}
            {order?.channel === "pos" && <PosBadge />}
            {order?.cashOnDelivery && <CodBadge paid={Boolean(order.paidAt)} />}
          </div>
          <p className="truncate text-xs text-ink-muted">{order?.customer.email || order?.customer.phone || "Order details"}</p>
        </div>
      </div>
      {error && (
        <div className="px-5 pt-4">
          <FormAlert status="danger">{error}</FormAlert>
        </div>
      )}
      {!order && !error && (
        <div className="grid place-items-center py-12">
          <Spinner aria-label="Loading order" />
        </div>
      )}
      {order && <StartProjectLink websiteId={websiteId} from={{ kind: "order", id: order.id }} confirmed={["paid", "processing", "shipped", "delivered"].includes(order.status)} text="Does this order need work done? Run it as a project, stage by stage." />}
      {order && (
        <div className="space-y-6 px-5 py-5">
          {isPos ? (
            // Till sales are handed over on the spot: no fulfilment statuses, only cancelling a sale.
            <div className="flex flex-wrap items-center gap-3">
              <StatusBadge status={order.status} />
              <RefundBadge status={order.refundStatus} />
              {posCancellable && !confirmCancel && (
                <Button
                  size="sm"
                  variant="outline"
                  className="ml-auto"
                  isDisabled={saving}
                  onPress={() => {
                    setStatus("cancelled");
                    setConfirmCancel(true);
                  }}
                >
                  Cancel sale
                </Button>
              )}
            </div>
          ) : (
          <div className="flex flex-wrap items-end gap-3">
            {may("sales.orders") && (
            <>
            <label className="grid gap-1 text-xs font-medium text-ink-muted">
              Status
              <select
                value={status}
                onChange={(event) => setStatus(event.target.value as ShopOrderStatus)}
                className="h-9 min-w-[10rem] rounded-lg border border-ed-border bg-surface px-3 text-sm text-ink"
              >
                {statuses.map((value) => (
                  <option key={value} value={value}>
                    {statusLabel(value)}
                  </option>
                ))}
              </select>
            </label>
            <Button
              size="sm"
              onPress={() => (cancelNeedsConfirm ? setConfirmCancel(true) : void saveStatus())}
              isDisabled={saving || status === order.status || confirmCancel}
            >
              {saving ? "Saving…" : "Update status"}
            </Button>
            </>
            )}
            <div className="flex flex-wrap gap-2">
              <StatusBadge status={order.status} />
              <RefundBadge status={order.refundStatus} />
            </div>
          </div>
          )}

          {isPos && (
            <ConfirmDialog
              isOpen={confirmCancel && cancelNeedsConfirm}
              title={`Cancel sale #${order.number}?`}
              confirmLabel={cancelRefunds ? `Cancel and refund ${formatInr(order.totalPaise)}` : "Cancel sale"}
              cancelLabel="Keep sale"
              tone="danger"
              isPending={saving}
              onConfirm={async () => {
                await saveStatus();
                setConfirmCancel(false);
              }}
              onCancel={() => {
                setConfirmCancel(false);
                setStatus(order.status);
              }}
            >
              <CancelOrderPoints order={order} refunds={cancelRefunds} className="text-sm text-ink-body" />
            </ConfirmDialog>
          )}

          {!isPos && confirmCancel && cancelNeedsConfirm && (
            <CancelOrderConfirm
              order={order}
              refunds={cancelRefunds}
              saving={saving}
              onConfirm={() => {
                setConfirmCancel(false);
                void saveStatus();
              }}
              onKeep={() => {
                setConfirmCancel(false);
                setStatus(order.status);
              }}
            />
          )}

          {awaitingRefund(order) && may("sales.refunds") && (
            <OrderRefundBox
              websiteId={websiteId}
              order={order}
              disabled={saving}
              onRefunded={applyRefund}
              onError={setError}
            />
          )}
          {refundMessage && <FormAlert status="success">{refundMessage}</FormAlert>}

          <dl className="grid gap-3 sm:grid-cols-2">
            <div>
              <dt className="text-xs font-medium text-ink-muted">Customer</dt>
              <dd className="flex flex-wrap items-center gap-2 text-sm text-ink">
                <span>{order.customer.fullName}</span>
                {order.customer.isGuest && <GuestBadge />}
              </dd>
              {order.customer.email && <dd className="text-xs text-ink-muted">{order.customer.email}</dd>}
              {order.customer.phone && <dd className="text-xs text-ink-muted">{order.customer.phone}</dd>}
            </div>
            {order.channel === "pos" && <PosOrderInfo websiteId={websiteId} order={order} />}
            {(order.deliverySlot || order.cashOnDelivery) && (
              <div>
                {order.deliverySlot && (
                  <>
                    <dt className="text-xs font-medium text-ink-muted">Delivery slot</dt>
                    <dd className="text-sm font-semibold text-ink">{order.deliverySlot.label}</dd>
                  </>
                )}
                {order.cashOnDelivery && (
                  <>
                    <dt className={`${order.deliverySlot ? "mt-2 " : ""}text-xs font-medium text-ink-muted`}>Payment</dt>
                    <dd className="text-sm text-ink">
                      {order.paidAt ? "Cash on Delivery — collected" : "Cash on Delivery — collect on delivery"}
                    </dd>
                    {!order.paidAt && (
                      <dd className="text-xs text-ink-muted">Set the status to Delivered once the cash is collected.</dd>
                    )}
                  </>
                )}
              </div>
            )}
            {order.shippingAddress && (
              <div>
                <dt className="text-xs font-medium text-ink-muted">Delivery address</dt>
                <dd className="text-sm text-ink">{order.shippingAddress.fullName}</dd>
                <dd className="text-xs text-ink-muted">{order.shippingAddress.phone}</dd>
                <dd className="text-xs text-ink-muted">
                  {[order.shippingAddress.line1, order.shippingAddress.line2].filter(Boolean).join(", ")}
                </dd>
                <dd className="text-xs text-ink-muted">
                  {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.postalCode}
                </dd>
                <dd className="text-xs text-ink-muted">{order.shippingAddress.country}</dd>
              </div>
            )}
            <div>
              <dt className="text-xs font-medium text-ink-muted">Placed</dt>
              <dd className="text-sm text-ink">{formatWhen(order.createdAt)}</dd>
              <dt className="mt-2 text-xs font-medium text-ink-muted">Paid</dt>
              <dd className="text-sm text-ink">{formatWhen(order.paidAt)}</dd>
              <dt className="mt-2 text-xs font-medium text-ink-muted">Refund landed</dt>
              <dd className="text-sm text-ink">{formatWhen(order.refundedAt)}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-ink-muted">Total</dt>
              {(order.discountPaise ?? 0) > 0 || order.pointsDiscountPaise > 0 || order.giftCardPaise > 0 || order.deliveryPaise > 0 ? (
                <div className="mt-0.5 space-y-1 text-sm">
                  <div className="flex justify-between gap-4 text-ink-muted">
                    <span>Subtotal</span>
                    <span className="tabular-nums">
                      {formatInr(
                        order.listAmountPaise ??
                          order.totalPaise + order.giftCardPaise - order.deliveryPaise + (order.discountPaise ?? 0) + order.pointsDiscountPaise,
                      )}
                    </span>
                  </div>
                  {(order.discountPaise ?? 0) > 0 && (
                    <div className="flex justify-between gap-4 text-emerald-700">
                      <span>{order.couponCode ? `Coupon ${order.couponCode}` : "Discount"}</span>
                      <span className="tabular-nums">−{formatInr(order.discountPaise ?? 0)}</span>
                    </div>
                  )}
                  {order.pointsDiscountPaise > 0 && (
                    <div className="flex justify-between gap-4 text-emerald-700">
                      <span>Points ({order.pointsUsed.toLocaleString("en-IN")})</span>
                      <span className="tabular-nums">−{formatInr(order.pointsDiscountPaise)}</span>
                    </div>
                  )}
                  {order.deliveryPaise > 0 && (
                    <div className="flex justify-between gap-4 text-ink-muted">
                      <span>{order.deliveryLabel || "Delivery"}</span>
                      <span className="tabular-nums">{formatInr(order.deliveryPaise)}</span>
                    </div>
                  )}
                  {order.giftCardPaise > 0 && (
                    <div className="flex justify-between gap-4 text-emerald-700">
                      <span>Gift card{order.giftCardCode ? ` ${order.giftCardCode}` : ""}</span>
                      <span className="tabular-nums">−{formatInr(order.giftCardPaise)}</span>
                    </div>
                  )}
                  <div className="flex justify-between gap-4 font-semibold text-ink">
                    <span>Paid</span>
                    <span className="tabular-nums">{formatInr(order.totalPaise)}</span>
                  </div>
                </div>
              ) : (
                <dd className="text-sm font-semibold text-ink">{formatInr(order.totalPaise)}</dd>
              )}
              {order.couponCode && !(order.discountPaise != null && order.discountPaise > 0) && (
                <dd className="mt-1 text-xs text-ink-muted">Coupon {order.couponCode}</dd>
              )}
              {order.pointsEarned > 0 && !["cancelled", "failed", "returned", "pending"].includes(order.status) && (
                <dd className="mt-1 text-xs text-ink-muted">
                  {order.status === "delivered" ? "Earned" : "Earns"} {order.pointsEarned.toLocaleString("en-IN")} loyalty points
                  {order.status === "delivered" ? "" : " on delivery"}
                </dd>
              )}
            </div>
            <div>
              {/* Cash/UPI/card till sales never touch Razorpay; their payment is shown under "Sold at the till". */}
              {(order.channel !== "pos" || order.razorpayPaymentId) && (
                <>
                  <dt className="text-xs font-medium text-ink-muted">Payment</dt>
                  <dd className="truncate text-xs text-ink-muted">{order.razorpayPaymentId || "—"}</dd>
                  <dt className="mt-2 text-xs font-medium text-ink-muted">Refund</dt>
                  <dd className="truncate text-xs text-ink-muted">{order.razorpayRefundId || "—"}</dd>
                </>
              )}
              {order.failureReason && <dd className="mt-1 text-xs text-rose-700">{order.failureReason}</dd>}
            </div>
            {order.cancelReason && (
              <div className="sm:col-span-2">
                <dt className="text-xs font-medium text-ink-muted">Customer cancel reason</dt>
                <dd className="mt-0.5 text-sm text-ink">{order.cancelReason}</dd>
              </div>
            )}
            {order.returnReason && (
              <div className="sm:col-span-2">
                <dt className="text-xs font-medium text-ink-muted">Customer return reason</dt>
                <dd className="mt-0.5 text-sm text-ink">{order.returnReason}</dd>
              </div>
            )}
          </dl>

          <div>
            <h4 className="text-xs font-medium text-ink-muted">Items</h4>
            <ul className="mt-2 divide-y divide-line rounded-lg border border-line">
              {order.items.map((item) => (
                <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-sm">
                  <div className="min-w-0">
                    <p className="font-medium text-ink">{item.productName}</p>
                    <p className="text-xs text-ink-muted">
                      {item.variantName ? `${item.variantName} · ` : ""}Qty {item.quantity}
                    </p>
                    {item.note && <p className="mt-0.5 text-xs text-ink">{item.note}</p>}
                  </div>
                  <p className="font-medium tabular-nums text-ink">{formatInr(item.lineTotalPaise)}</p>
                </li>
              ))}
            </ul>
          </div>

          {!isPos && (
            <div>
              <h4 className="text-xs font-medium text-ink-muted">Fulfillment timeline</h4>
              <div className="mt-2 rounded-lg border border-line px-4 py-4">
                <OrderTimeline order={order} />
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
