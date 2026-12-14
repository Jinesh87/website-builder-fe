/** Styles for the visitor's booking box (appointments-widget.tsx). Colours follow the website's theme. */
export const APPOINTMENTS_CSS = `
.wb-appt { --a: var(--wb-acct-accent, var(--wb-primary, #2563eb)); --ink: var(--wb-text, #111827); --soft: var(--wb-muted, #6b7280); --line: var(--wb-border, #e5e7eb);
  display: grid; gap: 22px; margin-top: 24px; color: var(--ink); }
.wb-appt[hidden], .wb-appt [hidden] { display: none !important; }
.wb-appt-card { border: 1px solid var(--line); border-radius: var(--wb-acct-card-r, 16px); background: var(--wb-acct-card, var(--wb-bg, #fff)); padding: 22px; }
.wb-appt-title { margin: 0 0 4px; font-family: var(--wb-font-heading, inherit); font-size: 1.2rem; color: var(--ink); }
.wb-appt-sub { margin: 0 0 18px; color: var(--soft); font-size: .92rem; }
.wb-appt-steps { display: flex; gap: 8px; margin: 0 0 18px; padding: 0; list-style: none; font-size: .8rem; color: var(--soft); flex-wrap: wrap; }
.wb-appt-steps li { display: flex; align-items: center; gap: 6px; }
.wb-appt-steps b { display: inline-grid; place-items: center; width: 22px; height: 22px; border-radius: 50%; border: 1px solid var(--line); font-weight: 600; }
.wb-appt-steps li.is-on { color: var(--ink); font-weight: 600; }
.wb-appt-steps li.is-on b, .wb-appt-steps li.is-done b { background: var(--a); border-color: var(--a); color: #fff; }
.wb-appt-steps li + li::before { content: ""; width: 18px; height: 1px; background: var(--line); }
.wb-appt-grid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 22px; align-items: start; }
@media (max-width: 720px) { .wb-appt-grid { grid-template-columns: 1fr; } .wb-appt-card { padding: 16px; } }
.wb-appt-month { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 10px; }
.wb-appt-month strong { font-size: 1rem; }
.wb-appt-nav { display: inline-grid; place-items: center; flex: none; padding: 0; width: 34px; height: 34px; border-radius: 50%; border: 1px solid var(--line); background: transparent; color: var(--ink); font-size: 1.1rem; line-height: 1; cursor: pointer; }
.wb-appt-nav[disabled] { opacity: .35; cursor: default; }
.wb-appt-cal { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 4px; text-align: center; }
.wb-appt-wd { display: block; font-size: .72rem; color: var(--soft); padding: 4px 0; text-transform: uppercase; letter-spacing: .04em; }
.wb-appt-day { position: relative; display: grid; place-items: center; height: 42px; padding: 0 0 4px; box-sizing: border-box; border: 1px solid transparent; border-radius: 10px; background: transparent; color: var(--soft); font: inherit; font-size: .9rem; opacity: .45; cursor: default; }
.wb-appt-day.is-open { opacity: 1; color: var(--ink); font-weight: 600; cursor: pointer; background: color-mix(in srgb, var(--a) 8%, transparent); }
.wb-appt-day.is-open::after { content: ""; position: absolute; left: 50%; bottom: 5px; width: 5px; height: 5px; margin-left: -2.5px; border-radius: 50%; background: var(--a); }
.wb-appt-day.is-open:hover { border-color: var(--a); }
.wb-appt-day.is-today { border-color: var(--line); }
.wb-appt-day.is-on { background: var(--a); color: #fff; border-color: var(--a); }
.wb-appt-day.is-on::after { background: #fff; }
.wb-appt-legend { margin: 10px 0 0; font-size: .78rem; color: var(--soft); display: flex; align-items: center; gap: 6px; }
.wb-appt-legend i { width: 6px; height: 6px; border-radius: 50%; background: var(--a); display: inline-block; }
.wb-appt-dayhead { margin: 0 0 12px; font-weight: 600; }
.wb-appt-group { margin-bottom: 14px; }
.wb-appt-group h4 { margin: 0 0 8px; font-size: .78rem; font-weight: 600; color: var(--soft); text-transform: uppercase; letter-spacing: .05em; }
.wb-appt-times { display: grid; grid-template-columns: repeat(auto-fill, minmax(96px, 1fr)); gap: 8px; }
.wb-appt-time { display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; box-sizing: border-box; min-height: 46px; border: 1px solid var(--line); background: transparent; color: var(--ink); border-radius: 10px; padding: 10px 6px; font: inherit; font-size: .9rem; cursor: pointer; }
.wb-appt-time small { display: block; font-size: .7rem; color: #b45309; margin-top: 2px; }
.wb-appt-time:hover { border-color: var(--a); }
.wb-appt-time.is-on { background: var(--a); border-color: var(--a); color: #fff; font-weight: 600; }
.wb-appt-time.is-on small { color: #fff; }
.wb-appt-hint { color: var(--soft); font-size: .9rem; margin: 0; padding: 18px; border: 1px dashed var(--line); border-radius: 12px; text-align: center; }
.wb-appt-summary { margin-top: 20px; padding: 16px; border-radius: 12px; background: color-mix(in srgb, var(--a) 8%, transparent); display: grid; gap: 12px; }
.wb-appt-summary-when { font-weight: 600; font-size: 1rem; }
.wb-appt-summary-when span { display: block; font-weight: 400; font-size: .85rem; color: var(--soft); }
.wb-appt-more summary { cursor: pointer; font-size: .88rem; color: var(--a); }
/* Public "Booking calendar" section: follows the section's container width, like the site's other sections. */
.wb-appt.is-public { margin: 0 auto; width: 100%; }
.wb-appt.is-public .wb-appt-card { padding: clamp(20px, 3.2vw, 40px); border-radius: calc(var(--wb-radius, 12px) + 8px);
  box-shadow: 0 1px 2px rgba(15, 23, 42, .04), 0 18px 40px -24px rgba(15, 23, 42, .18); }
.wb-appt.is-public .wb-appt-title { font-size: clamp(1.5rem, 2.4vw, 2.1rem); line-height: 1.15; letter-spacing: -.01em; margin-bottom: 8px; }
.wb-appt.is-public .wb-appt-sub { font-size: 1rem; margin-bottom: 0; max-width: 60ch; }
.wb-appt.is-public .wb-appt-head { margin-bottom: 22px; }
.wb-appt.is-public .wb-appt-steps { margin-bottom: 22px; font-size: .85rem; }
.wb-appt.is-public .wb-appt-hint { padding: 28px 16px; }
/* Split: calendar and times as two panels of one box; the times panel fills its column. */
.wb-appt.is-split .wb-appt-grid { grid-template-columns: minmax(0, 5fr) minmax(0, 6fr); gap: 0; align-items: stretch;
  border: 1px solid var(--line); border-radius: calc(var(--wb-radius, 12px) + 4px); overflow: hidden; }
.wb-appt.is-split .wb-appt-grid > div { padding: clamp(16px, 2vw, 24px); min-width: 0; }
.wb-appt.is-split .wb-appt-grid > div + div { border-left: 1px solid var(--line); background: color-mix(in srgb, var(--a) 3%, transparent);
  display: flex; flex-direction: column; }
.wb-appt.is-split [data-wb-appt-times] > .wb-appt-hint { flex: 1; display: grid; place-items: center; min-height: 240px; border: 0; background: transparent; }
.wb-appt.is-split .wb-appt-times { grid-template-columns: repeat(auto-fill, minmax(112px, 1fr)); }
.wb-appt.is-public .wb-appt-time { padding: 12px 8px; background: var(--wb-bg, #fff); }
.wb-appt.is-public .wb-appt-time.is-on { background: var(--a); }
.wb-appt.is-public .wb-appt-summary { margin-top: 22px; padding: 18px 20px; }
@media (max-width: 860px) {
  .wb-appt.is-split .wb-appt-grid { grid-template-columns: 1fr; }
  .wb-appt.is-split .wb-appt-grid > div + div { border-left: 0; border-top: 1px solid var(--line); }
  .wb-appt.is-split [data-wb-appt-times] > .wb-appt-hint { min-height: 0; }
}
/* Stacked: one narrow centred column. */
.wb-appt.is-stacked { max-width: 640px; }
.wb-appt.is-stacked .wb-appt-grid { grid-template-columns: 1fr; }
.wb-appt-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px 24px; flex-wrap: wrap; }
.wb-appt-head > div { min-width: 0; flex: 1 1 280px; }
.wb-appt-mylink { flex: none; display: inline-flex; align-items: center; gap: 8px; padding: 9px 16px; border-radius: 999px; border: 1px solid color-mix(in srgb, var(--a) 35%, var(--line));
  background: var(--wb-bg, #fff); color: var(--a); font-size: .9rem; font-weight: 600; text-decoration: none; white-space: nowrap; }
.wb-appt-mylink:hover { background: color-mix(in srgb, var(--a) 8%, var(--wb-bg, #fff)); }
.wb-appt-signin[hidden] { display: none !important; }
.wb-appt-signin { margin: 8px 0 0; font-size: .85rem; color: var(--soft); }
.wb-appt-wa { margin-top: 12px; padding: 12px 14px; border-radius: 12px; border: 1px solid color-mix(in srgb, #25d366 35%, var(--line)); background: color-mix(in srgb, #25d366 7%, transparent); }
.wb-appt-wa[hidden], .wb-appt-field[hidden] { display: none !important; }
.wb-appt-check { display: flex; align-items: center; gap: 10px; cursor: pointer; font-size: .92rem; font-weight: 600; color: var(--ink); }
.wb-appt-check input { width: 18px; height: 18px; accent-color: #25d366; margin: 0; }
.wb-appt-check svg { flex: none; }
.wb-appt-wa-note { margin: 6px 0 0 28px; font-size: .78rem; color: var(--soft); }
.wb-appt-wa .wb-appt-field { margin-left: 28px; }
.wb-appt-field { display: grid; gap: 6px; margin-top: 10px; font-size: .88rem; color: var(--ink); }
.wb-appt-field input, .wb-appt-field textarea { border: 1px solid var(--line); border-radius: var(--wb-acct-field-r, 10px); padding: 9px 12px; font: inherit; background: var(--wb-bg, #fff); color: inherit; }
.wb-appt-actions { display: flex; flex-wrap: wrap; gap: 10px 14px; align-items: center; }
/* Booking: the Book / Move button sits on the right of the summary. */
.wb-appt-summary .wb-appt-actions { justify-content: flex-end; }
/* Reschedule mode: amber banner, highlighted booking card, current → new in the summary. */
.wb-appt-moving { display: flex; align-items: center; gap: 12px 14px; flex-wrap: wrap; margin: 0 0 18px; padding: 14px 16px; border-radius: 14px;
  background: color-mix(in srgb, #f59e0b 12%, var(--wb-bg, #fff)); border: 1px solid color-mix(in srgb, #f59e0b 50%, transparent); color: var(--ink); }
.wb-appt-moving-icon { flex: none; display: inline-grid; place-items: center; width: 36px; height: 36px; border-radius: 50%; background: #f59e0b; color: #fff; }
.wb-appt-moving-text { flex: 1 1 220px; min-width: 0; }
.wb-appt-moving-text strong { display: block; font-size: .98rem; }
.wb-appt-moving-text span { display: block; font-size: .86rem; color: var(--soft); margin-top: 2px; }
.wb-appt-moving-x { flex: none; border: 1px solid color-mix(in srgb, #b45309 40%, transparent); background: var(--wb-bg, #fff); color: #b45309; border-radius: 999px; padding: 8px 14px; font: inherit; font-size: .85rem; font-weight: 600; cursor: pointer; }
.wb-appt.is-moving section[aria-labelledby="wb-appt-book-title"] { border-color: #f59e0b; box-shadow: 0 0 0 3px color-mix(in srgb, #f59e0b 18%, transparent); }
.wb-appt.is-moving .wb-appt-summary { background: color-mix(in srgb, #f59e0b 10%, transparent); }
.wb-appt-swap { display: flex; align-items: center; gap: 10px 16px; flex-wrap: wrap; }
.wb-appt-swap small { display: block; font-size: .7rem; font-weight: 700; letter-spacing: .05em; text-transform: uppercase; color: var(--soft); margin-bottom: 2px; }
.wb-appt-swap .is-old { font-weight: 500; color: var(--soft); }
.wb-appt-swap-arrow { font-size: 1.3rem; color: #b45309; }
.wb-appt-item.is-moving { border-color: #f59e0b; background: color-mix(in srgb, #f59e0b 8%, transparent); }
.wb-appt-moving-tag { font-size: .82rem; font-weight: 600; color: #b45309; }
.wb-appt-btn { border: 0; border-radius: 999px; padding: 11px 22px; font: inherit; font-weight: 600; cursor: pointer; background: var(--a); color: #fff; }
.wb-appt-btn[disabled] { opacity: .55; cursor: default; }
.wb-appt-link { border: 0; background: none; padding: 0; font: inherit; font-size: .88rem; cursor: pointer; color: var(--a); text-decoration: underline; }
.wb-appt-link.is-danger { color: #b91c1c; }
.wb-appt-msg { margin: 14px 0 0; padding: 10px 14px; border-radius: 10px; font-size: .9rem; }
.wb-appt-msg.is-ok { color: #15803d; background: color-mix(in srgb, #16a34a 10%, transparent); }
.wb-appt-msg.is-error { color: #b91c1c; background: color-mix(in srgb, #dc2626 9%, transparent); }
.wb-appt-tabs { display: inline-flex; gap: 4px; padding: 4px; border-radius: 999px; border: 1px solid var(--line); margin-bottom: 14px; }
.wb-appt-tabs > * { border: 0; background: transparent; color: var(--soft); border-radius: 999px; padding: 6px 14px; font: inherit; font-size: .85rem; cursor: pointer; }
.wb-appt-tabs > .is-on { background: var(--a); color: #fff; font-weight: 600; }
.wb-appt-list { list-style: none; margin: 0; padding: 0; display: grid; gap: 10px; }
.wb-appt-item { display: flex; flex-wrap: wrap; gap: 12px 16px; align-items: center; border: 1px solid var(--line); border-radius: 12px; padding: 12px 14px; }
.wb-appt-date { width: 52px; flex: none; text-align: center; border-radius: 10px; padding: 6px 0; background: color-mix(in srgb, var(--a) 10%, transparent); }
.wb-appt-date b { display: block; font-size: 1.15rem; line-height: 1.1; }
.wb-appt-date span { font-size: .7rem; text-transform: uppercase; color: var(--soft); }
.wb-appt-info { flex: 1 1 160px; min-width: 0; }
.wb-appt-when { font-weight: 600; } .wb-appt-meta { font-size: .82rem; color: var(--soft); }
.wb-appt .wb-acct-badge { display: inline-block; font-size: .72rem; font-weight: 700; letter-spacing: .04em; text-transform: uppercase; padding: 4px 10px; border-radius: 999px; background: #fef3c7; color: #b45309; }
.wb-appt .wb-acct-badge.is-cancelled { background: color-mix(in srgb, #dc2626 10%, transparent); color: #b91c1c; }
.wb-acct-badge.is-confirmed { background: color-mix(in srgb, #16a34a 14%, transparent); color: #15803d; }
.wb-acct-badge.is-completed { background: color-mix(in srgb, #64748b 14%, transparent); color: #475569; }
.wb-appt-empty { color: var(--soft); font-size: .92rem; margin: 0; }
.wb-appt-modal { position: fixed; inset: 0; z-index: 2147483000; display: grid; place-items: center; padding: 16px; background: rgba(15, 23, 42, .45); }
.wb-appt-modal[hidden] { display: none !important; }
.wb-appt-dialog { width: min(420px, 100%); border-radius: 18px; background: var(--wb-bg, #fff); color: var(--wb-text, #111827); padding: 24px; box-shadow: 0 24px 60px rgba(0,0,0,.25); font-family: inherit; }
.wb-appt-dialog h3 { margin: 0 0 8px; font-family: var(--wb-font-heading, inherit); font-size: 1.15rem; }
.wb-appt-dialog p { margin: 0 0 14px; color: var(--wb-muted, #6b7280); font-size: .92rem; }
.wb-appt-dialog-when { display: grid; gap: 6px; margin: 0 0 18px; }
.wb-appt-dialog-when div { padding: 10px 12px; border-radius: 10px; background: color-mix(in srgb, var(--wb-acct-accent, var(--wb-primary, #2563eb)) 8%, transparent); font-weight: 600; font-size: .92rem; }
.wb-appt-dialog-when small { display: block; font-weight: 400; font-size: .72rem; text-transform: uppercase; letter-spacing: .05em; color: var(--wb-muted, #6b7280); }
.wb-appt-dialog-when .is-old { text-decoration: line-through; opacity: .7; }
.wb-appt-dialog-actions { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 10px; }
.wb-appt-dialog-actions button { border-radius: 999px; padding: 10px 18px; font: inherit; font-weight: 600; cursor: pointer; }
.wb-appt-dialog-no { border: 1px solid var(--wb-border, #e5e7eb); background: transparent; color: inherit; }
.wb-appt-dialog-yes { border: 0; background: var(--wb-acct-accent, var(--wb-primary, #2563eb)); color: #fff; }
.wb-appt-dialog-yes.is-danger { background: #dc2626; }
`;
