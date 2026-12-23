import type { FloatingContact as FloatingContactData } from "../types.ts";

/** Digits only, with India's 91 added to a plain 10-digit mobile number (wa.me needs the country code). */
export function whatsappNumber(value: string): string {
  const digits = value.replace(/\D/g, "").replace(/^0+/, "");
  return digits.length === 10 ? `91${digits}` : digits;
}

export function whatsappHref(value: string, message?: string): string {
  const text = message?.trim() ? `?text=${encodeURIComponent(message.trim())}` : "";
  return `https://wa.me/${whatsappNumber(value)}${text}`;
}

export function telHref(value: string): string {
  return `tel:${value.replace(/[^\d+]/g, "")}`;
}

/** Shown when switched on and at least one number is filled in. */
export function floatingContactOn(data: FloatingContactData | undefined): data is FloatingContactData {
  return Boolean(data?.enabled && (data.phone?.trim() || data.whatsapp?.trim()));
}

const CSS = `.wb-float{position:fixed;top:50%;right:0;transform:translateY(-50%);z-index:2147481000;display:flex;flex-direction:column;gap:8px;padding:0}
.wb-float.is-left{right:auto;left:0}
.wb-float a{display:flex;align-items:center;gap:10px;height:48px;width:48px;padding:0 12px;box-sizing:border-box;overflow:hidden;white-space:nowrap;border-radius:12px 0 0 12px;color:#fff;font:600 14px/1 var(--wb-font-body,system-ui,sans-serif);text-decoration:none;box-shadow:0 8px 20px -8px rgba(15,23,42,.45);transition:width .25s ease}
.wb-float.is-left a{border-radius:0 12px 12px 0;flex-direction:row-reverse;justify-content:flex-end}
.wb-float a svg{flex:none;width:24px;height:24px}
.wb-float .wb-float-call{background:var(--color-primary,#1d4ed8)}
.wb-float .wb-float-wa{background:#25d366}
@media (hover:hover){.wb-float a:hover,.wb-float a:focus-visible{width:150px}}`;

const PHONE = (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.6a1 1 0 0 1-.25 1z" />
  </svg>
);

const WHATSAPP = (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.15l-.3-.18-3 .78.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.25-.12-1.47-.72-1.7-.8-.23-.09-.4-.13-.56.12-.17.25-.64.8-.79.97-.14.16-.29.18-.54.06a6.7 6.7 0 0 1-3.32-2.9c-.25-.43.25-.4.72-1.33.08-.16.04-.3-.02-.43l-.76-1.83c-.2-.48-.4-.41-.56-.42h-.48a.92.92 0 0 0-.66.31 2.8 2.8 0 0 0-.87 2.07 4.85 4.85 0 0 0 1.02 2.58 11.1 11.1 0 0 0 4.25 3.76c1.58.68 2.2.74 3 .62.48-.07 1.47-.6 1.68-1.18.2-.58.2-1.08.15-1.18-.07-.1-.23-.16-.48-.28z" />
  </svg>
);

/** Call and WhatsApp buttons pinned to the side of the page (footer setting, so every page has them). */
export default function FloatingContact({ data }: { data: FloatingContactData | undefined }) {
  if (!floatingContactOn(data)) return null;
  const phone = data.phone?.trim();
  const whatsapp = data.whatsapp?.trim();
  const classes = data.side === "left" ? "wb-float is-left" : "wb-float";
  return (
    <div className={classes} data-wb-floating-contact="">
      <style>{CSS}</style>
      {phone && (
        <a className="wb-float-call" href={telHref(phone)} aria-label={`Call ${phone}`}>
          {PHONE}
          <span>Call us</span>
        </a>
      )}
      {whatsapp && (
        <a className="wb-float-wa" href={whatsappHref(whatsapp, data.message)} target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp">
          {WHATSAPP}
          <span>WhatsApp</span>
        </a>
      )}
    </div>
  );
}
