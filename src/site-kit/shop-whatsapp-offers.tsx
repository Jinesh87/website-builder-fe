/**
 * "Send me offers on WhatsApp" in the shopper's profile. It only shows when the shop has connected its
 * WhatsApp number. Only the shopper can turn it on; it saves as soon as they tick or untick it, and uses the
 * phone number in the profile form.
 *
 * The React part runs in the editor preview; live pages render it hidden and SHOP_WA_OFFERS_SCRIPT fills it.
 */
import { useEffect, useState } from "react";
import { shopAuthFetch } from "./shop-auth.ts";

type OffersState = { available: boolean; optedIn: boolean; phone: string | null; shopName: string };

const PATH = "/whatsapp-offers";

function hint(state: OffersState | null): string {
  if (!state) return "";
  return state.optedIn
    ? "You'll get offers on WhatsApp. Tap Stop offers in any message to turn them off."
    : `Get ${state.shopName || "our"} deals on WhatsApp. Uses the phone number above.`;
}

function errorText(body: unknown): string {
  return (body as { error?: { message?: string } } | null)?.error?.message || "Couldn't save. Try again.";
}

export function WhatsAppOffersOptIn({ websiteId, interactive }: { websiteId?: string; interactive: boolean }) {
  const [state, setState] = useState<OffersState | null>(null);
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!interactive || !websiteId) return;
    let live = true;
    shopAuthFetch(websiteId, PATH)
      .then((result) => live && result.ok && setState((result.body as { offers: OffersState }).offers))
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [interactive, websiteId]);

  async function toggle(optIn: boolean, input: HTMLInputElement) {
    if (!websiteId) return;
    const phone = input.form?.querySelector<HTMLInputElement>('input[name="phone"]')?.value.trim() ?? "";
    setBusy(true);
    setMessage(null);
    try {
      const result = await shopAuthFetch(websiteId, PATH, { method: "PUT", body: JSON.stringify({ optIn, phone }) });
      if (!result.ok) {
        setMessage({ text: errorText(result.body), ok: false });
        return;
      }
      setState((result.body as { offers: OffersState }).offers);
      setMessage({ text: optIn ? "WhatsApp offers turned on." : "WhatsApp offers turned off.", ok: true });
    } catch {
      setMessage({ text: "Can't reach the server. Try again.", ok: false });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="wb-acct-wa" data-wb-wa-offers hidden={!state?.available}>
      <label className="wb-acct-label wb-acct-check">
        <input
          type="checkbox"
          name="whatsappOffers"
          checked={Boolean(state?.optedIn)}
          disabled={busy}
          onChange={(event) => void toggle(event.target.checked, event.target)}
        />
        Send me offers on WhatsApp
      </label>
      <p className="wb-acct-wa-hint" data-wb-wa-offers-hint>
        {hint(state)}
      </p>
      <p className={`wb-acct-message${message ? (message.ok ? " is-ok" : " is-error") : ""}`} role="status" data-wb-wa-offers-message hidden={!message}>
        {message?.text}
      </p>
    </div>
  );
}

/** Live pages: shows and saves the WhatsApp offers choice inside [data-wb-account="<websiteId>"]. */
export const SHOP_WA_OFFERS_SCRIPT = `(function(){
  if(window.__wbWaOffers) return; window.__wbWaOffers=true;
  function apiBase(){
    var meta=document.querySelector('meta[name="wb-api"]');
    var content=meta&&meta.getAttribute("content");
    return content?String(content).replace(/\\/$/,""):"/api";
  }
  function call(base, method, body){
    function once(){
      return fetch(base+"${PATH}", { method:method, headers:body?{ "Content-Type":"application/json" }:{}, credentials:"include", cache:"no-store", body:body?JSON.stringify(body):undefined })
        .then(function(res){ return res.json().catch(function(){ return {}; }).then(function(json){ return { ok:res.ok, status:res.status, json:json }; }); });
    }
    return once().then(function(result){
      if(result.status!==401) return result;
      return fetch(base+"/refresh", { method:"POST", credentials:"include", cache:"no-store" }).then(function(res){ return res.ok?once():result; });
    });
  }
  function hint(state){
    return state.optedIn
      ? "You'll get offers on WhatsApp. Tap Stop offers in any message to turn them off."
      : "Get "+(state.shopName||"our")+" deals on WhatsApp. Uses the phone number above.";
  }
  function setup(box){
    var root=box.closest("[data-wb-account]");
    var websiteId=root&&root.getAttribute("data-wb-account");
    if(!websiteId || box.getAttribute("data-wb-wa-ready")) return;
    box.setAttribute("data-wb-wa-ready","1");
    var base=apiBase()+"/shop/"+websiteId+"/auth";
    var input=box.querySelector('input[name="whatsappOffers"]');
    var hintEl=box.querySelector("[data-wb-wa-offers-hint]");
    var messageEl=box.querySelector("[data-wb-wa-offers-message]");
    function show(state){
      box.hidden=!state.available;
      if(input) input.checked=!!state.optedIn;
      if(hintEl) hintEl.textContent=hint(state);
    }
    function say(text, ok){
      if(!messageEl) return;
      messageEl.textContent=text; messageEl.hidden=!text;
      messageEl.className="wb-acct-message"+(text?(ok?" is-ok":" is-error"):"");
    }
    call(base, "GET").then(function(result){ if(result.ok && result.json && result.json.offers) show(result.json.offers); }).catch(function(){});
    if(!input) return;
    input.addEventListener("change", function(){
      var optIn=input.checked;
      var form=box.closest("form");
      var phoneInput=form&&form.querySelector('input[name="phone"]');
      input.disabled=true; say("", true);
      call(base, "PUT", { optIn:optIn, phone:phoneInput?String(phoneInput.value||"").trim():"" }).then(function(result){
        input.disabled=false;
        if(!result.ok){
          input.checked=!optIn;
          say((result.json&&result.json.error&&result.json.error.message)||"Couldn't save. Try again.", false);
          return;
        }
        show(result.json.offers);
        say(optIn?"WhatsApp offers turned on.":"WhatsApp offers turned off.", true);
      }).catch(function(){ input.disabled=false; input.checked=!optIn; say("Can't reach the server. Try again.", false); });
    });
  }
  var queued=false;
  function scan(){ queued=false; document.querySelectorAll("[data-wb-wa-offers]:not([data-wb-wa-ready])").forEach(setup); }
  function later(){ if(!queued){ queued=true; setTimeout(scan, 200); } }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded", scan); else scan();
  // The account panel can be drawn after sign-in without a page load.
  new MutationObserver(later).observe(document.documentElement, { childList:true, subtree:true });
})();`;
