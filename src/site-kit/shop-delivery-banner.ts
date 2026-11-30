/**
 * Published-page script for "Next delivery" banners (e.g. the ARA Shops template). Marks used:
 * - `data-wb-delivery-banner` on the banner;
 * - `data-wb-delivery-next` on the text that shows the next open slot ("Today, 1:00 PM");
 * - `data-wb-delivery-slots` on the row of slot cards, redrawn as `<div class="past|next"><b>time</b><span>state</span></div>`.
 * It reads the shop's delivery slots from the public checkout options, so the owner's Shop settings drive it.
 * Does nothing when the page has no banner or the shop has no delivery slots.
 */
export const SHOP_DELIVERY_BANNER_SCRIPT = `(function(){
  if(window.__wbDeliveryBannerReady) return;
  window.__wbDeliveryBannerReady=1;
  function apiBase(){
    var meta=document.querySelector('meta[name="wb-api"]');
    var content=meta&&meta.getAttribute("content");
    return content?String(content).replace(/\\/$/,""):"/api";
  }
  function card(slot, isNext){
    var node=document.createElement("div");
    if(!slot.available) node.className="past";
    else if(isNext) node.className="next";
    var time=document.createElement("b");
    time.textContent=String(slot.timeLabel||slot.time);
    var state=document.createElement("span");
    state.textContent=!slot.available?"Unavailable":(isNext?"Next available":"Available");
    node.appendChild(time);
    node.appendChild(state);
    return node;
  }
  function paint(banners, options){
    var slots=(options&&options.deliverySlots)||[];
    if(!slots.length) return;
    var next=options.nextSlot||null;
    // Show the day of the next open slot (today, or tomorrow once today's slots have closed).
    var day=next?next.date:slots[0].date;
    var daySlots=slots.filter(function(slot){ return slot.date===day; });
    banners.forEach(function(banner){
      banner.querySelectorAll("[data-wb-delivery-next]").forEach(function(node){
        node.textContent=next?String(next.label):"No delivery slots open";
      });
      banner.querySelectorAll("[data-wb-delivery-slots]").forEach(function(row){
        row.innerHTML="";
        daySlots.forEach(function(slot){
          row.appendChild(card(slot, !!next && slot.date===next.date && slot.time===next.time));
        });
        row.style.gridTemplateColumns="repeat("+Math.max(1, Math.min(daySlots.length, 4))+", minmax(0, 1fr))";
      });
      banner.setAttribute("data-wb-delivery-ready","1");
    });
  }
  function run(){
    var banners=document.querySelectorAll("[data-wb-delivery-banner]");
    if(!banners.length) return;
    var site=document.querySelector("[data-wb-shop-website]");
    var websiteId=site&&site.getAttribute("data-wb-shop-website");
    if(!websiteId) return;
    fetch(apiBase()+"/shop/"+encodeURIComponent(websiteId)+"/auth/checkout/options", { credentials:"include", cache:"no-store" })
      .then(function(response){ return response.ok?response.json():null; })
      .then(function(json){ paint(banners, json&&json.options); })
      .catch(function(){});
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded", run);
  else run();
})();`;
