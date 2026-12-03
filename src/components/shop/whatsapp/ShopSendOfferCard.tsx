import { useEffect, useMemo, useState } from "react";
import { Button } from "@heroui/react";
import { Send, X } from "lucide-react";
import { errorMessage } from "../../../api/http.ts";
import { shopApi, type ShopProduct } from "../../../api/shop.ts";
import { shopWhatsAppApi, type OfferTemplate, type ShopOffer, type ShopWhatsApp } from "../../../api/shop-whatsapp.ts";
import ConfirmDialog from "../../ui/ConfirmDialog.tsx";
import FormAlert from "../../ui/FormAlert.tsx";
import SelectInput from "../../ui/SelectInput.tsx";
import TextAreaInput from "../../ui/TextAreaInput.tsx";
import ShopSearchField from "../ShopSearchField.tsx";
import { formatInr } from "../shop-format.ts";
import ShopOfferPreview from "./ShopOfferPreview.tsx";
import { templateKindText } from "./ShopOfferTemplatesCard.tsx";

const MAX_OFFER_TEXT = 300;
/** Meta's marketing rate for India, rounded; the real charge shows in Meta's billing. A carousel is one message. */
const COST_PER_MESSAGE = 0.9;

type Pick = { product: ShopProduct; price: string };

function priceText(product: ShopProduct): string {
  const prices = product.variants.map((variant) => variant.pricePaise);
  if (!prices.length) return "";
  const low = Math.min(...prices);
  return low === Math.max(...prices) ? formatInr(low) : `from ${formatInr(low)}`;
}

function photoOf(product: ShopProduct): string | null {
  return product.images[0]?.url ?? product.variants.find((variant) => variant.images?.[0])?.images?.[0]?.url ?? null;
}

/** Pick a template and its products, write the offer line, and send it to every shopper who opted in. */
export default function ShopSendOfferCard({
  websiteId,
  view,
  templates,
  onSent,
  lockedReason,
}: {
  websiteId: string;
  view: ShopWhatsApp;
  templates: OfferTemplate[];
  onSent: (offer: ShopOffer) => void;
  /** Why sending isn't possible yet; the form still previews. */
  lockedReason?: string | null;
}) {
  const approved = useMemo(() => templates.filter((template) => template.live), [templates]);
  const [templateId, setTemplateId] = useState<string>(approved[0]?.id ?? templates[0]?.id ?? "");
  const [search, setSearch] = useState("");
  const [results, setResults] = useState<ShopProduct[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [picks, setPicks] = useState<Pick[]>([]);
  const [offerText, setOfferText] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState<{ status: "success" | "danger"; message: string } | null>(null);

  const template = templates.find((item) => item.id === templateId) ?? approved[0] ?? templates[0] ?? null;
  const slots = template?.cardCount ?? 1;
  const version = template?.live ?? template?.latest ?? null;

  useEffect(() => {
    let live = true;
    const timer = window.setTimeout(() => {
      shopApi
        .products(websiteId, { search: search.trim() || undefined, pageSize: 10 })
        .then((page) => {
          if (!live) return;
          setResults(page.products.filter((item) => item.listed));
          setLoadError(null);
        })
        .catch((err: unknown) => {
          if (!live) return;
          setResults([]);
          setLoadError(errorMessage(err));
        });
    }, 250);
    return () => {
      live = false;
      window.clearTimeout(timer);
    };
  }, [websiteId, search]);

  function chooseTemplate(id: string) {
    setTemplateId(id);
    const next = templates.find((item) => item.id === id);
    setPicks((current) => current.slice(0, next?.cardCount ?? 1));
    setFeedback(null);
  }

  function choose(product: ShopProduct) {
    setFeedback(null);
    setPicks((current) => {
      if (current.some((pick) => pick.product.id === product.id)) return current.filter((pick) => pick.product.id !== product.id);
      const next = { product, price: priceText(product) };
      // One product: picking another replaces it. Carousel: fill the free cards.
      if (slots === 1) return [next];
      return current.length < slots ? [...current, next] : current;
    });
  }

  function setPrice(index: number, price: string) {
    setPicks((current) => current.map((pick, i) => (i === index ? { ...pick, price } : pick)));
  }

  async function send() {
    if (!template) return;
    setSending(true);
    setFeedback(null);
    try {
      const offer = await shopWhatsAppApi.sendOffer(websiteId, {
        templateId: template.id,
        items: picks.map((pick) => ({ productId: pick.product.id, priceText: pick.price.trim() })),
        offerText: offerText.trim(),
      });
      onSent(offer);
      setFeedback({ status: "success", message: `Sending to ${offer.recipients} shopper${offer.recipients === 1 ? "" : "s"}. Delivery shows below.` });
      setOfferText("");
    } catch (err) {
      setFeedback({ status: "danger", message: errorMessage(err) });
    } finally {
      setSending(false);
      setConfirming(false);
    }
  }

  const count = view.optedInCount;
  const missingPhoto = picks.find((pick) => !photoOf(pick.product));
  const ready = Boolean(!lockedReason && template?.live && picks.length === slots && !missingPhoto && offerText.trim().length >= 3 && count > 0);
  const cost = `about ₹${(count * COST_PER_MESSAGE).toFixed(2)}`;
  const previewCards = Array.from({ length: slots }, (_, index) => {
    const pick = picks[index];
    return pick
      ? { product: pick.product.name, price: pick.price.trim() || priceText(pick.product), photo: photoOf(pick.product) }
      : { product: `Pick product ${index + 1}`, price: "…", photo: null };
  });
  const templateOptions = templates.map((item) => ({
    value: item.id,
    label: `${item.label} · ${templateKindText(item)}${item.live ? "" : " (not approved yet)"}`,
  }));

  return (
    <div className="rounded-xl border border-line bg-surface p-6 shadow-xs">
      <h3 className="text-sm font-semibold text-ink">Send today's offer</h3>
      {lockedReason && <p className="mt-1 text-xs font-medium text-amber-600">{lockedReason}</p>}
      <p className="mt-1 text-xs text-ink-muted">
        {count === 0
          ? "No shoppers have turned on WhatsApp offers yet. They can in their account on your site."
          : `${count} shopper${count === 1 ? "" : "s"} turned on WhatsApp offers.`}
      </p>

      <div className="mt-4 grid gap-5 md:grid-cols-2">
        <div className="space-y-4">
          {templates.length > 0 && <SelectInput label="Template" value={template?.id ?? ""} onChange={chooseTemplate} options={templateOptions} />}

          <div className="space-y-2">
            <span className="text-sm font-medium text-ink">
              Products{" "}
              <span className="font-normal text-ink-muted">
                ({picks.length} of {slots})
              </span>
            </span>
            {picks.length > 0 && (
              <ol className="space-y-2">
                {picks.map((pick, index) => (
                  <li key={pick.product.id} className="flex items-center gap-2 rounded-lg border border-line px-2.5 py-1.5">
                    <span className="w-4 text-xs text-ink-muted">{index + 1}</span>
                    <span className="min-w-0 flex-1 truncate text-sm text-ink">{pick.product.name}</span>
                    <input
                      value={pick.price}
                      onChange={(event) => setPrice(index, event.target.value.slice(0, 60))}
                      aria-label={`Price shown for ${pick.product.name}`}
                      className="h-8 w-32 rounded-md border border-ed-border bg-surface px-2 text-xs text-ink"
                    />
                    <button type="button" onClick={() => choose(pick.product)} className="text-ink-muted hover:text-ink" aria-label={`Remove ${pick.product.name}`}>
                      <X className="size-4" aria-hidden />
                    </button>
                  </li>
                ))}
              </ol>
            )}
            {missingPhoto && <p className="text-xs text-danger">Add a photo to "{missingPhoto.product.name}" first; offers show each product's photo.</p>}
            <ShopSearchField value={search} onChange={setSearch} label="Search products" />
            <ul className="divide-y divide-line rounded-lg border border-line">
              {results.map((item) => {
                const picked = picks.some((pick) => pick.product.id === item.id);
                const full = !picked && slots > 1 && picks.length >= slots;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      disabled={full}
                      onClick={() => choose(item)}
                      className={`flex w-full items-center justify-between gap-3 px-3 py-2 text-left text-sm disabled:opacity-40 ${picked ? "bg-brand-soft text-ink" : "hover:bg-canvas"}`}
                    >
                      <span className="truncate">{item.name}</span>
                      <span className="shrink-0 text-xs text-ink-muted">{picked ? "Picked" : priceText(item)}</span>
                    </button>
                  </li>
                );
              })}
              {!results.length && (
                <li className={`px-3 py-2 text-xs ${loadError ? "text-danger" : "text-ink-muted"}`}>{loadError ?? "No listed products match."}</li>
              )}
            </ul>
            <p className="text-[11px] text-ink-muted">Prices come from the products. Change one to match your offer, e.g. ₹299 (was ₹349).</p>
          </div>

          <TextAreaInput
            label="Offer line"
            name="offerText"
            rows={2}
            value={offerText}
            onChange={(value) => setOfferText(value.slice(0, MAX_OFFER_TEXT))}
            placeholder="Flat 20% off today with code MANGO20"
            description="One line. If shoppers need a coupon code for the price, create it under Coupons first."
          />
        </div>

        <div className="space-y-2">
          <span className="text-sm font-medium text-ink">Preview</span>
          {template && version ? (
            <ShopOfferPreview
              kind={template.kind}
              body={version.body}
              cardBody={version.cardBody}
              values={{ name: "{first name}", shop: view.shopName, offer: offerText.trim().replace(/\s+/g, " ") || "…" }}
              cards={previewCards}
            />
          ) : (
            <p className="text-xs text-ink-muted">Add a template to see the message.</p>
          )}
        </div>
      </div>

      {feedback && (
        <div className="mt-4">
          <FormAlert status={feedback.status}>{feedback.message}</FormAlert>
        </div>
      )}

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Button isDisabled={!ready} isPending={sending} onPress={() => setConfirming(true)}>
          <Send className="size-4" aria-hidden />
          Send to {count} shopper{count === 1 ? "" : "s"}
        </Button>
        <span className="text-xs text-ink-muted">
          {template && !template.live ? "This template isn't approved by Meta yet." : `Meta charges ${cost} for this send.`}
        </span>
      </div>

      <ConfirmDialog
        isOpen={confirming}
        title="Send this offer?"
        subtitle={`${picks.map((pick) => pick.product.name).join(", ")} to ${count} shopper${count === 1 ? "" : "s"} on WhatsApp.`}
        confirmLabel="Send offer"
        isPending={sending}
        onConfirm={() => void send()}
        onCancel={() => setConfirming(false)}
      >
        <p className="text-sm text-ink-body">It can't be called back once sent. Meta bills the shop's WhatsApp account, {cost}.</p>
      </ConfirmDialog>
    </div>
  );
}
