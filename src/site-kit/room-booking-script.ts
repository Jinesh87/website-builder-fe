/**
 * Live pages: the Room booking section's whole guest flow, and the Room search bar. The booking box loads the room
 * types from /api/shop/:websiteId/rooms, checks free rooms for the chosen dates, lets the guest pick rooms (single or
 * double), takes their details, holds the rooms while they pay with Razorpay, and shows the confirmation.
 * The search bar only sends its dates to the booking page (?checkIn=&checkOut=&adults=&children=).
 */
import { ROOMS_QUOTE_JS } from "./room-booking-quote-script.ts";

export const ROOMS_SCRIPT = `(function(){
  if(window.__wbRooms) return; window.__wbRooms=true;
  function apiBase(){ var m=document.querySelector('meta[name="wb-api"]'); var c=m&&m.getAttribute("content"); return c?String(c).replace(/[/]$/,""):"/api"; }
  function esc(v){ return String(v==null?"":v).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }
  function inr(p){ var whole=p%100===0; return "₹"+(p/100).toLocaleString("en-IN",{ minimumFractionDigits:whole?0:2, maximumFractionDigits:2 }); }
  function today(){ try{ return new Intl.DateTimeFormat("en-CA",{ timeZone:"Asia/Kolkata", year:"numeric", month:"2-digit", day:"2-digit" }).format(new Date()); }catch(_e){ return new Date().toISOString().slice(0,10); } }
  function addDays(s,n){ var d=new Date(s+"T00:00:00Z"); d.setUTCDate(d.getUTCDate()+n); return d.toISOString().slice(0,10); }
  function dayLabel(s){ try{ return new Date(s+"T00:00:00Z").toLocaleDateString("en-IN",{ timeZone:"UTC", weekday:"short", day:"numeric", month:"short", year:"numeric" }); }catch(_e){ return s; } }
  function clock(t){ var p=String(t||"").split(":"), h=+p[0]; return isNaN(h)?t:(h%12||12)+":"+p[1]+(h<12?" am":" pm"); }
  function plural(n,one,many){ return n+" "+(n===1?one:many); }
  function errOf(json){ var e=json&&json.error; if(!e) return "Something went wrong. Please try again."; if(e.details&&e.details[0]&&e.details[0].message) return e.details[0].message; return e.message||"Something went wrong. Please try again."; }
  function sitePath(raw){ raw=raw||"/"; if(raw.indexOf("http")===0) return raw; if(raw.charAt(0)!=="/") raw="/"+raw; if(raw.indexOf("/live/")===0) return raw; var p=window.location.pathname||""; return p.indexOf("/live/")===0?"/live/"+p.split("/")[2]+raw:raw; }
  function call(base,method,path,body){
    return fetch(base+path,{ method:method, headers:body?{ "Content-Type":"application/json" }:{}, cache:"no-store", body:body?JSON.stringify(body):undefined })
      .then(function(res){ return res.json().catch(function(){ return {}; }).then(function(json){ return { ok:res.ok, status:res.status, json:json }; }); })
      .catch(function(){ return { ok:false, status:0, json:{ error:{ message:"Couldn't reach the website. Check your connection and try again." } } }; });
  }
  function loadRazorpay(){
    if(window.Razorpay) return Promise.resolve();
    if(window.__wbRazorpayLoading) return window.__wbRazorpayLoading;
    window.__wbRazorpayLoading=new Promise(function(resolve,reject){
      var s=document.createElement("script"); s.src="https://checkout.razorpay.com/v1/checkout.js"; s.async=true;
      s.onload=function(){ resolve(); };
      s.onerror=function(){ window.__wbRazorpayLoading=null; s.remove(); reject(new Error("Couldn't load the payment window. Please try again.")); };
      document.body.appendChild(s);
    });
    return window.__wbRazorpayLoading;
  }
  function payWith(c){
    return loadRazorpay().then(function(){
      return new Promise(function(resolve,reject){
        var failure=null;
        var rp=new window.Razorpay({
          key:c.keyId, order_id:c.razorpayOrderId, amount:c.amountPaise, currency:c.currency, name:c.businessName,
          description:"Room booking "+c.reference, prefill:c.prefill||{}, timeout:Math.max(60,c.holdSeconds-30),
          handler:function(r){ resolve({ razorpayOrderId:r.razorpay_order_id, razorpayPaymentId:r.razorpay_payment_id, razorpaySignature:r.razorpay_signature||"" }); },
          modal:{ ondismiss:function(){ reject(new Error(failure||"Payment cancelled.")); } }
        });
        rp.on("payment.failed",function(r){ failure=(r&&r.error&&r.error.description)||"The payment failed. Please try again."; });
        rp.open();
      });
    });
  }
  function setupDates(inEl,outEl){
    var t=today();
    inEl.min=t; outEl.min=addDays(t,1);
    if(!inEl.value) inEl.value=t;
    if(!outEl.value||outEl.value<=inEl.value) outEl.value=addDays(inEl.value,1);
    inEl.addEventListener("change",function(){ if(inEl.value){ outEl.min=addDays(inEl.value,1); if(!outEl.value||outEl.value<=inEl.value) outEl.value=addDays(inEl.value,1); } });
  }
  var OCC=[["SINGLE","Single","1 guest"],["DOUBLE","Double","2 guests"]];

  function setup(box){
    var id=box.getAttribute("data-wb-rooms-site");
    if(!id||box.getAttribute("data-wb-rooms-ready")) return; box.setAttribute("data-wb-rooms-ready","1");
    var base=apiBase()+"/shop/"+id+"/rooms";
    function q(s){ return box.querySelector(s); }
    var form=q("[data-wb-rooms-search]"), inEl=q("[name=checkIn]"), outEl=q("[name=checkOut]"), adultsEl=q("[name=adults]"), kidsEl=q("[name=children]");
    var msgEl=q("[data-wb-rooms-msg]"), listEl=q("[data-wb-rooms-list]"), barEl=q("[data-wb-rooms-bar]"), barText=q("[data-wb-rooms-bar-text]"), nextBtn=q("[data-wb-rooms-next]");
    var guestEl=q("[data-wb-rooms-guest]"), guestForm=q("[data-wb-rooms-guest-form]"), sumEl=q("[data-wb-rooms-sum]"), policyEl=q("[data-wb-rooms-policy]"), payBtn=q("[data-wb-rooms-pay]"), backBtn=q("[data-wb-rooms-back]");
    var doneEl=q("[data-wb-rooms-done]"), filtersEl=q("[data-wb-rooms-filters]");
    var engine=box.classList.contains("is-engine");
    var payLabel=payBtn?payBtn.textContent:"Pay & confirm";
    var planEl=null;
    if(sumEl){ planEl=document.createElement("div"); planEl.className="wb-rooms-plan"; planEl.hidden=true; sumEl.parentNode.insertBefore(planEl,sumEl.nextSibling); }
    var state={ data:null, picks:{}, photo:{}, busy:false, plan:"ADVANCE", f:{ kind:"", sort:"", max:null, fac:[], fits:false, soldOut:false } };
    setupDates(inEl,outEl);
    var params=new URLSearchParams(window.location.search);
    if(params.get("checkIn")) inEl.value=params.get("checkIn");
    if(params.get("checkOut")) outEl.value=params.get("checkOut");
    if(params.get("adults")) adultsEl.value=params.get("adults");
    if(params.get("children")) kidsEl.value=params.get("children");

    function msg(text,isError){ if(!msgEl) return; msgEl.hidden=!text; msgEl.textContent=text||""; msgEl.classList.toggle("is-error",!!isError); }
    function dated(){ return Boolean(state.data&&state.data.checkIn); }
    function count(id,occ){ return (state.picks[id]&&state.picks[id][occ])||0; }
    function roomsOf(id){ return count(id,"SINGLE")+count(id,"DOUBLE"); }
    function lines(){
      var out=[];
      (state.data?state.data.rooms:[]).forEach(function(r){ OCC.forEach(function(o){ var n=count(r.id,o[0]); if(n>0) out.push({ room:r, occupancy:o[0], rooms:n, rate:o[0]==="DOUBLE"?r.doublePaise:r.singlePaise }); }); });
      return out;
    }
    // Room charges for the bar: each room's price for the whole stay (date prices included) from the search.
    function money(){
      var nights=state.data?state.data.nights:0, rooms=0;
      lines().forEach(function(l){ rooms+=(l.room.stayPaise?l.room.stayPaise[l.occupancy]:l.rate*nights)*l.rooms; });
      var tax=Math.round(rooms*(state.data?state.data.taxBps:0)/10000);
      return { rooms:rooms, tax:tax, total:rooms+tax };
    }
    function photoHtml(r){
      var imgs=r.images||[], i=state.photo[r.id]||0;
      var badge='<span class="wb-room-badge">From <b>'+inr(Math.min(r.singlePaise,r.doublePaise))+'</b> / night</span>';
      if(!imgs.length) return '<div class="wb-room-photo"><div class="wb-room-photo-empty">'+esc(r.name.charAt(0))+'</div>'+badge+'</div>';
      return '<div class="wb-room-photo"><img src="'+esc(imgs[i])+'" alt="'+esc(r.name)+'" loading="lazy">'+badge+
        (imgs.length>1?'<button type="button" class="is-prev" data-photo="'+esc(r.id)+'" data-d="-1" aria-label="Previous photo">‹</button><button type="button" class="is-next" data-photo="'+esc(r.id)+'" data-d="1" aria-label="Next photo">›</button><span class="wb-room-count">'+(i+1)+' / '+imgs.length+'</span>':'')+'</div>';
    }
    function fromPrice(r){ return Math.min(r.singlePaise,r.doublePaise); }
    function fits(r){ if(!dated()) return true; var g=guests(); return r.free>0&&g.adults<=r.free*2&&g.children<=r.free*(r.maxChildren||0); }
    function shown(){
      var f=state.f, out=(state.data?state.data.rooms:[]).filter(function(r){
        if(f.kind&&r.kind!==f.kind) return false;
        if(f.max!=null&&fromPrice(r)>f.max) return false;
        if(f.fac.length&&!f.fac.every(function(x){ return (r.facilities||[]).indexOf(x)>=0; })) return false;
        if(f.fits&&!fits(r)) return false;
        if(f.soldOut&&dated()&&!(r.free>0)) return false;
        return true;
      });
      if(f.sort) out=out.slice().sort(function(a,b){ return f.sort==="low"?fromPrice(a)-fromPrice(b):fromPrice(b)-fromPrice(a); });
      return out;
    }
    function setupFilters(){
      if(!filtersEl||filtersEl.getAttribute("data-ready")) return;
      var rooms=state.data?state.data.rooms:[];
      if(rooms.length<2){ filtersEl.hidden=true; return; }
      filtersEl.setAttribute("data-ready","1"); filtersEl.hidden=false;
      var kinds={}; rooms.forEach(function(r){ kinds[r.kind]=1; });
      var kg=filtersEl.querySelector("[data-rf-kind-group]"); if(kg) kg.hidden=Object.keys(kinds).length<2;
      var facs=[]; rooms.forEach(function(r){ (r.facilities||[]).forEach(function(x){ if(facs.indexOf(x)<0) facs.push(x); }); });
      var fc=filtersEl.querySelector("[data-rf-facilities]"), fg=filtersEl.querySelector("[data-rf-facilities-group]");
      if(fc) fc.innerHTML=facs.map(function(x){ return '<button type="button" data-rf-fac="'+esc(x)+'">'+esc(x)+'</button>'; }).join("");
      if(fg) fg.hidden=!facs.length;
      var range=filtersEl.querySelector("[data-rf-max]");
      if(range){
        var prices=rooms.map(fromPrice), lo=Math.min.apply(null,prices), hi=Math.max.apply(null,prices);
        if(lo===hi){ range.closest(".wb-rf-group").hidden=true; }
        else { range.min=String(lo); range.max=String(hi); range.step=String(Math.max(100,Math.round((hi-lo)/20/100)*100)); range.value=String(hi); }
      }
      filtersEl.addEventListener("click",function(e){
        var t=e.target.closest("button"); if(!t) return;
        if(t.hasAttribute("data-rf-kind")){ state.f.kind=t.getAttribute("data-rf-kind"); filtersEl.querySelectorAll("[data-rf-kind]").forEach(function(b){ b.classList.toggle("is-on",b===t); }); }
        else if(t.hasAttribute("data-rf-fac")){ var x=t.getAttribute("data-rf-fac"), i=state.f.fac.indexOf(x); if(i>=0) state.f.fac.splice(i,1); else state.f.fac.push(x); t.classList.toggle("is-on",i<0); }
        else if(t.hasAttribute("data-rf-clear")){ clearFilters(); }
        else return;
        renderRooms();
      });
      filtersEl.addEventListener("input",function(e){
        var t=e.target;
        if(t.hasAttribute("data-rf-sort")) state.f.sort=t.value;
        else if(t.hasAttribute("data-rf-max")){ state.f.max=+t.value>=+t.max?null:+t.value; var o=filtersEl.querySelector("[data-rf-max-out]"); if(o) o.textContent=state.f.max==null?"Any":inr(state.f.max); }
        else if(t.hasAttribute("data-rf-fits")) state.f.fits=t.checked;
        else if(t.hasAttribute("data-rf-soldout")) state.f.soldOut=t.checked;
        else return;
        renderRooms();
      });
    }
    function clearFilters(){
      state.f={ kind:"", sort:"", max:null, fac:[], fits:false, soldOut:false };
      if(!filtersEl) return;
      filtersEl.querySelectorAll("[data-rf-kind]").forEach(function(b){ b.classList.toggle("is-on",!b.getAttribute("data-rf-kind")); });
      filtersEl.querySelectorAll("[data-rf-fac]").forEach(function(b){ b.classList.remove("is-on"); });
      filtersEl.querySelectorAll("input[type=checkbox]").forEach(function(c){ c.checked=false; });
      var s2=filtersEl.querySelector("[data-rf-sort]"); if(s2) s2.value="";
      var r2=filtersEl.querySelector("[data-rf-max]"); if(r2) r2.value=r2.max;
      var o2=filtersEl.querySelector("[data-rf-max-out]"); if(o2) o2.textContent="Any";
    }
    function renderRooms(){
      var all=state.data?state.data.rooms:[];
      if(!all.length){ listEl.innerHTML=""; if(filtersEl) filtersEl.hidden=true; msg("No rooms are listed yet. Please contact us to book."); return; }
      setupFilters();
      var rooms=shown();
      if(!rooms.length){ listEl.innerHTML='<div class="wb-rooms-empty">No rooms match these filters. <button type="button" class="wb-rooms-link" data-rf-clear-list>Clear filters</button></div>'; updateBar(); return; }
      listEl.innerHTML=rooms.map(function(r){
        var free=r.free, freeLine="";
        if(dated()) freeLine=free>0?'<p class="wb-room-free'+(free<=2?" is-low":"")+'">'+(free<=2?"Only "+plural(free,"room","rooms")+" left":plural(free,"room","rooms")+" free")+'</p>':'<p class="wb-room-free is-none">Fully booked for these dates</p>';
        var rates=OCC.map(function(o){
          var price=o[0]==="DOUBLE"?r.doublePaise:r.singlePaise, n=count(r.id,o[0]);
          var step=dated()&&free>0?'<span class="wb-room-step"><button type="button" data-step="'+esc(r.id)+'" data-occ="'+o[0]+'" data-d="-1" aria-label="One room less"'+(n<=0?" disabled":"")+'>−</button><output>'+n+'</output><button type="button" data-step="'+esc(r.id)+'" data-occ="'+o[0]+'" data-d="1" aria-label="One room more"'+(roomsOf(r.id)>=free?" disabled":"")+'>+</button></span>':"";
          return '<div class="wb-room-rate"><div><b>'+inr(price)+'</b> <small>'+o[1]+' · '+o[2]+' · per night</small></div>'+step+'</div>';
        }).join("");
        var facilities=(r.facilities||[]).length?'<ul class="wb-room-facilities">'+r.facilities.map(function(f){ return "<li>"+esc(f)+"</li>"; }).join("")+"</ul>":"";
        return '<article class="wb-room">'+photoHtml(r)+'<div class="wb-room-body"><div class="wb-room-title"><h3>'+esc(r.name)+'</h3><span class="wb-room-kind">'+(r.kind==="NON_AC"?"Non-AC":"AC")+'</span></div>'+
          (r.description?'<p class="wb-room-desc">'+esc(r.description)+'</p>':"")+facilities+freeLine+'<div class="wb-room-rates">'+rates+'</div></div></article>';
      }).join("");
      updateBar();
    }
    function updateBar(){
      var n=0; lines().forEach(function(l){ n+=l.rooms; });
      var listShown=!listEl.hidden;
      if(engine&&dated()&&listShown){
        barEl.hidden=false; nextBtn.disabled=n===0;
        if(n===0){ barText.innerHTML="<strong>No rooms chosen yet</strong><br><small>"+plural(state.data.nights,"night","nights")+", "+dayLabel(state.data.checkIn)+" → "+dayLabel(state.data.checkOut)+"</small>"; return; }
      } else { nextBtn.disabled=false; }
      barEl.hidden=n===0||!dated()||!listShown;
      if(n>0&&dated()) barText.innerHTML="<strong>"+plural(n,"room","rooms")+" · "+inr(money().total)+"</strong><br><small>"+plural(state.data.nights,"night","nights")+", "+dayLabel(state.data.checkIn)+" → "+dayLabel(state.data.checkOut)+(state.data.taxBps?" · tax included":"")+"</small>";
    }
    function guests(){ return { adults:Math.max(1,parseInt(adultsEl.value,10)||1), children:Math.max(0,parseInt(kidsEl.value,10)||0) }; }
    function search(){
      if(!inEl.value||!outEl.value){ msg("Choose your check-in and check-out dates.",true); return; }
      if(outEl.value<=inEl.value){ msg("Check-out must be after check-in.",true); return; }
      var g=guests(), btn=form.querySelector("[type=submit]");
      if(btn) btn.disabled=true; msg("Checking free rooms…");
      call(base,"GET","/availability?checkIn="+encodeURIComponent(inEl.value)+"&checkOut="+encodeURIComponent(outEl.value)+"&adults="+g.adults+"&children="+g.children).then(function(r){
        if(btn) btn.disabled=false;
        if(!r.ok){ msg(errOf(r.json),true); return; }
        state.data=r.json;
        // Keep picks that still fit the free rooms.
        state.data.rooms.forEach(function(room){ var p=state.picks[room.id]; if(p&&(p.SINGLE||0)+(p.DOUBLE||0)>room.free) state.picks[room.id]={ SINGLE:0, DOUBLE:0 }; });
        var anyFree=state.data.rooms.some(function(room){ return room.free>0; });
        msg(anyFree?"Pick your rooms below. "+plural(state.data.nights,"night","nights")+": check-in "+dayLabel(state.data.checkIn)+" from "+clock(state.data.checkInTime)+", check-out "+dayLabel(state.data.checkOut)+" by "+clock(state.data.checkOutTime)+".":"Sorry, no rooms are free for these dates. Try other dates.",!anyFree);
        showList(); renderRooms();
      });
    }
    function showList(){ listEl.hidden=false; guestEl.hidden=true; doneEl.hidden=true; form.hidden=false; updateBar(); }
    function guestProblem(){
      var g=guests(), rooms=0, beds=0, kids=0;
      lines().forEach(function(l){ rooms+=l.rooms; beds+=l.rooms*(l.occupancy==="DOUBLE"?2:1); kids+=l.rooms*(l.room.maxChildren||0); });
      if(g.adults<rooms) return "Each room needs at least one adult: "+plural(rooms,"room","rooms")+" need "+plural(rooms,"adult","adults")+". Change the adults above, or choose fewer rooms.";
      if(g.adults>beds) return "These rooms fit "+plural(beds,"adult","adults")+". Choose double rooms or more rooms for "+plural(g.adults,"adult","adults")+".";
      if(g.children>kids) return "These rooms take up to "+plural(kids,"child","children")+".";
      return null;
    }
    function summary(target){
      var q=state.quote, d=state.data, g=guests(); if(!q||!target) return;
      target.innerHTML="<li><span>Check-in</span><span>"+dayLabel(d.checkIn)+", "+clock(d.checkInTime)+"</span></li><li><span>Check-out</span><span>"+dayLabel(d.checkOut)+", "+clock(d.checkOutTime)+"</span></li><li><span>Guests</span><span>"+plural(g.adults,"adult","adults")+(g.children?", "+plural(g.children,"child","children"):"")+"</span></li>"+
        quoteRows(q,d.nights)+'<li class="is-total"><span>Total</span><span>'+inr(q.totalPaise)+"</span></li>";
    }
${ROOMS_QUOTE_JS}
    // Advance payments: the same rounding as the server (share rounded up to the rupee, at least 1, at most the total).
    function advanceOf(total){ var bps=state.data?state.data.advanceBps:0; return Math.min(total,Math.max(100,Math.ceil(total*bps/10000/100)*100)); }
    function payPlan(){ var mode=state.data&&state.data.paymentMode; return mode==="ADVANCE"?"ADVANCE":mode==="CHOICE"?state.plan:"FULL"; }
    function renderPlan(){
      if(!planEl) return;
      var mode=state.data&&state.data.paymentMode, total=state.quote?state.quote.totalPaise:money().total, adv=advanceOf(total), pct=(state.data?state.data.advanceBps:0)/100;
      if(mode!=="ADVANCE"&&mode!=="CHOICE"||adv>=total){ planEl.hidden=true; planEl.innerHTML=""; return; }
      planEl.hidden=false;
      if(mode==="ADVANCE"){ planEl.innerHTML='<p class="wb-rooms-plan-note">Pay <b>'+inr(adv)+'</b> now ('+pct+'% advance). The balance of <b>'+inr(total-adv)+'</b> can be paid later online, or at the hotel.</p>'; return; }
      planEl.innerHTML='<p class="wb-rooms-plan-title">How would you like to pay?</p>'+
        '<label class="wb-rooms-plan-opt"><input type="radio" name="wbRoomsPlan" value="ADVANCE"'+(state.plan==="ADVANCE"?" checked":"")+'><span><b>Pay '+inr(adv)+' now</b> ('+pct+'% advance)<small>Balance '+inr(total-adv)+' later, online or at the hotel</small></span></label>'+
        '<label class="wb-rooms-plan-opt"><input type="radio" name="wbRoomsPlan" value="FULL"'+(state.plan==="FULL"?" checked":"")+'><span><b>Pay the full '+inr(total)+' now</b><small>Nothing left to pay at the hotel</small></span></label>';
    }
    if(planEl) planEl.addEventListener("change",function(e){ if(e.target&&e.target.name==="wbRoomsPlan") state.plan=e.target.value==="FULL"?"FULL":"ADVANCE"; });
    // When the hotel sends updates on WhatsApp, the details form gets a tick box (added here, so every design and imported form has it).
    function whatsappBox(){
      if(!guestForm) return;
      var box=guestForm.querySelector('[name="whatsapp"]');
      if(!state.data.whatsapp){ if(box&&box.closest(".wb-rooms-wa")) box.closest(".wb-rooms-wa").hidden=true; return; }
      if(box){ var wrap=box.closest(".wb-rooms-wa"); if(wrap) wrap.hidden=false; return; }
      var label=document.createElement("label"); label.className="wb-rooms-wa is-wide";
      label.innerHTML='<input type="checkbox" name="whatsapp" checked> <span>Send me booking updates on WhatsApp</span>';
      (guestForm.querySelector(".wb-rooms-fields")||guestForm).appendChild(label);
    }
    function toGuest(){
      var problem=guestProblem();
      if(problem){ msg(problem,true); msgEl.scrollIntoView({ behavior:"smooth", block:"center" }); return; }
      msg(""); renderExtras(); fetchQuote();
      if(policyEl){ policyEl.hidden=!state.data.policy; policyEl.textContent=state.data.policy?"Booking policy: "+state.data.policy:""; }
      whatsappBox();
      listEl.hidden=true; barEl.hidden=true; form.hidden=true; guestEl.hidden=false;
      guestEl.scrollIntoView({ behavior:"smooth", block:"start" });
    }
    function done(b){
      var ok=b.status==="CONFIRMED";
      listEl.hidden=true; barEl.hidden=true; form.hidden=true; guestEl.hidden=true; doneEl.hidden=false; msg("");
      doneEl.className="wb-rooms-card wb-rooms-done"+(ok?"":" is-problem");
      var nums=(b.assignedRooms||[]).map(function(x){ return x.number; });
      var rows=(nums.length?"<li><span>Room"+(nums.length>1?"s":"")+"</span><span>"+esc(nums.join(", "))+"</span></li>":"")+quoteRows(b,b.nights);
      var due=ok&&b.balancePaise>0;
      var moneyRows=due
        ? "<li><span>Total</span><span>"+inr(b.totalPaise)+'</span></li><li><span>Paid now</span><span>'+inr(b.paidPaise)+'</span></li><li class="is-total"><span>Balance due</span><span>'+inr(b.balancePaise)+"</span></li>"
        : '<li class="is-total"><span>'+(ok?"Paid":"Total")+"</span><span>"+inr(b.totalPaise)+"</span></li>";
      var payBal=due&&b.payLink?'<a class="wb-rooms-btn" href="'+esc(b.payLink)+'" target="_blank" rel="noopener">Pay balance online</a>':"";
      var receipt=ok&&b.receiptLink?'<a class="wb-rooms-btn is-ghost" href="'+esc(b.receiptLink)+'" target="_blank" rel="noopener">Download receipt</a>':"";
      doneEl.innerHTML='<div class="wb-rooms-tick">'+(ok?"✓":"!")+"</div><h3>"+(ok?"Booking confirmed":"We couldn't confirm the rooms")+'</h3><p>'+esc(b.message)+'</p><div class="wb-rooms-ref">'+esc(b.reference)+'</div><p class="wb-rooms-note">Your booking ID. Please quote it when you contact us or check in.</p>'+
        '<ul class="wb-rooms-sum"><li><span>Check-in</span><span>'+dayLabel(b.checkIn)+", "+clock(b.checkInTime)+"</span></li><li><span>Check-out</span><span>"+dayLabel(b.checkOut)+", "+clock(b.checkOutTime)+"</span></li>"+rows+moneyRows+'</ul><div class="wb-rooms-actions" style="justify-content:center">'+payBal+receipt+'<button type="button" class="wb-rooms-btn is-ghost" data-wb-rooms-again>Book another stay</button></div>';
      doneEl.scrollIntoView({ behavior:"smooth", block:"start" });
    }
    function setPaying(on){ state.busy=on; payBtn.disabled=on; payBtn.textContent=on?"Opening payment…":payLabel; }
    function pay(){
      if(state.busy) return;
      if(!guestForm.reportValidity()||!state.quote) return;
      var f=new FormData(guestForm), g=guests();
      var body={ checkIn:state.data.checkIn, checkOut:state.data.checkOut, adults:g.adults, children:g.children,
        lines:lines().map(function(l){ return { roomTypeId:l.room.id, occupancy:l.occupancy, rooms:l.rooms }; }),
        guest:{ name:String(f.get("name")||""), phone:String(f.get("phone")||""), email:String(f.get("email")||""), address:String(f.get("address")||""), requests:String(f.get("requests")||""), whatsappUpdates:Boolean(state.data.whatsapp)&&f.get("whatsapp")==="on" },
        payPlan:payPlan(), extraIds:state.extras, code:state.code||null };
      setPaying(true); msg("");
      call(base,"POST","/bookings",body).then(function(r){
        if(!r.ok){
          setPaying(false); msg(errOf(r.json),true);
          // Rooms gone while the guest typed: back to the rooms with fresh numbers.
          if(r.status===409){ search(); }
          return;
        }
        var c=r.json.checkout;
        payWith(c).then(function(proof){
          payBtn.textContent="Confirming…";
          proof.bookingId=c.bookingId;
          return call(base,"POST","/bookings/confirm",proof).then(function(res){
            setPaying(false);
            if(!res.ok){ msg(errOf(res.json)+" If money was taken, we'll email you once your booking is confirmed. Booking ID: "+c.reference,true); return; }
            done(res.json.booking);
          });
        },function(err){
          setPaying(false);
          call(base,"POST","/bookings/release",{ bookingId:c.bookingId, razorpayOrderId:c.razorpayOrderId });
          msg((err&&err.message?err.message:"Payment cancelled.")+" Your rooms weren't booked; you can try again.",true);
        });
      });
    }
    form.addEventListener("submit",function(e){ e.preventDefault(); search(); });
    listEl.addEventListener("click",function(e){
      var t=e.target.closest("button"); if(!t) return;
      if(t.hasAttribute("data-rf-clear-list")){ clearFilters(); renderRooms(); return; }
      if(t.hasAttribute("data-photo")){ var rid=t.getAttribute("data-photo"), room=state.data.rooms.filter(function(x){ return x.id===rid; })[0]; if(!room) return; var n=room.images.length; state.photo[rid]=((state.photo[rid]||0)+(+t.getAttribute("data-d"))+n)%n; renderRooms(); return; }
      if(t.hasAttribute("data-step")){
        var id2=t.getAttribute("data-step"), occ=t.getAttribute("data-occ"), d=+t.getAttribute("data-d");
        var r2=state.data.rooms.filter(function(x){ return x.id===id2; })[0]; if(!r2) return;
        var p=state.picks[id2]||(state.picks[id2]={ SINGLE:0, DOUBLE:0 });
        var next=(p[occ]||0)+d; if(next<0||(d>0&&roomsOf(id2)>=r2.free)) return;
        p[occ]=next; msg(""); renderRooms();
      }
    });
    nextBtn.addEventListener("click",toGuest);
    backBtn.addEventListener("click",function(){ showList(); renderRooms(); listEl.scrollIntoView({ behavior:"smooth", block:"start" }); });
    payBtn.addEventListener("click",pay);
    guestForm.addEventListener("submit",function(e){ e.preventDefault(); pay(); });
    doneEl.addEventListener("click",function(e){ if(e.target.closest("[data-wb-rooms-again]")){ state.picks={}; showList(); search(); } });
    call(base,"GET","").then(function(r){
      if(!r.ok){ msg(errOf(r.json),true); form.hidden=true; return; }
      state.data=r.json; renderRooms();
      if(params.get("checkIn")) search(); else if(state.data.rooms.length) msg("Choose your dates to see which rooms are free.");
    });
  }

  function setupSearchBar(f){
    if(f.getAttribute("data-wb-room-search-ready")) return; f.setAttribute("data-wb-room-search-ready","1");
    var inEl=f.querySelector("[name=checkIn]"), outEl=f.querySelector("[name=checkOut]");
    setupDates(inEl,outEl);
    f.addEventListener("submit",function(e){
      e.preventDefault();
      if(outEl.value<=inEl.value){ outEl.setCustomValidity("Check-out must be after check-in."); outEl.reportValidity(); return; }
      outEl.setCustomValidity("");
      var data=new FormData(f), qs=["checkIn","checkOut","adults","children"].map(function(k){ return k+"="+encodeURIComponent(String(data.get(k)||"")); }).join("&");
      window.location.href=sitePath(f.getAttribute("data-wb-room-search")||"/rooms")+"?"+qs;
    });
  }

  function run(){
    document.querySelectorAll("[data-wb-rooms]").forEach(setup);
    document.querySelectorAll("form[data-wb-room-search]").forEach(setupSearchBar);
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",run); else run();
})();`;
