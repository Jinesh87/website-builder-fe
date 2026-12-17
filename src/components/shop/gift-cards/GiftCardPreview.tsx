import { formatInr } from "../shop-format.ts";

/** How a gift card looks in emails and on the account page. */
export default function GiftCardPreview({
  shopName,
  amountPaise,
  color,
  imageUrl,
  recipientName,
  message,
  code,
}: {
  shopName: string;
  amountPaise: number;
  color: string;
  imageUrl: string | null;
  recipientName?: string;
  message?: string | null;
  code?: string;
}) {
  return (
    <div className="overflow-hidden rounded-2xl text-white shadow-sm" style={{ background: color }}>
      {imageUrl && <img src={imageUrl} alt="" className="block aspect-[2/1] w-full object-cover" />}
      <div className="p-5">
        <p className="text-xs uppercase tracking-wider opacity-85">{shopName} gift card</p>
        <p className="mt-1 text-3xl font-bold">{formatInr(amountPaise)}</p>
        {recipientName && <p className="mt-1 text-sm opacity-90">For {recipientName}</p>}
        {message && <p className="mt-3 text-sm italic">“{message}”</p>}
        <p className="mt-4 font-mono text-base font-bold tracking-wider">{code ?? "GIFT-XXXX-XXXX-XXXX"}</p>
      </div>
    </div>
  );
}
