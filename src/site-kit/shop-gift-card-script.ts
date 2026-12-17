/**
 * Gift cards on the live account page and cart, embedded in SHOP_ACCOUNT_SCRIPT (shop-auth.ts), where el(),
 * money(), day(), request() and errorText() come from.
 *
 * - wbGiftCardInit(root, base, openRazorpay): the account page's Gift cards tab (buy a card, check a code, the
 *   cards this shopper bought or received). Called by the signed-in account binding.
 * - wbGiftCardRefresh(root, quote): the "Gift card code" box above Pay and the totals. Called whenever the cart's
 *   delivery line is worked out again (shop-delivery-script.ts), for members and guests.
 * - wbGiftCardCode(root): the code to send with checkout.
 *
 * wbGiftCover() repeats the backend's giftCardCover() (shop-gift-cards/utils/gift-card-rules.ts) for display;
 * checkout always works it out again.
 */
export const SHOP_GIFT_CARD_JS = `
  function wbGiftBase(root, base){
    var from=base||root.__wbGiftAuthBase||"";
    return from.replace(/[/]auth$/, "/gift-cards");
  }
  function wbGiftCover(balance, payable, cod){
    if(balance<=0||payable<=0) return 0;
    var use=Math.min(balance, payable);
    var left=payable-use;
    if(!cod&&left>0&&left<100) use=payable-100;
    return Math.max(0, use);
  }
  function wbGiftCodPicked(root){
    var picked=root.querySelector('input[name="checkoutPayment"]:checked');
    return !!(picked&&picked.value==="cod");
  }
  function wbGiftCardCode(root){ return root.__wbGift&&root.__wbGift.code?root.__wbGift.code:""; }
  function wbGiftTodayIndia(){ return new Date(Date.now()+330*60000).toISOString().slice(0,10); }
  function wbGiftInput(type, name, placeholder){
    var input=document.createElement(type==="textarea"?"textarea":"input");
    if(type!=="textarea") input.type=type;
    input.name=name;
    if(placeholder) input.placeholder=placeholder;
    input.className="wb-acct-input";
    return input;
  }
  function wbGiftField(label, input, hint){
    var wrap=el("label","wb-gift-field");
    wrap.appendChild(el("span","wb-gift-label",label));
    wrap.appendChild(input);
    if(hint) wrap.appendChild(el("span","wb-gift-hint",hint));
    return wrap;
  }
  function wbGiftNote(node, text, ok){
    node.textContent=text||"";
    node.hidden=!text;
    node.classList.toggle("is-ok", !!ok);
    node.classList.toggle("is-error", !!text&&!ok);
  }
  /** A card as it looks in emails: colour or picture, amount, who it's for, the code. */
  function wbGiftCardFace(shop, card){
    var face=el("div","wb-gift-face");
    face.style.background=shop.cardColor||"#1f2937";
    if(shop.imageUrl){
      var img=document.createElement("img");
      img.src=shop.imageUrl; img.alt=""; img.className="wb-gift-face-img";
      face.appendChild(img);
    }
    var body=el("div","wb-gift-face-body");
    body.appendChild(el("p","wb-gift-face-shop",(shop.shopName||"Shop")+" gift card"));
    body.appendChild(el("p","wb-gift-face-amount",money(card.initialPaise)));
    if(card.recipientName) body.appendChild(el("p","wb-gift-face-to","For "+card.recipientName));
    if(card.code) body.appendChild(el("p","wb-gift-face-code",card.code));
    face.appendChild(body);
    return face;
  }

  // ---------- Account page: Gift cards tab ----------
  function wbGiftCardInit(root, base, openRazorpay){
    root.__wbGiftAuthBase=base;
    root.__wbGiftOpen=openRazorpay;
    wbGiftLoad(root);
  }
  function wbGiftLoad(root){
    var tab=root.querySelector('[data-wb-account-tab="giftcards"]');
    var panel=root.querySelector("[data-wb-giftcards-panel]");
    if(!tab&&!panel) return Promise.resolve();
    return request(wbGiftBase(root), "", "GET").then(function(result){
      var data=result.ok&&result.json;
      if(!data||!data.shop||!data.shop.enabled){
        if(tab){ tab.hidden=true; }
        if(panel) panel.hidden=true;
        return;
      }
      root.__wbGiftData=data;
      if(tab){ tab.hidden=false; tab.style.display=""; }
      // Stacked layouts (no tab row) show every panel at once.
      if(panel&&!root.querySelector(".wb-acct-tabs")) panel.hidden=false;
      if(panel&&tab&&tab.classList.contains("is-active")) panel.hidden=false;
      wbGiftRender(root);
    }).catch(function(){});
  }
  function wbGiftRender(root){
    var data=root.__wbGiftData;
    var body=root.querySelector("[data-wb-giftcards-body]");
    if(!data||!body) return;
    body.innerHTML="";
    wbGiftCloseModal(root);
    if(root.__wbGiftObserver){ root.__wbGiftObserver.disconnect(); root.__wbGiftObserver=null; }
    var bought=data.cards.filter(function(card){ return card.role==="bought"; });
    var received=data.cards.filter(function(card){ return card.role==="received"; });
    var flash=root.__wbGiftFlash; root.__wbGiftFlash=null;
    if(flash){ var done=el("p","wb-acct-message"); body.appendChild(done); wbGiftNote(done, flash.text, flash.ok); }
    // A first-time buyer sees the form; once they've bought a card it opens in a popup instead.
    body.appendChild(bought.length&&data.shop.canBuy?wbGiftBuyBar(root, data.shop):wbGiftBuyForm(root, data.shop));
    if(received.length) body.appendChild(wbGiftList(root, data.shop, "Gift cards for you", received));
    if(bought.length) body.appendChild(wbGiftSentList(root, data.shop, bought, data.sentNextCursor||null));
    body.appendChild(wbGiftCheckForm(root));
  }
  function wbGiftBuyBar(root, shop){
    var box=el("div","wb-gift-box wb-gift-buybar");
    var copy=el("div");
    copy.appendChild(el("h4","wb-gift-title","Send a gift card"));
    copy.appendChild(el("p","wb-gift-muted","Pick an amount and we'll email it to them, now or on a date you choose."));
    var open=el("button","wb-btn wb-btn-primary","Buy a gift card");
    open.type="button";
    open.setAttribute("data-wb-gift-open","");
    open.addEventListener("click", function(){ wbGiftOpenModal(root, shop, open); });
    box.appendChild(copy);
    box.appendChild(open);
    return box;
  }
  function wbGiftCloseModal(root){
    var modal=root.__wbGiftModal;
    if(!modal) return;
    root.__wbGiftModal=null;
    if(modal.parentNode) modal.parentNode.removeChild(modal);
    document.removeEventListener("keydown", modal.__wbKey);
    if(modal.__wbBack&&modal.__wbBack.focus) modal.__wbBack.focus();
  }
  function wbGiftOpenModal(root, shop, opener){
    wbGiftCloseModal(root);
    var modal=el("div","wb-gift-modal");
    var backdrop=el("button","wb-gift-modal-backdrop");
    backdrop.type="button";
    backdrop.setAttribute("aria-label","Close");
    var dialog=el("div","wb-gift-modal-dialog");
    dialog.setAttribute("role","dialog");
    dialog.setAttribute("aria-modal","true");
    dialog.setAttribute("aria-label","Send a gift card");
    var close=el("button","wb-gift-modal-close","×");
    close.type="button";
    close.setAttribute("aria-label","Close");
    var form=wbGiftBuyForm(root, shop);
    dialog.appendChild(close);
    dialog.appendChild(form);
    modal.appendChild(backdrop);
    modal.appendChild(dialog);
    modal.__wbBack=opener;
    modal.__wbKey=function(event){ if(event.key==="Escape") wbGiftCloseModal(root); };
    backdrop.addEventListener("click", function(){ wbGiftCloseModal(root); });
    close.addEventListener("click", function(){ wbGiftCloseModal(root); });
    document.addEventListener("keydown", modal.__wbKey);
    root.__wbGiftModal=modal;
    root.appendChild(modal);
    var first=form.querySelector("input,textarea");
    if(first) first.focus();
  }
  function wbGiftBuyForm(root, shop){
    var box=el("div","wb-gift-box wb-gift-buy");
    box.appendChild(el("h4","wb-gift-title","Send a gift card"));
    if(!shop.canBuy){
      box.appendChild(el("p","wb-gift-muted","Gift cards can't be bought online here yet. Ask the shop for one."));
      return box;
    }
    var amounts=shop.amountsPaise||[];
    var picked=amounts.length?amounts[Math.min(1, amounts.length-1)]:0;
    var chips=el("div","wb-gift-amounts");
    var custom=null;
    amounts.forEach(function(paise){
      var chip=el("button","wb-gift-chip",money(paise).replace(/[.]00$/, ""));
      chip.type="button";
      chip.setAttribute("data-wb-gift-amount", String(paise));
      chip.addEventListener("click", function(){
        picked=paise;
        if(custom) custom.value="";
        syncChips();
      });
      chips.appendChild(chip);
    });
    box.appendChild(el("span","wb-gift-label","Amount"));
    box.appendChild(chips);
    if(shop.customAmount){
      custom=wbGiftInput("number","giftCustom","Other amount (₹"+Math.round(shop.minCustomPaise/100)+"–₹"+Math.round(shop.maxCustomPaise/100)+")");
      custom.min=String(Math.round(shop.minCustomPaise/100));
      custom.max=String(Math.round(shop.maxCustomPaise/100));
      custom.addEventListener("input", function(){ picked=0; syncChips(); });
      box.appendChild(custom);
    }
    var name=wbGiftInput("text","giftName","Their name");
    var email=wbGiftInput("email","giftEmail","their@email.com");
    var note=wbGiftInput("textarea","giftMessage","Happy birthday! (optional)");
    note.maxLength=500; note.rows=2;
    var grid=el("div","wb-gift-grid");
    grid.appendChild(wbGiftField("Recipient's name", name));
    grid.appendChild(wbGiftField("Recipient's email", email, "They don't need an account."));
    box.appendChild(grid);
    box.appendChild(wbGiftField("Message", note));

    var when=el("div","wb-gift-when");
    when.appendChild(el("span","wb-gift-label","When should it arrive?"));
    var nowLabel=el("label","wb-gift-radio");
    var nowRadio=document.createElement("input"); nowRadio.type="radio"; nowRadio.name="giftWhen"; nowRadio.value="now"; nowRadio.checked=true;
    nowLabel.appendChild(nowRadio); nowLabel.appendChild(el("span","","Send now"));
    var laterLabel=el("label","wb-gift-radio");
    var laterRadio=document.createElement("input"); laterRadio.type="radio"; laterRadio.name="giftWhen"; laterRadio.value="later";
    laterLabel.appendChild(laterRadio); laterLabel.appendChild(el("span","","On a date"));
    var date=wbGiftInput("date","giftDate");
    date.min=wbGiftTodayIndia();
    date.hidden=true;
    [nowRadio, laterRadio].forEach(function(radio){ radio.addEventListener("change", function(){ date.hidden=!laterRadio.checked; syncButton(); }); });
    date.addEventListener("input", syncButton);
    when.appendChild(nowLabel); when.appendChild(laterLabel); when.appendChild(date);
    box.appendChild(when);
    box.appendChild(el("p","wb-gift-muted",shop.validityMonths?"Cards can be used for "+shop.validityMonths+" months from when they're sent.":"Cards never expire."));
    if(shop.terms) box.appendChild(el("p","wb-gift-muted",shop.terms));
    var msg=el("p","wb-acct-message"); msg.hidden=true;
    var buy=el("button","wb-btn wb-btn-primary wb-gift-buy-btn","Buy gift card");
    buy.type="button";
    box.appendChild(msg);
    box.appendChild(buy);

    function amountPaise(){
      if(custom&&custom.value) return Math.round(Number(custom.value)*100);
      return picked;
    }
    function syncChips(){
      chips.querySelectorAll("[data-wb-gift-amount]").forEach(function(chip){
        chip.classList.toggle("is-active", Number(chip.getAttribute("data-wb-gift-amount"))===picked&&!(custom&&custom.value));
      });
      syncButton();
    }
    function syncButton(){
      var paise=amountPaise();
      var later=laterRadio.checked&&date.value&&date.value!==wbGiftTodayIndia();
      buy.textContent=(paise>0?"Buy "+money(paise).replace(/[.]00$/, "")+" gift card":"Buy gift card")+(later?" · sends "+day(date.value+"T09:00:00+05:30"):"");
    }
    syncChips();

    buy.addEventListener("click", function(){
      var paise=amountPaise();
      if(!(paise>0)) return wbGiftNote(msg, "Choose an amount.", false);
      if(custom&&custom.value&&(paise<shop.minCustomPaise||paise>shop.maxCustomPaise)) return wbGiftNote(msg, "Choose an amount between "+money(shop.minCustomPaise)+" and "+money(shop.maxCustomPaise)+".", false);
      if(!name.value.trim()) return wbGiftNote(msg, "Enter the recipient's name.", false);
      if(!/^[^@ ]+@[^@ ]+[.][^@ ]+$/.test(email.value.trim())) return wbGiftNote(msg, "Enter the recipient's email.", false);
      if(laterRadio.checked&&!date.value) return wbGiftNote(msg, "Pick the date to send it.", false);
      var payload={ amountPaise:paise, recipientName:name.value.trim(), recipientEmail:email.value.trim(), message:note.value.trim() };
      if(laterRadio.checked) payload.sendDate=date.value;
      buy.disabled=true;
      wbGiftNote(msg, "Opening payment…", true);
      var base=wbGiftBase(root);
      request(base, "", "POST", payload).then(function(result){
        if(!result.ok) throw new Error(errorText(result.json, "Couldn't start the payment."));
        var checkout=result.json.checkout;
        checkout.orderNumber="";
        return root.__wbGiftOpen(Object.assign({}, checkout, { description:"Gift card" })).then(function(proof){
          wbGiftNote(msg, "Confirming your payment…", true);
          return request(base, "/confirm", "POST", proof);
        }).then(function(confirm){
          if(!confirm.ok) throw new Error(errorText(confirm.json, "Payment received; your card will appear here in a moment."));
          var status=confirm.json.card&&confirm.json.card.status;
          var text=status==="scheduled"
            ?"Done! Your gift card is scheduled for "+day(payload.sendDate+"T09:00:00+05:30")+". We've emailed you a receipt."
            :status==="undelivered"
              ?"Paid, but we couldn't email "+payload.recipientEmail+". Check the address below and send it again."
              :"Done! Your gift card has been sent to "+payload.recipientName+". We've emailed you a receipt.";
          root.__wbGiftFlash={ text:text, ok:status!=="undelivered" };
          return wbGiftLoad(root);
        });
      }).catch(function(error){
        buy.disabled=false;
        wbGiftNote(msg, (error&&error.message)||"Payment cancelled.", false);
      });
    });
    return box;
  }
  function wbGiftList(root, shop, title, cards){
    var box=el("div","wb-gift-box");
    box.appendChild(el("h4","wb-gift-title",title));
    var list=el("div","wb-gift-list");
    cards.forEach(function(card){ list.appendChild(wbGiftItem(root, shop, card)); });
    box.appendChild(list);
    return box;
  }
  // The cards a shopper sent sit in their own scroll box; more load as they near its bottom.
  function wbGiftSentList(root, shop, cards, cursor){
    var box=el("div","wb-gift-box wb-gift-sent");
    box.appendChild(el("h4","wb-gift-title","Gift cards you sent"));
    var scroller=el("div","wb-gift-scroll");
    scroller.setAttribute("data-wb-gift-sent","");
    var list=el("div","wb-gift-list");
    cards.forEach(function(card){ list.appendChild(wbGiftItem(root, shop, card)); });
    scroller.appendChild(list);
    var more=el("p","wb-gift-more","Loading…");
    var loading=false;
    function finish(){
      if(more.parentNode) more.parentNode.removeChild(more);
      if(root.__wbGiftObserver){ root.__wbGiftObserver.disconnect(); root.__wbGiftObserver=null; }
      scroller.removeEventListener("scroll", nearEnd);
    }
    function loadMore(){
      if(loading||!cursor) return;
      loading=true;
      more.textContent="Loading…";
      request(wbGiftBase(root), "/sent?cursor="+encodeURIComponent(cursor), "GET").then(function(result){
        if(!result.ok||!result.json) throw new Error("load");
        (result.json.cards||[]).forEach(function(card){ list.appendChild(wbGiftItem(root, shop, card)); });
        cursor=result.json.nextCursor||null;
        loading=false;
        if(!cursor) finish();
        else nearEnd();
      }).catch(function(){
        loading=false;
        more.textContent="Couldn't load more. Scroll to try again.";
      });
    }
    function nearEnd(){
      if(scroller.scrollTop+scroller.clientHeight>=scroller.scrollHeight-160) loadMore();
    }
    if(cursor){
      scroller.appendChild(more);
      if(typeof IntersectionObserver==="function"){
        root.__wbGiftObserver=new IntersectionObserver(function(entries){
          if(entries.some(function(entry){ return entry.isIntersecting; })) loadMore();
        }, { root:scroller, rootMargin:"0px 0px 160px 0px" });
        root.__wbGiftObserver.observe(more);
      }
      scroller.addEventListener("scroll", nearEnd, { passive:true });
    }
    box.appendChild(scroller);
    return box;
  }
  function wbGiftItem(root, shop, card){
    var item=el("div","wb-gift-item is-"+card.status);
    item.appendChild(wbGiftCardFace(shop, card));
    var info=el("div","wb-gift-info");
    var head=el("div","wb-gift-info-head");
    head.appendChild(el("span","wb-gift-pill is-"+card.status, card.statusText));
    info.appendChild(head);
    var lines=[];
    if(card.role==="bought") lines.push("To "+card.recipientName+(card.recipientEmail?" ("+card.recipientEmail+")":""));
    else if(card.buyerName) lines.push("From "+card.buyerName);
    lines.push("Balance "+money(card.balancePaise)+" of "+money(card.initialPaise));
    if(card.expiresAt) lines.push((card.status==="expired"?"Expired ":"Use by ")+day(card.expiresAt));
    if(card.message) lines.push("“"+card.message+"”");
    lines.forEach(function(text){ info.appendChild(el("p","wb-gift-line",text)); });
    if(card.status==="undelivered") info.appendChild(el("p","wb-gift-line is-error","We couldn't email this card. Check the address and send it again, or give them the code yourself."));
    if(card.canEdit) info.appendChild(wbGiftEdit(root, card));
    item.appendChild(info);
    return item;
  }
  function wbGiftEdit(root, card){
    var wrap=el("div","wb-gift-edit");
    var email=wbGiftInput("email","giftFixEmail"); email.value=card.recipientEmail||"";
    var row=el("div","wb-gift-edit-row");
    row.appendChild(wbGiftField("Their email", email));
    var date=null;
    if(card.status==="scheduled"){
      date=wbGiftInput("date","giftNewDate");
      date.min=wbGiftTodayIndia();
      date.value=new Date(new Date(card.sendAt).getTime()+330*60000).toISOString().slice(0,10);
      row.appendChild(wbGiftField("Send on", date));
    }
    wrap.appendChild(row);
    var actions=el("div","wb-gift-actions");
    var save=el("button","wb-btn wb-btn-secondary","Save changes"); save.type="button";
    var send=el("button","wb-btn wb-btn-primary",card.status==="scheduled"?"Send now":"Send again"); send.type="button";
    actions.appendChild(save); actions.appendChild(send);
    wrap.appendChild(actions);
    var msg=el("p","wb-acct-message"); msg.hidden=true;
    wrap.appendChild(msg);
    var base=wbGiftBase(root);
    function done(result, okText){
      if(!result.ok) throw new Error(errorText(result.json, "Couldn't save."));
      var item=wrap.closest(".wb-gift-item");
      var shop=root.__wbGiftData&&root.__wbGiftData.shop;
      if(!item||!shop||!result.json||!result.json.card) return wbGiftLoad(root).then(function(){ return okText; });
      var fresh=wbGiftItem(root, shop, result.json.card);
      item.parentNode.replaceChild(fresh, item);
      var note=el("p","wb-acct-message");
      (fresh.querySelector(".wb-gift-info")||fresh).appendChild(note);
      wbGiftNote(note, okText, true);
      return okText;
    }
    save.addEventListener("click", function(){
      var patch={};
      if(email.value.trim()&&email.value.trim().toLowerCase()!==(card.recipientEmail||"")) patch.recipientEmail=email.value.trim();
      if(date&&date.value) patch.sendDate=date.value;
      save.disabled=true;
      request(base, "/"+card.id, "PATCH", patch).then(function(result){ return done(result, "Saved."); })
        .catch(function(error){ save.disabled=false; wbGiftNote(msg, error.message, false); });
    });
    send.addEventListener("click", function(){
      var patchFirst=email.value.trim()&&email.value.trim().toLowerCase()!==(card.recipientEmail||"");
      send.disabled=true;
      wbGiftNote(msg, "Sending…", true);
      var step=patchFirst?request(base, "/"+card.id, "PATCH", { recipientEmail:email.value.trim() }).then(function(result){
        if(!result.ok) throw new Error(errorText(result.json, "Couldn't save the email."));
      }):Promise.resolve();
      step.then(function(){ return request(base, "/"+card.id+"/send", "POST"); })
        .then(function(result){ return done(result, "Sent."); })
        .catch(function(error){ send.disabled=false; wbGiftNote(msg, error.message, false); });
    });
    return wrap;
  }
  function wbGiftCheckForm(root){
    var box=el("div","wb-gift-box wb-gift-check");
    box.appendChild(el("h4","wb-gift-title","Check a gift card"));
    var row=el("div","wb-gift-check-row");
    var input=wbGiftInput("text","giftCheck","GIFT-XXXX-XXXX-XXXX");
    var btn=el("button","wb-btn wb-btn-secondary","Check balance"); btn.type="button";
    row.appendChild(input); row.appendChild(btn);
    box.appendChild(row);
    var msg=el("p","wb-acct-message"); msg.hidden=true;
    box.appendChild(msg);
    btn.addEventListener("click", function(){
      if(!input.value.trim()) return wbGiftNote(msg, "Enter a gift card code.", false);
      btn.disabled=true;
      request(wbGiftBase(root), "/check", "POST", { code:input.value.trim() }).then(function(result){
        btn.disabled=false;
        if(!result.ok) return wbGiftNote(msg, errorText(result.json, "We couldn't find that gift card."), false);
        var card=result.json.card;
        var parts=[card.code+": "+money(card.balancePaise)+" left", card.statusText];
        if(card.expiresAt&&card.status!=="expired") parts.push("use by "+day(card.expiresAt));
        wbGiftNote(msg, parts.join(" · "), card.usable);
      }).catch(function(){ btn.disabled=false; wbGiftNote(msg, "Can't reach the server. Try again.", false); });
    });
    return box;
  }

  // ---------- Cart: the gift card code box ----------
  function wbGiftCheckoutBox(root){
    var checkout=root.querySelector("[data-wb-account-checkout]");
    if(!checkout) return null;
    var box=checkout.querySelector("[data-wb-account-gift]");
    if(!box){
      box=el("div","wb-acct-checkout-coupon wb-acct-gift-box");
      box.setAttribute("data-wb-account-gift","");
      box.appendChild(el("p","wb-acct-checkout-label","Gift card"));
      var row=el("div","wb-acct-checkout-coupon-row");
      var input=document.createElement("input");
      input.type="text"; input.name="giftCardCode"; input.placeholder="GIFT-XXXX-XXXX-XXXX"; input.autocomplete="off";
      input.className="wb-acct-checkout-coupon-input";
      input.setAttribute("data-wb-gift-input","");
      var apply=el("button","wb-acct-linkish","Apply"); apply.type="button";
      apply.setAttribute("data-wb-gift-apply","");
      row.appendChild(input); row.appendChild(apply);
      box.appendChild(row);
      var msg=el("p","wb-acct-message"); msg.hidden=true; msg.setAttribute("data-wb-gift-message","");
      box.appendChild(msg);
      apply.addEventListener("click", function(){
        if(root.__wbGift){
          root.__wbGift=null;
          input.value="";
          wbGiftNote(msg, "", true);
          if(typeof wbRefreshCartDelivery==="function") wbRefreshCartDelivery(root);
          wbGiftCardRefresh(root);
          return;
        }
        var code=input.value.trim();
        if(!code) return wbGiftNote(msg, "Enter your gift card code.", false);
        apply.disabled=true;
        var base=root.__wbGiftAuthBase||root.__wbCheckoutBase||"";
        request(wbGiftBase(root, base), "/check", "POST", { code:code }).then(function(result){
          apply.disabled=false;
          if(!result.ok) return wbGiftNote(msg, errorText(result.json, "We couldn't find that gift card."), false);
          var card=result.json.card;
          if(!card.usable) return wbGiftNote(msg, card.statusText+". This card can't be used right now.", false);
          root.__wbGift={ code:card.code, balance:card.balancePaise };
          input.value=card.code;
          if(typeof wbRefreshCartDelivery==="function") wbRefreshCartDelivery(root);
          wbGiftCardRefresh(root);
        }).catch(function(){ apply.disabled=false; wbGiftNote(msg, "Can't reach the server. Try again.", false); });
      });
      root.addEventListener("change", function(event){
        var target=event.target;
        if(target&&target.name==="checkoutPayment"&&root.__wbGift){
          if(typeof wbRefreshCartDelivery==="function") wbRefreshCartDelivery(root);
          wbGiftCardRefresh(root);
        }
      });
    }
    // Just above Pay, under the coupon and points.
    var pay=checkout.querySelector("[data-wb-account-pay]");
    if(pay&&box.nextSibling!==pay) checkout.insertBefore(box, pay);
    else if(!pay&&!box.parentNode) checkout.appendChild(box);
    return box;
  }
  function wbGiftRow(root){
    var row=root.querySelector("[data-wb-account-cart-gift]");
    if(row) return row;
    var after=root.querySelector("[data-wb-account-cart-points]")||root.querySelector("[data-wb-account-cart-discount]")||root.querySelector("[data-wb-account-cart-total]");
    if(!after||!after.parentNode) return null;
    row=el("div","wb-acct-cart-discount");
    row.setAttribute("data-wb-account-cart-gift","");
    row.setAttribute("hidden","");
    row.appendChild(el("span",""));
    row.appendChild(el("strong",""));
    var pay=root.querySelector("[data-wb-account-cart-pay-total]");
    if(pay&&pay.parentNode) pay.parentNode.insertBefore(row, pay);
    else after.parentNode.insertBefore(row, after.nextSibling);
    return row;
  }
  /**
   * The gift card box and lines. quote is the delivery quote just worked out (or undefined to reuse the last).
   * What the card pays comes off products (after coupon and points) plus delivery.
   */
  function wbGiftCardRefresh(root, quote){
    if(quote!==undefined) root.__wbGiftQuote=quote;
    quote=root.__wbGiftQuote||null;
    var options=root.__wbCheckoutOptions;
    var goodsArgs=root.__wbLoyaltyGoods;
    var hasItems=!!(goodsArgs&&goodsArgs[1]);
    var on=!!(options&&options.giftCards)&&hasItems;
    var box=on?wbGiftCheckoutBox(root):root.querySelector("[data-wb-account-gift]");
    var row=on?wbGiftRow(root):root.querySelector("[data-wb-account-cart-gift]");
    if(box) box.hidden=!on;
    if(!on){
      if(row) row.setAttribute("hidden","");
      return 0;
    }
    var msg=box.querySelector("[data-wb-gift-message]");
    var apply=box.querySelector("[data-wb-gift-apply]");
    var input=box.querySelector("[data-wb-gift-input]");
    apply.textContent=root.__wbGift?"Remove":"Apply";
    input.disabled=!!root.__wbGift;
    if(!root.__wbGift){
      row.setAttribute("hidden","");
      return 0;
    }
    var deliveryShown=root.__wbNeedsDelivery!==false&&quote;
    if(deliveryShown&&(quote.pending||quote.blocked)){
      row.setAttribute("hidden","");
      wbGiftNote(msg, "Card "+root.__wbGift.code+" has "+money(root.__wbGift.balance)+". Choose a delivery address to see what it pays.", true);
      return 0;
    }
    var fee=deliveryShown?Number(quote.fee||0):0;
    var pointsOff=typeof wbPointsOff==="function"?wbPointsOff(root):0;
    var payable=Math.max(0, Math.round(Number(goodsArgs[0])||0)-pointsOff)+fee;
    var cover=wbGiftCover(root.__wbGift.balance, payable, wbGiftCodPicked(root));
    var left=payable-cover;
    row.removeAttribute("hidden");
    row.children[0].textContent="Gift card "+root.__wbGift.code.slice(-4);
    row.children[1].textContent="−"+money(cover);
    var pay=root.querySelector("[data-wb-account-cart-pay-total]");
    if(pay&&!pay.hasAttribute("hidden")) pay.children[1].textContent=money(left);
    else setText(root, "cartTotal", money(left));
    var after=root.__wbGift.balance-cover;
    wbGiftNote(msg, left===0
      ?"Your gift card pays for the whole order"+(after>0?"; "+money(after)+" stays on it.":".")
      :"Your gift card pays "+money(cover)+(after>0?"; "+money(after)+" stays on it.":". Pay "+money(left)+" for the rest."), true);
    return cover;
  }
`;

export const SHOP_GIFT_CARD_CSS = `
.wb-acct-panel-giftcards .wb-gift-box { border: 1px solid var(--wb-border, #e5e7eb); border-radius: 14px; padding: 18px; margin-bottom: 16px; background: var(--wb-surface, #fff); }
.wb-gift-title { margin: 0 0 12px; font-size: 16px; font-weight: 600; color: var(--wb-text); }
.wb-gift-label { display: block; margin: 10px 0 6px; font-size: 13px; font-weight: 600; color: var(--wb-text); }
.wb-gift-hint, .wb-gift-muted { display: block; margin: 6px 0 0; font-size: 12.5px; color: var(--wb-muted, #6b7280); }
.wb-gift-amounts { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 8px; }
.wb-gift-chip { border: 1px solid var(--wb-border, #d1d5db); border-radius: 999px; padding: 8px 16px; background: transparent; color: var(--wb-text); font-weight: 600; cursor: pointer; }
.wb-gift-chip.is-active { background: var(--wb-primary); border-color: var(--wb-primary); color: #fff; }
.wb-gift-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0 12px; }
.wb-gift-field { display: block; }
.wb-gift-field .wb-acct-input, .wb-gift-buy > .wb-acct-input, .wb-gift-when .wb-acct-input { width: 100%; box-sizing: border-box; }
.wb-gift-when { margin-top: 4px; }
.wb-gift-radio { display: inline-flex; align-items: center; gap: 6px; margin-right: 16px; font-size: 14px; color: var(--wb-text); }
.wb-gift-when .wb-acct-input { margin-top: 8px; max-width: 220px; }
.wb-gift-buy-btn { margin-top: 14px; }
.wb-gift-list { display: grid; gap: 14px; }
.wb-gift-scroll { max-height: 560px; overflow-y: auto; overscroll-behavior: contain; margin-right: -8px; padding-right: 8px; }
.wb-gift-more { margin: 14px 0 4px; text-align: center; font-size: 13px; color: var(--wb-muted, #6b7280); }
.wb-gift-item { display: grid; grid-template-columns: 220px minmax(0, 1fr); gap: 16px; align-items: start; }
.wb-gift-face { border-radius: 14px; overflow: hidden; color: #fff; }
.wb-gift-face-img { display: block; width: 100%; aspect-ratio: 2 / 1; object-fit: cover; }
.wb-gift-face-body { padding: 14px 16px; }
.wb-gift-face-body p { margin: 0; }
.wb-gift-face-shop { font-size: 11px; letter-spacing: .06em; text-transform: uppercase; opacity: .85; }
.wb-gift-face-amount { font-size: 24px; font-weight: 700; margin-top: 2px !important; }
.wb-gift-face-to { font-size: 13px; opacity: .9; }
.wb-gift-face-code { font-family: ui-monospace, Menlo, monospace; font-size: 13px; font-weight: 700; letter-spacing: .05em; margin-top: 10px !important; }
.wb-gift-item.is-used .wb-gift-face, .wb-gift-item.is-expired .wb-gift-face, .wb-gift-item.is-disabled .wb-gift-face { filter: grayscale(.8); opacity: .7; }
.wb-gift-pill { display: inline-block; border-radius: 999px; padding: 3px 10px; font-size: 12px; font-weight: 600; background: #ecfdf5; color: #047857; }
.wb-gift-pill.is-scheduled { background: #eff6ff; color: #1d4ed8; }
.wb-gift-pill.is-undelivered { background: #fffbeb; color: #92400e; }
.wb-gift-pill.is-partly_used { background: #f5f3ff; color: #6d28d9; }
.wb-gift-pill.is-used, .wb-gift-pill.is-expired { background: #f3f4f6; color: #6b7280; }
.wb-gift-pill.is-disabled { background: #fef2f2; color: #b91c1c; }
.wb-gift-line { margin: 6px 0 0; font-size: 14px; color: var(--wb-text); }
.wb-gift-line.is-error { color: #b45309; }
.wb-gift-edit { margin-top: 10px; padding-top: 10px; border-top: 1px dashed var(--wb-border, #e5e7eb); }
.wb-gift-edit-row { display: grid; grid-template-columns: minmax(0, 1fr) 180px; gap: 0 10px; }
.wb-gift-actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; }
.wb-acct-panel-giftcards .wb-gift-buybar { display: flex; align-items: center; justify-content: space-between; gap: 16px; }
.wb-gift-buybar .wb-gift-title { margin-bottom: 4px; }
.wb-gift-buybar .wb-gift-muted { margin: 0; }
.wb-gift-modal { position: fixed; inset: 0; z-index: 1000; display: grid; place-items: center; padding: 16px; }
.wb-gift-modal-backdrop { position: absolute; inset: 0; border: 0; padding: 0; background: rgba(15, 23, 42, .55); cursor: pointer; }
.wb-gift-modal-dialog { position: relative; width: min(620px, 100%); max-height: calc(100vh - 32px); overflow: auto; border-radius: 16px; background: var(--wb-surface, #fff); box-shadow: 0 24px 60px rgba(15, 23, 42, .3); }
.wb-gift-modal-dialog .wb-gift-buy { padding: 22px; }
.wb-gift-modal-close { position: absolute; top: 12px; right: 12px; width: 32px; height: 32px; border: 0; border-radius: 999px; background: transparent; color: var(--wb-text); font-size: 22px; line-height: 1; cursor: pointer; }
.wb-gift-modal-close:hover { background: var(--wb-acct-soft, #f3f4f6); }
.wb-gift-check-row { display: flex; gap: 8px; }
.wb-gift-check-row .wb-acct-input { flex: 1; min-width: 0; }
.wb-acct-gift-box[hidden], .wb-gift-when .wb-acct-input[hidden], [data-wb-account-tab="giftcards"][hidden], [data-wb-giftcards-panel][hidden] { display: none !important; }
@media (max-width: 640px) {
  .wb-gift-grid, .wb-gift-edit-row, .wb-gift-item { grid-template-columns: 1fr; }
  .wb-acct-panel-giftcards .wb-gift-buybar { flex-direction: column; align-items: stretch; }
  .wb-gift-item .wb-gift-face { max-width: 280px; }
  .wb-gift-scroll { max-height: 70vh; }
}
`;
