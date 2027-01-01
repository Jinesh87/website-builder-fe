/** Styles for the Room booking and Room search bar sections. Colours and fonts come from the site theme. */
export const ROOMS_CSS = `
.wb-rooms { --wb-rooms-line: color-mix(in srgb, var(--wb-text) 12%, transparent); --wb-rooms-card: var(--wb-surface, var(--wb-bg));
  display: flex; flex-direction: column; gap: 22px; color: var(--wb-text); }
.wb-rooms-head h2 { margin: 0 0 6px; font-family: var(--wb-font-heading); font-size: clamp(1.6rem, 3vw, 2.2rem); line-height: 1.15; }
.wb-rooms-head p { margin: 0; color: var(--wb-muted); }
.wb-rooms-search, .wb-room-search-form { display: grid; gap: 12px; grid-template-columns: repeat(4, minmax(0, 1fr)) auto; align-items: end;
  padding: 16px; border: 1px solid var(--wb-rooms-line); border-radius: 14px; background: var(--wb-rooms-card); }
.wb-rooms label, .wb-room-search label { display: flex; flex-direction: column; gap: 4px; font-size: 14px; font-weight: 600; }
.wb-rooms input, .wb-rooms textarea, .wb-room-search input { width: 100%; min-height: 44px; padding: 9px 12px; border: 1px solid var(--wb-rooms-line, #d0d5dd);
  border-radius: 10px; background: var(--wb-bg); color: var(--wb-text); font: inherit; font-size: 15px; font-weight: 400; box-sizing: border-box; }
.wb-rooms textarea { min-height: 80px; resize: vertical; }
.wb-rooms-btn, .wb-room-search-btn { min-height: 44px; padding: 0 22px; border: 0; border-radius: 999px; background: var(--wb-primary);
  color: var(--wb-on-primary, #fff); font: inherit; font-weight: 600; cursor: pointer; white-space: nowrap; text-decoration: none;
  display: inline-flex; align-items: center; justify-content: center; }
.wb-rooms-btn:hover, .wb-room-search-btn:hover { filter: brightness(0.92); }
.wb-rooms-btn:disabled { opacity: .55; cursor: default; filter: none; }
.wb-rooms-btn.is-ghost { background: transparent; color: var(--wb-primary); border: 1.5px solid currentColor; }
.wb-rooms-link { background: none; border: 0; padding: 0; color: var(--wb-primary); font: inherit; font-weight: 600; cursor: pointer; text-decoration: underline; }
.wb-rooms-msg { margin: 0; padding: 12px 14px; border-radius: 10px; background: color-mix(in srgb, var(--wb-primary) 8%, var(--wb-bg)); }
.wb-rooms-msg.is-error { background: color-mix(in srgb, #d92d20 10%, var(--wb-bg)); color: #b42318; }
.wb-rooms-list { display: grid; gap: 18px; grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr)); }
.wb-rooms.is-rows .wb-rooms-list { grid-template-columns: 1fr; }
.wb-room { display: flex; flex-direction: column; border: 1px solid var(--wb-rooms-line); border-radius: 16px; overflow: hidden; background: var(--wb-rooms-card); }
.wb-rooms.is-rows .wb-room { display: grid; grid-template-columns: minmax(220px, 34%) minmax(0, 1fr); }
.wb-room-photo { position: relative; aspect-ratio: 4 / 3; background: color-mix(in srgb, var(--wb-primary) 10%, var(--wb-bg)); overflow: hidden; }
.wb-rooms.is-rows .wb-room-photo { aspect-ratio: auto; min-height: 220px; }
.wb-room-photo img { width: 100%; height: 100%; object-fit: cover; display: block; }
.wb-room-photo-empty { display: grid; place-items: center; height: 100%; font-family: var(--wb-font-heading); font-size: 2rem; color: var(--wb-primary); }
.wb-room-count { position: absolute; right: 10px; bottom: 10px; padding: 3px 9px; border-radius: 999px; background: rgba(0,0,0,.6); color: #fff; font-size: 12px; }
.wb-room-photo button { position: absolute; top: 50%; transform: translateY(-50%); width: 34px; height: 34px; border: 0; border-radius: 50%;
  background: rgba(255,255,255,.85); color: #111; font-size: 18px; cursor: pointer; }
.wb-room-photo .is-prev { left: 8px; } .wb-room-photo .is-next { right: 8px; }
.wb-room-body { display: flex; flex-direction: column; gap: 10px; padding: 16px 18px 18px; flex: 1; }
.wb-room-title { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; }
.wb-room-title h3 { margin: 0; font-family: var(--wb-font-heading); font-size: 1.3rem; line-height: 1.2; }
.wb-room-kind { padding: 2px 9px; border-radius: 999px; font-size: 12px; font-weight: 700; letter-spacing: .02em;
  background: color-mix(in srgb, var(--wb-primary) 12%, var(--wb-bg)); color: var(--wb-primary); white-space: nowrap; }
.wb-room-desc { margin: 0; color: var(--wb-muted); font-size: 15px; line-height: 1.55; }
.wb-room-facilities { display: flex; flex-wrap: wrap; gap: 6px; margin: 0; padding: 0; list-style: none; }
.wb-room-facilities li { padding: 3px 10px; border: 1px solid var(--wb-rooms-line); border-radius: 999px; font-size: 13px; }
.wb-room-free { margin: 0; font-size: 14px; font-weight: 600; color: #067647; }
.wb-room-free.is-low { color: #b54708; } .wb-room-free.is-none { color: #b42318; }
.wb-room-rates { display: grid; gap: 8px; margin-top: auto; }
.wb-room-rate { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 10px 12px; border-radius: 12px;
  background: color-mix(in srgb, var(--wb-text) 4%, var(--wb-bg)); }
.wb-room-rate b { font-size: 1.05rem; color: var(--wb-primary); }
.wb-room-rate small { display: block; color: var(--wb-muted); font-size: 13px; }
.wb-room-step { display: inline-flex; align-items: center; gap: 6px; }
.wb-room-step button { width: 34px; height: 34px; border: 1.5px solid var(--wb-primary); border-radius: 50%; background: var(--wb-bg);
  color: var(--wb-primary); font-size: 18px; line-height: 1; cursor: pointer; }
.wb-room-step button:disabled { opacity: .35; cursor: default; }
.wb-room-step output { min-width: 22px; text-align: center; font-weight: 700; }
.wb-rooms-bar { position: sticky; bottom: 12px; z-index: 5; display: flex; align-items: center; justify-content: space-between; gap: 14px;
  padding: 12px 14px 12px 18px; border-radius: 14px; background: var(--wb-text); color: var(--wb-bg); box-shadow: 0 10px 30px rgba(0,0,0,.18); }
.wb-rooms-bar strong { font-size: 1.05rem; }
.wb-rooms-panel { display: grid; gap: 18px; grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr); align-items: start; }
.wb-rooms-card { padding: 20px; border: 1px solid var(--wb-rooms-line); border-radius: 16px; background: var(--wb-rooms-card); }
.wb-rooms-card h3 { margin: 0 0 12px; font-family: var(--wb-font-heading); font-size: 1.25rem; }
.wb-rooms-fields { display: grid; gap: 12px; grid-template-columns: 1fr 1fr; }
.wb-rooms-fields .is-wide { grid-column: 1 / -1; }
.wb-rooms-wa { display: flex !important; flex-direction: row !important; align-items: center; gap: 8px; font-size: 14px; cursor: pointer; }
.wb-rooms-wa input { width: auto !important; margin: 0; }
.wb-rooms-wa[hidden] { display: none !important; }
.wb-rooms-fields span small { font-weight: 400; color: var(--wb-muted); }
.wb-rooms-sum { margin: 0; padding: 0; list-style: none; display: grid; gap: 8px; font-size: 15px; }
.wb-rooms-sum li { display: flex; justify-content: space-between; gap: 12px; }
.wb-rooms-plan { margin: 14px 0 0; display: grid; gap: 8px; }
.wb-rooms-plan[hidden] { display: none; }
.wb-rooms-plan-title { margin: 0; font-weight: 600; }
.wb-rooms-plan-note { margin: 0; padding: 10px 12px; border-radius: 10px; background: color-mix(in srgb, var(--wb-primary) 9%, transparent); font-size: 15px; }
.wb-rooms-plan-opt { display: flex; align-items: flex-start; gap: 10px; padding: 10px 12px; border: 1px solid var(--wb-rooms-line); border-radius: 10px; cursor: pointer; }
.wb-rooms-plan-opt:has(input:checked) { border-color: var(--wb-primary); background: color-mix(in srgb, var(--wb-primary) 7%, transparent); }
.wb-rooms .wb-rooms-plan-opt input { width: auto; min-height: 0; margin: 4px 0 0; accent-color: var(--wb-primary); }
.wb-rooms-plan-opt small { display: block; opacity: .75; font-size: 13px; }
.wb-rooms-extras { margin: 0 0 14px; display: grid; gap: 8px; }
.wb-rooms-extras[hidden] { display: none; }
.wb-rooms-code { display: flex; gap: 8px; }
.wb-rooms .wb-rooms-code input { flex: 1; min-width: 0; text-transform: uppercase; }
.wb-rooms-code-msg { margin: 0; font-size: 14px; color: #b45309; }
.wb-rooms-code-msg.is-ok { color: #047857; }
.wb-rooms-code-msg[hidden] { display: none; }
.wb-rooms-sum li.is-offer { color: #047857; }
a.wb-rooms-btn { display: inline-flex; align-items: center; text-decoration: none; }
.wb-rooms-sum li span:first-child { color: var(--wb-muted); }
.wb-rooms-sum .is-total { padding-top: 10px; border-top: 1px solid var(--wb-rooms-line); font-weight: 700; font-size: 1.1rem; }
.wb-rooms-sum .is-total span:first-child { color: var(--wb-text); }
.wb-rooms-policy { margin: 12px 0 0; font-size: 13.5px; color: var(--wb-muted); line-height: 1.5; }
.wb-rooms-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 14px; margin-top: 16px; }
.wb-rooms-done { text-align: center; padding: 30px 20px; }
.wb-rooms-done .wb-rooms-tick { width: 56px; height: 56px; margin: 0 auto 12px; border-radius: 50%; display: grid; place-items: center;
  background: #067647; color: #fff; font-size: 28px; }
.wb-rooms-done.is-problem .wb-rooms-tick { background: #b54708; }
.wb-rooms-ref { display: inline-block; margin: 8px 0 14px; padding: 6px 14px; border-radius: 10px; font-size: 1.3rem; font-weight: 700; letter-spacing: .06em;
  background: color-mix(in srgb, var(--wb-primary) 10%, var(--wb-bg)); color: var(--wb-primary); }
.wb-rooms-done .wb-rooms-sum { max-width: 420px; margin: 16px auto 0; text-align: left; }
.wb-rooms-note { margin: 0; font-size: 13px; color: var(--wb-muted); }
.wb-room-search { --wb-rooms-line: color-mix(in srgb, var(--wb-text) 12%, transparent); --wb-rooms-card: var(--wb-surface, var(--wb-bg)); color: var(--wb-text); }
.wb-room-search.is-card { max-width: 980px; margin: 0 auto; padding: 22px; border-radius: 18px; background: var(--wb-surface, var(--wb-bg));
  box-shadow: 0 12px 40px rgba(0,0,0,.08); border: 1px solid color-mix(in srgb, var(--wb-text) 10%, transparent); }
.wb-room-search h2 { margin: 0 0 4px; font-family: var(--wb-font-heading); font-size: 1.5rem; }
.wb-room-search p { margin: 0 0 14px; color: var(--wb-muted); }
.wb-room-search.is-bar .wb-room-search-form { box-shadow: 0 8px 30px rgba(0,0,0,.08); }
@container wb-site (max-width: 860px) {
  .wb-rooms-search, .wb-room-search-form { grid-template-columns: 1fr 1fr; }
  .wb-rooms-search .wb-rooms-btn, .wb-room-search-form .wb-room-search-btn { grid-column: 1 / -1; }
  .wb-rooms-panel { grid-template-columns: 1fr; }
  .wb-rooms.is-rows .wb-room { grid-template-columns: 1fr; }
  .wb-rooms.is-rows .wb-room-photo { min-height: 0; aspect-ratio: 16 / 9; }
}
@container wb-site (max-width: 520px) {
  .wb-rooms-fields { grid-template-columns: 1fr; }
  .wb-rooms-bar { flex-direction: column; align-items: stretch; text-align: center; }
}
`;
