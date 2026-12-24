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
import { SHOP_BOOKING_MONTHLY_SCRIPT } from "./shop-booking-monthly-script.ts";

export const SHOP_BOOKING_FORMS_SCRIPT = `
${SHOP_BOOKING_MONTHLY_SCRIPT}
  var MAX_OFFERINGS=10;
  // The form's own words; a translated page hands them over in its language (backend booking-words.ts, same keys).
  var BOOK_EN={ addPerson:"+ Add another person", addOffering:"+ Add another offering", remove:"\u2715 Remove", offering:"Offering {n}", person:"Person {n}",
    addMany:"Add {n} offerings to cart", chooseOption:"Please choose an option.", tooMany:"That is more than 99 at once. Choose fewer times, a smaller count, or pay each time.",
    added:"{n} offerings added to cart", partly:"{done} of {total} added. {name} could not be added, try again.", maxOfferings:"You can book up to {n} offerings at a time.",
    addedAs:"{name} added as offering {n}" };
  function bw(key, vars){
    var given=(window.__wbBookingWords||{})[key];
    var text=typeof given==="string"&&given?given:BOOK_EN[key];
    return text.replace(/\\{(\\w+)\\}/g,function(m,name){ return vars&&vars[name]!=null?String(vars[name]):m; });
  }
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
      ".wb-site form[data-wb-booking] .wb-book-add:hover{opacity:1}"+
      ".wb-site form[data-wb-booking] .wb-book-person{margin:2px 0 12px;padding:10px 12px 2px;border-left:3px solid rgba(0,0,0,.2);border-radius:10px;background:rgba(0,0,0,.035)}"+
      ".wb-site form[data-wb-booking] .wb-book-person-head{display:flex;align-items:center;justify-content:space-between;font-weight:600;font-size:14px;margin-bottom:6px}"+
      ".wb-site form[data-wb-booking] .wb-book-add-person{display:inline-block;margin:0 0 14px;padding:4px 0;background:none;border:0;color:inherit;font:inherit;font-weight:600;font-size:14px;text-decoration:underline;text-underline-offset:3px;cursor:pointer;opacity:.85}"+
      ".wb-site form[data-wb-booking] .wb-book-add-person:hover{opacity:1}";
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
    var often=null;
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
    // The fields one more person needs inside an offering: devotee name and star (not the pooja or the count).
    var personParts=multi?parts.filter(function(p){ return !p.contains(firstProduct)&&!(qty&&p.contains(qty)); }):[];
    var rows=[makeRow(parts)];
    rows[0].people=[];
    // Every booking line: each offering, then the extra people booked for that same offering.
    function lines(){ var out=[]; rows.forEach(function(r){ out.push(r); out.push.apply(out,r.people||[]); }); return out; }
    function product(row){ return products.filter(function(p){ return p.id===(row.productSel&&row.productSel.value); })[0]||products[0]; }
    // data-wb-booking-values="Seat reservation|Full course fee": the form offers only these choices.
    var only=(form.getAttribute("data-wb-booking-values")||"").split("|").filter(Boolean);
    function values(p){
      var seen=[]; (p&&p.variants||[]).forEach(function(v){ var o=(v.options||[])[0]; if(o&&seen.indexOf(o.value)<0&&(!only.length||only.indexOf(o.value)>=0)) seen.push(o.value); });
      return seen;
    }
    function variant(row){
      var p=product(row); if(!p) return null;
      var pick=row.chips?row.chosen:(row.optionSel?row.optionSel.value:"");
      return (p.variants||[]).filter(function(v){ var o=(v.options||[])[0]; return !o||o.value===pick; })[0]||null;
    }
    function repeats(row){ var p=product(row); return Boolean(p&&p.repeatBooking); }
    // How many times a line is paid for now (every month / year, paid all now).
    function times(row){ return often&&repeats(row)?often.factor():1; }
    function rawCount(row){ var q=row.qty||qty; return Math.max(1,Math.min(50,Math.floor(Number(q&&q.value)||1))); }
    // An offering's Count is how many it books in all: 1 per extra person, the rest for the first devotee.
    function count(row){
      if(!row.people) return 1;
      return Math.max(1,rawCount(row)-row.people.length);
    }
    function setCount(row,n){ var q=row.qty||qty; if(q) q.value=String(Math.max(1,Math.min(50,n))); }
    function refresh(){
      var sum=0;
      // The Count can't go below the people booked for it (each person is at least one).
      rows.forEach(function(r){ var need=1+(r.people?r.people.length:0); if(rawCount(r)<need) setCount(r,need); });
      var all=lines();
      // "How often" applies to the lines whose product allows repeating.
      if(often) often.show(all.some(repeats));
      all.forEach(function(row){ var p=product(row), v=variant(row); sum+=(p?(v?unit(p,v):lowest(p)):0)*count(row)*times(row); });
      if(total) total.textContent=inr(sum);
      if(submit&&all.length>1) submit.textContent=bw("addMany",{ n:all.length });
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
      if(row.productSel) row.productSel.addEventListener("change",function(){ fillOptions(row); (row.people||[]).forEach(fillOptions); });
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
      rows.forEach(function(row,i){ if(row.title) row.title.textContent=bw("offering",{ n:i+1 }); });
      if(addBtn) addBtn.hidden=rows.length>=MAX_OFFERINGS;
      refresh();
    }
    // Copies of the original fields for a new offering or person: ids dropped, labels kept as aria-labels.
    function cloneParts(list, box){
      return list.map(function(part){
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
    }
    function boxWithHead(className, onRemove){
      var box=document.createElement("div");
      box.className=className;
      var head=document.createElement("div");
      head.className=className+"-head";
      var title=document.createElement("span");
      var remove=document.createElement("button");
      remove.type="button"; remove.className="wb-book-remove"; remove.textContent=bw("remove");
      remove.addEventListener("click",onRemove);
      head.appendChild(title); head.appendChild(remove); box.appendChild(head);
      return { box:box, title:title };
    }

    // ---- More people for one offering (Pushpanjali for the whole family) ----
    function renumberPeople(owner){
      owner.people.forEach(function(person,i){ person.title.textContent=bw("person",{ n:i+2 }); });
      if(owner.personLink) owner.personLink.hidden=owner.people.length>=MAX_OFFERINGS-1;
      refresh();
    }
    function addPerson(owner){
      if(owner.people.length>=MAX_OFFERINGS-1) return;
      var person;
      var made=boxWithHead("wb-book-person",function(){
        owner.people.splice(owner.people.indexOf(person),1);
        made.box.remove();
        setCount(owner,rawCount(owner)-1);
        renumberPeople(owner);
      });
      var copies=cloneParts(personParts,made.box);
      owner.personLink.parentNode.insertBefore(made.box,owner.personLink);
      person=makeRow(copies);
      person.productSel=owner.productSel; person.qty=owner.qty;
      person.box=made.box; person.title=made.title;
      person.notes.forEach(function(f){ f.value=""; });
      if(person.optionSel){ person.optionSel.value=""; person.optionSel.addEventListener("change",refresh); }
      owner.people.push(person);
      setCount(owner,rawCount(owner)+1);
      fillOptions(person);
      renumberPeople(owner);
      var name=person.notes[0];
      if(name) try{ name.focus({ preventScroll:true }); }catch(_e){ name.focus(); }
    }
    function addPersonLink(owner, before, parent){
      var link=document.createElement("button");
      link.type="button"; link.className="wb-book-add-person"; link.textContent=bw("addPerson");
      link.addEventListener("click",function(){ addPerson(owner); });
      parent.insertBefore(link,before);
      owner.personLink=link;
    }

    function addRow(){
      if(rows.length>=MAX_OFFERINGS) return;
      var prev=rows[rows.length-1];
      var row;
      var made=boxWithHead("wb-book-offering",function(){
        rows.splice(rows.indexOf(row),1);
        made.box.remove();
        renumber();
      });
      var box=made.box, title=made.title;
      var copies=cloneParts(rows[0].parts,box);
      addBtn.parentNode.insertBefore(box,addBtn);
      row=makeRow(copies);
      row.box=box; row.title=title; row.people=[];
      var qtyCopy=row.qty&&copies.filter(function(c){ return c.contains(row.qty); })[0];
      addPersonLink(row,qtyCopy||null,box);
      row.notes.forEach(function(f){ f.value=""; });
      if(row.qty) row.qty.value="1";
      if(row.productSel&&prev.productSel) row.productSel.value=prev.productSel.value;
      if(row.optionSel) row.optionSel.value="";
      rows.push(row);
      wire(row);
      fillOptions(row);
      renumber();
      var focus=row.notes[0]||row.productSel;
      if(focus) try{ focus.focus({ preventScroll:true }); }catch(_e){ focus.focus(); }
    }
    if(multi){
      bookingStyles();
      if(submit) submit.setAttribute("data-wb-book-label",submit.textContent);
      addBtn=document.createElement("button");
      addBtn.type="button"; addBtn.className="wb-book-add"; addBtn.disabled=true; addBtn.textContent=bw("addOffering");
      var last=parts[parts.length-1];
      last.parentNode.insertBefore(addBtn,last.nextSibling);
      addBtn.addEventListener("click",addRow);
      addPersonLink(rows[0],qtyField&&qtyField.parentNode===form?qtyField:addBtn,form);
    }

    // Pooja and donation forms (not one-line fee forms): how often, and a notes box.
    if(multi||rows[0].chips){
      var totalRow=total&&childOf(form,total);
      often=bookingMonthly(form,totalRow||childOf(form,submit)||null,refresh,Boolean(rows[0].chips));
    }

    form.addEventListener("submit",function(e){
      e.preventDefault();
      var common=noteText(shared), all=lines(), items=[];
      for(var i=0;i<all.length;i++){
        var p=product(all[i]), v=variant(all[i]);
        if(!p||!v){ toast(bw("chooseOption")); return; }
        // The cart takes up to 99 of one item: Count × months paid now must fit.
        if(count(all[i])*times(all[i])>99){ toast(bw("tooMany")); return; }
        items.push({ id:v.id, name:p.name, count:count(all[i])*times(all[i]), note:[often&&repeats(all[i])?often.marker(count(all[i])):"",noteText(all[i].notes),common,often?often.extra():""].filter(Boolean).join(" \\u00b7 ").slice(0,300) });
      }
      if(items.length===1&&form.hasAttribute("data-wb-booking-checkout")){ addAndPay(items[0]); return; }
      if(items.length===1){ addToCart(items[0].id,items[0].count,items[0].note,items[0].name); return; }
      if(submit) submit.disabled=true;
      var done=0;
      (function next(){
        if(done>=items.length){
          if(submit) submit.disabled=false;
          toast(bw("added",{ n:done }), cartLink());
          try{ document.dispatchEvent(new CustomEvent("wb:cart-changed",{ detail:{ added:items.reduce(function(n,l){ return n+l.count; },0) } })); }catch(_e){}
          return;
        }
        var line=items[done];
        addToCart(line.id,line.count,line.note,line.name,true).then(function(ok){
          if(ok){ done++; next(); return; }
          if(submit) submit.disabled=false;
          if(done) toast(bw("partly",{ done:done, total:items.length, name:line.name }));
        });
      })();
    });
    forms.push({ pick:function(slug){
      var p=products.filter(function(x){ return x.slug===slug; })[0];
      var row=rows[0];
      if(!p||!row.productSel) return false;
      // A pooja card's Book button. A pooja already in the form is just shown, not added again; the last offering
      // is reused while nothing is typed in it yet; only then does Book add the pooja as a new offering below.
      var typed=function(r){ return r.notes.some(function(f){ return String(f.value||"").trim(); }); };
      var already=rows.filter(function(r){ return r.productSel&&r.productSel.value===p.id&&(r.picked||typed(r)); })[0];
      if(already){
        (already.box||form).scrollIntoView({ behavior:"smooth", block:already.box?"center":"start" });
        var first=already.notes[0];
        if(first) setTimeout(function(){ try{ first.focus({ preventScroll:true }); }catch(_e){ first.focus(); } },300);
        return true;
      }
      var last=rows[rows.length-1];
      if(multi&&!typed(last)) row=last;
      else if(multi&&(row.picked||typed(row))){
        if(rows.length>=MAX_OFFERINGS){ toast(bw("maxOfferings",{ n:MAX_OFFERINGS })); return true; }
        addRow();
        row=rows[rows.length-1];
      }
      row.picked=true;
      row.productSel.value=p.id; fillOptions(row);
      (row.box||form).scrollIntoView({ behavior:"smooth", block:row.box?"center":"start" });
      var name=row.notes[0];
      if(name) setTimeout(function(){ try{ name.focus({ preventScroll:true }); }catch(_e){ name.focus(); } },300);
      if(rows.length>1) toast(bw("addedAs",{ name:p.name, n:rows.length }));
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
      // ?pick=<product slug> in the address, else the form's own data-wb-booking-pick (e.g. the course of a course page).
      var wanted=new URLSearchParams(window.location.search).get("pick")||form.getAttribute("data-wb-booking-pick");
      // ?book=<product name>: a festival's Sponsor button (its Sponsor product).
      var book=new URLSearchParams(window.location.search).get("book");
      var match=(wanted&&list.filter(function(x){ return x.slug===wanted; })[0])||(book&&list.filter(function(x){ return x.name===book; })[0]);
      // A fee step after another form (Apply: step 2) is not jumped to; the visitor fills step 1 first.
      var fromUrl=Boolean(new URLSearchParams(window.location.search).get("pick")||book)&&!form.closest("[data-wb-form-step]");
      if(match&&sel){ sel.value=match.id; rows[0].picked=true; if(fromUrl) setTimeout(function(){ form.scrollIntoView({ block:"start" }); },50); }
      fillOptions(rows[0]);
    });
  });
`;
