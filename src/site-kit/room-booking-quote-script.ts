/**
 * Part of the live Room booking script (inlined into ROOMS_SCRIPT's setup, so it uses that closure: state, sumEl,
 * payBtn, call, base …): the guest's extras and offer code on the details step, and the server's quote, which is the
 * price shown before paying (date prices, extras, the best offer, tax). Plain ES5, no backslashes, no template marks.
 */
export const ROOMS_QUOTE_JS = `
    var UNIT={ BOOKING:"per booking", NIGHT:"per night", ROOM_NIGHT:"per room per night", GUEST_NIGHT:"per guest per night", CHILD_NIGHT:"per child per night" };
    var extrasEl=null;
    if(sumEl){ extrasEl=document.createElement("div"); extrasEl.className="wb-rooms-extras"; extrasEl.hidden=true; sumEl.parentNode.insertBefore(extrasEl,sumEl); }
    state.extras=[]; state.code=""; state.quote=null; state.quoteSeq=0;
    function renderExtras(){
      if(!extrasEl) return;
      var d=state.data||{}, opt=(d.extras||[]).filter(function(x){ return x.optional; });
      if(!opt.length&&!d.hasCodes){ extrasEl.hidden=true; extrasEl.innerHTML=""; return; }
      extrasEl.hidden=false;
      extrasEl.innerHTML=(opt.length?'<p class="wb-rooms-plan-title">Add to your stay</p>'+opt.map(function(x){
          return '<label class="wb-rooms-plan-opt"><input type="checkbox" data-extra="'+esc(x.id)+'"'+(state.extras.indexOf(x.id)>=0?" checked":"")+'><span><b>'+esc(x.name)+'</b> · '+inr(x.pricePaise)+" "+(UNIT[x.per]||"")+(x.description?"<small>"+esc(x.description)+"</small>":"")+"</span></label>";
        }).join(""):"")+
        (d.hasCodes?'<div class="wb-rooms-code"><input type="text" placeholder="Offer code" aria-label="Offer code" maxlength="30" value="'+esc(state.code)+'" data-code><button type="button" class="wb-rooms-btn is-ghost" data-code-apply>Apply</button></div><p class="wb-rooms-code-msg" data-code-msg hidden></p>':"");
    }
    function quoteBody(){
      var g=guests();
      return { checkIn:state.data.checkIn, checkOut:state.data.checkOut, adults:g.adults, children:g.children,
        lines:lines().map(function(l){ return { roomTypeId:l.room.id, occupancy:l.occupancy, rooms:l.rooms }; }), extraIds:state.extras, code:state.code||null };
    }
    function codeNote(){
      var m=extrasEl&&extrasEl.querySelector("[data-code-msg]"), q=state.quote; if(!m) return;
      var text=!state.code||!q?"":q.codeMessage||(q.promotion&&q.promotion.code===state.code?"Code applied: "+q.promotion.name:"");
      m.hidden=!text; m.textContent=text; m.classList.toggle("is-ok",Boolean(state.code&&q&&!q.codeMessage));
    }
    function fetchQuote(){
      var seq=++state.quoteSeq; state.quote=null; if(payBtn) payBtn.disabled=true;
      if(sumEl) sumEl.innerHTML="<li><span>Working out your price…</span><span></span></li>";
      if(planEl) planEl.hidden=true;
      call(base,"POST","/quote",quoteBody()).then(function(r){
        if(seq!==state.quoteSeq) return;
        if(!r.ok){ if(sumEl) sumEl.innerHTML=""; msg(errOf(r.json),true); return; }
        state.quote=r.json.quote; if(payBtn) payBtn.disabled=false;
        summary(sumEl); renderPlan(); codeNote();
      });
    }
    function applyCode(input){ state.code=String(input&&input.value||"").trim().toUpperCase(); fetchQuote(); }
    if(extrasEl){
      extrasEl.addEventListener("change",function(e){
        var id=e.target&&e.target.getAttribute("data-extra"); if(!id) return;
        if(e.target.checked){ if(state.extras.indexOf(id)<0) state.extras.push(id); } else state.extras=state.extras.filter(function(x){ return x!==id; });
        fetchQuote();
      });
      extrasEl.addEventListener("click",function(e){ if(e.target.closest("[data-code-apply]")) applyCode(extrasEl.querySelector("[data-code]")); });
      extrasEl.addEventListener("keydown",function(e){ if(e.key==="Enter"&&e.target.hasAttribute("data-code")){ e.preventDefault(); applyCode(e.target); } });
    }
    // Each room line with its nights (and their prices when they change), extras, the offer, tax and total.
    function quoteRows(q,nights){
      var rows=q.lines.map(function(l){
        var runs=(l.nightRates||[]).filter(function(x){ return x.nights>0; });
        var how=runs.length>1?runs.map(function(x){ return plural(x.nights,"night","nights")+" × "+inr(x.ratePaise); }).join(" + "):plural(nights,"night","nights");
        return "<li><span>"+l.rooms+" × "+esc(l.roomName)+" ("+(l.occupancy==="DOUBLE"?"Double":"Single")+") · "+how+"</span><span>"+inr(l.amountPaise)+"</span></li>";
      }).join("");
      rows+=(q.extras||[]).map(function(x){ return "<li><span>"+esc(x.name)+(x.units>1?" × "+x.units:"")+"</span><span>"+inr(x.amountPaise)+"</span></li>"; }).join("");
      var offerName=q.promotion?q.promotion.name:q.promotionName;
      if(q.discountPaise) rows+='<li class="is-offer"><span>Offer'+(offerName?": "+esc(offerName):"")+"</span><span>− "+inr(q.discountPaise)+"</span></li>";
      if(q.taxPaise) rows+="<li><span>Tax ("+(q.taxBps/100)+"%)</span><span>"+inr(q.taxPaise)+"</span></li>";
      return rows;
    }
`;
