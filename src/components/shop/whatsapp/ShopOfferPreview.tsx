import { Fragment, type ReactNode } from "react";
import { ImageOff } from "lucide-react";
import type { OfferTemplateKind } from "../../../api/shop-whatsapp.ts";

export type PreviewCard = { product: string; price: string; photo: string | null };

const FOOTER = "Not interested? Tap Stop offers.";

/** Fills {placeholders}; unknown ones stay as typed so mistakes show. */
export function fillPlaceholders(text: string, values: Record<string, string>): string {
  return text.replace(/\{([A-Za-z]+)\}/g, (match, key: string) => values[key] ?? match);
}

/** WhatsApp's *bold* inside a line of text. */
function withBold(text: string): ReactNode {
  return text.split(/(\*[^*\n]+\*)/g).map((part, index) =>
    /^\*[^*\n]+\*$/.test(part) ? <strong key={index}>{part.slice(1, -1)}</strong> : <Fragment key={index}>{part}</Fragment>,
  );
}

function Photo({ photo }: { photo: string | null }) {
  return photo ? (
    <img src={photo} alt="" className="aspect-[1.91/1] w-full object-cover" />
  ) : (
    <div className="flex aspect-[1.91/1] items-center justify-center gap-1.5 bg-canvas text-[11px] text-ink-muted">
      <ImageOff className="size-4" aria-hidden /> Product photo
    </div>
  );
}

function Buttons() {
  return (
    <div className="grid grid-cols-2 border-t border-line text-center text-xs font-medium text-[#027eb5]">
      <span className="py-2">Buy now</span>
      <span className="border-l border-line py-2">Stop offers</span>
    </div>
  );
}

/** The offer as a shopper sees it in WhatsApp. */
export default function ShopOfferPreview({
  kind,
  body,
  cardBody,
  values,
  cards,
}: {
  kind: OfferTemplateKind;
  body: string;
  cardBody: string | null;
  /** name, shop and offer. */
  values: Record<string, string>;
  /** One for a single product; one per card for a carousel. */
  cards: PreviewCard[];
}) {
  if (kind === "SINGLE") {
    const card = cards[0] ?? { product: "{product}", price: "{price}", photo: null };
    return (
      <div className="rounded-xl bg-[#e7ddd3] p-3">
        <div className="max-w-xs overflow-hidden rounded-lg bg-white shadow-sm">
          <Photo photo={card.photo} />
          <p className="whitespace-pre-wrap p-3 text-xs leading-relaxed text-[#111b21]">
            {withBold(fillPlaceholders(body, { ...values, product: card.product, price: card.price }))}
            <span className="mt-2 block text-[11px] text-[#667781]">{FOOTER}</span>
          </p>
          <Buttons />
        </div>
      </div>
    );
  }
  return (
    <div className="space-y-2 rounded-xl bg-[#e7ddd3] p-3">
      <p className="max-w-xs whitespace-pre-wrap rounded-lg bg-white p-3 text-xs leading-relaxed text-[#111b21] shadow-sm">
        {withBold(fillPlaceholders(body, values))}
      </p>
      <div className="flex snap-x gap-2 overflow-x-auto pb-1">
        {cards.map((card, index) => (
          <div key={index} className="w-48 shrink-0 snap-start overflow-hidden rounded-lg bg-white shadow-sm">
            <Photo photo={card.photo} />
            <p className="whitespace-pre-wrap p-2.5 text-xs leading-relaxed text-[#111b21]">
              {withBold(fillPlaceholders(cardBody ?? "", { product: card.product, price: card.price }))}
            </p>
            <Buttons />
          </div>
        ))}
      </div>
      <p className="text-[10px] text-[#54656f]">Shoppers swipe through the {cards.length} cards.</p>
    </div>
  );
}
