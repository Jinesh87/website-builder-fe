/**
 * Styles of the Support portal (support-portal-widget.tsx) and its designs. Plain CSS: live pages have no
 * Tailwind. State classes on .wb-tkp (set by the script live, by data.preview in the editor):
 * is-signin / is-member, is-reading (a ticket is open), is-new (the new-ticket form is open).
 */
const CARD = "border: 1px solid var(--wb-border, #e5e7eb); border-radius: var(--wb-acct-card-r, 14px); background: var(--wb-bg, #fff);";

export const SUPPORT_PORTAL_CSS = `
.wb-tkp { max-width: none; margin: 0 auto; }
.wb-tkp [hidden] { display: none !important; }
.wb-tkp-fieldset { border: 0; margin: 0; padding: 0; min-width: 0; }
.wb-tkp-intro { text-align: center; margin-bottom: 24px; }
.wb-tkp-intro .wb-muted { margin-top: 8px; }
.wb-tkp-loading { text-align: center; color: var(--wb-muted, #6b7280); }

/* Sign in */
.wb-tkp-signbox { ${CARD} max-width: 460px; margin: 0 auto; padding: 24px; }
.wb-tkp-signbox .wb-tk-title, .wb-tkp-signbox .wb-tk-sub { text-align: center; }
.wb-tkp-emailrow { display: grid; gap: 12px; }
.wb-tkp-signbox .wb-tk-btn { width: 100%; }
.wb-tkp-code .wb-tk-btn { margin-top: 14px; }
.wb-tkp-code input { letter-spacing: .4em; font-size: 1.3rem; text-align: center; }
.wb-tkp-row { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 8px; margin-top: 12px; }
.wb-tkp-chips { list-style: none; display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin: 18px auto 0; padding: 0; }
.wb-tkp-chips li { border-radius: 999px; padding: 6px 12px; font-size: .85rem; background: color-mix(in srgb, var(--wb-primary, #2563eb) 9%, transparent); color: var(--wb-text, #111827); }
.wb-tkp-chips li::before, .wb-tkp-benefits li::before { content: "✓"; margin-right: 6px; font-weight: 700; }

/* Signed in */
.wb-tkp-box { ${CARD} padding: 20px; }
.wb-tkp-top { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 14px; }
.wb-tkp-who { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 14px; font-size: .92rem; color: var(--wb-muted, #6b7280); }
.wb-tkp-who b { color: var(--wb-text, #111827); }
.wb-tkp-placeholder { display: none; }
.wb-tkp.is-reading .wb-tkp-listview { display: none; }
.wb-tkp-new { margin-top: 18px; }
.wb-tkp .wb-tk-item.is-active { border-color: var(--wb-primary, #2563eb); box-shadow: inset 3px 0 0 var(--wb-primary, #2563eb); }
.wb-tkp-itemtext { display: grid; gap: 3px; min-width: 0; flex: 1; }
.wb-tkp-latest { font-size: .88rem; color: var(--wb-muted, #6b7280); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.wb-tkp-latest b { color: var(--wb-text, #111827); font-weight: 600; }

/* Dashboard */
.wb-tkp-v-dashboard { max-width: none; }
.wb-tkp-stats { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; margin-bottom: 16px; }
@media (max-width: 640px) { .wb-tkp-stats { grid-template-columns: minmax(0, 1fr); } }
.wb-tkp-stat { border-radius: 12px; padding: 14px 16px; background: color-mix(in srgb, var(--wb-primary, #2563eb) 7%, transparent); }
.wb-tkp-stat.is-waiting { background: color-mix(in srgb, #d97706 11%, transparent); }
.wb-tkp-stat.is-done { background: color-mix(in srgb, #16a34a 10%, transparent); }
.wb-tkp-stat strong { display: block; font-family: var(--wb-font-heading, inherit); font-size: 1.7rem; line-height: 1.1; }
.wb-tkp-stat span { font-size: .85rem; color: var(--wb-muted, #6b7280); }
.wb-tkp-filters { display: flex; flex-wrap: wrap; gap: 4px; margin-bottom: 12px; border-bottom: 1px solid var(--wb-border, #e5e7eb); }
.wb-tkp-filter { border: 0; border-bottom: 2px solid transparent; margin-bottom: -1px; background: none; padding: 8px 12px; font: inherit; font-size: .9rem; color: var(--wb-muted, #6b7280); cursor: pointer; }
.wb-tkp-filter.is-active { color: var(--wb-text, #111827); border-bottom-color: var(--wb-primary, #2563eb); font-weight: 600; }
.wb-tkp.is-reading .wb-tkp-filters, .wb-tkp.is-reading .wb-tkp-stats { display: none; }

/* Sidebar: list on the left, the open ticket on the right */
.wb-tkp-v-sidebar { max-width: none; }
.wb-tkp-v-sidebar .wb-tkp-body { display: grid; grid-template-columns: minmax(240px, 360px) minmax(0, 1fr); gap: 18px; align-items: start; }
.wb-tkp-v-sidebar.is-reading .wb-tkp-listview { display: block; }
.wb-tkp-v-sidebar .wb-tkp-pane { border-left: 1px solid var(--wb-border, #e5e7eb); padding-left: 18px; min-height: 240px; }
.wb-tkp-v-sidebar:not(.is-reading):not(.is-new) .wb-tkp-placeholder { display: grid; place-items: center; min-height: 220px; margin: 0; border: 1px dashed var(--wb-border, #d1d5db); border-radius: 12px; color: var(--wb-muted, #6b7280); }
.wb-tkp-v-sidebar .wb-tkp-signin { max-width: 1000px; margin: 0 auto; }
.wb-tkp-v-sidebar .wb-tk-item { display: grid; grid-template-columns: minmax(0, 1fr); gap: 8px; }
.wb-tkp-v-sidebar .wb-tk-item .wb-tk-badge { justify-self: start; }
.wb-tkp-v-sidebar .wb-tkp-back { display: none; }
.wb-tkp-v-sidebar .wb-tkp-new { margin-top: 0; }
.wb-tkp-v-sidebar .wb-tkp-detail > div:first-of-type .wb-tk-head { margin-top: 0 !important; }
.wb-tkp-v-sidebar .wb-tkp-signin { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); border: 1px solid var(--wb-border, #e5e7eb); border-radius: calc(var(--wb-acct-card-r, 14px) * 1.5); overflow: hidden; background: var(--wb-bg, #fff); }
.wb-tkp-aside { background: var(--wb-primary, #2563eb); color: var(--wb-on-primary, #fff); padding: 40px 36px; }
.wb-tkp-aside .wb-heading, .wb-tkp-aside .wb-muted { color: inherit; }
.wb-tkp-aside .wb-muted { opacity: .88; margin-top: 8px; }
.wb-tkp-benefits { list-style: none; padding: 0; margin: 24px 0 0; display: grid; gap: 10px; }
.wb-tkp-v-sidebar .wb-tkp-signbox { border: 0; border-radius: 0; max-width: none; padding: 40px 36px; align-self: center; }
.wb-tkp-v-sidebar.is-signin .wb-tkp-intro { display: none; }
@media (max-width: 860px) {
  .wb-tkp-v-sidebar .wb-tkp-body, .wb-tkp-v-sidebar .wb-tkp-signin { grid-template-columns: minmax(0, 1fr); }
  .wb-tkp-v-sidebar .wb-tkp-pane { border-left: 0; padding-left: 0; min-height: 0; }
  .wb-tkp-v-sidebar.is-reading .wb-tkp-listview { display: none; }
  .wb-tkp-v-sidebar .wb-tkp-back { display: inline; }
  .wb-tkp-v-sidebar:not(.is-reading):not(.is-new) .wb-tkp-placeholder { display: none; }
}

/* Timeline: each ticket with its progress and the latest reply */
.wb-tkp-v-timeline .wb-tk-list { gap: 14px; }
.wb-tkp-v-timeline .wb-tk-item { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: start; padding: 16px 18px; }
.wb-tkp-progress { grid-column: 1 / -1; display: flex; gap: 6px; margin-top: 12px; }
.wb-tkp-step { flex: 1; padding-top: 8px; border-top: 4px solid var(--wb-border, #e5e7eb); font-size: .76rem; color: var(--wb-muted, #6b7280); text-align: left; }
.wb-tkp-step.is-done { border-top-color: var(--wb-primary, #2563eb); color: var(--wb-text, #111827); }
.wb-tkp-step.is-now { font-weight: 700; }
.wb-tkp-v-timeline .wb-tkp-signbox { max-width: none; padding: 34px 28px; background: var(--wb-surface, var(--wb-bg, #fff)); }
.wb-tkp-v-timeline .wb-tkp-emailrow { grid-template-columns: minmax(0, 1fr) auto; align-items: end; max-width: 620px; margin: 0 auto; }
.wb-tkp-v-timeline [data-wb-portal-email] .wb-tk-btn { width: auto; }
.wb-tkp-v-timeline .wb-tkp-code { max-width: 420px; margin: 0 auto; }
@media (max-width: 560px) { .wb-tkp-v-timeline .wb-tkp-emailrow { grid-template-columns: minmax(0, 1fr); } }

/* Minimal: no cards, plain rows */
.wb-tkp-v-minimal { max-width: 960px; }
.wb-tkp-v-minimal .wb-tkp-intro, .wb-tkp-v-minimal .wb-tkp-signbox .wb-tk-title, .wb-tkp-v-minimal .wb-tkp-signbox .wb-tk-sub { text-align: left; }
.wb-tkp-v-minimal .wb-tkp-box, .wb-tkp-v-minimal .wb-tkp-signbox { border: 0; border-radius: 0; background: transparent; padding: 0; }
.wb-tkp-v-minimal .wb-tkp-signbox { margin: 0; max-width: 420px; }
.wb-tkp-v-minimal .wb-tk-list { gap: 0; border-top: 1px solid var(--wb-border, #e5e7eb); }
.wb-tkp-v-minimal .wb-tk-item { border: 0; border-bottom: 1px solid var(--wb-border, #e5e7eb); border-radius: 0; padding: 14px 2px; }
.wb-tkp-v-minimal .wb-tk-item.is-active { box-shadow: none; }
`;
