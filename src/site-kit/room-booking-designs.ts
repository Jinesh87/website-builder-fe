/**
 * Room booking designs beyond the base cards and rows (ROOMS_CSS), the guest filters, and the extra Room search
 * bar designs. Every design uses the same markup; only these styles differ.
 */
export const ROOM_DESIGNS_CSS = `
.wb-room-badge { display: none; }
.wb-rooms-body { display: flex; flex-direction: column; gap: 16px; }
.wb-rooms-main { display: flex; flex-direction: column; gap: 18px; min-width: 0; }

/* Filters */
.wb-rooms-filters { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 14px 18px; padding: 14px 16px; border: 1px solid var(--wb-rooms-line);
  border-radius: 14px; background: var(--wb-rooms-card); font-size: 14px; }
.wb-rooms-filters[hidden], .wb-rf-group[hidden] { display: none !important; }
.wb-rf-head { display: none; }
.wb-rf-group { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
.wb-rooms .wb-rf-group { font-weight: 400; }
.wb-rf-label { font-size: 12px; font-weight: 700; letter-spacing: .04em; text-transform: uppercase; color: var(--wb-muted); }
.wb-rf-label output { margin-left: 6px; text-transform: none; letter-spacing: 0; color: var(--wb-text); }
.wb-rf-seg { display: inline-flex; border: 1px solid var(--wb-rooms-line); border-radius: 999px; padding: 3px; gap: 2px; }
.wb-rf-seg button, .wb-rf-chips button { border: 0; background: none; color: var(--wb-text); font: inherit; font-size: 13.5px; cursor: pointer;
  padding: 6px 12px; border-radius: 999px; }
.wb-rf-seg button.is-on { background: var(--wb-primary); color: var(--wb-on-primary, #fff); }
.wb-rf-chips { display: flex; flex-wrap: wrap; gap: 6px; }
.wb-rf-chips button { border: 1px solid var(--wb-rooms-line); padding: 5px 11px; }
.wb-rf-chips button.is-on { border-color: var(--wb-primary); background: color-mix(in srgb, var(--wb-primary) 12%, var(--wb-bg)); color: var(--wb-primary); font-weight: 600; }
.wb-rooms .wb-rooms-filters select { min-height: 38px; padding: 6px 10px; border: 1px solid var(--wb-rooms-line); border-radius: 10px;
  background: var(--wb-bg); color: var(--wb-text); font: inherit; font-size: 14px; }
.wb-rooms .wb-rf-range input { min-height: 0; padding: 0; border: 0; accent-color: var(--wb-primary); width: 170px; }
.wb-rf-checks { flex-direction: row; flex-wrap: wrap; gap: 14px; align-self: center; }
.wb-rooms .wb-rf-check { flex-direction: row; align-items: center; gap: 7px; font-size: 14px; font-weight: 500; cursor: pointer; }
.wb-rooms .wb-rf-check input { width: 17px; height: 17px; min-height: 0; padding: 0; accent-color: var(--wb-primary); }
.wb-rooms-empty { padding: 26px; border: 1px dashed var(--wb-rooms-line); border-radius: 14px; text-align: center; color: var(--wb-muted); }
.wb-rooms.has-filters-side .wb-rooms-body { display: grid; grid-template-columns: 250px minmax(0, 1fr); align-items: start; gap: 22px; }
.wb-rooms.has-filters-side .wb-rooms-filters { flex-direction: column; align-items: stretch; position: sticky; top: var(--wb-book-top, 96px); }
.wb-rooms.has-filters-side .wb-rf-head { display: flex; justify-content: space-between; align-items: center; }
.wb-rooms.has-filters-side .wb-rf-checks { flex-direction: column; align-self: stretch; gap: 10px; }
.wb-rooms.has-filters-side .wb-rf-range input { width: 100%; }
.wb-rooms.has-filters-side .wb-rf-seg { align-self: flex-start; }
.wb-rooms.has-filters-top .wb-rooms-filters [data-rf-clear] { align-self: center; }
.wb-rooms.has-filters-top .wb-rf-head { display: flex; order: 9; margin-left: auto; align-self: center; }
.wb-rooms.has-filters-top .wb-rf-head strong { display: none; }

/* Gallery: big photos with the price on a badge */
.wb-rooms.is-gallery .wb-rooms-list { grid-template-columns: repeat(auto-fill, minmax(min(100%, 340px), 1fr)); gap: 24px; }
.wb-rooms.is-gallery .wb-room { border: 0; border-radius: 20px; box-shadow: 0 14px 40px -18px rgba(0,0,0,.35); }
.wb-rooms.is-gallery .wb-room-photo { aspect-ratio: 5 / 4; }
.wb-rooms.is-gallery .wb-room-photo img { transition: transform .5s ease; }
.wb-rooms.is-gallery .wb-room:hover .wb-room-photo img { transform: scale(1.04); }
.wb-rooms.is-gallery .wb-room-badge { display: inline-block; position: absolute; left: 12px; top: 12px; padding: 6px 12px; border-radius: 999px;
  background: rgba(255,255,255,.94); color: #111; font-size: 13px; box-shadow: 0 4px 14px rgba(0,0,0,.18); }
.wb-rooms.is-gallery .wb-room-badge b { color: var(--wb-primary); font-size: 15px; }
.wb-rooms.is-gallery .wb-room-photo button { width: 40px; height: 40px; }

/* Compact: one slim line per room */
.wb-rooms.is-compact .wb-rooms-list { grid-template-columns: 1fr; gap: 10px; }
.wb-rooms.is-compact .wb-room { display: grid; grid-template-columns: 92px minmax(0, 1fr) minmax(0, 1.15fr); align-items: center; gap: 0 16px;
  border-radius: 14px; padding: 10px 12px; }
.wb-rooms.is-compact .wb-room-photo { aspect-ratio: 1; border-radius: 10px; }
.wb-rooms.is-compact .wb-room-photo button, .wb-rooms.is-compact .wb-room-count { display: none; }
.wb-rooms.is-compact .wb-room-body { display: contents; }
.wb-rooms.is-compact .wb-room-title, .wb-rooms.is-compact .wb-room-facilities, .wb-rooms.is-compact .wb-room-free { grid-column: 2; }
.wb-rooms.is-compact .wb-room-title { justify-content: flex-start; align-self: end; }
.wb-rooms.is-compact .wb-room-title h3 { font-size: 1.08rem; }
.wb-rooms.is-compact .wb-room-desc { display: none; }
.wb-rooms.is-compact .wb-room-facilities li:nth-child(n+4) { display: none; }
.wb-rooms.is-compact .wb-room-facilities li { font-size: 12px; padding: 1px 8px; }
.wb-rooms.is-compact .wb-room-free { font-size: 13px; align-self: start; }
.wb-rooms.is-compact .wb-room-rates { grid-column: 3; grid-row: 1 / span 3; margin: 0; grid-template-columns: 1fr 1fr; gap: 8px; }
.wb-rooms.is-compact .wb-room-photo { grid-row: 1 / span 3; }
.wb-rooms.is-compact .wb-room-rate { flex-direction: column; align-items: flex-start; gap: 6px; padding: 8px 10px; }

/* Booking engine: rooms left, summary right */
.wb-rooms.is-engine .wb-rooms-main { display: grid; grid-template-columns: minmax(0, 1fr) 300px; align-items: start; gap: 22px; }
.wb-rooms.is-engine .wb-rooms-list { grid-template-columns: 1fr; gap: 14px; }
.wb-rooms.is-engine .wb-room { display: grid; grid-template-columns: minmax(170px, 32%) minmax(0, 1fr); }
.wb-rooms.is-engine .wb-room-photo { aspect-ratio: auto; min-height: 190px; }
.wb-rooms.is-engine .wb-room-rates { grid-template-columns: 1fr 1fr; }
.wb-rooms.is-engine .wb-rooms-bar { position: sticky; top: var(--wb-book-top, 96px); bottom: auto; flex-direction: column; align-items: stretch; gap: 14px;
  padding: 18px; border: 1px solid var(--wb-rooms-line); background: var(--wb-rooms-card); color: var(--wb-text); box-shadow: 0 14px 40px -20px rgba(0,0,0,.3); }
.wb-rooms.is-engine .wb-rooms-bar::before { content: "Your stay"; font-family: var(--wb-font-heading); font-size: 1.15rem; font-weight: 700; }
.wb-rooms.is-engine .wb-rooms-bar small { color: var(--wb-muted); }
.wb-rooms.is-engine .wb-rooms-bar .wb-rooms-btn { width: 100%; }

/* Luxury: large alternating photo and text */
.wb-rooms.is-luxury { gap: 30px; }
.wb-rooms.is-luxury .wb-rooms-head { text-align: center; }
.wb-rooms.is-luxury .wb-rooms-head h2 { font-size: clamp(2rem, 4vw, 3rem); font-weight: 500; letter-spacing: .01em; }
.wb-rooms.is-luxury .wb-rooms-list { grid-template-columns: 1fr; gap: 44px; }
.wb-rooms.is-luxury .wb-room { display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr); gap: clamp(20px, 4cqw, 48px); align-items: center;
  border: 0; border-radius: 0; background: transparent; overflow: visible; }
.wb-rooms.is-luxury .wb-room:nth-child(even) .wb-room-photo { order: 2; }
.wb-rooms.is-luxury .wb-room-photo { aspect-ratio: 4 / 3; border-radius: 4px; }
.wb-rooms.is-luxury .wb-room-body { padding: 0; gap: 14px; }
.wb-rooms.is-luxury .wb-room-title { flex-direction: column; align-items: flex-start; gap: 6px; }
.wb-rooms.is-luxury .wb-room-title h3 { order: 2; font-size: clamp(1.6rem, 3vw, 2.2rem); font-weight: 500; }
.wb-rooms.is-luxury .wb-room-kind { order: 1; background: none; padding: 0; color: var(--wb-muted); letter-spacing: .18em; text-transform: uppercase; font-size: 11.5px; }
.wb-rooms.is-luxury .wb-room-desc { font-size: 16px; line-height: 1.7; }
.wb-rooms.is-luxury .wb-room-facilities li { border: 0; padding: 0 12px 0 0; color: var(--wb-muted); }
.wb-rooms.is-luxury .wb-room-facilities li + li::before { content: "·"; margin-right: 12px; }
.wb-rooms.is-luxury .wb-room-rate { background: transparent; border-top: 1px solid var(--wb-rooms-line); border-radius: 0; padding: 12px 0 4px; }
.wb-rooms.is-luxury .wb-room-rate b { font-family: var(--wb-font-heading); font-size: 1.3rem; font-weight: 500; }
.wb-rooms.is-luxury .wb-rooms-btn { border-radius: 2px; letter-spacing: .08em; text-transform: uppercase; font-size: 13.5px; }

/* Dark: dark background, gold details */
.wb-rooms.is-dark { --wb-bg: #0f1114; --wb-surface: #171a1f; --wb-text: #f2efe7; --wb-muted: #a7a295; --wb-primary: #d4ad4b; --wb-on-primary: #15120a;
  --wb-rooms-line: rgba(212,173,75,.22); --wb-rooms-card: #171a1f; color-scheme: dark;
  padding: clamp(20px, 4cqw, 46px); border-radius: 22px; background: radial-gradient(120% 80% at 50% 0%, #1d2027 0%, #0f1114 60%); color: var(--wb-text); }
.wb-rooms.is-dark .wb-rooms-head h2 { color: #f6e7bf; }
.wb-rooms.is-dark .wb-room { box-shadow: 0 20px 50px -30px rgba(0,0,0,.9); }
.wb-rooms.is-dark .wb-room-photo { background: #20242b; }
.wb-rooms.is-dark .wb-room-free { color: #7dd3a8; } .wb-rooms.is-dark .wb-room-free.is-low { color: #f5b971; } .wb-rooms.is-dark .wb-room-free.is-none { color: #f59a91; }
.wb-rooms.is-dark .wb-rooms-bar { background: #d4ad4b; color: #15120a; }
.wb-rooms.is-dark .wb-rooms-bar .wb-rooms-btn { background: #15120a; color: #f6e7bf; }
.wb-rooms.is-dark .wb-rooms-msg.is-error { background: rgba(217,45,32,.16); color: #f8b4ad; }
.wb-rooms.is-dark .wb-room-step button { background: transparent; }

/* Room search bar: on a photo, and slim */
.wb-room-search.is-photo { position: relative; padding: clamp(46px, 8cqw, 110px) clamp(16px, 4cqw, 40px); border-radius: 22px; text-align: center; color: #fff;
  background: linear-gradient(rgba(10,12,16,.5), rgba(10,12,16,.55)), var(--wb-rs-photo, linear-gradient(135deg, var(--wb-primary), #111)) center / cover no-repeat; }
.wb-room-search.is-photo h2 { font-size: clamp(1.8rem, 4vw, 2.8rem); color: #fff; }
.wb-room-search.is-photo p { color: rgba(255,255,255,.88); margin-bottom: 22px; }
.wb-room-search.is-photo .wb-room-search-form { max-width: 980px; margin: 0 auto; text-align: left; color: var(--wb-text); box-shadow: 0 20px 50px -20px rgba(0,0,0,.5); }
.wb-room-search.is-slim h2 { font-size: 1.1rem; margin-bottom: 8px; }
.wb-room-search.is-slim p { display: none; }
.wb-room-search.is-slim .wb-room-search-form { padding: 8px 8px 8px 16px; border-radius: 999px; gap: 10px; }
.wb-room-search.is-slim label { flex-direction: row; align-items: center; gap: 8px; font-size: 13px; white-space: nowrap; }
.wb-room-search.is-slim input { min-height: 36px; padding: 5px 10px; font-size: 14px; }
.wb-room-search.is-slim .wb-room-search-btn { min-height: 40px; }

@container wb-site (max-width: 1100px) {
  .wb-rooms.is-engine .wb-rooms-main { grid-template-columns: 1fr; }
  .wb-rooms.is-engine .wb-rooms-bar { position: sticky; top: auto; bottom: 12px; }
  .wb-rooms.is-engine .wb-rooms-bar::before { display: none; }
}
@container wb-site (max-width: 860px) {
  .wb-rooms.has-filters-side .wb-rooms-body { grid-template-columns: 1fr; }
  .wb-rooms.has-filters-side .wb-rooms-filters { position: static; flex-direction: row; flex-wrap: wrap; align-items: flex-end; }
  .wb-rooms.is-compact .wb-room { grid-template-columns: 72px minmax(0, 1fr); }
  .wb-rooms.is-compact .wb-room-rates { grid-column: 1 / -1; grid-row: auto; margin-top: 10px; }
  .wb-rooms.is-compact .wb-room-photo { grid-row: 1 / span 3; }
  .wb-rooms.is-engine .wb-room, .wb-rooms.is-luxury .wb-room { grid-template-columns: 1fr; }
  .wb-rooms.is-engine .wb-room-photo { min-height: 0; aspect-ratio: 16 / 9; }
  .wb-rooms.is-luxury .wb-room:nth-child(even) .wb-room-photo { order: 0; }
  .wb-room-search.is-slim .wb-room-search-form { border-radius: 16px; padding: 12px; }
  .wb-room-search.is-slim label { flex-direction: column; align-items: stretch; }
}
@container wb-site (max-width: 520px) {
  .wb-rooms.is-engine .wb-room-rates, .wb-rooms.is-compact .wb-room-rates { grid-template-columns: 1fr; }
  .wb-rooms-filters { gap: 12px; }
  .wb-rooms .wb-rf-range input { width: 100%; }
}
`;
