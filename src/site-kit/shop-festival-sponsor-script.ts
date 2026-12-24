/**
 * Temple Festivals page: a festival's Sponsor button (data-wb-festival-product="Makaravilakku sponsorship")
 * puts that sponsorship straight into the cart, with the festival and its date in the line's note. When the
 * temple ticked "Allow monthly / yearly booking" on the product, a small box asks first: just this year, or
 * every year for 2, 3 or 5 years, paid all now or each year (an emailed payment link before each one); the
 * choice rides in the note as "Every year: 3 years × 1, paid now", like the booking forms.
 * A product with choices (or one not found) falls back to the button's link: the Book a pooja form.
 * Runs inside the shop design hooks (toast, load, addToCart, firstInStock, inr are theirs).
 */
export const SHOP_FESTIVAL_SPONSOR_SCRIPT = `
  function sponsorAsk(p, festival, done){
    var old=document.getElementById("wb-sponsor-ask"); if(old) old.remove();
    var price=(p.variants&&p.variants[0]&&p.variants[0].pricePaise)||0;
    var box=document.createElement("div");
    box.id="wb-sponsor-ask";
    box.setAttribute("role","dialog"); box.setAttribute("aria-modal","true"); box.setAttribute("aria-label","Sponsor "+festival);
    box.style.cssText="position:fixed;inset:0;z-index:70;display:grid;place-items:center;background:#0007;padding:16px";
    box.innerHTML='<div style="background:#fffaf1;color:#2a1712;border-radius:16px;max-width:420px;width:100%;padding:22px;box-shadow:0 20px 50px #0006;font:15px Mukta,system-ui,sans-serif">'+
      '<h3 style="margin:0 0 4px;font-size:20px"></h3><p class="s-sub" style="margin:0 0 14px;opacity:.75"></p>'+
      '<label style="display:block;font-weight:600;margin-bottom:6px" for="wbSpOften">How often</label>'+
      '<select id="wbSpOften" style="width:100%;padding:9px;border-radius:10px;border:1px solid #d9c9ad;font:inherit;background:#fff">'+
      '<option value="1">Just this year</option><option value="2">Every year for 2 years</option><option value="3">Every year for 3 years</option><option value="5">Every year for 5 years</option></select>'+
      '<div class="s-pay" hidden style="display:grid;gap:6px;margin-top:10px">'+
      '<label style="display:flex;gap:8px;cursor:pointer"><input type="radio" name="wbSpPay" value="all" checked> <span class="s-all"></span></label>'+
      '<label style="display:flex;gap:8px;cursor:pointer"><input type="radio" name="wbSpPay" value="each"> <span>Pay each year: we email a payment link a few days before</span></label></div>'+
      '<p class="s-total" style="margin:14px 0 0;font-weight:600"></p>'+
      '<div style="display:flex;gap:10px;justify-content:flex-end;margin-top:16px">'+
      '<button type="button" class="s-cancel" style="padding:9px 16px;border-radius:999px;border:1px solid #c9b48f;background:transparent;font:inherit;cursor:pointer">Cancel</button>'+
      '<button type="button" class="s-add" style="padding:9px 18px;border-radius:999px;border:0;background:#7a1424;color:#fff;font:600 15px Mukta,system-ui,sans-serif;cursor:pointer">Add to cart</button></div></div>';
    box.querySelector("h3").textContent=p.name;
    box.querySelector(".s-sub").textContent=festival+" \\u00b7 "+inr(price);
    var sel=box.querySelector("select"), pay=box.querySelector(".s-pay");
    function n(){ return Number(sel.value)||1; }
    function all(){ return box.querySelector('input[value="all"]').checked; }
    function update(){
      pay.hidden=n()<2; pay.style.display=n()<2?"none":"grid";
      box.querySelector(".s-all").textContent="Pay for all "+n()+" years now";
      box.querySelector(".s-total").textContent="Total now: "+inr(price*(n()>1&&all()?n():1));
    }
    sel.addEventListener("change",update);
    box.querySelectorAll('input[type="radio"]').forEach(function(r){ r.addEventListener("change",update); });
    function close(){ box.remove(); document.removeEventListener("keydown",esc); done(null); }
    function esc(e){ if(e.key==="Escape") close(); }
    document.addEventListener("keydown",esc);
    box.addEventListener("click",function(e){ if(e.target===box) close(); });
    box.querySelector(".s-cancel").addEventListener("click",close);
    box.querySelector(".s-add").addEventListener("click",function(){
      var times=n(), now=all();
      box.remove(); document.removeEventListener("keydown",esc);
      done({ count:times>1&&now?times:1, marker:times>1?"Every year: "+times+" years \\u00d7 1, "+(now?"paid now":"pay each year"):"" });
    });
    document.body.appendChild(box);
    update();
    sel.focus();
  }
  document.addEventListener("click",function(e){
    var b=e.target&&e.target.closest?e.target.closest("[data-wb-festival-product]"):null;
    var name=b&&b.getAttribute("data-wb-festival-product");
    if(!name) return;
    e.preventDefault();
    if(b.getAttribute("data-wb-busy")) return;
    var href=b.getAttribute("href");
    var card=b.closest("[data-wb-festival]");
    var festivalEl=card&&card.querySelector("[data-wb-festival-name]");
    var festival=(festivalEl&&festivalEl.textContent.trim())||name;
    var date=card&&card.getAttribute("data-wb-festival-date");
    var when=date?new Date(date+"T00:00:00").toLocaleDateString("en-IN",{ day:"numeric", month:"short", year:"numeric" }):"";
    var note=["Festival: "+festival, when?"Date: "+when:""].filter(Boolean).join(" \\u00b7 ");
    b.setAttribute("data-wb-busy","1");
    function free(){ b.removeAttribute("data-wb-busy"); }
    load("","Festival sevas",60).then(function(list){
      var p=list.filter(function(x){ return x.name===name; })[0];
      var v=p&&(p.variants||[]).length===1?firstInStock(p):null;
      if(!v){ free(); if(href) window.location.href=href; return; }
      if(!p.repeatBooking) return addToCart(v.id,1,note,p.name).then(free,free);
      sponsorAsk(p, festival, function(choice){
        if(!choice){ free(); return; }
        addToCart(v.id,choice.count,[choice.marker,note].filter(Boolean).join(" \\u00b7 "),p.name).then(free,free);
      });
    },free);
  });
`;
