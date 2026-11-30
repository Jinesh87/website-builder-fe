/**
 * Published-page script for the "fresh" cart (account section with `cartStyle: "fresh"`, e.g. ARA Shops).
 * It turns the account cart panel into two steps without replacing the shop logic underneath:
 *   1. Cart — items with a − qty + stepper and a Bill details card with "Choose delivery time →";
 *   2. Delivery & payment — address, delivery time and payment on the left, the order summary and
 *      "Place order" on the right.
 * The account script still fills the cart, runs checkout and payment; this only rearranges and restyles it.
 * Quantity changes call the shop cart API and ask the account script to reload (`wb:cart-refresh`).
 */
export const SHOP_FRESH_CART_SCRIPT = `(function(){
  if(window.__wbFreshCartReady) return;
  window.__wbFreshCartReady=1;
  function apiBase(){
    var meta=document.querySelector('meta[name="wb-api"]');
    var content=meta&&meta.getAttribute("content");
    return content?String(content).replace(/\\/$/,""):"/api";
  }
  function make(tag, cls, text){
    var node=document.createElement(tag);
    if(cls) node.className=cls;
    if(text!=null) node.textContent=String(text);
    return node;
  }
  function money(paise){
    return "₹"+(Math.round(Number(paise)||0)/100).toLocaleString("en-IN", { maximumFractionDigits:2 });
  }
  function siteHref(path){
    var match=(window.location.pathname||"/").match(/^\\/live\\/([^/]+)/);
    return match?"/live/"+match[1]+(path==="/"?"":path):path;
  }
  function setup(root){
    if(root.__wbFresh) return;
    root.__wbFresh=1;
    var id=root.getAttribute("data-wb-account")||"";
    var panel=root.querySelector(".wb-acct-panel-cart");
    if(!panel||!id) return;
    var list=panel.querySelector('[data-wb-account-list="cart"]');
    var bill=panel.querySelector(".wb-acct-bill");
    var checkout=panel.querySelector("[data-wb-account-checkout]");
    var pay=panel.querySelector("[data-wb-account-pay]");
    var payMsg=panel.querySelector("[data-wb-account-pay-message]");
    var empty=panel.querySelector('[data-wb-account-empty="cart"]');
    if(!list||!bill||!checkout||!pay) return;

    // Header: steps, title with item count, continue shopping.
    var head=make("div","wb-fc-head");
    var steps=make("ol","wb-fc-steps");
    var stepCart=make("li","wb-fc-step is-active");
    stepCart.appendChild(make("span","wb-fc-step-dot","1"));
    stepCart.appendChild(make("span","","Cart"));
    var stepPay=make("li","wb-fc-step");
    stepPay.appendChild(make("span","wb-fc-step-dot","2"));
    stepPay.appendChild(make("span","","Delivery & payment"));
    steps.appendChild(stepCart);
    steps.appendChild(stepPay);
    var titleRow=make("div","wb-fc-title-row");
    var title=make("h3","wb-fc-title","Your cart");
    var count=make("span","wb-fc-count","");
    title.appendChild(count);
    var back=make("button","wb-fc-link","← Back to cart");
    back.type="button";
    var shopLink=make("a","wb-fc-link","Continue shopping");
    shopLink.href=siteHref("/shop");
    // The side menu is hidden in this layout, so link to the other account panels here.
    var links=make("div","wb-fc-links");
    var ordersLink=make("button","wb-fc-link wb-fc-orders","My orders");
    ordersLink.type="button";
    ordersLink.addEventListener("click", function(){
      var tab=root.querySelector('[data-wb-account-tab="orders"]');
      if(tab) tab.click();
    });
    links.appendChild(ordersLink);
    links.appendChild(shopLink);
    titleRow.appendChild(title);
    titleRow.appendChild(back);
    titleRow.appendChild(links);
    head.appendChild(steps);
    head.appendChild(titleRow);
    // Guests can still log in (saved addresses, order history) even though guest checkout is on.
    var login=make("p","wb-fc-login");
    login.appendChild(make("span","","Have an account? "));
    var loginLink=make("a","wb-fc-link","Log in");
    var loginPath=root.getAttribute("data-wb-account-login")||"/login";
    loginLink.href=/^https?:/.test(loginPath)?loginPath:siteHref(loginPath);
    login.appendChild(loginLink);
    login.appendChild(make("span",""," for faster checkout, or continue as a guest."));
    head.appendChild(login);
    panel.insertBefore(head, panel.firstChild);

    var note=make("p","wb-fc-note","");
    panel.insertBefore(note, list);
    var more=make("a","wb-fc-more","+ Add more items");
    more.href=siteHref("/shop");
    list.parentNode.insertBefore(more, list.nextSibling);

    // Step 2: the checkout block moves to the left column; pay button stays on the bill card.
    var left=make("div","wb-fc-checkout");
    left.appendChild(checkout);
    panel.insertBefore(left, more.nextSibling);
    var summary=make("div","wb-fc-summary");
    var billTitle=bill.querySelector(".wb-acct-bill-title");
    if(billTitle) billTitle.after(summary); else bill.insertBefore(summary, bill.firstChild);
    var slotPill=make("p","wb-fc-slot-pill","");
    var next=make("button","wb-acct-button is-pay wb-fc-next","Choose delivery time →");
    next.type="button";
    var hint=make("p","wb-fc-hint","You'll pick the delivery time and payment on the next step.");
    bill.appendChild(slotPill);
    bill.appendChild(pay);
    if(payMsg) bill.appendChild(payMsg);
    bill.appendChild(next);
    bill.appendChild(hint);

    function lines(){
      return Array.prototype.slice.call(list.querySelectorAll("[data-wb-cart-item]"));
    }
    function step(name){
      root.setAttribute("data-wb-fc-step", name);
      stepCart.className="wb-fc-step "+(name==="cart"?"is-active":"is-done");
      stepPay.className="wb-fc-step"+(name==="pay"?" is-active":"");
      stepCart.querySelector(".wb-fc-step-dot").textContent=name==="cart"?"1":"✓";
      title.firstChild.nodeValue=name==="cart"?"Your cart":"Checkout";
      if(billTitle) billTitle.textContent=name==="cart"?"Bill details":"Order summary";
      draw();
      try{ window.scrollTo({ top:Math.max(0, panel.getBoundingClientRect().top+window.scrollY-90), behavior:"smooth" }); }catch(_e){}
    }
    function pickedSlotLabel(){
      var input=root.querySelector('input[name="checkoutSlot"]:checked');
      if(!input) return "";
      var slots=(root.__wbCheckoutOptions&&root.__wbCheckoutOptions.deliverySlots)||[];
      var match=slots.filter(function(slot){ return slot.date+"|"+slot.time===input.value; })[0];
      return match?String(match.label):"";
    }
    function draw(){
      var rows=lines();
      var units=0;
      rows.forEach(function(row){ units+=Number(row.getAttribute("data-wb-cart-qty")||1); });
      count.textContent=rows.length?" · "+units+(units===1?" item":" items"):"";
      root.classList.toggle("wb-fc-has-items", rows.length>0);
      var options=root.__wbCheckoutOptions;
      var nextSlot=options&&options.nextSlot;
      note.textContent=nextSlot?"Everything arrives together in one delivery. Next available: "+nextSlot.label+".":"Everything arrives together in one delivery.";
      summary.innerHTML="";
      if(root.getAttribute("data-wb-fc-step")==="pay"){
        rows.forEach(function(row){
          var line=make("div","wb-fc-sum-line");
          line.appendChild(make("span","",(row.getAttribute("data-wb-cart-name")||"Item")+" × "+(row.getAttribute("data-wb-cart-qty")||"1")));
          line.appendChild(make("strong","",money(row.getAttribute("data-wb-cart-line"))));
          summary.appendChild(line);
        });
      }
      var label=pickedSlotLabel();
      slotPill.textContent=label?"Delivering "+label:"";
      slotPill.hidden=!label||root.getAttribute("data-wb-fc-step")!=="pay";
    }
    // Quantity stepper on each line.
    function request(path, init){
      var url=apiBase()+"/shop/"+encodeURIComponent(id)+"/auth"+path;
      return fetch(url, Object.assign({ credentials:"include", cache:"no-store" }, init||{}));
    }
    function changeQty(row, delta, button){
      var itemId=row.getAttribute("data-wb-cart-item")||"";
      var qty=Number(row.getAttribute("data-wb-cart-qty")||1)+delta;
      if(!itemId) return;
      row.setAttribute("data-busy","1");
      var init=qty<=0
        ? { method:"DELETE" }
        : { method:"PATCH", headers:{ "Content-Type":"application/json" }, body:JSON.stringify({ quantity:qty }) };
      request("/cart/"+encodeURIComponent(itemId), init).then(function(response){
        if(response.status===401||response.status===404) return request("/guest/cart/"+encodeURIComponent(itemId), init);
        return response;
      }).then(function(response){
        if(!response.ok){
          return response.json().catch(function(){ return {}; }).then(function(json){
            row.removeAttribute("data-busy");
            var msg=row.querySelector(".wb-fc-row-msg")||make("span","wb-fc-row-msg");
            msg.textContent=(json.error&&json.error.message)||"Could not change the quantity.";
            row.appendChild(msg);
          });
        }
        root.dispatchEvent(new CustomEvent("wb:cart-refresh"));
        try{ document.dispatchEvent(new CustomEvent("wb:cart-changed", { detail:{ added:delta } })); }catch(_e){}
      }).catch(function(){ row.removeAttribute("data-busy"); });
    }
    function decorate(){
      lines().forEach(function(row){
        if(row.querySelector(".wb-fc-stepper")) return;
        var stepper=make("div","wb-fc-stepper");
        var minus=make("button","","−");
        minus.type="button";
        minus.setAttribute("aria-label","Remove one");
        var qty=make("span","",row.getAttribute("data-wb-cart-qty")||"1");
        var plus=make("button","","+");
        plus.type="button";
        plus.setAttribute("aria-label","Add one");
        minus.addEventListener("click", function(){ changeQty(row, -1, minus); });
        plus.addEventListener("click", function(){ changeQty(row, 1, plus); });
        stepper.appendChild(minus);
        stepper.appendChild(qty);
        stepper.appendChild(plus);
        var amount=row.querySelector(".wb-acct-row-amount");
        row.insertBefore(stepper, amount||null);
        var sub=row.querySelector(".wb-acct-row-sub");
        var unit=row.getAttribute("data-wb-cart-unit");
        var variant=row.getAttribute("data-wb-cart-variant")||"";
        if(sub&&unit) sub.textContent=(variant&&variant!=="Standard"?variant+" · ":"")+money(unit)+" each";
      });
      if(!lines().length && root.getAttribute("data-wb-fc-step")==="pay") step("cart");
      draw();
    }
    next.addEventListener("click", function(){ step("pay"); });
    back.addEventListener("click", function(){ step("cart"); });
    root.addEventListener("change", function(event){ if(event.target&&event.target.name==="checkoutSlot") setTimeout(draw, 0); });
    new MutationObserver(decorate).observe(list, { childList:true });
    new MutationObserver(function(){ draw(); }).observe(checkout, { childList:true, subtree:true });
    if(empty) empty.parentNode.appendChild(empty);
    step("cart");
    decorate();
  }
  function init(){ document.querySelectorAll(".wb-acct-cart-fresh[data-wb-account]").forEach(setup); }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded", init, { once:true });
  else init();
})();`;
