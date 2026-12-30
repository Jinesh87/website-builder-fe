/**
 * Temple Festivals page: a festival's Sponsor button (data-wb-festival-product="Makaravilakku sponsorship")
 * puts that sponsorship into the cart, with the festival and its days in the line's note (one sponsorship
 * covers the whole festival, every one of its days).
 * A small box asks first:
 *  - whose name it is for (required) and their birth star (optional: a family or a company may sponsor). Both ride
 *    in the note as "Devotee: Anu · Birth star: Rohini", like the pooja form, so the cart and the order show them;
 *  - a product the temple ticked "Allow monthly / yearly booking" on: just this year, or every year for 2, 3
 *    or 5 years, paid all now or each year (an emailed payment link before each); the choice rides in the note
 *    as "Every year: 3 years × 2, paid now", like the booking forms.
 * A product with choices (or one not found) falls back to the button's link: the Book a pooja form.
 * Runs inside the shop design hooks (toast, load, addToCart, firstInStock, inr are theirs).
 */
export const SHOP_FESTIVAL_SPONSOR_SCRIPT = `
  var SP_STARS="Ashwathi Bharani Karthika Rohini Makayiram Thiruvathira Punartham Pooyam Ayilyam Makam Pooram Uthram Atham Chithira Chothi Vishakham Anizham Thrikketta Moolam Pooradam Uthradam Thiruvonam Avittam Chathayam Pooruruttathi Uthrattathi Revathi".split(" ");
  var SP_W=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"], SP_M=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  function spDay(iso){ var p=iso.split("-").map(Number), d=new Date(Date.UTC(p[0],p[1]-1,p[2])); return { w:SP_W[d.getUTCDay()], s:p[2]+" "+SP_M[p[1]-1], l:p[2]+" "+SP_M[p[1]-1]+" "+p[0] }; }
  // The festival's days, earliest first: its listed days, or just its date.
  function spDays(first, list){
    var out=(list||"").split(",").filter(function(x){ return /^\\d{4}-\\d{2}-\\d{2}$/.test(x); });
    if(!out.length) out=[first];
    return out.sort();
  }
  function sponsorAsk(p, festival, days, yearly, done){
    var old=document.getElementById("wb-sponsor-ask"); if(old) old.remove();
    var price=(p.variants&&p.variants[0]&&p.variants[0].pricePaise)||0;
    var now=new Date(), today=now.getFullYear()+"-"+("0"+(now.getMonth()+1)).slice(-2)+"-"+("0"+now.getDate()).slice(-2);
    var open=days.filter(function(iso){ return iso>=today; });
    var box=document.createElement("div");
    box.id="wb-sponsor-ask";
    box.setAttribute("role","dialog"); box.setAttribute("aria-modal","true"); box.setAttribute("aria-label","Sponsor "+festival);
    box.style.cssText="position:fixed;inset:0;z-index:70;display:grid;place-items:center;background:#0007;padding:16px";
    var site=document.querySelector(".wb-site"), theme=(site&&getComputedStyle(site).getPropertyValue("--wb-primary").trim())||"#7a1424";
    var label='style="display:block;font-weight:600;margin:12px 0 6px"';
    var field='style="width:100%;box-sizing:border-box;padding:9px;border-radius:10px;border:1px solid #d9c9ad;font:inherit;font-size:16px;color:inherit;background:#fff"';
    var who='<label '+label+' for="wbSpName">Devotee or family name</label><input id="wbSpName" maxlength="80" autocomplete="name" '+field+'>'+
      '<p class="s-need" role="alert" style="display:none;margin:4px 0 0;color:#b3261e;font-size:14px">Enter the name this sponsorship is for.</p>'+
      '<label '+label+' for="wbSpStar">Birth star (optional)</label><select id="wbSpStar" '+field+'><option value="">\u2014</option>'+SP_STARS.map(function(x){ return '<option>'+x+'</option>'; }).join("")+'</select>';
    var dayList=days.length>1?'<span '+label+'>Which days</span><div class="s-days" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:6px;max-height:200px;overflow:auto">'+
      days.map(function(iso,i){ var d=spDay(iso), past=iso<today;
        return '<label style="display:flex;gap:8px;align-items:center;padding:6px 8px;border:1px solid #e3d5bb;border-radius:10px;cursor:'+(past?'default':'pointer')+';opacity:'+(past?'.45':'1')+'"><input type="checkbox" value="'+iso+'"'+(past?' disabled':'')+(iso===open[0]?' checked':'')+'> <span>Day '+(i+1)+' \\u00b7 '+d.w+' '+d.s+'</span></label>'; }).join("")+
      '</div>':'';
    var often=yearly?'<label '+label+' for="wbSpOften">How often</label>'+
      '<select id="wbSpOften" '+field+'>'+
      '<option value="1">Just this year</option><option value="2">Every year for 2 years</option><option value="3">Every year for 3 years</option><option value="5">Every year for 5 years</option></select>'+
      '<div class="s-pay" style="display:none;gap:6px;margin-top:10px">'+
      '<label style="display:flex;gap:8px;cursor:pointer"><input type="radio" name="wbSpPay" value="all" checked> <span class="s-all"></span></label>'+
      '<label style="display:flex;gap:8px;cursor:pointer"><input type="radio" name="wbSpPay" value="each"> <span>Pay each year: we email a payment link a few days before</span></label></div>':'';
    box.innerHTML='<div style="background:#fffaf1;color:#2a1712;border-radius:16px;max-width:460px;width:100%;padding:22px;box-shadow:0 20px 50px #0006;font:15px Mukta,system-ui,sans-serif;max-height:92vh;overflow:auto">'+
      '<h3 style="margin:0 0 4px;font-size:20px"></h3><p class="s-sub" style="margin:0;opacity:.75"></p>'+who+dayList+often+
      '<p class="s-total" style="margin:14px 0 0;font-weight:600"></p>'+
      '<div style="display:flex;gap:10px;justify-content:flex-end;margin-top:16px">'+
      '<button type="button" class="s-cancel" style="padding:9px 16px;border-radius:999px;border:1px solid #c9b48f;background:transparent;font:inherit;cursor:pointer">Cancel</button>'+
      '<button type="button" class="s-add" style="padding:9px 18px;border-radius:999px;border:0;background:'+theme+';color:#fff;font:600 15px Mukta,system-ui,sans-serif;cursor:pointer">Add to cart</button></div></div>';
    box.querySelector("h3").textContent=p.name;
    box.querySelector(".s-sub").textContent=festival+" \\u00b7 "+inr(price)+(days.length>1?" per day":"");
    var nameEl=box.querySelector("#wbSpName"), starEl=box.querySelector("#wbSpStar"), need=box.querySelector(".s-need");
    var sel=box.querySelector("#wbSpOften"), pay=box.querySelector(".s-pay"), add=box.querySelector(".s-add");
    function picked(){ return days.length>1?[].slice.call(box.querySelectorAll('.s-days input:checked')).map(function(x){ return x.value; }):[open[0]||days[0]||""]; }
    function years(){ return sel?Number(sel.value)||1:1; }
    function all(){ var r=box.querySelector('input[value="all"]'); return !r||r.checked; }
    function update(){
      var n=picked().length, y=years();
      if(pay){ pay.style.display=y<2?"none":"grid"; box.querySelector(".s-all").textContent="Pay for all "+y+" years now"; }
      add.disabled=n<1; add.style.opacity=n<1?".5":"1";
      box.querySelector(".s-total").textContent=n<1?"Tick at least one day.":"Total now: "+inr(price*n*(y>1&&all()?y:1))+(n>1?" ("+n+" days)":"");
    }
    box.addEventListener("change",update);
    nameEl.addEventListener("input",function(){ need.style.display="none"; nameEl.removeAttribute("aria-invalid"); });
    nameEl.addEventListener("keydown",function(e){ if(e.key==="Enter"&&!e.isComposing){ e.preventDefault(); add.click(); } });
    function close(){ box.remove(); document.removeEventListener("keydown",esc); done(null); }
    function esc(e){ if(e.key==="Escape") close(); }
    document.addEventListener("keydown",esc);
    box.addEventListener("click",function(e){ if(e.target===box) close(); });
    box.querySelector(".s-cancel").addEventListener("click",close);
    add.addEventListener("click",function(){
      var chosen=picked(), y=years(), paidNow=all();
      if(!chosen.length) return;
      // "|" and the middle dot separate the parts of a note.
      var who=nameEl.value.replace(/[|\u00b7]/g," ").replace(/\\s+/g," ").trim();
      if(!who){ need.style.display="block"; nameEl.setAttribute("aria-invalid","true"); nameEl.focus(); return; }
      box.remove(); document.removeEventListener("keydown",esc);
      done({ who:["Devotee: "+who,starEl.value?"Birth star: "+starEl.value:""].filter(Boolean).join(" \u00b7 "), days:chosen, count:chosen.length*(y>1&&paidNow?y:1), marker:y>1?"Every year: "+y+" years \\u00d7 "+chosen.length+", "+(paidNow?"paid now":"pay each year"):"" });
    });
    document.body.appendChild(box);
    update();
    nameEl.focus();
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
    var first=card&&card.getAttribute("data-wb-festival-date");
    var days=first?spDays(first, card.getAttribute("data-wb-festival-days")||""):[];
    function noteFor(chosen){
      var parts=["Festival: "+festival];
      if(chosen.length) parts.push("Date: "+spDay(chosen[0]).l);
      if(chosen.length>1) parts.push("Days: "+chosen.map(function(iso){ return spDay(iso).s; }).join(", "));
      return parts.join(" \\u00b7 ");
    }
    b.setAttribute("data-wb-busy","1");
    function free(){ b.removeAttribute("data-wb-busy"); }
    load("","Festival sevas",60).then(function(list){
      var p=list.filter(function(x){ return x.name===name; })[0];
      var v=p&&(p.variants||[]).length===1?firstInStock(p):null;
      if(!v){ free(); if(href) window.location.href=href; return; }
      // The whole festival: no day choice, only whose name and (when the temple allows it) "every year?".
      sponsorAsk(p, festival, days.slice(0,1), Boolean(p.repeatBooking), function(choice){
        if(!choice){ free(); return; }
        addToCart(v.id,choice.count,[choice.marker,choice.who,noteFor(days)].filter(Boolean).join(" \\u00b7 "),p.name).then(free,free);
      });
    },free);
  });
`;
