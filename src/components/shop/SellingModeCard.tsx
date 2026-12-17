import { useState } from "react";
import { Label, Switch } from "@heroui/react";
import { errorMessage } from "../../api/http.ts";
import { websitesApi, type WebsiteDetail } from "../../api/websites.ts";
import FormAlert from "../ui/FormAlert.tsx";

type Field = "shopCartEnabled" | "shopQuoteBasket";

/**
 * Shop → Settings: how shoppers get products. The cart (Add to cart, pay and buy) and the quote basket (collect
 * products, send one quotation request to Enquiries) are separate and each can be on or off. With the cart off the
 * site shows no cart anywhere and every product is asked about; with the basket off, asking opens a short form for
 * that one product.
 */
export default function SellingModeCard({
  website,
  onChange,
}: {
  website: WebsiteDetail;
  onChange: (website: WebsiteDetail) => void;
}) {
  const [saving, setSaving] = useState<Field | null>(null);
  const [error, setError] = useState<string | null>(null);
  const cartOn = website.shopCartEnabled !== false;
  const basketOn = website.shopQuoteBasket === true;

  async function toggle(field: Field, value: boolean) {
    setSaving(field);
    setError(null);
    try {
      onChange(await websitesApi.update(website.id, { [field]: value }));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(null);
    }
  }

  const row = (field: Field, on: boolean, title: string, text: string, onText: string, offText: string) => (
    <div className="flex flex-wrap items-start justify-between gap-4 border-t border-line pt-4 first:border-t-0 first:pt-0">
      <div className="max-w-2xl">
        <h3 className="text-sm font-semibold text-ink">{title}</h3>
        <p className="mt-1 text-sm text-ink-body">{text}</p>
      </div>
      <Switch isSelected={on} onChange={(next) => void toggle(field, next)} isDisabled={saving !== null}>
        <Switch.Content>
          <Switch.Control>
            <Switch.Thumb />
          </Switch.Control>
          <Label className="text-sm text-ink">{on ? onText : offText}</Label>
        </Switch.Content>
      </Switch>
    </div>
  );

  return (
    <section className="rounded-xl border border-line bg-surface p-6">
      <h2 className="text-base font-semibold text-ink">How shoppers buy</h2>
      <p className="mt-1 text-sm text-ink-body">
        Products with a price can be bought through the cart. Products set to “Price on request” are asked about instead.
      </p>
      <div className="mt-5 flex flex-col gap-4">
        {row(
          "shopCartEnabled",
          cartOn,
          "Cart and online payment",
          "Shoppers add products with a price to the cart, then pay and order. Turn it off to hide the cart everywhere on the site; every product is then asked about (with the quote basket or the request form).",
          "Cart on",
          "Cart off",
        )}
        {row(
          "shopQuoteBasket",
          basketOn,
          "Quote basket",
          "Products you ask a quote for go into a quote basket. Shoppers set the specification and quantity for each, then send them all as one quotation request, which arrives in Enquiries. Turn it off to ask about one product at a time.",
          "Quote basket on",
          "Quote basket off",
        )}
      </div>
      {!cartOn && !basketOn && (
        <p className="mt-4 text-sm text-ink-muted">
          Cart and quote basket are both off: each product shows a request button that sends a short enquiry for that product.
        </p>
      )}
      {error && (
        <div className="mt-4">
          <FormAlert status="danger">{error}</FormAlert>
        </div>
      )}
    </section>
  );
}
