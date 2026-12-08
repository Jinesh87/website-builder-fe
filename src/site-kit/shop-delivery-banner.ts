/**
 * Published-page script that brings a template's own (imported) shop header and banners to life
 * (e.g. the ARA Shops template). Marks it looks for:
 * - `data-wb-delivery-banner` on a "Next delivery" banner, with `data-wb-delivery-next` on the text that
 *   shows the next open slot and `data-wb-delivery-slots` on the row of slot cards, redrawn as
 *   `<div class="past|next"><b>time</b><span>state</span></div>` from the shop's delivery slot settings, and
 *   `data-wb-delivery-note` on its sentence: "We deliver three times a day" follows the number of slots;
 * - `data-wb-shop-search` on a search form: submitting it opens /shop?q=…;
 * - `data-wb-cart-summary` on a cart button, with `data-wb-cart-summary-label` ("2 items · ₹378") and
 *   `data-wb-cart-summary-count` inside, filled from the shopper's cart (member or guest; hidden at 0 unless it
 *   also has `data-wb-cart-summary-show-zero`);
 * - `data-wb-category-groups` on a block of category tiles (`<section><div class="sec-h"><h2/><a/></div>
 *   <div class="tiles"><a class="tile"><img/><b/><small/></a></div></section>`) and `data-wb-category-menu` on a
 *   category menu row: both are rebuilt from Shop → Category (group, order, photo, note) once the shop has grouped
 *   its categories; until then the design is left as it is;
 * - `data-wb-location-picker` on a "Deliver to" button with `data-wb-location-label` inside: when the shop lists
 *   delivery areas (Shop settings), it opens an area picker / PIN code check and remembers the shopper's choice.
 * It does nothing on pages without those marks.
 */
export const SHOP_DELIVERY_BANNER_SCRIPT = `(function(){
  if(window.__wbDeliveryBannerReady) return;
  window.__wbDeliveryBannerReady=1;
  function apiBase(){
    var meta=document.querySelector('meta[name="wb-api"]');
    var content=meta&&meta.getAttribute("content");
    return content?String(content).replace(/\\/$/,""):"/api";
  }
  function siteHref(path){
    var match=(window.location.pathname||"/").match(/^\\/live\\/([^/]+)/);
    return match?"/live/"+match[1]+(path==="/"?"":path):path;
  }
  function websiteId(){
    var site=document.querySelector("[data-wb-shop-website]");
    return site?site.getAttribute("data-wb-shop-website"):"";
  }
  function money(paise){
    var rupees=(Number(paise)||0)/100;
    return "₹"+rupees.toLocaleString("en-IN", { minimumFractionDigits: rupees%1?2:0, maximumFractionDigits: 2 });
  }
  function card(slot, isNext){
    var node=document.createElement("div");
    if(!slot.available) node.className="past";
    else if(isNext) node.className="next";
    var time=document.createElement("b");
    time.textContent=String(slot.timeLabel||slot.time);
    var state=document.createElement("span");
    state.textContent=!slot.available?"Unavailable":(isNext?"Next available":"Available");
    node.appendChild(time);
    node.appendChild(state);
    return node;
  }
  var COUNT_WORDS=["","once","twice","three times","four times","five times","six times"];
  function timesADay(count){ return COUNT_WORDS[count]||(count+" times"); }
  function paintNote(node, count){
    var text=String(node.textContent||"");
    var next=text.replace(/(deliver(?:s)?\\s+)(once|twice|\\S+\\s+times)(\\s+a\\s+day)/i, function(_m, a, _b, c){ return a+timesADay(count)+c; });
    if(next!==text) node.textContent=next;
  }
  function paintBanners(banners, options){
    var slots=(options&&options.deliverySlots)||[];
    if(!slots.length) return;
    var next=options.nextSlot||null;
    // Show the day of the next open slot (today, or tomorrow once today's slots have closed).
    var day=next?next.date:slots[0].date;
    var daySlots=slots.filter(function(slot){ return slot.date===day; });
    banners.forEach(function(banner){
      banner.querySelectorAll("[data-wb-delivery-next]").forEach(function(node){
        node.textContent=next?String(next.label):"No delivery slots open";
      });
      banner.querySelectorAll("[data-wb-delivery-note]").forEach(function(node){ paintNote(node, daySlots.length); });
      banner.querySelectorAll("[data-wb-delivery-slots]").forEach(function(row){
        row.innerHTML="";
        daySlots.forEach(function(slot){
          row.appendChild(card(slot, !!next && slot.date===next.date && slot.time===next.time));
        });
        row.style.gridTemplateColumns="repeat("+Math.max(1, Math.min(daySlots.length, 4))+", minmax(0, 1fr))";
      });
      banner.setAttribute("data-wb-delivery-ready","1");
    });
  }
  var optionsLoading=null;
  function loadOptions(id){
    if(!optionsLoading){
      optionsLoading=fetch(apiBase()+"/shop/"+encodeURIComponent(id)+"/auth/checkout/options", { credentials:"include", cache:"no-store" })
        .then(function(response){ return response.ok?response.json():null; })
        .then(function(json){ return (json&&json.options)||null; })
        .catch(function(){ return null; });
    }
    return optionsLoading;
  }
  function banners(id){
    var nodes=document.querySelectorAll("[data-wb-delivery-banner]");
    if(!nodes.length) return;
    loadOptions(id).then(function(options){ paintBanners(nodes, options); });
  }
  // "Deliver to" area picker.
  function areaKey(id){ return "wb-delivery-area:"+id; }
  function readArea(id){
    try{ var raw=window.localStorage.getItem(areaKey(id)); return raw?JSON.parse(raw):null; }catch(_e){ return null; }
  }
  function saveArea(id, area){
    try{ window.localStorage.setItem(areaKey(id), JSON.stringify(area)); }catch(_e){}
  }
  function ensurePickerStyles(){
    if(document.getElementById("wb-loc-styles")) return;
    var style=document.createElement("style");
    style.id="wb-loc-styles";
    style.textContent=
      ".wb-loc-overlay{position:fixed;inset:0;z-index:9999;display:grid;place-items:center;padding:16px;background:rgba(20,24,22,.45)}"+
      ".wb-loc-dialog{width:min(440px,100%);max-height:min(560px,90vh);display:flex;flex-direction:column;gap:12px;padding:20px;border-radius:18px;background:#fff;color:var(--wb-text,#1c1c1a);box-shadow:0 24px 60px rgba(0,0,0,.2);font-family:var(--wb-font-body,inherit)}"+
      ".wb-loc-head{display:flex;align-items:center;justify-content:space-between;gap:12px}"+
      ".wb-loc-head h2{margin:0;font-family:var(--wb-font-heading,inherit);font-size:18px;font-weight:700}"+
      ".wb-loc-close{width:32px;height:32px;border:0;border-radius:50%;background:#f1ece2;cursor:pointer;font-size:18px;line-height:1;color:inherit}"+
      ".wb-loc-input{width:100%;height:44px;padding:0 14px;border:1px solid #d9cfbd;border-radius:12px;font:inherit;font-size:15px;box-sizing:border-box}"+
      ".wb-loc-input:focus{outline:2px solid var(--wb-primary,#1f4d3a);outline-offset:1px}"+
      ".wb-loc-note{margin:0;font-size:13px;color:var(--wb-muted,#5f5a50)}"+
      ".wb-loc-note.is-ok{color:#2e7d32;font-weight:600}.wb-loc-note.is-bad{color:#8b2e1a;font-weight:600}"+
      ".wb-loc-list{display:grid;gap:6px;margin:0;padding:0;list-style:none;overflow:auto}"+
      ".wb-loc-option{width:100%;display:flex;justify-content:space-between;gap:12px;padding:11px 14px;border:1px solid #eae2d3;border-radius:12px;background:#fff;cursor:pointer;font:inherit;font-size:14.5px;text-align:left;color:inherit}"+
      ".wb-loc-option:hover,.wb-loc-option.is-selected{border-color:var(--wb-primary,#1f4d3a);background:color-mix(in srgb,var(--wb-primary,#1f4d3a) 7%,#fff)}"+
      ".wb-loc-option small{color:var(--wb-muted,#5f5a50)}";
    document.head.appendChild(style);
  }
  function openPicker(id, areas, onPick){
    ensurePickerStyles();
    var current=readArea(id);
    var overlay=make("div","wb-loc-overlay");
    var dialog=make("div","wb-loc-dialog");
    dialog.setAttribute("role","dialog");
    dialog.setAttribute("aria-modal","true");
    dialog.setAttribute("aria-label","Choose your delivery area");
    var head=make("div","wb-loc-head");
    head.appendChild(make("h2","","Choose your delivery area"));
    var close=make("button","wb-loc-close","×");
    close.type="button";
    close.setAttribute("aria-label","Close");
    head.appendChild(close);
    var input=document.createElement("input");
    input.className="wb-loc-input";
    input.type="search";
    input.placeholder="Search your area or enter PIN code";
    input.setAttribute("aria-label","Search your area or enter PIN code");
    var note=make("p","wb-loc-note","We deliver to these areas.");
    note.setAttribute("aria-live","polite");
    var list=make("ul","wb-loc-list");
    dialog.appendChild(head);
    dialog.appendChild(input);
    dialog.appendChild(note);
    dialog.appendChild(list);
    overlay.appendChild(dialog);
    function done(){ overlay.remove(); document.removeEventListener("keydown", onKey); }
    function onKey(event){ if(event.key==="Escape") done(); }
    function pick(area){ saveArea(id, area); onPick(area); done(); }
    function draw(){
      var text=String(input.value||"").trim().toLowerCase();
      var pin=/^\\d{6}$/.test(text)?text:"";
      var shown=areas.filter(function(area){
        if(!text) return true;
        if(pin) return area.pincode===pin;
        return String(area.name).toLowerCase().indexOf(text)>=0||String(area.pincode||"").indexOf(text)===0;
      });
      list.innerHTML="";
      shown.forEach(function(area){
        var item=make("li");
        var button=make("button","wb-loc-option"+(current&&current.name===area.name?" is-selected":""));
        button.type="button";
        button.appendChild(make("span","",area.name));
        if(area.pincode) button.appendChild(make("small","",area.pincode));
        button.addEventListener("click", function(){ pick(area); });
        item.appendChild(button);
        list.appendChild(item);
      });
      if(pin){
        note.className="wb-loc-note "+(shown.length?"is-ok":"is-bad");
        note.textContent=shown.length?"Yes, we deliver to "+pin+".":"Sorry, we don't deliver to "+pin+" yet.";
      } else {
        note.className="wb-loc-note";
        note.textContent=shown.length?"We deliver to these areas.":"No matching area.";
      }
    }
    input.addEventListener("input", draw);
    close.addEventListener("click", done);
    overlay.addEventListener("click", function(event){ if(event.target===overlay) done(); });
    document.addEventListener("keydown", onKey);
    draw();
    // Inside the site wrapper, so the popup uses the site fonts and colours.
    (document.querySelector(".wb-site")||document.body).appendChild(overlay);
    setTimeout(function(){ input.focus(); }, 0);
  }
  function locationPickers(id){
    var buttons=document.querySelectorAll("[data-wb-location-picker]");
    if(!buttons.length) return;
    loadOptions(id).then(function(options){
      var areas=(options&&options.areas)||[];
      if(!areas.length) return;
      function show(area){
        buttons.forEach(function(button){
          button.querySelectorAll("[data-wb-location-label]").forEach(function(label){
            label.textContent=area?String(area.name):"Choose your area";
          });
        });
      }
      var saved=readArea(id);
      var known=saved&&areas.filter(function(area){ return area.name===saved.name; })[0];
      show(known||null);
      buttons.forEach(function(button){
        if(button.getAttribute("data-wb-location-ready")) return;
        button.setAttribute("data-wb-location-ready","1");
        button.setAttribute("aria-haspopup","dialog");
        button.addEventListener("click", function(event){
          event.preventDefault();
          openPicker(id, areas, show);
        });
      });
    });
  }
  function searchForms(){
    document.querySelectorAll("[data-wb-shop-search]").forEach(function(form){
      if(form.getAttribute("data-wb-shop-search-ready")) return;
      form.setAttribute("data-wb-shop-search-ready","1");
      // Older saves marked the search box as a contact form and added a hidden spam-trap field; with two
      // text fields and no button, browsers stop Enter (and the phone keyboard's Search key) submitting it.
      form.removeAttribute("data-wb-imported-form");
      form.querySelectorAll("input[name=_wb_hp]").forEach(function(trap){ trap.remove(); });
      var input=form.querySelector("input[type=search],input[name=q],input[type=text]");
      // On the results page, keep the searched words in the box.
      var current=new URLSearchParams(window.location.search).get("q");
      if(input&&current&&!input.value) input.value=current;
      function go(){
        var q=input?String(input.value||"").trim():"";
        window.location.href=siteHref("/shop"+(q?"?q="+encodeURIComponent(q):""));
      }
      form.addEventListener("submit", function(event){
        event.preventDefault();
        event.stopPropagation();
        go();
      });
      if(input) input.addEventListener("keydown", function(event){
        if(event.key!=="Enter"||event.isComposing) return;
        event.preventDefault();
        go();
      });
    });
  }
  var cartLoading=null;
  function cartSummaries(id){
    var nodes=document.querySelectorAll("[data-wb-cart-summary]");
    if(!nodes.length||cartLoading) return;
    var base=apiBase()+"/shop/"+encodeURIComponent(id)+"/auth";
    function get(path){ return fetch(base+path, { credentials:"include", cache:"no-store" }); }
    cartLoading=get("/cart").then(function(response){
      return response.status===401?get("/guest/cart"):response;
    }).then(function(response){ return response.ok?response.json():null; }).then(function(json){
      var items=(json&&(json.cartItems||json.items))||[];
      var count=0;
      var total=0;
      items.forEach(function(item){
        var qty=Number(item.quantity)||0;
        count+=qty;
        total+=qty*(Number(item.pricePaise)||0);
      });
      nodes.forEach(function(node){
        node.querySelectorAll("[data-wb-cart-summary-label]").forEach(function(label){
          label.textContent=count>0?(count+(count===1?" item":" items")+" · "+money(total)):"Cart";
        });
        node.querySelectorAll("[data-wb-cart-summary-count]").forEach(function(badge){
          badge.textContent=String(count);
          var show=count>0||badge.hasAttribute("data-wb-cart-summary-show-zero");
          badge.hidden=!show;
          badge.style.display=show?"":"none";
        });
        node.setAttribute("aria-label", count>0?("Cart: "+count+(count===1?" item, ":" items, ")+money(total)):"Cart");
      });
    }).catch(function(){}).then(function(){ cartLoading=null; });
  }
  function make(tag, className, text){
    var node=document.createElement(tag);
    if(className) node.className=className;
    if(text!=null) node.textContent=String(text);
    return node;
  }
  /** Groups in site order; categories without a group go last under "More". */
  function groupCategories(categories){
    var order=[];
    var byName={};
    var loose=[];
    categories.forEach(function(category){
      var group=String(category.group||"").trim();
      if(!group){ loose.push(category); return; }
      var key=group.toLowerCase();
      if(!byName[key]){ byName[key]={ name:group, items:[] }; order.push(byName[key]); }
      byName[key].items.push(category);
    });
    if(!order.length) return [];
    if(loose.length) order.push({ name:"More", items:loose });
    return order;
  }
  function categoryHref(category){ return siteHref("/shop?cat="+encodeURIComponent(String(category.name))); }
  function paintCategoryGroups(groups){
    document.querySelectorAll("[data-wb-category-groups]").forEach(function(box){
      // Keep the design's own photos (by category name) for categories that have no photo yet.
      var designPhotos={};
      box.querySelectorAll("a").forEach(function(tile){
        var label=tile.querySelector("b");
        var img=tile.querySelector("img");
        if(label&&img) designPhotos[String(label.textContent||"").trim().toLowerCase()]=img.getAttribute("src");
      });
      var sample=box.querySelector("section");
      var sectionClass=sample?sample.className:"sec";
      var headClass=(box.querySelector(".sec-h")||{}).className||"sec-h";
      var tilesClass=(box.querySelector(".tiles")||{}).className||"tiles";
      var tileClass=(box.querySelector(".tile")||{}).className||"tile";
      box.innerHTML="";
      groups.forEach(function(group){
        var section=make("section", sectionClass);
        var head=make("div", headClass);
        head.appendChild(make("h2", "", group.name));
        var all=make("a", "", "See all");
        all.href=group.name==="More"?siteHref("/shop"):siteHref("/shop?group="+encodeURIComponent(String(group.name)));
        head.appendChild(all);
        section.appendChild(head);
        var tiles=make("div", tilesClass);
        group.items.forEach(function(category){
          var tile=make("a", tileClass);
          tile.href=categoryHref(category);
          var src=category.imageUrl||designPhotos[String(category.name).trim().toLowerCase()];
          if(src){
            var img=document.createElement("img");
            img.src=src;
            img.alt=String(category.name);
            img.loading="lazy";
            tile.appendChild(img);
          }
          tile.appendChild(make("b", "", category.name));
          if(category.note) tile.appendChild(make("small", "", category.note));
          tiles.appendChild(tile);
        });
        section.appendChild(tiles);
        box.appendChild(section);
      });
      box.setAttribute("data-wb-category-ready","1");
    });
  }
  function paintCategoryMenus(groups){
    document.querySelectorAll("[data-wb-category-menu]").forEach(function(menu){
      var groupClass=(menu.querySelector("span")||{}).className||"grp";
      menu.innerHTML="";
      groups.forEach(function(group){
        menu.appendChild(make("span", groupClass, group.name+":"));
        group.items.forEach(function(category){
          var link=make("a", "", category.name);
          link.href=categoryHref(category);
          menu.appendChild(link);
        });
      });
      menu.setAttribute("data-wb-category-ready","1");
    });
  }
  function categories(id){
    if(!document.querySelector("[data-wb-category-groups],[data-wb-category-menu]")) return;
    fetch(apiBase()+"/shop/"+encodeURIComponent(id)+"/auth/categories", { credentials:"include", cache:"no-store" })
      .then(function(response){ return response.ok?response.json():null; })
      .then(function(json){
        var groups=groupCategories((json&&json.categories)||[]);
        if(!groups.length) return;
        paintCategoryGroups(groups);
        paintCategoryMenus(groups);
      })
      .catch(function(){});
  }
  function run(){
    searchForms();
    var id=websiteId();
    if(!id) return;
    banners(id);
    locationPickers(id);
    categories(id);
    cartSummaries(id);
    document.addEventListener("wb:cart-changed", function(){ setTimeout(function(){ cartSummaries(id); }, 150); });
    window.addEventListener("pageshow", function(){ cartSummaries(id); });
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded", run);
  else run();
})();`;
