/** "How delivery charges work": the details, folded away under the Delivery tab's heading. */
export default function ShopDeliveryAbout() {
  return (
    <details className="group mt-2 text-sm text-ink-body">
      <summary className="cursor-pointer select-none text-sm font-medium text-brand hover:text-brand-hover">
        How delivery charges work
      </summary>
      <ul className="mt-2 grid list-disc gap-1 pl-5">
        <li>The charge is added to the order total and shown in the cart before paying.</li>
        <li>By area or distance, shoppers see their charge once they pick an address, and you can refuse places you don't reach.</li>
        <li>It appears on the invoice, order emails, the order page and sales reports.</li>
        <li>Coupons reduce the product price only, never the delivery charge.</li>
        <li>In-store POS sales never have a delivery charge.</li>
      </ul>
      <p className="mt-2 rounded-lg bg-canvas px-3 py-2 text-xs text-ink-muted">
        Example: charge ₹49, free from ₹999. A ₹600 order pays ₹649; a ₹1,200 order pays ₹1,200.
      </p>
    </details>
  );
}
