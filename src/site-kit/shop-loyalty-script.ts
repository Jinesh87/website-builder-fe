/**
 * Loyalty points on the live account page and cart, embedded in SHOP_ACCOUNT_SCRIPT (shop-auth.ts), where
 * el(), setText() and money() come from.
 *
 * `account.loyalty` is either a signed-in shopper's points ({ balance, rule, history, … }, see the backend's
 * LoyaltyCustomerView) or, for guests, only the shop's earning rate ({ enabled, earnPointsPer100 }).
 * wbLoyaltyRedeem() repeats the backend's redeemQuote() (shop-loyalty/utils/loyalty-math.ts) for display;
 * checkout always works the discount out again.
 */
export const SHOP_LOYALTY_JS = `
  function wbLoyalty(root){ return root.__wbLoyalty||null; }
  function wbPointsText(n){ return Number(n||0).toLocaleString("en-IN")+" point"+(Number(n)===1?"":"s"); }
  function wbLoyaltyDay(iso){
    try{ return new Date(iso).toLocaleDateString("en-IN",{ day:"numeric", month:"short", year:"numeric" }); }catch(_e){ return ""; }
  }
  function wbLoyaltyRedeem(balance, goods, rule){
    var none={ points:0, discount:0 };
    if(!rule||balance<=0||balance<rule.minRedeemPoints||rule.pointValuePaise<=0) return none;
    var cap=Math.min(Math.floor(goods*rule.maxRedeemPercent/100), goods-100);
    if(cap<rule.pointValuePaise) return none;
    var points=Math.min(balance, Math.floor(cap/rule.pointValuePaise));
    return { points:points, discount:points*rule.pointValuePaise };
  }
  function wbLoyaltyEarn(goods, per100){ return goods>0&&per100>0?Math.floor(goods*per100/10000):0; }
  /** Paise the shopper's points take off the cart right now (0 when not using them). */
  function wbPointsOff(root){ return Number(root.getAttribute("data-wb-points-off")||0); }
  function wbLoyaltyUsing(root){ return wbPointsOff(root)>0; }
  function wbLoyaltySet(root, loyalty){
    root.__wbLoyalty=loyalty&&loyalty.enabled?loyalty:null;
    if(!root.__wbLoyalty){ root.removeAttribute("data-wb-use-points"); root.removeAttribute("data-wb-points-off"); }
    wbLoyaltyAccount(root);
  }
  function wbLoyaltyBox(root){
    var checkout=root.querySelector("[data-wb-account-checkout]");
    if(!checkout) return null;
    var box=checkout.querySelector("[data-wb-account-points]");
    if(!box){
      box=el("div","wb-acct-points-box");
      box.setAttribute("data-wb-account-points","");
      var label=el("label","wb-acct-points-use");
      var check=document.createElement("input");
      check.type="checkbox";
      check.setAttribute("data-wb-points-use","");
      label.appendChild(check);
      label.appendChild(el("span",""));
      box.appendChild(label);
      box.appendChild(el("p","wb-acct-points-note"));
      check.addEventListener("change", function(){
        if(check.checked) root.setAttribute("data-wb-use-points","1");
        else root.setAttribute("data-wb-use-points","0");
        var args=root.__wbLoyaltyGoods;
        if(!args) return;
        var off=wbLoyaltyApply(root, args[0], args[1]);
        setText(root, "cartTotal", money(Math.max(0, args[0]-off)));
        if(typeof wbRefreshCartDelivery==="function") wbRefreshCartDelivery(root);
      });
    }
    // Under the coupon box, just above Pay.
    var pay=checkout.querySelector("[data-wb-account-pay]");
    if(pay&&box.nextSibling!==pay) checkout.insertBefore(box, pay);
    else if(!pay&&!box.parentNode) checkout.appendChild(box);
    return box;
  }
  function wbLoyaltyRow(root){
    var row=root.querySelector("[data-wb-account-cart-points]");
    if(row) return row;
    var after=root.querySelector("[data-wb-account-cart-discount]")||root.querySelector("[data-wb-account-cart-total]");
    if(!after||!after.parentNode) return null;
    row=el("div","wb-acct-cart-discount");
    row.setAttribute("data-wb-account-cart-points","");
    row.setAttribute("hidden","");
    row.appendChild(el("span",""));
    row.appendChild(el("strong",""));
    after.parentNode.insertBefore(row, after.nextSibling);
    return row;
  }
  /**
   * The cart's points: the "Use my points" box above Pay, the points line under the totals and "You'll earn …".
   * goodsPaise is the products after any coupon. Returns what points take off.
   */
  function wbLoyaltyApply(root, goodsPaise, hasItems){
    root.__wbLoyaltyGoods=[goodsPaise, hasItems];
    var info=wbLoyalty(root);
    if(typeof ensureCheckoutCouponShell==="function") ensureCheckoutCouponShell(root);
    var box=info&&hasItems?wbLoyaltyBox(root):root.querySelector("[data-wb-account-points]");
    var row=info&&hasItems?wbLoyaltyRow(root):root.querySelector("[data-wb-account-cart-points]");
    if(!info||!hasItems){
      if(box) box.hidden=true;
      if(row) row.setAttribute("hidden","");
      root.removeAttribute("data-wb-points-off");
      return 0;
    }
    var member=typeof info.balance==="number";
    var quote=member?wbLoyaltyRedeem(info.balance, goodsPaise, info.rule):{ points:0, discount:0 };
    // Ticked by default once the shopper can use points; they can untick it.
    var wanted=root.getAttribute("data-wb-use-points")!=="0";
    var off=quote.points>0&&wanted?quote.discount:0;
    if(off>0) root.setAttribute("data-wb-points-off", String(off)); else root.removeAttribute("data-wb-points-off");
    var earn=wbLoyaltyEarn(goodsPaise-off, member?info.rule.earnPointsPer100:info.earnPointsPer100);
    if(box){
      var label=box.querySelector(".wb-acct-points-use");
      var check=box.querySelector("[data-wb-points-use]");
      var note=box.querySelector(".wb-acct-points-note");
      var lines=[];
      if(member){
        label.hidden=quote.points<=0;
        if(quote.points>0){
          check.checked=off>0;
          label.querySelector("span").textContent="Use "+wbPointsText(quote.points)+" ("+money(quote.discount)+" off)";
          lines.push("You have "+wbPointsText(info.balance)+".");
        } else if(info.balance>0&&info.balance<info.rule.minRedeemPoints){
          lines.push("You have "+wbPointsText(info.balance)+". You can use them from "+wbPointsText(info.rule.minRedeemPoints)+".");
        } else if(info.balance>0){
          lines.push("You have "+wbPointsText(info.balance)+".");
        }
        if(earn>0) lines.push("You'll earn "+wbPointsText(earn)+" on this order when it's delivered.");
      } else {
        label.hidden=true;
        if(earn>0) lines.push("Sign in to earn "+wbPointsText(earn)+" on this order.");
      }
      note.textContent=lines.join(" ");
      box.hidden=lines.length===0&&label.hidden;
    }
    if(row){
      if(off>0){
        row.removeAttribute("hidden");
        row.children[0].textContent="Points ("+Number(quote.points).toLocaleString("en-IN")+")";
        row.children[1].textContent="−"+money(off);
      } else row.setAttribute("hidden","");
    }
    return off;
  }
  /** The signed-in shopper's points on the account page: a stat and a card with what expires and the history. */
  function wbLoyaltyAccount(root){
    var info=wbLoyalty(root);
    var member=info&&typeof info.balance==="number";
    var stat=root.querySelector("[data-wb-account-points-stat]");
    var card=root.querySelector("[data-wb-account-points-card]");
    if(!member){
      if(stat) stat.hidden=true;
      if(card) card.hidden=true;
      return;
    }
    var stats=root.querySelector(".wb-acct-stats");
    if(!stat&&stats){
      stat=el("div","wb-acct-stat");
      stat.setAttribute("data-wb-account-points-stat","");
      stat.appendChild(el("span","wb-acct-stat-value"));
      stat.appendChild(el("span","wb-acct-stat-label","Points"));
      stats.appendChild(stat);
    }
    if(stat){ stat.hidden=false; stat.children[0].textContent=Number(info.balance).toLocaleString("en-IN"); }
    if(!card){
      card=el("section","wb-acct-points-card");
      card.setAttribute("data-wb-account-points-card","");
      // Under the stats row; templates without one get it at the end of the Orders tab.
      var orders=root.querySelector('[data-wb-account-panel="orders"]');
      if(stats&&stats.parentNode) stats.parentNode.insertBefore(card, stats.nextSibling);
      else if(orders) orders.appendChild(card);
      else return;
    }
    card.hidden=false;
    card.innerHTML="";
    var head=el("div","wb-acct-points-head");
    head.appendChild(el("strong","",wbPointsText(info.balance)));
    head.appendChild(el("span","","Worth "+money(info.valuePaise)+" at checkout"));
    card.appendChild(head);
    var facts=[];
    if(info.pendingPoints>0) facts.push(wbPointsText(info.pendingPoints)+" on the way from orders not delivered yet.");
    if(info.nextExpiry&&info.nextExpiry.points>0) facts.push(wbPointsText(info.nextExpiry.points)+" expire on "+wbLoyaltyDay(info.nextExpiry.on)+".");
    var rule=info.rule;
    facts.push("Earn "+wbPointsText(rule.earnPointsPer100)+" for every ₹100 you spend.");
    facts.forEach(function(text){ card.appendChild(el("p","wb-acct-points-fact",text)); });
    var history=info.history||[];
    if(history.length){
      var details=document.createElement("details");
      details.className="wb-acct-points-history";
      details.appendChild(el("summary","","Points history"));
      var list=el("ul","");
      var names={ EARN:"Earned", REDEEM:"Used", REFUND:"Given back", REVOKE:"Taken back", EXPIRE:"Expired", ADJUST:"From the shop" };
      history.forEach(function(entry){
        var item=el("li","");
        var main=el("span","");
        main.appendChild(el("strong","",entry.note||names[entry.kind]||""));
        main.appendChild(el("small","",(names[entry.kind]||"")+" · "+wbLoyaltyDay(entry.createdAt)));
        item.appendChild(main);
        var amount=el("b",entry.points>0?"is-plus":"",(entry.points>0?"+":"−")+Math.abs(entry.points).toLocaleString("en-IN"));
        item.appendChild(amount);
        list.appendChild(item);
      });
      details.appendChild(list);
      card.appendChild(details);
    }
  }
`;

/** Points box, totals line and account card. Colours come from the site theme. */
export const SHOP_LOYALTY_CSS = `
.wb-acct-points-box{margin:12px 0;padding:10px 12px;border:1px dashed color-mix(in srgb,currentColor 25%,transparent);border-radius:10px;font-size:.9rem}
.wb-acct-points-box[hidden]{display:none}
.wb-acct-points-use{display:flex;align-items:center;gap:8px;font-weight:600;cursor:pointer}
.wb-acct-points-use[hidden]{display:none}
.wb-acct-points-use input{width:16px;height:16px;accent-color:var(--wb-primary,currentColor)}
.wb-acct-points-note{margin:4px 0 0;opacity:.75}
.wb-acct-points-note:empty{display:none}
.wb-acct-points-card{margin:16px 0;padding:16px;border:1px solid color-mix(in srgb,currentColor 12%,transparent);border-radius:12px}
.wb-acct-points-card[hidden]{display:none}
.wb-acct-points-head{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 12px}
.wb-acct-points-head strong{font-size:1.25rem}
.wb-acct-points-head span{opacity:.7;font-size:.9rem}
.wb-acct-points-fact{margin:6px 0 0;font-size:.9rem;opacity:.85}
.wb-acct-points-history{margin-top:12px}
.wb-acct-points-history summary{cursor:pointer;font-weight:600;font-size:.9rem}
.wb-acct-points-history ul{list-style:none;margin:8px 0 0;padding:0}
.wb-acct-points-history li{display:flex;justify-content:space-between;gap:12px;padding:8px 0;border-top:1px solid color-mix(in srgb,currentColor 10%,transparent)}
.wb-acct-points-history li span{display:flex;flex-direction:column;min-width:0}
.wb-acct-points-history small{opacity:.65}
.wb-acct-points-history b{white-space:nowrap;opacity:.7}
.wb-acct-points-history b.is-plus{opacity:1;color:#047857}
.wb-product-points{margin:6px 0 0;font-size:.9rem;font-weight:600;color:#047857}
.wb-product-points[hidden]{display:none}
`;
