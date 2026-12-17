/**
 * Styles for the customer account section templates (sidebar-tabs, top-tabs, overview-cards,
 * minimal-list, dark-panel). Interpolated into SITE_CSS, so no backticks or template placeholders.
 */
export const ACCOUNT_CSS = `
/* =========================================================================
   ACCOUNT SECTION · shared tokens
   ========================================================================= */
.wb-acct-root {
  --wb-acct-accent: var(--wb-primary);
  --wb-acct-on-accent: var(--wb-on-primary);
  --wb-acct-card: var(--wb-bg);
  --wb-acct-soft: color-mix(in srgb, var(--wb-text) 4%, transparent);
  --wb-acct-field-r: max(min(var(--wb-radius), 12px), 4px);
  --wb-acct-card-r: calc(var(--wb-radius) + 10px);
  --wb-acct-ring: color-mix(in srgb, var(--wb-acct-accent) 18%, transparent);
  position: relative; width: 100%; color: var(--wb-text);
}
.wb-acct-state[hidden], .wb-acct-panel[hidden], .wb-acct-list[hidden], .wb-acct-empty[hidden],
.wb-acct-message[hidden], .wb-acct-cart-total[hidden], .wb-acct-checkout[hidden], .wb-acct-wishlist-toolbar[hidden] { display: none !important; }

.wb-acct-loading { display: grid; place-items: center; min-height: 240px; }
.wb-acct-spinner {
  width: 28px; height: 28px; border-radius: 50%;
  border: 3px solid color-mix(in srgb, var(--wb-acct-accent) 20%, transparent);
  border-top-color: var(--wb-acct-accent); animation: wb-acct-spin 0.8s linear infinite;
}
@keyframes wb-acct-spin { to { transform: rotate(360deg); } }

.wb-acct-heading { margin-bottom: 24px; }
.wb-acct-title { margin: 0; font-family: var(--wb-font-heading); font-size: clamp(1.6rem, 2.6vw, 2.2rem); line-height: 1.15; letter-spacing: -0.02em; }
.wb-acct-subtitle { margin: 8px 0 0; color: var(--wb-muted); max-width: 62ch; }

.wb-acct-identity { display: flex; align-items: center; gap: 14px; min-width: 0; }
.wb-acct-identity-text { display: grid; gap: 2px; min-width: 0; }
.wb-acct-name { font-weight: 700; font-size: 1.05rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.wb-acct-email { font-size: 0.86rem; color: var(--wb-muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.wb-acct-avatar {
  flex: none; display: grid; place-items: center; width: 52px; height: 52px; border-radius: 50%;
  background: color-mix(in srgb, var(--wb-acct-accent) 16%, transparent); color: var(--wb-acct-accent);
  font-family: var(--wb-font-heading); font-weight: 800; font-size: 1.05rem; letter-spacing: 0.02em;
}
.wb-acct-identity.is-compact .wb-acct-avatar { width: 44px; height: 44px; font-size: 0.95rem; }

.wb-acct-tabs { display: flex; flex-wrap: wrap; gap: 6px; }
.wb-acct-tab {
  appearance: none; border: 1px solid transparent; background: transparent; color: var(--wb-muted);
  font: inherit; font-weight: 600; font-size: 0.92rem; padding: 0.6rem 0.95rem; border-radius: var(--wb-acct-field-r);
  cursor: pointer; text-align: left; transition: background 0.15s, color 0.15s;
  display: inline-flex; align-items: center; gap: 8px;
}
.wb-acct-tab:hover { color: var(--wb-text); background: var(--wb-acct-soft); }
.wb-acct-tab.is-active { background: var(--wb-acct-accent); color: var(--wb-acct-on-accent); }
.wb-acct-tab-count {
  display: inline-flex; align-items: center; justify-content: center; min-width: 1.4rem; height: 1.4rem;
  padding: 0 0.4rem; border-radius: 999px; font-size: 0.72rem; font-weight: 700; line-height: 1;
  background: color-mix(in srgb, var(--wb-text) 10%, transparent); color: inherit;
}
.wb-acct-tab.is-active .wb-acct-tab-count {
  background: color-mix(in srgb, var(--wb-acct-on-accent) 22%, transparent);
}

.wb-acct-logout {
  appearance: none; border: 1px solid var(--wb-border); background: transparent; color: var(--wb-text);
  font: inherit; font-weight: 600; font-size: 0.88rem; padding: 0.55rem 0.95rem; border-radius: var(--wb-acct-field-r); cursor: pointer;
}
.wb-acct-logout:hover { background: var(--wb-acct-soft); }
a.wb-acct-logout { display: inline-block; text-align: center; text-decoration: none; }

.wb-acct-panel { display: grid; gap: 16px; }
.wb-acct-panel-title { margin: 0; font-family: var(--wb-font-heading); font-size: 1.15rem; letter-spacing: -0.01em; }

.wb-acct-list { list-style: none; margin: 0; padding: 0; display: grid; gap: 10px; }
.wb-acct-row {
  display: flex; align-items: center; gap: 14px; padding: 12px 14px;
  border: 1px solid var(--wb-border); border-radius: var(--wb-acct-field-r); background: var(--wb-acct-card);
}
.wb-acct-row-main { display: grid; gap: 2px; min-width: 0; flex: 1; }
.wb-acct-row-main strong { font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.wb-acct-row-sub { font-size: 0.82rem; color: var(--wb-muted); }
.wb-acct-row-amount { flex: none; font-variant-numeric: tabular-nums; }
.wb-acct-thumb { flex: none; width: 48px; height: 48px; border-radius: 10px; object-fit: cover; background: var(--wb-acct-soft); }
.wb-acct-thumb.is-blank { display: block; }
.wb-acct-badge {
  flex: none; padding: 0.2rem 0.6rem; border-radius: 999px; font-size: 0.72rem; font-weight: 700;
  letter-spacing: 0.05em; text-transform: uppercase; background: var(--wb-acct-soft); color: var(--wb-muted);
}
.wb-acct-badges { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; flex: none; }
.wb-acct-badge.is-paid, .wb-acct-badge.is-delivered { background: color-mix(in srgb, #16a34a 14%, transparent); color: #15803d; }
.wb-acct-badge.is-pending { background: color-mix(in srgb, #f59e0b 16%, transparent); color: #b45309; }
.wb-acct-badge.is-processing, .wb-acct-badge.is-shipped { background: color-mix(in srgb, #0284c7 14%, transparent); color: #0369a1; }
.wb-acct-badge.is-failed, .wb-acct-badge.is-cancelled { background: color-mix(in srgb, #dc2626 12%, transparent); color: #b91c1c; }
.wb-acct-badge.is-returned { background: color-mix(in srgb, #7c3aed 12%, transparent); color: #6d28d9; }
.wb-acct-badge.is-refund-pending { background: color-mix(in srgb, #f59e0b 16%, transparent); color: #b45309; }
.wb-acct-badge.is-refund-processed { background: color-mix(in srgb, #16a34a 14%, transparent); color: #15803d; }
.wb-acct-badge.is-refund-failed { background: color-mix(in srgb, #dc2626 12%, transparent); color: #b91c1c; }
.wb-acct-cart-total {
  display: flex; justify-content: space-between; align-items: center; padding: 10px 14px 0;
  border-top: 1px solid var(--wb-border); font-size: 0.95rem;
}
.wb-acct-checkout {
  display: grid; gap: 10px; margin-top: 14px;
}
.wb-acct-checkout[hidden] { display: none !important; }
.wb-acct-checkout-address { display: grid; gap: 10px; }
.wb-acct-checkout-label {
  margin: 0; font-size: 0.78rem; font-weight: 700; letter-spacing: 0.06em;
  text-transform: uppercase; color: var(--wb-muted);
}
.wb-acct-checkout-empty {
  display: grid; gap: 6px; justify-items: start; padding: 12px 14px;
  border: 1px dashed var(--wb-border); border-radius: var(--wb-acct-field-r); color: var(--wb-muted);
}
.wb-acct-checkout-empty[hidden],
.wb-acct-checkout-address-list[hidden],
.wb-acct-checkout-address > [data-wb-account-go-addresses][hidden] { display: none !important; }
.wb-acct-checkout-empty p { margin: 0; font-size: 0.9rem; }
.wb-acct-checkout-address-list { display: grid; gap: 8px; margin: 0; padding: 0; list-style: none; }
.wb-acct-checkout-option {
  display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 10px; align-items: start;
  padding: 12px 14px; border: 1px solid var(--wb-border); border-radius: 12px; cursor: pointer;
  background: var(--wb-bg);
}
.wb-acct-checkout-option.is-selected {
  border-color: color-mix(in srgb, var(--wb-acct-accent) 55%, var(--wb-border));
  background: color-mix(in srgb, var(--wb-acct-accent) 6%, var(--wb-bg));
}
.wb-acct-checkout-option input { margin-top: 3px; accent-color: var(--wb-acct-accent); }
.wb-acct-checkout-option-body { display: grid; gap: 2px; min-width: 0; }
.wb-acct-checkout-option-body strong { font-size: 0.92rem; }
.wb-acct-checkout-option-body span { font-size: 0.82rem; color: var(--wb-muted); line-height: 1.4; }
.wb-acct-checkout-choices { display: grid; gap: 10px; }
.wb-acct-slot-day { display: grid; gap: 6px; }
.wb-acct-slot-day-label { font-size: 0.85rem; font-weight: 600; }
.wb-acct-slot-row { display: grid; grid-template-columns: repeat(auto-fill, minmax(118px, 1fr)); gap: 8px; }
.wb-acct-slot {
  position: relative; display: grid; gap: 2px; padding: 10px 12px; cursor: pointer;
  border: 1px solid var(--wb-border); border-radius: 12px; background: var(--wb-bg);
}
.wb-acct-slot input { position: absolute; opacity: 0; pointer-events: none; }
.wb-acct-slot strong { font-size: 0.95rem; }
.wb-acct-slot span { font-size: 0.78rem; color: var(--wb-muted); }
.wb-acct-slot.is-selected {
  border-color: var(--wb-acct-accent);
  background: color-mix(in srgb, var(--wb-acct-accent) 8%, var(--wb-bg));
}
.wb-acct-slot.is-selected span { color: var(--wb-acct-accent); font-weight: 600; }
.wb-acct-slot.is-closed { cursor: not-allowed; opacity: 0.55; }
.wb-acct-slot.is-closed strong { text-decoration: line-through; }
.wb-acct-slot:focus-within { outline: 2px solid var(--wb-acct-accent); outline-offset: 2px; }
.wb-acct-checkout-coupon { display: grid; gap: 8px; }
.wb-acct-checkout-coupon-row {
  display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 8px; align-items: center;
}
.wb-acct-checkout-coupon-input {
  width: 100%; min-height: 40px; padding: 0 12px; border: 1px solid var(--wb-border);
  border-radius: var(--wb-acct-field-r); background: var(--wb-bg); color: inherit; font: inherit;
}
.wb-acct-checkout-coupon-input:focus {
  outline: none; border-color: color-mix(in srgb, var(--wb-acct-accent) 55%, var(--wb-border));
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--wb-acct-accent) 18%, transparent);
}
.wb-acct-cart-discount {
  display: flex; justify-content: space-between; align-items: center; padding: 4px 14px 0;
  font-size: 0.88rem; color: var(--wb-muted);
}
.wb-acct-cart-discount[hidden] { display: none !important; }
.wb-acct-cart-discount strong { color: #15803d; font-weight: 600; }
.wb-acct-cart-delivery, .wb-acct-cart-delivery-note {
  display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 4px 14px 0;
  font-size: 0.88rem; color: var(--wb-muted);
}
.wb-acct-cart-delivery[hidden], .wb-acct-cart-delivery-note[hidden], .wb-acct-cart-total.is-pay-total[hidden] { display: none !important; }
.wb-acct-cart-delivery strong { color: inherit; font-weight: 600; }
.wb-acct-cart-delivery.is-free strong { color: #15803d; }
.wb-acct-cart-delivery-note { font-size: 0.8rem; padding-top: 2px; }
.wb-acct-cart-delivery-note.is-error { color: #b91c1c; font-weight: 600; }
.wb-acct-cart-total.is-pay-total { margin-top: 8px; font-weight: 600; }
.wb-acct-button.is-pay {
  width: 100%; justify-content: center; background: var(--wb-acct-accent); color: var(--wb-acct-on-accent);
  border: 0; cursor: pointer;
}
.wb-acct-button.is-pay:hover:not(:disabled) { filter: brightness(0.96); }
.wb-acct-button.is-pay:disabled { opacity: 0.6; cursor: not-allowed; }
.wb-acct-wishlist-toolbar {
  display: flex; justify-content: flex-end; margin-bottom: 12px;
}
.wb-acct-wishlist-toolbar .wb-acct-button {
  min-height: 38px; padding: 0 1rem; font-size: 0.84rem;
  box-shadow: none;
}
.wb-acct-cart-add {
  flex: none; margin: 0; padding: 0.4rem 0.7rem; border-radius: 8px;
  border: 1px solid color-mix(in srgb, var(--wb-acct-accent) 40%, var(--wb-border));
  background: transparent; color: var(--wb-acct-accent); font: inherit; font-size: 0.78rem; font-weight: 700; cursor: pointer;
}
.wb-acct-cart-add:hover:not(:disabled) { background: color-mix(in srgb, var(--wb-acct-accent) 8%, transparent); }
.wb-acct-cart-add:disabled { opacity: 0.55; cursor: not-allowed; }
.wb-acct-cart-remove {
  flex: none; margin: 0; padding: 0.4rem 0.7rem; border-radius: 8px;
  border: 1px solid color-mix(in srgb, #b91c1c 35%, var(--wb-border));
  background: transparent; color: #b91c1c; font: inherit; font-size: 0.78rem; font-weight: 700; cursor: pointer;
}
.wb-acct-cart-remove:hover:not(:disabled) { background: color-mix(in srgb, #dc2626 8%, transparent); }
.wb-acct-cart-remove:disabled { opacity: 0.55; cursor: not-allowed; }
.wb-acct-row:has(.wb-acct-cart-remove), .wb-acct-row:has(.wb-acct-cart-add) { align-items: center; gap: 10px; }
.wb-acct-empty {
  display: grid; gap: 10px; justify-items: start; padding: 22px; border: 1px dashed var(--wb-border);
  border-radius: var(--wb-acct-field-r); color: var(--wb-muted);
}
.wb-acct-empty p { margin: 0; }
.wb-acct-link { color: var(--wb-acct-accent); font-weight: 600; text-decoration: none; }
.wb-acct-link:hover { text-decoration: underline; }

.wb-acct-form { display: grid; gap: 14px; }
.wb-acct-form-row { display: grid; gap: 14px; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); }
.wb-acct-label { display: grid; gap: 6px; font-size: 0.84rem; font-weight: 600; color: var(--wb-muted); }
.wb-acct-label.wb-acct-check {
  display: inline-flex; align-items: center; gap: 8px; align-self: end; padding-bottom: 0.75rem;
  font-weight: 600; color: var(--wb-text);
}
.wb-acct-label.wb-acct-check input { width: 1rem; height: 1rem; accent-color: var(--wb-acct-accent); }
.wb-acct-wa { display: grid; gap: 4px; }
.wb-acct-wa[hidden] { display: none !important; }
.wb-acct-wa-hint { margin: 0 0 0 1.6rem; font-size: 0.8rem; opacity: 0.7; }
.wb-acct-addresses { display: grid; gap: 14px; }
.wb-acct-address-row { align-items: flex-start; }
.wb-acct-address-row .wb-acct-row-main { gap: 4px; }
.wb-acct-address-row .wb-acct-badge { margin-left: 8px; vertical-align: middle; }
.wb-acct-badge.is-default { background: color-mix(in srgb, var(--wb-acct-accent) 14%, transparent); color: var(--wb-acct-accent); text-transform: none; letter-spacing: 0; }
.wb-acct-address-actions { display: flex; flex-wrap: wrap; gap: 8px; flex: none; }
.wb-acct-linkish {
  appearance: none; border: 0; background: transparent; color: var(--wb-acct-accent);
  font: inherit; font-size: 0.82rem; font-weight: 700; cursor: pointer; padding: 0.4rem 0.2rem;
}
.wb-acct-linkish:hover { text-decoration: underline; }
.wb-acct-form[hidden] { display: none !important; }
.wb-acct-input {
  width: 100%; border: 1px solid var(--wb-border); background: var(--wb-acct-card); color: var(--wb-text);
  border-radius: var(--wb-acct-field-r); padding: 0.7rem 0.9rem; font: inherit; font-size: 0.95rem; font-weight: 400;
}
.wb-acct-input:focus { outline: none; border-color: var(--wb-acct-accent); box-shadow: 0 0 0 4px var(--wb-acct-ring); }
.wb-acct-input[readonly] { color: var(--wb-muted); background: var(--wb-acct-soft); }
.wb-acct-message { margin: 0; padding: 10px 14px; border-radius: var(--wb-acct-field-r); font-size: 0.88rem; font-weight: 600; }
.wb-acct-message.is-ok { color: #15803d; background: color-mix(in srgb, #16a34a 10%, transparent); }
.wb-acct-message.is-error { color: #b91c1c; background: color-mix(in srgb, #dc2626 9%, transparent); }
.wb-acct-actions { display: flex; gap: 10px; }
.wb-acct-button {
  display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 44px; padding: 0 1.2rem;
  border: 0; border-radius: var(--wb-acct-field-r); background: var(--wb-acct-accent); color: var(--wb-acct-on-accent);
  font: inherit; font-weight: 700; font-size: 0.95rem; cursor: pointer; text-decoration: none;
  box-shadow: 0 10px 24px -14px color-mix(in srgb, var(--wb-acct-accent) 80%, transparent);
}
.wb-acct-button:hover { filter: brightness(1.06); }
.wb-acct-button:disabled { opacity: 0.65; cursor: default; }

.wb-acct-stats { display: grid; gap: 14px; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); margin: 22px 0; }
.wb-acct-stat {
  display: grid; gap: 4px; padding: 18px 20px; border-radius: var(--wb-acct-card-r);
  background: var(--wb-acct-card); border: 1px solid var(--wb-border); text-align: left; color: inherit;
}
.wb-acct-stat.is-action {
  appearance: none; font: inherit; cursor: pointer; width: 100%;
  transition: border-color 0.15s ease, box-shadow 0.15s ease, background 0.15s ease;
}
.wb-acct-stat.is-action:hover {
  border-color: color-mix(in srgb, var(--wb-acct-accent) 45%, var(--wb-border));
  background: color-mix(in srgb, var(--wb-acct-accent) 5%, var(--wb-acct-card));
}
.wb-acct-stat.is-action.is-active {
  border-color: color-mix(in srgb, var(--wb-acct-accent) 55%, var(--wb-border));
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--wb-acct-accent) 35%, transparent);
  background: color-mix(in srgb, var(--wb-acct-accent) 8%, var(--wb-acct-card));
}
.wb-acct-stat-value { font-family: var(--wb-font-heading); font-size: 1.6rem; font-weight: 800; letter-spacing: -0.02em; }
.wb-acct-stat-label { font-size: 0.78rem; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: var(--wb-muted); }

/* Guest prompt */
.wb-acct-guest {
  max-width: 520px; margin: 0 auto; padding: 44px 32px; text-align: center; display: grid; gap: 14px; justify-items: center;
  background: var(--wb-acct-card); border: 1px solid var(--wb-border); border-radius: var(--wb-acct-card-r);
}
.wb-acct-guest-icon {
  display: grid; place-items: center; width: 56px; height: 56px; border-radius: 16px;
  background: color-mix(in srgb, var(--wb-acct-accent) 14%, transparent); color: var(--wb-acct-accent);
}
.wb-acct-guest-icon svg { width: 26px; height: 26px; }
.wb-acct-guest .wb-acct-subtitle { margin: 0; }
.wb-acct-guest .wb-acct-button { margin-top: 6px; }

/* =========================================================================
   sidebar-tabs
   ========================================================================= */
.wb-acct-v-sidebar-tabs .wb-acct-layout { display: grid; grid-template-columns: 260px minmax(0, 1fr); gap: 24px; align-items: start; }
.wb-acct-v-sidebar-tabs .wb-acct-side {
  display: grid; gap: 18px; padding: 22px; border-radius: var(--wb-acct-card-r);
  background: var(--wb-acct-card); border: 1px solid var(--wb-border); position: sticky; top: 24px;
}
.wb-acct-v-sidebar-tabs .wb-acct-identity { flex-direction: column; align-items: flex-start; }
.wb-acct-v-sidebar-tabs .wb-acct-avatar { width: 60px; height: 60px; font-size: 1.2rem; }
.wb-acct-v-sidebar-tabs .wb-acct-tabs { flex-direction: column; gap: 4px; }
.wb-acct-v-sidebar-tabs .wb-acct-tab { width: 100%; }
.wb-acct-v-sidebar-tabs .wb-acct-logout { width: 100%; }
.wb-acct-v-sidebar-tabs .wb-acct-main {
  padding: 26px; border-radius: var(--wb-acct-card-r); background: var(--wb-acct-card); border: 1px solid var(--wb-border); min-height: 320px;
}

/* =========================================================================
   top-tabs
   ========================================================================= */
.wb-acct-v-top-tabs .wb-acct-member { max-width: 880px; margin: 0 auto; }
.wb-acct-v-top-tabs .wb-acct-topbar { display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
.wb-acct-v-top-tabs .wb-acct-tabs {
  margin: 22px 0 20px; padding: 5px; gap: 4px; border-radius: 999px; background: var(--wb-acct-soft); width: fit-content; max-width: 100%;
}
.wb-acct-v-top-tabs .wb-acct-tab { border-radius: 999px; padding: 0.5rem 1.05rem; }
.wb-acct-v-top-tabs .wb-acct-main {
  padding: 26px; border-radius: var(--wb-acct-card-r); background: var(--wb-acct-card); border: 1px solid var(--wb-border);
}

/* =========================================================================
   overview-cards — stats + tabs, one full-width workspace (scales with data)
   ========================================================================= */
.wb-acct-v-overview-cards .wb-acct-member { display: grid; gap: 0; max-width: 1080px; margin: 0 auto; }
.wb-acct-v-overview-cards .wb-acct-topbar { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
.wb-acct-v-overview-cards .wb-acct-heading { margin-bottom: 14px; }
.wb-acct-v-overview-cards .wb-acct-stats { margin: 18px 0 8px; }
.wb-acct-v-overview-cards .wb-acct-tabs {
  margin: 4px 0 16px; padding: 5px; gap: 4px; border-radius: 14px; background: var(--wb-acct-soft); width: fit-content; max-width: 100%;
}
.wb-acct-v-overview-cards .wb-acct-tab { border-radius: 10px; padding: 0.55rem 0.95rem; }
.wb-acct-v-overview-cards .wb-acct-workspace {
  min-width: 0; padding: 22px 24px; border-radius: var(--wb-acct-card-r);
  background: var(--wb-acct-card); border: 1px solid var(--wb-border);
  box-shadow: 0 18px 40px -32px color-mix(in srgb, var(--wb-text) 40%, transparent);
}
.wb-acct-v-overview-cards .wb-acct-panel { gap: 14px; }
.wb-acct-v-overview-cards .wb-acct-panel-title { display: flex; align-items: center; gap: 10px; margin-bottom: 2px; }
.wb-acct-v-overview-cards .wb-acct-panel-title::before {
  content: ""; width: 8px; height: 8px; border-radius: 50%; background: var(--wb-acct-accent);
}
.wb-acct-v-overview-cards .wb-acct-list {
  gap: 0; max-height: min(52vh, 520px); overflow: auto; -webkit-overflow-scrolling: touch;
  border: 1px solid var(--wb-border); border-radius: var(--wb-acct-field-r); background: color-mix(in srgb, var(--wb-text) 2%, var(--wb-acct-card));
}
.wb-acct-v-overview-cards .wb-acct-row {
  border: 0; border-bottom: 1px solid color-mix(in srgb, var(--wb-border) 85%, transparent);
  border-radius: 0; padding: 10px 12px; background: transparent; gap: 12px;
}
.wb-acct-v-overview-cards .wb-acct-row:last-child { border-bottom: 0; }
.wb-acct-v-overview-cards .wb-acct-thumb { width: 40px; height: 40px; border-radius: 8px; }
.wb-acct-v-overview-cards .wb-acct-row-sub { font-size: 0.78rem; }
.wb-acct-v-overview-cards .wb-acct-cart-total {
  margin-top: 4px; padding: 12px 4px 0; position: sticky; bottom: 0;
  background: linear-gradient(180deg, transparent, var(--wb-acct-card) 28%);
}
.wb-acct-v-overview-cards .wb-acct-cart-remove { padding: 0.35rem 0.6rem; font-size: 0.74rem; }
.wb-acct-v-overview-cards .wb-acct-form-row { grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); }

/* =========================================================================
   minimal-list
   ========================================================================= */
.wb-acct-v-minimal-list .wb-acct-member { max-width: 720px; margin: 0 auto; }
.wb-acct-v-minimal-list .wb-acct-topbar {
  display: flex; align-items: flex-end; justify-content: space-between; gap: 16px; flex-wrap: wrap; padding-bottom: 22px;
  border-bottom: 1px solid var(--wb-border);
}
.wb-acct-v-minimal-list .wb-acct-heading { margin-bottom: 14px; }
.wb-acct-v-minimal-list .wb-acct-title { font-size: clamp(2rem, 3.4vw, 2.8rem); }
.wb-acct-v-minimal-list .wb-acct-avatar { border-radius: 12px; }
.wb-acct-v-minimal-list .wb-acct-main { display: grid; }
.wb-acct-v-minimal-list .wb-acct-panel { padding: 28px 0; border-bottom: 1px solid var(--wb-border); }
.wb-acct-v-minimal-list .wb-acct-panel:last-child { border-bottom: 0; }
.wb-acct-v-minimal-list .wb-acct-panel-title { font-size: 0.8rem; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: var(--wb-muted); font-family: var(--wb-font-body); }
.wb-acct-v-minimal-list .wb-acct-row { border: 0; border-radius: 0; padding: 12px 0; border-bottom: 1px solid var(--wb-border); background: transparent; }
.wb-acct-v-minimal-list .wb-acct-list { gap: 0; }
.wb-acct-v-minimal-list .wb-acct-row:last-child { border-bottom: 0; }
.wb-acct-v-minimal-list .wb-acct-logout { border: 0; padding: 0; text-decoration: underline; text-underline-offset: 4px; color: var(--wb-muted); }
.wb-acct-v-minimal-list .wb-acct-logout:hover { background: transparent; color: var(--wb-text); }
.wb-acct-v-minimal-list .wb-acct-button { border-radius: 0; }
.wb-acct-v-minimal-list .wb-acct-input { border-radius: 0; border-width: 0 0 1px; padding-left: 0; padding-right: 0; background: transparent; }
.wb-acct-v-minimal-list .wb-acct-input:focus { box-shadow: none; }
.wb-acct-v-minimal-list .wb-acct-empty { border-left: 0; border-right: 0; border-top: 0; border-radius: 0; padding-left: 0; }

/* =========================================================================
   dark-panel
   ========================================================================= */
.wb-acct-dark {
  --wb-acct-panel: color-mix(in srgb, var(--wb-acct-accent) 12%, #0b0d17);
  --wb-text: #f8fafc;
  --wb-muted: rgba(248, 250, 252, 0.62);
  --wb-border: rgba(248, 250, 252, 0.12);
  --wb-acct-card: rgba(255, 255, 255, 0.05);
  --wb-acct-soft: rgba(255, 255, 255, 0.07);
  color: var(--wb-text); color-scheme: dark;
}
.wb-acct-v-dark-panel .wb-acct-member {
  position: relative; overflow: hidden; padding: 32px; border-radius: calc(var(--wb-acct-card-r) + 6px);
  background:
    radial-gradient(900px 400px at 100% -10%, color-mix(in srgb, var(--wb-acct-accent) 38%, transparent), transparent 60%),
    radial-gradient(600px 300px at -10% 110%, color-mix(in srgb, var(--wb-acct-accent) 22%, transparent), transparent 60%),
    var(--wb-acct-panel);
  box-shadow: 0 40px 80px -50px rgba(0, 0, 0, 0.8);
}
.wb-acct-v-dark-panel .wb-acct-layout { display: grid; grid-template-columns: 240px minmax(0, 1fr); gap: 28px; align-items: start; }
.wb-acct-v-dark-panel .wb-acct-side { display: grid; gap: 18px; }
.wb-acct-v-dark-panel .wb-acct-identity { flex-direction: column; align-items: flex-start; }
.wb-acct-v-dark-panel .wb-acct-avatar { width: 64px; height: 64px; border-radius: 18px; background: var(--wb-acct-accent); color: var(--wb-acct-on-accent); font-size: 1.25rem; }
.wb-acct-v-dark-panel .wb-acct-tabs { flex-direction: column; gap: 4px; }
.wb-acct-v-dark-panel .wb-acct-tab { color: var(--wb-muted); }
.wb-acct-v-dark-panel .wb-acct-tab:hover { color: var(--wb-text); }
.wb-acct-v-dark-panel .wb-acct-tab.is-active { background: rgba(255, 255, 255, 0.1); color: var(--wb-text); box-shadow: inset 3px 0 0 var(--wb-acct-accent); }
.wb-acct-v-dark-panel .wb-acct-main {
  padding: 26px; border-radius: var(--wb-acct-card-r); background: rgba(255, 255, 255, 0.04); border: 1px solid var(--wb-border);
  backdrop-filter: blur(12px); min-height: 320px;
}
.wb-acct-v-dark-panel .wb-acct-row { background: rgba(255, 255, 255, 0.04); }
.wb-acct-v-dark-panel .wb-acct-input { background: rgba(0, 0, 0, 0.25); }
.wb-acct-v-dark-panel .wb-acct-badge.is-paid, .wb-acct-v-dark-panel .wb-acct-badge.is-delivered { color: #86efac; }
.wb-acct-v-dark-panel .wb-acct-badge.is-pending { color: #fcd34d; }
.wb-acct-v-dark-panel .wb-acct-badge.is-processing, .wb-acct-v-dark-panel .wb-acct-badge.is-shipped { color: #7dd3fc; }
.wb-acct-v-dark-panel .wb-acct-badge.is-failed, .wb-acct-v-dark-panel .wb-acct-badge.is-cancelled { color: #fca5a5; }
.wb-acct-v-dark-panel .wb-acct-badge.is-returned { color: #c4b5fd; }
.wb-acct-v-dark-panel .wb-acct-badge.is-refund-pending { color: #fcd34d; }
.wb-acct-v-dark-panel .wb-acct-badge.is-refund-processed { color: #86efac; }
.wb-acct-v-dark-panel .wb-acct-badge.is-refund-failed { color: #fca5a5; }
.wb-acct-v-dark-panel .wb-acct-message.is-ok { color: #86efac; }
.wb-acct-v-dark-panel .wb-acct-message.is-error { color: #fca5a5; }
.wb-acct-v-dark-panel .wb-acct-guest { background: rgba(255, 255, 255, 0.05); }

/* =========================================================================
   responsive (container: .wb-site)
   ========================================================================= */
@container wb-site (max-width: 760px) {
  .wb-acct-v-sidebar-tabs .wb-acct-layout, .wb-acct-v-dark-panel .wb-acct-layout { grid-template-columns: 1fr; }
  .wb-acct-v-sidebar-tabs .wb-acct-side { position: static; }
  .wb-acct-v-sidebar-tabs .wb-acct-tabs, .wb-acct-v-dark-panel .wb-acct-tabs { flex-direction: row; }
  .wb-acct-v-sidebar-tabs .wb-acct-tab, .wb-acct-v-dark-panel .wb-acct-tab { width: auto; }
  .wb-acct-v-sidebar-tabs .wb-acct-identity, .wb-acct-v-dark-panel .wb-acct-identity { flex-direction: row; align-items: center; }
  .wb-acct-v-dark-panel .wb-acct-member { padding: 20px; }
  .wb-acct-v-sidebar-tabs .wb-acct-main, .wb-acct-v-top-tabs .wb-acct-main, .wb-acct-v-dark-panel .wb-acct-main,
  .wb-acct-v-overview-cards .wb-acct-workspace { padding: 18px; }
  .wb-acct-v-overview-cards .wb-acct-tabs { width: 100%; }
  .wb-acct-v-overview-cards .wb-acct-list { max-height: min(60vh, 420px); }
  .wb-acct-row { flex-wrap: wrap; gap: 10px; }
  .wb-acct-row .wb-acct-badges { order: 3; flex: 1 1 auto; }
  .wb-acct-row-amount { margin-left: auto; }
  .wb-acct-v-overview-cards .wb-acct-row-amount { width: auto; margin-left: auto; }
}

/* =========================================================================
   success popup + order detail / timeline
   ========================================================================= */
.wb-acct-row.is-clickable { cursor: pointer; }
.wb-acct-row.is-clickable:hover { background: color-mix(in srgb, var(--wb-acct-accent) 6%, transparent); }
.wb-acct-success-modal, .wb-acct-order-modal, .wb-guest-address-modal, .wb-order-track-modal {
  /* Re-declare tokens: these modals mount on body, outside .wb-acct-root / .wb-site. */
  --wb-acct-accent: var(--wb-primary, #194a7a);
  --wb-acct-on-accent: var(--wb-on-primary, #ffffff);
  --wb-acct-card: var(--wb-bg, #ffffff);
  --wb-acct-soft: color-mix(in srgb, var(--wb-text, #1a1d23) 6%, var(--wb-bg, #ffffff));
  --wb-acct-field-r: max(min(var(--wb-radius, 8px), 12px), 4px);
  --wb-acct-card-r: calc(var(--wb-radius, 8px) + 10px);
  --wb-acct-ring: color-mix(in srgb, var(--wb-primary, #194a7a) 18%, transparent);
  --wb-border: color-mix(in srgb, var(--wb-text, #1a1d23) 12%, transparent);
  position: fixed; inset: 0; z-index: 1000; display: grid; place-items: center;
  padding: max(12px, env(safe-area-inset-top)) max(12px, env(safe-area-inset-right)) max(12px, env(safe-area-inset-bottom)) max(12px, env(safe-area-inset-left));
  box-sizing: border-box; overflow: auto; color: var(--wb-text, #1a1d23);
  font-family: var(--wb-font-body, system-ui, -apple-system, "Segoe UI", sans-serif);
}
/* Editor canvas: keep the popup inside the section, not over the whole builder UI. */
/* The backdrop covers the whole section (not just the content column), and a tall popup starts at the top
   instead of being centred past the section's top edge, where it couldn't be scrolled to. */
.wb-account:has(.wb-acct-root.is-editor-preview) { position: relative; }
.wb-acct-root.is-editor-preview { position: static; min-height: 640px; }
.wb-acct-root.is-editor-preview .wb-acct-success-modal,
.wb-acct-root.is-editor-preview .wb-acct-order-modal {
  position: absolute; z-index: 5; align-items: safe center;
}
.wb-acct-root.is-editor-preview .wb-acct-success-dialog,
.wb-acct-root.is-editor-preview .wb-acct-order-dialog { max-height: calc(100% - 24px); }
.wb-acct-success-modal[hidden], .wb-acct-order-modal[hidden] { display: none !important; }
.wb-acct-success-backdrop, .wb-acct-order-backdrop {
  position: absolute; inset: 0; border: 0; padding: 0; margin: 0; cursor: pointer;
  background: rgba(11, 18, 32, 0.72);
}
.wb-acct-success-dialog, .wb-acct-order-dialog {
  position: relative; z-index: 1; width: min(440px, 100%); max-height: min(88vh, 720px); overflow: auto;
  box-sizing: border-box; padding: 28px 24px; border-radius: calc(var(--wb-acct-card-r) + 4px);
  /* Solid fallback first — modal is on body and must never be see-through. */
  background-color: #ffffff !important;
  background-color: var(--wb-bg, #ffffff) !important;
  color: var(--wb-text, #1a1d23);
  border: 1px solid var(--wb-border);
  box-shadow: 0 24px 48px rgba(0, 0, 0, 0.34);
  isolation: isolate;
}
.wb-acct-order-dialog { width: min(560px, 100%); }
.wb-acct-success-dialog.is-celebration {
  text-align: center;
  background-image:
    radial-gradient(circle at 20% 0%, color-mix(in srgb, var(--wb-acct-accent) 18%, transparent), transparent 45%),
    radial-gradient(circle at 90% 10%, color-mix(in srgb, #f59e0b 14%, transparent), transparent 40%);
  background-color: var(--wb-bg, #ffffff) !important;
}
.wb-acct-success-dialog.is-receipt { border-radius: 4px; border-style: dashed; }
.wb-acct-success-kicker { margin: 0 0 8px; font-size: 0.78rem; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: var(--wb-muted); }
.wb-acct-success-title { margin: 0; font-family: var(--wb-font-heading); font-size: 1.55rem; line-height: 1.2; }
.wb-acct-success-text { margin: 10px 0 0; color: var(--wb-muted); }
.wb-acct-success-meta { margin: 18px 0 0; padding: 12px 14px; border-radius: var(--wb-acct-field-r); background: var(--wb-acct-soft); display: grid; gap: 4px; color: var(--wb-text); }
.wb-acct-order-dialog .wb-acct-panel-title { color: var(--wb-text); }
.wb-acct-order-dialog .wb-acct-order-item { color: var(--wb-text); }
.wb-acct-order-dialog .wb-acct-timeline-label { color: var(--wb-text); }
.wb-acct-success-actions { display: grid; gap: 8px; margin-top: 20px; }
.wb-acct-order-head { display: flex; justify-content: space-between; gap: 12px; align-items: flex-start; margin-bottom: 18px; }
.wb-acct-order-close {
  flex: none; border: 0; background: transparent; font: inherit; font-size: 1.4rem; line-height: 1; cursor: pointer; color: var(--wb-muted);
}
.wb-acct-invoice-actions { margin: 10px 0 4px; }
.wb-acct-invoice-download {
  display: inline-flex; align-items: center; gap: 6px;
  border: 1px solid var(--wb-border); border-radius: 999px;
  padding: 7px 12px; font-size: 0.86rem; font-weight: 600;
  color: var(--wb-text); text-decoration: none; background: var(--wb-surface, #fff);
}
.wb-acct-invoice-download:hover { border-color: var(--wb-text); }
.wb-acct-order-items { display: grid; gap: 8px; margin: 16px 0; }
.wb-acct-order-item { display: flex; justify-content: space-between; gap: 12px; font-size: 0.92rem; }
.wb-acct-order-item span { color: var(--wb-muted); }
.wb-acct-timeline { display: grid; gap: 0; margin: 8px 0 0; padding: 0; list-style: none; }
.wb-acct-timeline-step {
  display: grid; grid-template-columns: 18px 1fr; gap: 12px; position: relative; padding: 0 0 18px;
}
.wb-acct-timeline-step:last-child { padding-bottom: 0; }
.wb-acct-timeline-dot {
  width: 18px; height: 18px; border-radius: 50%; border: 2px solid var(--wb-border);
  background: var(--wb-acct-card); margin-top: 2px; z-index: 1;
}
.wb-acct-timeline-step.is-done .wb-acct-timeline-dot {
  background: var(--wb-acct-accent); border-color: var(--wb-acct-accent);
}
.wb-acct-timeline-step.is-current .wb-acct-timeline-dot {
  box-shadow: 0 0 0 4px color-mix(in srgb, var(--wb-acct-accent) 22%, transparent);
  border-color: var(--wb-acct-accent);
}
.wb-acct-timeline-step::before {
  content: ""; position: absolute; left: 8px; top: 20px; bottom: 0; width: 2px;
  background: color-mix(in srgb, var(--wb-border) 90%, transparent);
}
.wb-acct-timeline-step:last-child::before { display: none; }
.wb-acct-timeline-step.is-done::before { background: color-mix(in srgb, var(--wb-acct-accent) 55%, transparent); }
.wb-acct-timeline-label { font-weight: 700; font-size: 0.92rem; }
.wb-acct-timeline-time { display: block; margin-top: 2px; font-size: 0.78rem; color: var(--wb-muted); }
.wb-acct-timeline-note { display: block; margin-top: 4px; font-size: 0.8rem; color: var(--wb-muted); }
.wb-acct-steps {
  display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; margin: 12px 0 0;
}
.wb-acct-step {
  text-align: center; padding: 10px 6px; border-radius: var(--wb-acct-field-r);
  border: 1px solid var(--wb-border); font-size: 0.72rem; font-weight: 700; color: var(--wb-muted);
}
.wb-acct-step.is-done, .wb-acct-step.is-current {
  border-color: color-mix(in srgb, var(--wb-acct-accent) 45%, var(--wb-border));
  color: var(--wb-acct-accent); background: color-mix(in srgb, var(--wb-acct-accent) 8%, transparent);
}
.wb-acct-order-compact .wb-acct-timeline-step { grid-template-columns: 1fr; padding-bottom: 12px; border-bottom: 1px solid var(--wb-border); }
.wb-acct-order-compact .wb-acct-timeline-step::before, .wb-acct-order-compact .wb-acct-timeline-dot { display: none; }
.wb-acct-row-cancel {
  appearance: none; margin: 0; border: 0; background: transparent; color: #b91c1c;
  font: inherit; font-size: 0.78rem; font-weight: 600; padding: 0.15rem 0.2rem; cursor: pointer;
  line-height: 1.2; text-decoration: underline; text-underline-offset: 2px;
}
.wb-acct-row-cancel:hover { color: #991b1b; }
.wb-acct-row-invoice {
  appearance: none; margin: 0; border: 1px solid var(--wb-border); background: var(--wb-surface, #fff);
  color: var(--wb-text); font: inherit; font-size: 0.72rem; font-weight: 600;
  padding: 0.15rem 0.55rem; border-radius: 999px; cursor: pointer; line-height: 1.2;
}
.wb-acct-row-invoice:hover { border-color: var(--wb-text); }
.wb-acct-cancel { margin-top: 14px; padding-top: 14px; border-top: 1px solid var(--wb-border); }
.wb-acct-cancel-open {
  appearance: none; margin: 0; padding: 0; border: 0; background: transparent;
  color: #b91c1c; font: inherit; font-size: 0.88rem; font-weight: 600; cursor: pointer;
  text-decoration: underline; text-underline-offset: 3px;
}
.wb-acct-cancel-open:hover { color: #991b1b; }
.wb-acct-cancel-open[hidden] { display: none !important; }
.wb-acct-cancel-form {
  display: grid; gap: 10px; margin: 0; padding: 12px 14px;
  border: 1px solid var(--wb-border); border-radius: var(--wb-acct-field-r);
  background: var(--wb-acct-soft, color-mix(in srgb, var(--wb-text) 3%, transparent));
}
.wb-acct-cancel-form[hidden] { display: none !important; }
.wb-acct-order-tracking[hidden] { display: none !important; }
.wb-acct-cancel-title { margin: 0; font-size: 0.92rem; font-weight: 700; color: var(--wb-text); }
.wb-acct-cancel-label { display: grid; gap: 6px; font-size: 0.8rem; font-weight: 600; color: var(--wb-muted); }
.wb-acct-cancel-reason {
  width: 100%; box-sizing: border-box; min-height: 64px; max-height: 140px; resize: vertical;
  padding: 9px 11px; border-radius: calc(var(--wb-acct-field-r) - 2px); border: 1px solid var(--wb-border);
  background: var(--wb-acct-card, var(--wb-bg)); color: var(--wb-text); font: inherit; font-size: 0.9rem; font-weight: 400;
}
.wb-acct-cancel-hint { margin: 0; font-size: 0.76rem; color: var(--wb-muted); font-weight: 400; }
.wb-acct-cancel-actions { display: flex; flex-wrap: wrap; gap: 8px; justify-content: flex-end; margin-top: 2px; }
.wb-acct-cancel-keep, .wb-acct-cancel-confirm {
  appearance: none; margin: 0; font: inherit; font-size: 0.84rem; font-weight: 600;
  padding: 0.55rem 0.95rem; border-radius: 8px; cursor: pointer; line-height: 1.2;
}
.wb-acct-cancel-keep {
  border: 1px solid var(--wb-border); background: transparent; color: var(--wb-text);
}
.wb-acct-cancel-keep:hover { background: color-mix(in srgb, var(--wb-text) 4%, transparent); }
.wb-acct-cancel-confirm { border: 0; background: #b91c1c; color: #fff; }
.wb-acct-cancel-confirm:hover { filter: brightness(0.95); }
.wb-acct-cancel-confirm:disabled, .wb-acct-cancel-keep:disabled { opacity: 0.6; cursor: not-allowed; }
.wb-acct-cancel-reason-view { margin: 14px 0 0; font-size: 0.88rem; color: var(--wb-muted); }
.wb-acct-row-return {
  appearance: none; margin: 0; border: 0; background: transparent; color: #6d28d9;
  font: inherit; font-size: 0.78rem; font-weight: 600; padding: 0.15rem 0.2rem; cursor: pointer;
  line-height: 1.2; text-decoration: underline; text-underline-offset: 2px;
}
.wb-acct-row-return:hover { color: #5b21b6; }
.wb-acct-return { margin-top: 14px; padding-top: 14px; border-top: 1px solid var(--wb-border); }
.wb-acct-return-open {
  appearance: none; margin: 0; padding: 0; border: 0; background: transparent;
  color: #6d28d9; font: inherit; font-size: 0.88rem; font-weight: 600; cursor: pointer;
  text-decoration: underline; text-underline-offset: 3px;
}
.wb-acct-return-open:hover { color: #5b21b6; }
.wb-acct-return-open[hidden] { display: none !important; }
.wb-acct-return-form {
  display: grid; gap: 10px; margin: 0; padding: 12px 14px;
  border: 1px solid color-mix(in srgb, #6d28d9 24%, var(--wb-border));
  border-radius: var(--wb-acct-field-r);
  background: color-mix(in srgb, #6d28d9 5%, transparent);
}
.wb-acct-return-form[hidden] { display: none !important; }
.wb-acct-return-title { margin: 0; font-size: 0.92rem; font-weight: 700; color: var(--wb-text); }
.wb-acct-return-label { display: grid; gap: 6px; font-size: 0.8rem; font-weight: 600; color: var(--wb-muted); }
.wb-acct-return-reason {
  width: 100%; box-sizing: border-box; min-height: 64px; max-height: 140px; resize: vertical;
  padding: 9px 11px; border-radius: calc(var(--wb-acct-field-r) - 2px); border: 1px solid var(--wb-border);
  background: var(--wb-acct-card, var(--wb-bg)); color: var(--wb-text); font: inherit; font-size: 0.9rem; font-weight: 400;
}
.wb-acct-return-hint { margin: 0; font-size: 0.76rem; color: var(--wb-muted); font-weight: 400; }
.wb-acct-return-actions { display: flex; flex-wrap: wrap; gap: 8px; justify-content: flex-end; margin-top: 2px; }
.wb-acct-return-keep, .wb-acct-return-confirm {
  appearance: none; margin: 0; font: inherit; font-size: 0.84rem; font-weight: 600;
  padding: 0.55rem 0.95rem; border-radius: 8px; cursor: pointer; line-height: 1.2;
}
.wb-acct-return-keep {
  border: 1px solid var(--wb-border); background: transparent; color: var(--wb-text);
}
.wb-acct-return-keep:hover { background: color-mix(in srgb, var(--wb-text) 4%, transparent); }
.wb-acct-return-confirm { border: 0; background: #6d28d9; color: #fff; }
.wb-acct-return-confirm:hover { filter: brightness(0.95); }
.wb-acct-return-confirm:disabled, .wb-acct-return-keep:disabled { opacity: 0.6; cursor: not-allowed; }
.wb-acct-return-reason-view { margin: 14px 0 0; font-size: 0.88rem; color: var(--wb-muted); }
.wb-acct-form-msg { margin: 0; font-size: 0.82rem; }
.wb-acct-form-msg.is-error { color: #b91c1c; }
.wb-acct-form-msg.is-ok { color: #15803d; }

/* Guest checkout: add / edit delivery address */
.wb-guest-address-backdrop {
  position: absolute; inset: 0; border: 0; padding: 0; margin: 0; cursor: pointer;
  background: rgba(11, 18, 32, 0.72);
}
.wb-guest-address-dialog {
  position: relative; z-index: 1; width: min(440px, 100%); max-height: min(90vh, 720px);
  display: flex; flex-direction: column; box-sizing: border-box; overflow: hidden;
  border-radius: calc(var(--wb-acct-card-r) + 2px);
  background-color: var(--wb-bg, #ffffff) !important;
  color: var(--wb-text, #1a1d23);
  border: 1px solid var(--wb-border);
  box-shadow: 0 24px 48px rgba(0, 0, 0, 0.34);
  isolation: isolate;
}
.wb-guest-address-head {
  display: flex; align-items: flex-start; justify-content: space-between; gap: 12px;
  flex: none; padding: 20px 20px 14px; border-bottom: 1px solid var(--wb-border);
}
.wb-guest-address-copy { display: grid; gap: 4px; min-width: 0; padding-right: 4px; }
.wb-guest-address-kicker {
  margin: 0; font-size: 0.72rem; font-weight: 700; letter-spacing: 0.08em;
  text-transform: uppercase; color: var(--wb-acct-accent);
  font-family: var(--wb-font-body, system-ui, sans-serif);
}
.wb-guest-address-title {
  margin: 0; font-size: 1.2rem; font-weight: 700; letter-spacing: -0.02em; line-height: 1.25;
  font-family: var(--wb-font-body, system-ui, sans-serif); color: var(--wb-text, #1a1d23);
}
.wb-guest-address-close {
  flex: none; width: 36px; height: 36px; margin: -4px -4px 0 0; border: 0; border-radius: 999px;
  background: color-mix(in srgb, var(--wb-text) 8%, transparent); color: var(--wb-text);
  font-size: 1.15rem; line-height: 1; cursor: pointer;
}
.wb-guest-address-close:hover { background: color-mix(in srgb, var(--wb-text) 14%, transparent); }
.wb-guest-address-body {
  flex: 1 1 auto; min-height: 0; overflow-x: hidden; overflow-y: auto; -webkit-overflow-scrolling: touch;
  padding: 18px 20px 8px;
}
.wb-guest-address-form { display: grid; gap: 12px; margin: 0; }
.wb-guest-address-row { display: grid; gap: 12px; grid-template-columns: 1fr 1fr; }
.wb-guest-address-label {
  display: grid; gap: 6px; margin: 0; font-size: 0.82rem; font-weight: 600; color: var(--wb-muted);
  font-family: var(--wb-font-body, system-ui, sans-serif);
}
.wb-guest-address-input {
  width: 100%; box-sizing: border-box; min-height: 44px;
  border: 1px solid var(--wb-border); border-radius: var(--wb-acct-field-r);
  background: var(--wb-acct-card, #fff); color: var(--wb-text, #1a1d23);
  padding: 0.7rem 0.9rem; font: inherit; font-size: 0.95rem; font-weight: 400;
  font-family: var(--wb-font-body, system-ui, sans-serif);
}
.wb-guest-address-input:focus {
  outline: none; border-color: var(--wb-acct-accent);
  box-shadow: 0 0 0 4px var(--wb-acct-ring);
}
.wb-guest-address-error {
  margin: 0; padding: 10px 12px; border-radius: var(--wb-acct-field-r);
  font-size: 0.86rem; font-weight: 600; color: #b91c1c;
  background: color-mix(in srgb, #dc2626 9%, transparent);
}
.wb-guest-address-error[hidden] { display: none !important; }
.wb-guest-address-actions {
  flex: none; display: grid; gap: 8px; padding: 14px 20px 18px;
  border-top: 1px solid var(--wb-border); background: var(--wb-acct-soft);
}
.wb-guest-address-actions .wb-acct-button {
  width: 100%; min-height: 46px; border-radius: var(--wb-acct-field-r);
  font-family: var(--wb-font-body, system-ui, sans-serif);
}
.wb-guest-address-actions .wb-acct-button.is-ghost {
  background: transparent; color: var(--wb-text); border: 1px solid var(--wb-border);
  box-shadow: none;
}
.wb-guest-address-actions .wb-acct-button.is-ghost:hover { background: color-mix(in srgb, var(--wb-text) 4%, transparent); }

/* Public order tracking overlay (?wbOrderTrack=) */
.wb-order-track-backdrop {
  position: absolute; inset: 0; border: 0; padding: 0; margin: 0; cursor: pointer;
  background: rgba(11, 18, 32, 0.72);
}
.wb-order-track-dialog {
  position: relative; z-index: 1; width: min(440px, 100%); max-height: min(90vh, 720px);
  display: flex; flex-direction: column; box-sizing: border-box; overflow: hidden;
  border-radius: calc(var(--wb-acct-card-r) + 2px);
  background-color: var(--wb-bg, #ffffff) !important;
  color: var(--wb-text, #1a1d23);
  border: 1px solid var(--wb-border);
  box-shadow: 0 24px 48px rgba(0, 0, 0, 0.34);
  isolation: isolate;
  font-family: var(--wb-font-body, system-ui, -apple-system, "Segoe UI", sans-serif);
}
.wb-order-track-head {
  display: flex; align-items: flex-start; justify-content: space-between; gap: 12px;
  flex: none; padding: 20px 20px 14px; border-bottom: 1px solid var(--wb-border);
}
.wb-order-track-copy { display: grid; gap: 4px; min-width: 0; }
.wb-order-track-kicker {
  margin: 0; font-size: 0.72rem; font-weight: 700; letter-spacing: 0.08em;
  text-transform: uppercase; color: var(--wb-acct-accent);
}
.wb-order-track-title {
  margin: 0; font-size: 1.2rem; font-weight: 700; letter-spacing: -0.02em; line-height: 1.25;
  color: var(--wb-text, #1a1d23);
}
.wb-order-track-close {
  flex: none; width: 36px; height: 36px; margin: -4px -4px 0 0; border: 0; border-radius: 999px;
  background: color-mix(in srgb, var(--wb-text) 8%, transparent); color: var(--wb-text);
  font-size: 1.15rem; line-height: 1; cursor: pointer;
}
.wb-order-track-close:hover { background: color-mix(in srgb, var(--wb-text) 14%, transparent); }
.wb-order-track-body {
  flex: 1 1 auto; min-height: 0; overflow-x: hidden; overflow-y: auto;
  padding: 18px 20px; display: grid; gap: 14px;
}
.wb-order-track-loading, .wb-order-track-error {
  margin: 0; color: var(--wb-muted); font-size: 0.95rem; line-height: 1.45;
}
.wb-order-track-error { color: #b91c1c; }
.wb-order-track-notice { margin: 0 0 12px; padding: 10px 12px; border-radius: 10px; background: color-mix(in srgb, #047857 10%, transparent); color: #047857; font-weight: 600; font-size: 0.9rem; }
.wb-order-track-reason { display: flex; flex-direction: column; gap: 12px; }
.wb-order-track-reason p { margin: 0; }
.wb-order-track-label { display: flex; flex-direction: column; gap: 6px; font-size: 0.9rem; font-weight: 600; }
.wb-order-track-input { width: 100%; box-sizing: border-box; padding: 10px 12px; border: 1px solid color-mix(in srgb, currentColor 22%, transparent); border-radius: 10px; font: inherit; font-weight: 400; background: transparent; color: inherit; resize: vertical; }
.wb-order-track-reason-actions { display: flex; gap: 8px; }
.wb-order-track-reason-actions .wb-acct-button { margin: 0; min-height: 44px; box-sizing: border-box; }
.wb-order-track-reason-actions .wb-acct-button.is-pay { flex: 1; }
.wb-order-track-reason-actions .wb-acct-button.is-ghost { background: transparent; color: var(--wb-text); border: 1px solid var(--wb-border); box-shadow: none; }
a.wb-acct-row-cancel, a.wb-acct-row-return, a.wb-acct-row-invoice { text-decoration: none; }
.wb-order-track-summary {
  display: grid; gap: 10px; padding: 14px; border-radius: var(--wb-acct-field-r);
  background: var(--wb-acct-soft); border: 1px solid var(--wb-border);
}
.wb-order-track-row {
  display: flex; align-items: baseline; justify-content: space-between; gap: 12px;
  margin: 0; font-size: 0.92rem; line-height: 1.35;
}
.wb-order-track-row span { color: var(--wb-muted); font-weight: 600; }
.wb-order-track-row strong { color: var(--wb-text); font-weight: 700; text-align: right; }
.wb-order-track-badge {
  display: inline-flex; align-items: center; padding: 0.2rem 0.55rem; border-radius: 999px;
  font-size: 0.75rem; font-weight: 700; letter-spacing: 0.04em; text-transform: uppercase;
  background: color-mix(in srgb, var(--wb-acct-accent) 14%, transparent); color: var(--wb-acct-accent);
}
.wb-order-track-badge.is-paid,
.wb-order-track-badge.is-processing { background: color-mix(in srgb, #16a34a 14%, transparent); color: #15803d; }
.wb-order-track-badge.is-failed,
.wb-order-track-badge.is-cancelled { background: color-mix(in srgb, #dc2626 12%, transparent); color: #b91c1c; }
.wb-order-track-items { display: grid; gap: 8px; margin: 0; padding: 0; list-style: none; }
.wb-order-track-item {
  display: flex; align-items: flex-start; justify-content: space-between; gap: 12px;
  padding: 10px 0; border-bottom: 1px solid var(--wb-border); font-size: 0.9rem; line-height: 1.35;
}
.wb-order-track-item:last-child { border-bottom: 0; padding-bottom: 0; }
.wb-order-track-item-main { display: grid; gap: 2px; min-width: 0; }
.wb-order-track-item-main strong { font-weight: 700; color: var(--wb-text); }
.wb-order-track-item-main span { color: var(--wb-muted); font-size: 0.82rem; }
.wb-order-track-item-price { flex: none; font-weight: 700; color: var(--wb-text); }
.wb-order-track-actions {
  flex: none; display: grid; gap: 8px; padding: 14px 20px 18px;
  border-top: 1px solid var(--wb-border); background: var(--wb-acct-soft);
}
.wb-order-track-actions .wb-acct-button { width: 100%; min-height: 46px; box-sizing: border-box; }
.wb-order-track-actions .wb-acct-button.is-ghost {
  background: transparent; color: var(--wb-text); border: 1px solid var(--wb-border); box-shadow: none;
}
.wb-order-track-actions .wb-acct-button[hidden] { display: none !important; }
@media (max-width: 640px) {
  .wb-acct-steps { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .wb-guest-address-row { grid-template-columns: 1fr; }
  .wb-guest-address-dialog { width: min(100%, 100%); max-height: min(92vh, 100%); border-radius: 16px; }
  .wb-order-track-dialog { border-radius: 16px; }
}

/* Item photos in order lists. */
.wb-acct-order-thumbs { display: flex; flex-wrap: nowrap; gap: 6px; margin-top: 8px; }
@media (max-width: 640px) {
  [data-wb-account-list="orders"] .wb-acct-row:has(.wb-acct-order-thumbs) { flex-wrap: wrap; }
  [data-wb-account-list="orders"] .wb-acct-row:has(.wb-acct-order-thumbs) > .wb-acct-row-main { flex: 1 1 100%; }
}
.wb-acct-order-thumb {
  position: relative; display: grid; place-items: center; width: 46px; height: 46px; overflow: hidden;
  border-radius: 10px; border: 1px solid var(--wb-border); background: color-mix(in srgb, var(--wb-border) 35%, #fff);
  font-size: 14px; font-weight: 700; color: var(--wb-muted);
}
.wb-acct-order-thumb img { width: 100%; height: 100%; object-fit: cover; }
.wb-acct-order-thumb small {
  position: absolute; right: 2px; bottom: 2px; padding: 0 4px; border-radius: 6px; font-size: 10px; font-weight: 700;
  background: rgba(0,0,0,.62); color: #fff;
}
/* Bill details wrapper (plain in the standard cart). */
.wb-acct-bill { display: contents; }
.wb-acct-bill-title { display: none; }
/* "Fresh" cart: items beside a sticky Bill details card; the account side menu stays. */
.wb-acct-cart-fresh .wb-acct-panel-cart:not([hidden]) {
  display: grid; grid-template-columns: minmax(0, 1fr) minmax(260px, 320px); gap: 16px 20px; align-items: start;
  background: transparent; border: 0; box-shadow: none; padding: 0;
}
.wb-acct-cart-fresh .wb-acct-panel-cart > * { grid-column: 1; }
.wb-acct-cart-fresh .wb-acct-panel-cart > .wb-acct-panel-title { grid-column: 1 / -1; margin: 0; font-size: 1.6rem; }
.wb-acct-cart-fresh .wb-acct-panel-cart > .wb-acct-list {
  margin: 0; padding: 6px 16px; background: #fff; border: 1px solid var(--wb-border); border-radius: 16px;
}
.wb-acct-cart-fresh .wb-acct-panel-cart > .wb-acct-bill {
  grid-column: 2; grid-row: 2 / span 6; position: sticky; top: 120px; display: grid; gap: 12px;
  padding: 18px; background: #fff; border: 1px solid var(--wb-border); border-radius: 16px;
}
.wb-acct-cart-fresh .wb-acct-bill-title { display: block; margin: 0; font-size: 1rem; font-weight: 700; }
.wb-acct-cart-fresh .wb-acct-panel-cart > .wb-acct-bill:not(:has(.wb-acct-cart-total:not([hidden]))) { display: none; }
.wb-acct-cart-fresh .wb-acct-panel-cart > .wb-acct-empty { grid-column: 1 / -1; }

/* Two-step fresh cart (shop-fresh-cart script): 1 Cart → 2 Delivery & payment. */
.wb-acct-cart-fresh .wb-acct-panel-cart > .wb-acct-panel-title { display: none; }
.wb-acct-cart-fresh .wb-acct-panel-cart > .wb-fc-head { grid-column: 1 / -1; display: grid; gap: 14px; }
.wb-fc-steps { display: flex; justify-content: flex-end; align-items: center; gap: 10px; margin: 0; padding: 0; list-style: none; font-size: 13px; }
.wb-fc-step { display: inline-flex; align-items: center; gap: 8px; color: var(--wb-muted); font-weight: 600; }
.wb-fc-step + .wb-fc-step::before { content: ""; width: 36px; height: 1px; margin-right: 2px; background: var(--wb-border); }
.wb-fc-step-dot {
  display: grid; place-items: center; width: 24px; height: 24px; border-radius: 50%;
  border: 1.5px solid var(--wb-border); font-size: 12px; font-weight: 700; color: var(--wb-muted); background: #fff;
}
.wb-fc-step.is-active { color: var(--wb-text); }
.wb-fc-step.is-active .wb-fc-step-dot { background: var(--wb-acct-accent, var(--wb-primary)); border-color: transparent; color: #fff; }
.wb-fc-step.is-done .wb-fc-step-dot { background: color-mix(in srgb, var(--wb-acct-accent, var(--wb-primary)) 12%, #fff); border-color: transparent; color: var(--wb-acct-accent, var(--wb-primary)); }
.wb-fc-title-row { display: flex; align-items: baseline; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
.wb-fc-title { margin: 0; font-size: clamp(1.6rem, 3vw, 2rem); font-weight: 700; color: var(--wb-text); }
.wb-fc-count { font-size: 0.95rem; font-weight: 500; color: var(--wb-muted); }
.wb-fc-link { border: 0; background: none; padding: 0; font: inherit; font-size: 14px; font-weight: 600; color: var(--wb-acct-accent, var(--wb-primary)); cursor: pointer; text-decoration: none; }
.wb-fc-link:hover { text-decoration: underline; }
.wb-fc-links { display: inline-flex; align-items: center; gap: 18px; }
/* The side menu already links to Orders. */
.wb-acct-cart-fresh .wb-fc-orders { display: none; }
.wb-acct-cart-fresh .wb-acct-panel-cart > .wb-fc-note {
  margin: 0; padding: 10px 14px; border-radius: 12px; font-size: 13.5px; color: var(--wb-text);
  background: color-mix(in srgb, var(--wb-acct-accent, var(--wb-primary)) 9%, #fff);
}
.wb-acct-cart-fresh .wb-acct-panel-cart > .wb-fc-more {
  display: block; padding: 12px; border: 1.5px dashed var(--wb-border); border-radius: 14px; text-align: center;
  font-size: 14px; font-weight: 600; color: var(--wb-text); text-decoration: none;
}
.wb-acct-cart-fresh .wb-acct-panel-cart > .wb-fc-more:hover { border-color: var(--wb-acct-accent, var(--wb-primary)); }
/* Cart lines */
.wb-acct-cart-fresh .wb-acct-list [data-wb-cart-item] {
  display: flex; align-items: center; gap: 14px; margin: 0; padding: 12px 0; background: none; border: 0; border-radius: 0; box-shadow: none;
}
.wb-acct-cart-fresh .wb-acct-list [data-wb-cart-item] + [data-wb-cart-item] { border-top: 1px solid var(--wb-border); }
.wb-acct-cart-fresh .wb-acct-list .wb-acct-thumb { width: 64px; height: 64px; border-radius: 12px; object-fit: cover; flex: none; }
.wb-acct-cart-fresh .wb-acct-list .wb-acct-row-main { flex: 1; min-width: 0; }
.wb-acct-cart-fresh .wb-acct-list .wb-acct-row-amount { min-width: 72px; text-align: right; }
.wb-acct-cart-fresh .wb-acct-list .wb-acct-cart-remove { display: none; }
.wb-acct-cart-fresh [data-wb-cart-item][data-busy] { opacity: .6; pointer-events: none; }
.wb-fc-stepper {
  display: inline-flex; align-items: center; gap: 2px; padding: 2px; border: 1.5px solid var(--wb-acct-accent, var(--wb-primary));
  border-radius: 10px; color: var(--wb-acct-accent, var(--wb-primary)); font-weight: 700; flex: none;
}
.wb-fc-stepper button { width: 28px; height: 28px; border: 0; border-radius: 8px; background: transparent; color: inherit; font: inherit; font-size: 16px; cursor: pointer; }
.wb-fc-stepper button:hover { background: color-mix(in srgb, var(--wb-acct-accent, var(--wb-primary)) 10%, #fff); }
.wb-fc-stepper span { min-width: 22px; text-align: center; font-size: 14px; color: var(--wb-text); }
.wb-fc-row-msg { display: block; width: 100%; font-size: 12px; color: #8b2e1a; }
/* Step 2: checkout cards on the left */
.wb-acct-cart-fresh .wb-acct-panel-cart > .wb-fc-checkout { display: grid; gap: 16px; }
.wb-fc-checkout .wb-acct-checkout { display: grid; gap: 16px; margin: 0; padding: 0; border: 0; background: none; }
.wb-fc-checkout .wb-acct-checkout[hidden] { display: none; }
.wb-fc-checkout .wb-acct-checkout-address,
.wb-fc-checkout .wb-acct-checkout-coupon,
.wb-fc-checkout .wb-acct-checkout-choices {
  display: grid; gap: 12px; padding: 16px 18px; background: #fff; border: 1px solid var(--wb-border); border-radius: 16px;
}
.wb-fc-checkout .wb-acct-checkout-label { margin: 0; font-size: 15px; font-weight: 700; color: var(--wb-text); text-transform: none; letter-spacing: 0; }
.wb-fc-checkout .wb-acct-checkout-choices .wb-acct-checkout-label:not(:first-child) { margin-top: 10px; }
.wb-fc-checkout .wb-acct-slot-day { display: grid; grid-template-columns: 90px minmax(0, 1fr); align-items: center; gap: 10px; }
.wb-fc-checkout .wb-acct-slot-row { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
.wb-fc-checkout .wb-acct-slot { display: grid; justify-items: center; gap: 2px; padding: 12px 8px; border-radius: 12px; text-align: center; }
.wb-fc-checkout .wb-acct-slot.is-selected { background: var(--wb-acct-accent, var(--wb-primary)); border-color: transparent; color: #fff; }
.wb-fc-checkout .wb-acct-slot.is-selected span { color: #fff; }
.wb-fc-checkout .wb-acct-slot.is-closed { border-style: dashed; background: color-mix(in srgb, var(--wb-border) 40%, #fff); }
.wb-fc-checkout .wb-acct-checkout-choices:has(.wb-acct-checkout-option) { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.wb-fc-checkout .wb-acct-checkout-choices > :not(.wb-acct-checkout-option) { grid-column: 1 / -1; }
.wb-fc-checkout .wb-acct-checkout-option { align-items: center; padding: 14px; border-radius: 12px; }
/* Right card */
.wb-fc-summary { display: grid; gap: 8px; }
.wb-fc-summary:empty { display: none; }
.wb-fc-sum-line { display: flex; justify-content: space-between; gap: 12px; font-size: 13.5px; color: var(--wb-text); }
.wb-fc-sum-line strong { font-weight: 600; }
.wb-fc-slot-pill { margin: 0; padding: 10px 12px; border-radius: 10px; font-size: 13.5px; font-weight: 600; background: color-mix(in srgb, var(--wb-acct-accent, var(--wb-primary)) 10%, #fff); color: var(--wb-acct-accent, var(--wb-primary)); }
.wb-fc-slot-pill[hidden] { display: none; }
.wb-acct-cart-fresh .wb-acct-bill .wb-acct-button.is-pay { width: 100%; justify-content: center; }
.wb-fc-hint { margin: 0; font-size: 12.5px; color: var(--wb-muted); text-align: center; }
/* Which step shows what */
.wb-acct-cart-fresh[data-wb-fc-step="cart"] .wb-fc-checkout,
.wb-acct-cart-fresh[data-wb-fc-step="cart"] .wb-acct-bill [data-wb-account-pay],
.wb-acct-cart-fresh[data-wb-fc-step="cart"] .wb-fc-head button.wb-fc-link:not(.wb-fc-orders),
.wb-acct-cart-fresh[data-wb-fc-step="pay"] .wb-acct-panel-cart > .wb-acct-list,
.wb-acct-cart-fresh[data-wb-fc-step="pay"] .wb-acct-panel-cart > .wb-fc-note,
.wb-acct-cart-fresh[data-wb-fc-step="pay"] .wb-acct-panel-cart > .wb-fc-more,
.wb-acct-cart-fresh[data-wb-fc-step="pay"] .wb-fc-head a.wb-fc-link,
.wb-acct-cart-fresh[data-wb-fc-step="pay"] .wb-fc-next,
.wb-acct-cart-fresh[data-wb-fc-step="pay"] .wb-fc-hint,
.wb-acct-cart-fresh:not(.wb-fc-has-items) .wb-fc-note,
.wb-acct-cart-fresh:not(.wb-fc-has-items) .wb-fc-more,
.wb-acct-cart-fresh:not(.wb-fc-has-items) .wb-fc-steps { display: none !important; }
.wb-fc-login { display: none; margin: 0; padding: 10px 14px; border: 1px solid var(--wb-border); border-radius: 12px; background: #fff; font-size: 13.5px; color: var(--wb-text); }
.wb-acct-cart-fresh[data-wb-guest-mode="1"] .wb-fc-login { display: block; }
/* No wishlist in the fresh shop */
.wb-acct-cart-fresh [data-wb-account-tab="wishlist"] { display: none !important; }
/* With the side menu next to it, the bill card drops under the items on mid-size screens. */
@media (max-width: 1100px) {
  .wb-acct-cart-fresh .wb-acct-panel-cart:not([hidden]) { grid-template-columns: minmax(0, 1fr); }
  .wb-acct-cart-fresh .wb-acct-panel-cart > .wb-acct-bill { grid-column: 1; grid-row: auto; position: static; }
}
@media (max-width: 860px) {
  .wb-acct-cart-fresh .wb-acct-panel-cart:not([hidden]) { grid-template-columns: minmax(0, 1fr); }
  .wb-acct-cart-fresh .wb-acct-panel-cart > .wb-acct-bill { grid-column: 1; grid-row: auto; position: static; }
  .wb-fc-steps { justify-content: flex-start; }
  .wb-fc-checkout .wb-acct-slot-day { grid-template-columns: minmax(0, 1fr); }
  .wb-fc-checkout .wb-acct-checkout-choices:has(.wb-acct-checkout-option) { grid-template-columns: minmax(0, 1fr); }
}
`;
