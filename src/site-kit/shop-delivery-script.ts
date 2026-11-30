/**
 * Delivery line for the live cart and guest checkout, embedded in the storefront scripts in shop-auth.ts.
 * It follows the backend's quoteDelivery() (shop-delivery-pricing.ts) for display only: the server
 * always works the charge out again when checkout starts.
 *
 * The rule comes from the cart APIs (`delivery` in /account and /guest/cart):
 * { enabled, label, flatFeePaise, freeAbovePaise, freeAfterCoupon }.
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
  /**
   * { fee, label, free, addForFree } for goods worth goodsPaise after any coupon. beforeCouponPaise is the
   * total before the coupon; rule.freeAfterCoupon===false checks free delivery on that instead.
   */
  function wbQuoteDelivery(rule, goodsPaise, beforeCouponPaise){
    var after=Number(goodsPaise)||0;
    var before=beforeCouponPaise==null?after:Math.max(after, Number(beforeCouponPaise)||0);
    var goods=Math.max(0, Math.round(rule&&rule.freeAfterCoupon===false?before:after));
    var label=(rule&&String(rule.label||"").trim())||"Delivery";
    var fee=rule&&rule.enabled?Math.max(0, Math.round(Number(rule.flatFeePaise)||0)):0;
    if(fee<=0) return { fee:0, label:label, free:false, addForFree:null };
    var freeAbove=rule.freeAbovePaise!=null?Math.max(0, Number(rule.freeAbovePaise)):null;
    if(freeAbove!=null && goods>=freeAbove) return { fee:0, label:label, free:true, addForFree:null };
    return { fee:fee, label:label, free:false, addForFree:freeAbove!=null?freeAbove-goods:null };
  }
  /** True when the cart should show delivery lines at all. */
  function wbDeliveryShown(rule){
    return !!(rule && rule.enabled && Number(rule.flatFeePaise)>0);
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
   * Shows the delivery line, the free-delivery hint and the amount to pay under the account cart.
   * Returns the quote so the caller can show the total with delivery.
   */
  function wbRenderCartDelivery(root, goodsPaise, hasItems, beforeCouponPaise){
    var rule=wbDeliveryRule(root);
    var quote=wbQuoteDelivery(rule, goodsPaise, beforeCouponPaise);
    var shown=hasItems && wbDeliveryShown(rule);
    var row=wbDeliveryRow(root, "data-wb-account-cart-delivery", "wb-acct-cart-delivery");
    var note=wbDeliveryRow(root, "data-wb-account-cart-delivery-note", "wb-acct-cart-delivery-note");
    var pay=wbDeliveryRow(root, "data-wb-account-cart-pay-total", "wb-acct-cart-total is-pay-total");
    [row, note, pay].forEach(function(node){ if(node) node.toggleAttribute("hidden", !shown); });
    if(!shown) return quote;
    if(row){
      row.children[0].textContent=quote.label;
      row.children[1].textContent=quote.fee>0?wbDeliveryMoney(quote.fee):"Free";
      row.classList.toggle("is-free", quote.fee<=0);
    }
    if(note){
      var text=quote.addForFree>0?"Add "+wbDeliveryMoney(quote.addForFree)+" more for free delivery.":"";
      note.toggleAttribute("hidden", !text);
      note.children[0].textContent=text;
      note.children[1].textContent="";
    }
    if(pay){
      pay.children[0].textContent="Total";
      pay.children[1].textContent=wbDeliveryMoney(Math.max(0, Math.round(Number(goodsPaise)||0))+quote.fee);
    }
    return quote;
  }
  function wbDeliveryEsc(value){
    return String(value==null?"":value).replace(/[&<>"']/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; });
  }
  /** Coupon and delivery lines for an order view, so its items add up to the total: [{ label, amount }]. */
  function wbOrderExtraLines(order){
    var lines=[];
    if(Number(order.discountPaise)>0) lines.push({ label:"Coupon"+(order.couponCode?" "+order.couponCode:""), amount:"−"+wbDeliveryMoney(order.discountPaise) });
    if(Number(order.deliveryPaise)>0) lines.push({ label:order.deliveryLabel||"Delivery", amount:wbDeliveryMoney(order.deliveryPaise) });
    return lines;
  }
`;
