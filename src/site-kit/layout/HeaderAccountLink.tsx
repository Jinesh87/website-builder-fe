import { useShopCatalog } from "../shop-catalog.tsx";
import type { HeaderData } from "../types.ts";

/**
 * "Account" link of the logo-left header: takes shop customers to their account (sign in, orders, points).
 * Shown only when the owner switches it on and the site's shop is live, so sites without a shop never get it.
 */
export function HeaderAccountLink({ header }: { header: HeaderData }) {
  const catalog = useShopCatalog();
  if (header.design !== "logo-left" || header.showAccount !== true || !catalog) return null;
  return (
    <a href={catalog.accountHref || "/account"} className="wb-header-account" aria-label="Account">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21c0-4 4-6 8-6s8 2 8 6" />
      </svg>
      <span className="wb-header-account-label">Account</span>
    </a>
  );
}

export const HEADER_ACCOUNT_CSS = `
.wb-header-account { display: inline-flex; align-items: center; gap: 6px; color: var(--wb-text); font-size: 14px; font-weight: 500; text-decoration: none; transition: color 0.15s ease; }
.wb-header-account:hover { color: var(--wb-primary); }
.wb-header-account svg { width: 19px; height: 19px; flex-shrink: 0; }
@media (max-width: 768px) {
  .wb-header-account-label { display: none; }
}
`;
