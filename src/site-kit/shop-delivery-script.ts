/**
 * Delivery line for the live cart and guest checkout, embedded in the storefront scripts in shop-auth.ts.
 * It follows the backend's quoteDelivery() (shop-delivery-pricing.ts) for display only: the server
 * always works the charge out again when checkout starts.
 *
 * The rule comes from the cart APIs (`delivery` in /account and /guest/cart):
 * { enabled, mode, label, flatFeePaise, freeAbovePaise, freeAfterCoupon, zones, deliverOutsideZones }.
 * Zone matching follows the backend's shop-delivery-zones.ts and distance pricing its shop-delivery-distance.ts.
 * Distance mode also carries { origin, locationMethod, roadFactor, maxDistanceKm, distancePricing }.
 */
export const SHOP_DELIVERY_JS = `
  function wbDeliveryMoney(paise){
    try{ return new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",minimumFractionDigits:(Number(paise)||0)%100?2:0,maximumFractionDigits:2}).format((Number(paise)||0)/100); }
    catch(_e){ return "₹"+((Number(paise)||0)/100).toFixed(2); }
  }
  function wbSetDeliveryRule(root, rule){
    if(rule && typeof rule==="object") root.setAttribute("data-wb-delivery", JSON.stringify(rule));
    else root.removeAttribute("data-wb-delivery");
  }
  function wbDeliveryRule(root){
    try{ return JSON.parse(root.getAttribute("data-wb-delivery")||"null"); }catch(_e){ return null; }
  }
  var WB_STATE_ALIASES={ orissa:"odisha", pondicherry:"puducherry", pondy:"puducherry", uttaranchal:"uttarakhand", tn:"tamilnadu", kl:"kerala", ka:"karnataka", ap:"andhrapradesh", mh:"maharashtra", up:"uttarpradesh", wb:"westbengal", newdelhi:"delhi", nctofdelhi:"delhi", nationalcapitalterritoryofdelhi:"delhi", jk:"jammuandkashmir", jammukashmir:"jammuandkashmir", andamannicobar:"andamanandnicobarislands", andamanandnicobar:"andamanandnicobarislands" };
  function wbStateKey(state){
    var key=String(state==null?"":state).toLowerCase().replace(/[^a-z]/g,"");
    return WB_STATE_ALIASES[key]||key;
  }
  function wbPinOf(postalCode){
    var digits=String(postalCode==null?"":postalCode).replace(/\\s+/g,"");
    return /^\\d{6}$/.test(digits)?digits:"";
  }
  /** The zone an address falls in: exact PIN, then the longest PIN prefix, then the state; first listed wins a tie. */
  function wbMatchZone(zones, address){
    if(!address || !zones || !zones.length) return null;
    var pin=wbPinOf(address.postalCode), state=wbStateKey(address.state);
    var best=null, bestScore=0;
    zones.forEach(function(zone){
      var score=0;
      if(pin && (zone.pincodes||[]).indexOf(pin)>=0) score=100;
      else if(pin) (zone.pincodePrefixes||[]).forEach(function(prefix){ if(prefix && pin.indexOf(prefix)===0) score=Math.max(score, 10+String(prefix).length); });
      if(!score && state && (zone.states||[]).some(function(name){ return wbStateKey(name)===state; })) score=1;
      if(score>bestScore){ best=zone; bestScore=score; }
    });
    return best;
  }
  function wbStraightKm(a, b){
    var rad=Math.PI/180, dLat=(b.lat-a.lat)*rad, dLng=(b.lng-a.lng)*rad;
    var h=Math.pow(Math.sin(dLat/2),2)+Math.cos(a.lat*rad)*Math.cos(b.lat*rad)*Math.pow(Math.sin(dLng/2),2);
    return 2*6371*Math.asin(Math.min(1, Math.sqrt(h)));
  }
  function wbRoadKm(a, b, factor){
    var f=Number(factor)>=1?Number(factor):1.3;
    return Math.round(wbStraightKm(a, b)*f*10)/10;
  }
  /** The charge for a road distance, or null when the pricing doesn't reach that far. */
  function wbDistanceFee(pricing, km){
    if(pricing.kind==="bands"){
      var bands=(pricing.bands||[]).slice().sort(function(x, y){ return x.uptoKm-y.uptoKm; });
      for(var i=0;i<bands.length;i++){ if(km<=bands[i].uptoKm) return Math.max(0, Math.round(Number(bands[i].feePaise)||0)); }
      return null;
    }
    var extraKm=Math.max(0, Math.ceil(km-Number(pricing.baseKm||0)-1e-9));
    return Math.max(0, Math.round(Number(pricing.basePaise||0)+extraKm*Number(pricing.perKmPaise||0)));
  }
  /**
   * { fee, label, free, addForFree, zone, blocked, pending } for goods worth goodsPaise after any coupon,
   * sent to address ({ postalCode, state, location }). beforeCouponPaise is the total before the coupon;
   * rule.freeAfterCoupon===false checks free delivery on that instead. In zones or distance mode without an
   * address the charge isn't known yet (pending). Distance mode: location is {lat,lng}, null when the address
   * can't be placed (blocked), or undefined while it is still being looked up (pending).
   * Also gives { distanceKm, blockReason: "area" | "tooFar" | "noLocation" }.
   */
  function wbQuoteDelivery(rule, goodsPaise, beforeCouponPaise, address){
    var after=Number(goodsPaise)||0;
    var before=beforeCouponPaise==null?after:Math.max(after, Number(beforeCouponPaise)||0);
    var goods=Math.max(0, Math.round(rule&&rule.freeAfterCoupon===false?before:after));
    var label=(rule&&String(rule.label||"").trim())||"Delivery";
    var none={ fee:0, label:label, free:false, addForFree:null, zone:null, blocked:false, pending:false, distanceKm:null, blockReason:null };
    if(!rule || !rule.enabled) return none;
    var fee=Math.max(0, Math.round(Number(rule.flatFeePaise)||0));
    var freeAbove=rule.freeAbovePaise!=null?Math.max(0, Number(rule.freeAbovePaise)):null;
    var zoneName=null, distanceKm=null;
    if(rule.mode==="distance" && rule.origin && rule.distancePricing){
      if(!address || address.location===undefined){ none.pending=true; return none; }
      if(!address.location){ none.blocked=true; none.blockReason="noLocation"; return none; }
      distanceKm=wbRoadKm(rule.origin, address.location, rule.roadFactor);
      var distanceFee=wbDistanceFee(rule.distancePricing, distanceKm);
      if((rule.maxDistanceKm!=null && distanceKm>Number(rule.maxDistanceKm)) || distanceFee==null){
        none.blocked=true; none.blockReason="tooFar"; none.distanceKm=distanceKm; return none;
      }
      fee=distanceFee;
      label=label+" ("+distanceKm+" km)";
    } else if(rule.mode==="zones"){
      if(!address || (!wbPinOf(address.postalCode) && !wbStateKey(address.state))){ none.pending=true; return none; }
      var zone=wbMatchZone(rule.zones, address);
      if(zone){
        zoneName=String(zone.name||"");
        label=label+" ("+zoneName+")";
        fee=Math.max(0, Math.round(Number(zone.feePaise)||0));
        if(zone.freeAbovePaise!=null) freeAbove=Math.max(0, Number(zone.freeAbovePaise));
      } else if(rule.deliverOutsideZones===false){
        none.blocked=true; none.blockReason="area"; return none;
      }
    }
    var base={ label:label, zone:zoneName, blocked:false, pending:false, distanceKm:distanceKm, blockReason:null };
    if(fee<=0) return Object.assign({ fee:0, free:false, addForFree:null }, base);
    if(freeAbove!=null && goods>=freeAbove) return Object.assign({ fee:0, free:true, addForFree:null }, base);
    return Object.assign({ fee:fee, free:false, addForFree:freeAbove!=null?freeAbove-goods:null }, base);
  }
  /** True when the cart should show delivery lines at all. */
  function wbDeliveryShown(rule){
    return !!(rule && rule.enabled && (rule.mode==="zones" || (rule.mode==="distance" && rule.origin && rule.distancePricing) || Number(rule.flatFeePaise)>0));
  }
  var wbPinLocations={};
  /**
   * Where a PIN code is, for distance delivery by PIN code: {lat,lng}, null when unknown, or undefined while
   * it is being fetched; done() runs once the answer arrives.
   */
  function wbPinLocation(pin, done){
    if(!pin) return null;
    if(Object.prototype.hasOwnProperty.call(wbPinLocations, pin)){
      var known=wbPinLocations[pin];
      return known==="loading"?undefined:known;
    }
    wbPinLocations[pin]="loading";
    var site=document.querySelector("[data-wb-shop-website]");
    var websiteId=site&&site.getAttribute("data-wb-shop-website");
    var meta=document.querySelector('meta[name="wb-api"]');
    var api=(meta&&meta.getAttribute("content")||"/api").replace(/[/]$/,"");
    if(!websiteId){ wbPinLocations[pin]=null; return null; }
    fetch(api+"/shop/"+websiteId+"/auth/delivery/pincode/"+pin,{ credentials:"include" })
      .then(function(response){ return response.ok?response.json():{ location:null }; })
      .then(function(json){ var loc=json&&json.location; wbPinLocations[pin]=loc?{ lat:Number(loc.lat), lng:Number(loc.lng) }:null; })
      .catch(function(){ delete wbPinLocations[pin]; })
      .then(function(){ if(done) done(); });
    return undefined;
  }
  /** The address's location the way the shop's distance rule says (map pin, or the PIN code's centre). */
  function wbAddressLocation(rule, address, done){
    if(!rule || rule.mode!=="distance" || !address) return undefined;
    if(rule.locationMethod==="pin"){
      var lat=Number(address.lat), lng=Number(address.lng);
      return address.lat!=null && address.lat!=="" && isFinite(lat) && isFinite(lng) ? { lat:lat, lng:lng } : null;
    }
    return wbPinLocation(wbPinOf(address.postalCode), done);
  }
  /** The address picked for checkout ({ postalCode, state, location }), read from the checked address radio; null when none. */
  function wbDeliveryAddress(root){
    var checked=root.querySelector('input[name="checkoutAddress"]:checked');
    if(!checked) return null;
    var address={ postalCode:checked.getAttribute("data-wb-pin")||"", state:checked.getAttribute("data-wb-state")||"", lat:checked.getAttribute("data-wb-lat"), lng:checked.getAttribute("data-wb-lng") };
    address.location=wbAddressLocation(wbDeliveryRule(root), address, function(){
      wbRefreshCartDelivery(root);
      // The PIN code's location arrived later, so the Pay button may need to turn off (too far) or on.
      if(root.__wbSyncPay) root.__wbSyncPay();
    });
    return address;
  }
  /** What the shopper is told when the shop can't deliver to the address. */
  function wbDeliveryRefusal(quote, rule, address){
    var pin=address&&wbPinOf(address.postalCode);
    if(quote.blockReason==="tooFar"){
      var limit=rule&&rule.maxDistanceKm;
      if(limit==null && rule && rule.distancePricing && rule.distancePricing.kind==="bands") limit=Math.max.apply(null, rule.distancePricing.bands.map(function(b){ return b.uptoKm; }));
      return "Sorry, this address is about "+quote.distanceKm+" km away"+(limit?" and we deliver up to "+limit+" km":"")+". Choose a closer address.";
    }
    if(quote.blockReason==="noLocation"){
      if(rule && rule.locationMethod==="pin") return "Set this address's location on the map (edit the address) so we can work out delivery.";
      return pin?"We couldn't find PIN code "+pin+". Check the PIN code on your address.":"Add a PIN code to your address so we can work out delivery.";
    }
    return pin?"Sorry, we don't deliver to PIN code "+pin+" yet. Choose another address.":"Sorry, we don't deliver to this address yet. Choose another address.";
  }
  /** True when the picked address can't get delivery, so Pay should stay off. */
  function wbDeliveryBlocked(root){
    return root.getAttribute("data-wb-delivery-blocked")==="1";
  }
  function wbDeliveryRow(root, attr, cls){
    var row=root.querySelector("["+attr+"]");
    if(row) return row;
    var cartTotal=root.querySelector("[data-wb-account-cart-total]");
    if(!cartTotal || !cartTotal.parentNode) return null;
    row=document.createElement("div");
    row.className=cls;
    row.setAttribute(attr,"");
    row.setAttribute("hidden","");
    row.appendChild(document.createElement("span"));
    row.appendChild(document.createElement("strong"));
    var after=root.querySelector("[data-wb-account-cart-pay-total]") || root.querySelector("[data-wb-account-cart-delivery-note]") || root.querySelector("[data-wb-account-cart-delivery]") || root.querySelector("[data-wb-account-cart-discount]") || cartTotal;
    after.parentNode.insertBefore(row, after.nextSibling);
    return row;
  }
  /**
   * Shows the delivery line, the free-delivery hint and the amount to pay under the account cart, for the
   * address picked for checkout. Returns the quote so the caller can show the total with delivery.
   */
  function wbRenderCartDelivery(root, goodsPaise, hasItems, beforeCouponPaise){
    root.__wbDeliveryArgs=[goodsPaise, hasItems, beforeCouponPaise];
    var rule=wbDeliveryRule(root);
    var address=wbDeliveryAddress(root);
    var quote=wbQuoteDelivery(rule, goodsPaise, beforeCouponPaise, address);
    var shown=hasItems && root.__wbNeedsDelivery!==false && wbDeliveryShown(rule);
    if(shown && quote.blocked) root.setAttribute("data-wb-delivery-blocked","1");
    else root.removeAttribute("data-wb-delivery-blocked");
    var row=wbDeliveryRow(root, "data-wb-account-cart-delivery", "wb-acct-cart-delivery");
    var note=wbDeliveryRow(root, "data-wb-account-cart-delivery-note", "wb-acct-cart-delivery-note");
    var pay=wbDeliveryRow(root, "data-wb-account-cart-pay-total", "wb-acct-cart-total is-pay-total");
    [row, note, pay].forEach(function(node){ if(node) node.toggleAttribute("hidden", !shown); });
    if(!shown){
      if(typeof wbGiftCardRefresh==="function") wbGiftCardRefresh(root, shown?quote:null);
      return quote;
    }
    if(row){
      row.children[0].textContent=quote.label;
      row.children[1].textContent=quote.blocked?"Not available":quote.pending?(address?"…":"Depends on address"):quote.fee>0?wbDeliveryMoney(quote.fee):"Free";
      row.classList.toggle("is-free", !quote.blocked && !quote.pending && quote.fee<=0);
    }
    if(note){
      var text=quote.blocked
        ?wbDeliveryRefusal(quote, rule, address)
        :quote.pending?(address?"Working out the delivery charge…":"Add a delivery address to see the delivery charge.")
        :quote.addForFree>0?"Add "+wbDeliveryMoney(quote.addForFree)+" more for free delivery.":"";
      note.toggleAttribute("hidden", !text);
      note.classList.toggle("is-error", !!quote.blocked);
      note.children[0].textContent=text;
      note.children[1].textContent="";
    }
    if(pay){
      pay.toggleAttribute("hidden", quote.blocked || quote.pending);
      pay.children[0].textContent="Total";
      // Loyalty points (account cart only) come off after delivery is worked out.
      var pointsOff=typeof wbPointsOff==="function"?wbPointsOff(root):0;
      pay.children[1].textContent=wbDeliveryMoney(Math.max(0, Math.round(Number(goodsPaise)||0)-pointsOff)+quote.fee);
    }
    // A gift card pays last, delivery included, so it overwrites the total just shown.
    if(typeof wbGiftCardRefresh==="function") wbGiftCardRefresh(root, quote);
    return quote;
  }
  /** Shows the delivery line again with the last cart totals, after the picked address changes. */
  function wbRefreshCartDelivery(root){
    var args=root.__wbDeliveryArgs;
    if(args) wbRenderCartDelivery(root, args[0], args[1], args[2]);
  }
  function wbDeliveryEsc(value){
    return String(value==null?"":value).replace(/[&<>"']/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; });
  }
  /** Coupon and delivery lines for an order view, so its items add up to the total: [{ label, amount }]. */
  function wbOrderExtraLines(order){
    var lines=[];
    if(Number(order.discountPaise)>0) lines.push({ label:"Coupon"+(order.couponCode?" "+order.couponCode:""), amount:"−"+wbDeliveryMoney(order.discountPaise) });
    if(Number(order.pointsDiscountPaise)>0) lines.push({ label:"Points ("+Number(order.pointsUsed||0).toLocaleString("en-IN")+")", amount:"−"+wbDeliveryMoney(order.pointsDiscountPaise) });
    if(Number(order.deliveryPaise)>0) lines.push({ label:order.deliveryLabel||"Delivery", amount:wbDeliveryMoney(order.deliveryPaise) });
    if(Number(order.giftCardPaise)>0) lines.push({ label:"Gift card"+(order.giftCardCode?" "+String(order.giftCardCode).slice(-4):""), amount:"−"+wbDeliveryMoney(order.giftCardPaise) });
    return lines;
  }
`;
