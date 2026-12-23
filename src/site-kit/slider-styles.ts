/**
 * Picture slider of imported designs: a box with data-wb-slider holding one or more data-wb-slide children
 * (each slide carries its own picture and words). Without the runtime only the first slide shows; on a live
 * page imported-ui-runtime.js adds .wb-slider-on, slides sideways between slides and draws the dots. In the editor
 * canvas slider-editor.ts does the same without autoplay, with arrows to flip between slides.
 * data-wb-slider-text="same": the first slide's words stay and only the pictures change: the picture frame stays put
 * and the next picture sweeps across inside it.
 * Interpolated into SITE_CSS, so no backticks or template placeholders.
 */
export const SLIDER_CSS = `
[data-wb-slider]{position:relative}
/* Temple banner picture once it is a slider: same corners all round (its design rounds only the top).
   data-wb-slider-round picks how round: 0 square, 6 slight (default), 12 medium, 20 more. */
.wb-site [data-wb-slider] > [data-wb-slide] > img.scene{border-radius:6px}
.wb-site [data-wb-slider][data-wb-slider-round="0"] > [data-wb-slide] > img.scene{border-radius:0}
.wb-site [data-wb-slider][data-wb-slider-round="12"] > [data-wb-slide] > img.scene{border-radius:12px}
.wb-site [data-wb-slider][data-wb-slider-round="20"] > [data-wb-slide] > img.scene{border-radius:20px}
[data-wb-slider] > [data-wb-slide] ~ [data-wb-slide]{position:absolute;inset:0;opacity:0;visibility:hidden;pointer-events:none}
[data-wb-slider].wb-slider-on{overflow:hidden}
[data-wb-slider].wb-slider-on > [data-wb-slide]{transition:transform .7s ease,opacity .7s ease,visibility .7s}
[data-wb-slider].wb-slider-on > [data-wb-slide]:not(.is-active){position:absolute;inset:0;transform:translateX(100%);opacity:0;visibility:hidden;pointer-events:none}
[data-wb-slider].wb-slider-on > [data-wb-slide].is-before:not(.is-active){transform:translateX(-100%)}
[data-wb-slider].wb-slider-on > [data-wb-slide].is-active{position:relative;inset:auto;transform:none;opacity:1;visibility:visible;pointer-events:auto}
[data-wb-slider][data-wb-slider-text="same"].wb-slider-on > [data-wb-slide]{transform:none;opacity:1;visibility:visible;transition:none}
[data-wb-slider][data-wb-slider-text="same"].wb-slider-on > [data-wb-slide].is-before{transform:none}
[data-wb-slider][data-wb-slider-text="same"].wb-slider-on > [data-wb-slide]:first-child{position:relative;inset:auto;pointer-events:auto}
[data-wb-slider][data-wb-slider-text="same"].wb-slider-on > [data-wb-slide]:not(:first-child){position:absolute;inset:0;pointer-events:none}
[data-wb-slider][data-wb-slider-text="same"].wb-slider-on > [data-wb-slide]:not(:first-child) > :not(img){visibility:hidden}
/* Same words: one picture per slide (an image copied inside a slide would drop under the words). */
[data-wb-slider][data-wb-slider-text="same"] > [data-wb-slide] > img ~ img{display:none}
[data-wb-slider][data-wb-slider-text="same"].wb-slider-on > [data-wb-slide] > img{position:relative;transition:clip-path .8s ease-in-out}
[data-wb-slider][data-wb-slider-text="same"].wb-slider-on > [data-wb-slide].is-active > img{z-index:1;clip-path:inset(0 0 0 0)}
[data-wb-slider][data-wb-slider-text="same"].wb-slider-on > [data-wb-slide]:not(.is-active) > img{clip-path:inset(0 0 0 100%)}
[data-wb-slider][data-wb-slider-text="same"].wb-slider-on > [data-wb-slide].is-before:not(.is-active) > img{clip-path:inset(0 100% 0 0)}
.wb-slider-dots{position:absolute;left:0;right:0;bottom:14px;z-index:3;display:flex;justify-content:center;gap:8px;pointer-events:none}
.wb-slider-dots button{pointer-events:auto;width:10px;height:10px;padding:0;border:0;border-radius:999px;background:rgba(15,23,42,.3);box-shadow:0 0 0 2px rgba(255,255,255,.85);cursor:pointer;transition:width .3s ease,background .3s ease}
.wb-slider-dots button[aria-current="true"]{width:28px;background:rgba(15,23,42,.8)}
.wb-slider-arrow{position:absolute;top:50%;z-index:3;width:42px;height:42px;display:grid;place-items:center;padding:0 0 3px;border:0;border-radius:999px;background:rgba(255,255,255,.88);color:#1f2937;font:500 28px/1 system-ui,sans-serif;box-shadow:0 4px 14px rgba(15,23,42,.22);cursor:pointer;transform:translateY(-50%);opacity:.85;transition:opacity .2s ease,background .2s ease}
.wb-slider-arrow:hover,.wb-slider-arrow:focus-visible{opacity:1;background:#fff}
[data-wb-slider]:not([data-wb-slider-text="same"]) > .wb-slider-arrow{display:none}
.wb-slider-prev{left:10px}
.wb-slider-next{right:10px}
@media (max-width:640px){.wb-slider-arrow{width:34px;height:34px;font-size:22px}}
.wb-slider-editnav{position:absolute;top:10px;right:10px;z-index:4;display:flex;align-items:center;gap:6px;padding:4px 6px;border-radius:999px;background:rgba(15,23,42,.82);color:#fff;font:600 12px/1 system-ui,sans-serif;box-shadow:0 4px 14px rgba(15,23,42,.25)}
.wb-slider-editnav button{width:26px;height:26px;border:0;border-radius:999px;background:rgba(255,255,255,.16);color:#fff;font:700 16px/1 system-ui,sans-serif;cursor:pointer}
.wb-slider-editnav button:hover{background:rgba(255,255,255,.3)}
.wb-slider-editnav span{padding:0 4px;white-space:nowrap}
@media (prefers-reduced-motion:reduce){[data-wb-slider].wb-slider-on > [data-wb-slide],[data-wb-slider].wb-slider-on > [data-wb-slide] > img{transition:none}}

/* Words that rise in slowly (data-wb-rise): hidden only after the page script marks them (wb-rise-on). */
.wb-rise-on { opacity: 0; transform: translateY(64px); transition: opacity 1.4s ease, transform 1.8s cubic-bezier(.16,.7,.2,1); }
.wb-rise-on.wb-risen { opacity: 1; transform: none; }
@media (prefers-reduced-motion:reduce){ .wb-rise-on { opacity: 1; transform: none; transition: none; } }
`;
