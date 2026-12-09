/**
 * Booking forms, spliced into SHOP_DESIGN_HOOKS_SCRIPT (uses its load, unit, lowest, inr, toast and addToCart).
 *
 * A pooja form (product dropdown + option dropdown, e.g. Birth star) books several offerings at once: the form's
 * fields from the product through the option are one offering, "+ Add another offering" repeats them (each with its
 * own pooja, devotee, star and count; the count field moves into the offering), and the fields outside (date,
 * prasadam) apply to every offering. Forms with
 * option chips (donations), or marked data-wb-booking-single, stay one line. No markup change is needed, so sites
 * already published get it too.
 */
export const SHOP_BOOKING_FORMS_SCRIPT = `
  var MAX_OFFERINGS=10;
  var forms=[];
  function pickBooking(slug){
    for(var i=0;i<forms.length;i++){ if(forms[i].pick(slug)) return true; }
    return false;
  }
  function bookingStyles(){
    if(document.getElementById("wb-book-rows-css")) return;
    var s=document.createElement("style");
    s.id="wb-book-rows-css";
    s.textContent=".wb-site form[data-wb-booking] .wb-book-offering{margin:22px 0 4px;padding:14px 14px 4px;border:1px solid rgba(0,0,0,.12);border-radius:14px;background:rgba(0,0,0,.025)}"+
      ".wb-site form[data-wb-booking] .wb-book-offering-head{display:flex;align-items:center;justify-content:space-between;font-weight:700;font-size:15px;margin-bottom:10px;padding-bottom:8px;border-bottom:1px solid rgba(0,0,0,.08)}"+
      ".wb-site form[data-wb-booking] .wb-book-remove{background:none;border:0;cursor:pointer;color:inherit;opacity:.7;font:inherit;font-size:13px;padding:4px 6px;border-radius:6px}"+
      ".wb-site form[data-wb-booking] .wb-book-remove:hover{opacity:1;background:rgba(0,0,0,.06)}"+
      ".wb-site form[data-wb-booking] .wb-book-add{display:block;width:100%;margin:18px 0 18px;padding:9px 14px;background:none;border:1.5px dashed currentColor;border-radius:999px;color:inherit;font:inherit;font-weight:600;cursor:pointer;opacity:.85}"+
      ".wb-site form[data-wb-booking] .wb-book-add:hover{opacity:1}";
    document.head.appendChild(s);
  }
  function childOf(form, el){
    while(el&&el.parentNode!==form) el=el.parentNode;
    return el||null;
  }
  function makeRow(parts){
    function all(sel){
      var out=[];
      parts.forEach(function(el){
        if(el.matches&&el.matches(sel)) out.push(el);
        if(el.querySelectorAll) out.push.apply(out,[].slice.call(el.querySelectorAll(sel)));
      });
      return out;
    }
    var optionSel=all("[data-wb-booking-option]")[0]||null;
    var chips=all("[data-wb-booking-chips]")[0]||null;
    return {
      parts:parts,
      productSel:all("[data-wb-booking-product]")[0]||null,
      optionSel:optionSel,
      chips:chips,
      chipProto:chips&&chips.firstElementChild?chips.firstElementChild.cloneNode(true):null,
      placeholder:optionSel&&optionSel.options[0]&&optionSel.options[0].value===""?optionSel.options[0].cloneNode(true):null,
      notes:all("[data-wb-booking-note]"),
      qty:all("[data-wb-booking-qty]")[0]||null,
      chosen:""
    };
  }
  function noteText(fields){
    var note=[];
    fields.forEach(function(f){
      var value=String(f.value||"").trim();
      if(!value) return;
      if(f.type==="date"){ var d=new Date(value+"T00:00:00"); if(!isNaN(d)) value=d.toLocaleDateString("en-IN",{ day:"numeric", month:"short", year:"numeric" }); }
      note.push(f.getAttribute("data-wb-booking-note")+": "+value);
    });
    return note.join(" \\u00b7 ");
  }
  document.querySelectorAll("form[data-wb-booking]").forEach(function(form){
    var qty=form.querySelector("[data-wb-booking-qty]");
    var total=form.querySelector("[data-wb-booking-total]");
    var submit=form.querySelector('[type="submit"]');
    var products=[];
    var firstProduct=form.querySelector("[data-wb-booking-product]");
    var firstOption=form.querySelector("select[data-wb-booking-option]");
    var multi=!form.hasAttribute("data-wb-booking-single")&&!form.querySelector("[data-wb-booking-chips]")&&firstProduct&&firstOption;
    var parts=[form], shared=[];
    if(multi){
      var from=childOf(form,firstProduct), to=childOf(form,firstOption);
      var kids=[].slice.call(form.children), a=kids.indexOf(from), b=kids.indexOf(to);
      if(a<0||b<a) multi=false;
      else{
        parts=kids.slice(a,b+1);
        // Count belongs to each offering (Pushpanjali 3 times, Raktha once): its field moves up into the offering.
        var qtyField=qty&&(qty.closest(".field")||qty);
        if(qtyField&&!parts.some(function(p){ return p===qtyField||p.contains(qtyField); })){
          var oldParent=qtyField.parentNode;
          form.insertBefore(qtyField,parts[parts.length-1].nextSibling);
          parts.push(qtyField);
          if(oldParent!==form&&oldParent.children.length===1) oldParent.style.gridTemplateColumns="1fr";
        }
        shared=[].slice.call(form.querySelectorAll("[data-wb-booking-note]")).filter(function(f){
          return !parts.some(function(p){ return p===f||p.contains(f); });
        });
      }
    }
    var rows=[makeRow(parts)];
    function product(row){ return products.filter(function(p){ return p.id===(row.productSel&&row.productSel.value); })[0]||products[0]; }
    function values(p){
      var seen=[]; (p&&p.variants||[]).forEach(function(v){ var o=(v.options||[])[0]; if(o&&seen.indexOf(o.value)<0) seen.push(o.value); });
      return seen;
    }
    function variant(row){
      var p=product(row); if(!p) return null;
      var pick=row.chips?row.chosen:(row.optionSel?row.optionSel.value:"");
      return (p.variants||[]).filter(function(v){ var o=(v.options||[])[0]; return !o||o.value===pick; })[0]||null;
    }
    function count(row){ var q=row.qty||qty; return Math.max(1,Math.min(50,Math.floor(Number(q&&q.value)||1))); }
    function refresh(){
      var sum=0;
      rows.forEach(function(row){ var p=product(row), v=variant(row); sum+=(p?(v?unit(p,v):lowest(p)):0)*count(row); });
      if(total) total.textContent=inr(sum);
      if(submit&&rows.length>1) submit.textContent="Add "+rows.length+" offerings to cart";
      else if(submit&&submit.getAttribute("data-wb-book-label")) submit.textContent=submit.getAttribute("data-wb-book-label");
    }
    function fillOptions(row){
      var p=product(row), list=values(p);
      if(row.optionSel){
        var keep=row.optionSel.value;
        row.optionSel.innerHTML="";
        if(row.placeholder) row.optionSel.appendChild(row.placeholder.cloneNode(true));
        list.forEach(function(value){ var o=document.createElement("option"); o.value=value; o.textContent=value; row.optionSel.appendChild(o); });
        if(list.indexOf(keep)>=0) row.optionSel.value=keep;
        row.optionSel.required=list.length>0;
        row.optionSel.disabled=list.length===0;
      }
      if(row.chips&&row.chipProto){
        if(list.indexOf(row.chosen)<0) row.chosen=list[Math.min(1,list.length-1)]||"";
        row.chips.innerHTML="";
        list.forEach(function(value){
          var chip=row.chipProto.cloneNode(true);
          chip.textContent=value;
          chip.setAttribute("type","button");
          chip.setAttribute("aria-pressed",String(value===row.chosen));
          chip.addEventListener("click",function(){ row.chosen=value; fillOptions(row); });
          row.chips.appendChild(chip);
        });
      }
      refresh();
    }
    function wire(row){
      if(row.productSel) row.productSel.addEventListener("change",function(){ fillOptions(row); });
      if(row.optionSel) row.optionSel.addEventListener("change",refresh);
      if(row.qty) row.qty.addEventListener("input",refresh);
    }
    wire(rows[0]);
    form.querySelectorAll('input[type="date"]').forEach(function(d){
      var t=new Date(), iso=function(x){ return x.getFullYear()+"-"+String(x.getMonth()+1).padStart(2,"0")+"-"+String(x.getDate()).padStart(2,"0"); };
      d.min=iso(t);
      if(!d.value){ t.setDate(t.getDate()+1); d.value=iso(t); }
    });

    // ---- More offerings (pooja forms) ----
    var addBtn=null;
    function renumber(){
      rows.forEach(function(row,i){ if(row.title) row.title.textContent="Offering "+(i+1); });
      if(addBtn) addBtn.hidden=rows.length>=MAX_OFFERINGS;
      refresh();
    }
    function addRow(){
      if(rows.length>=MAX_OFFERINGS) return;
      var prev=rows[rows.length-1];
      var box=document.createElement("div");
      box.className="wb-book-offering";
      var head=document.createElement("div");
      head.className="wb-book-offering-head";
      var title=document.createElement("span");
      var remove=document.createElement("button");
      remove.type="button"; remove.className="wb-book-remove"; remove.textContent="\\u2715 Remove";
      head.appendChild(title); head.appendChild(remove); box.appendChild(head);
      var copies=rows[0].parts.map(function(part){
        var copy=part.cloneNode(true);
        [copy].concat([].slice.call(copy.querySelectorAll("*"))).forEach(function(el){
          if(el.tagName==="LABEL"&&el.htmlFor){
            var field=copy.querySelector("#"+CSS.escape(el.htmlFor));
            if(field) field.setAttribute("aria-label",el.textContent.trim());
            el.removeAttribute("for");
          }
        });
        [copy].concat([].slice.call(copy.querySelectorAll("[id]"))).forEach(function(el){ el.removeAttribute("id"); });
        box.appendChild(copy);
        return copy;
      });
      addBtn.parentNode.insertBefore(box,addBtn);
      var row=makeRow(copies);
      row.box=box; row.title=title;
      row.notes.forEach(function(f){ f.value=""; });
      if(row.qty) row.qty.value="1";
      if(row.productSel&&prev.productSel) row.productSel.value=prev.productSel.value;
      if(row.optionSel) row.optionSel.value="";
      rows.push(row);
      wire(row);
      remove.addEventListener("click",function(){
        rows.splice(rows.indexOf(row),1);
        box.remove();
        renumber();
      });
      fillOptions(row);
      renumber();
      var focus=row.notes[0]||row.productSel;
      if(focus) try{ focus.focus({ preventScroll:true }); }catch(_e){ focus.focus(); }
    }
    if(multi){
      bookingStyles();
      if(submit) submit.setAttribute("data-wb-book-label",submit.textContent);
      addBtn=document.createElement("button");
      addBtn.type="button"; addBtn.className="wb-book-add"; addBtn.disabled=true; addBtn.textContent="+ Add another offering";
      var last=parts[parts.length-1];
      last.parentNode.insertBefore(addBtn,last.nextSibling);
      addBtn.addEventListener("click",addRow);
    }

    form.addEventListener("submit",function(e){
      e.preventDefault();
      var common=noteText(shared), lines=[];
      for(var i=0;i<rows.length;i++){
        var p=product(rows[i]), v=variant(rows[i]);
        if(!p||!v){ toast("Please choose an option."); return; }
        lines.push({ id:v.id, name:p.name, count:count(rows[i]), note:[noteText(rows[i].notes),common].filter(Boolean).join(" \\u00b7 ").slice(0,300) });
      }
      if(lines.length===1){ addToCart(lines[0].id,lines[0].count,lines[0].note,lines[0].name); return; }
      if(submit) submit.disabled=true;
      var done=0;
      (function next(){
        if(done>=lines.length){
          if(submit) submit.disabled=false;
          toast(done+" offerings added to cart");
          try{ document.dispatchEvent(new CustomEvent("wb:cart-changed",{ detail:{ added:lines.reduce(function(n,l){ return n+l.count; },0) } })); }catch(_e){}
          return;
        }
        var line=lines[done];
        addToCart(line.id,line.count,line.note,line.name,true).then(function(ok){
          if(ok){ done++; next(); return; }
          if(submit) submit.disabled=false;
          if(done) toast(done+" of "+lines.length+" added. "+line.name+" could not be added, try again.");
        });
      })();
    });
    forms.push({ pick:function(slug){
      var p=products.filter(function(x){ return x.slug===slug; })[0];
      var row=rows[0];
      if(!p||!row.productSel) return false;
      // A pooja card's Book button: the first click fills the first offering, each next click adds the pooja below.
      if(multi&&(row.picked||row.notes.some(function(f){ return String(f.value||"").trim(); }))){
        if(rows.length>=MAX_OFFERINGS){ toast("You can book up to "+MAX_OFFERINGS+" offerings at a time."); return true; }
        addRow();
        row=rows[rows.length-1];
      }
      row.picked=true;
      row.productSel.value=p.id; fillOptions(row);
      (row.box||form).scrollIntoView({ behavior:"smooth", block:row.box?"center":"start" });
      var name=row.notes[0];
      if(name) setTimeout(function(){ try{ name.focus({ preventScroll:true }); }catch(_e){ name.focus(); } },300);
      if(rows.length>1) toast(p.name+" added as offering "+rows.length);
      return true;
    } });
    load(form.getAttribute("data-wb-booking-group"),form.getAttribute("data-wb-booking-categories"),60).then(function(list){
      products=list;
      if(addBtn) addBtn.disabled=false;
      var sel=rows[0].productSel;
      if(sel){
        sel.innerHTML="";
        list.forEach(function(p){
          // "Pushpanjali — ₹30" when every choice costs the same; just the name when the price depends on the choice.
          var prices=(p.variants||[]).map(function(v){ return unit(p,v); });
          var fixed=prices.every(function(x){ return x===prices[0]; });
          var o=document.createElement("option"); o.value=p.id; o.textContent=fixed?p.name+" \\u2014 "+inr(lowest(p)):p.name;
          sel.appendChild(o);
        });
      }
      var wanted=new URLSearchParams(window.location.search).get("pick");
      var match=wanted&&list.filter(function(x){ return x.slug===wanted; })[0];
      if(match&&sel){ sel.value=match.id; rows[0].picked=true; setTimeout(function(){ form.scrollIntoView({ block:"start" }); },50); }
      fillOptions(rows[0]);
    });
  });
`;
