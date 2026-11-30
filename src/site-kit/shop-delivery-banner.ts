/**
 * Published-page script that brings a template's own (imported) shop header and banners to life
 * (e.g. the ARA Shops template). Marks it looks for:
 * - `data-wb-delivery-banner` on a "Next delivery" banner, with `data-wb-delivery-next` on the text that
 *   shows the next open slot and `data-wb-delivery-slots` on the row of slot cards, redrawn as
 *   `<div class="past|next"><b>time</b><span>state</span></div>` from the shop's delivery slot settings;
 * - `data-wb-shop-search` on a search form: submitting it opens /shop?q=…;
 * - `data-wb-cart-summary` on a cart button, with `data-wb-cart-summary-label` ("2 items · ₹378") and
 *   `data-wb-cart-summary-count` inside, filled from the shopper's cart (member or guest);
 * - `data-wb-category-groups` on a block of category tiles (`<section><div class="sec-h"><h2/><a/></div>
 *   <div class="tiles"><a class="tile"><img/><b/><small/></a></div></section>`) and `data-wb-category-menu` on a
 *   category menu row: both are rebuilt from Shop → Category (group, order, photo, note) once the shop has grouped
 *   its categories; until then the design is left as it is.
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
  function banners(id){
    var nodes=document.querySelectorAll("[data-wb-delivery-banner]");
    if(!nodes.length) return;
    fetch(apiBase()+"/shop/"+encodeURIComponent(id)+"/auth/checkout/options", { credentials:"include", cache:"no-store" })
      .then(function(response){ return response.ok?response.json():null; })
      .then(function(json){ paintBanners(nodes, json&&json.options); })
      .catch(function(){});
  }
  function searchForms(){
    document.querySelectorAll("[data-wb-shop-search]").forEach(function(form){
      if(form.getAttribute("data-wb-shop-search-ready")) return;
      form.setAttribute("data-wb-shop-search-ready","1");
      form.addEventListener("submit", function(event){
        event.preventDefault();
        var input=form.querySelector("input[type=search],input[name=q],input[type=text]");
        var q=input?String(input.value||"").trim():"";
        window.location.href=siteHref("/shop"+(q?"?q="+encodeURIComponent(q):""));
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
          badge.hidden=count<=0;
          badge.style.display=count>0?"":"none";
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
    categories(id);
    cartSummaries(id);
    document.addEventListener("wb:cart-changed", function(){ setTimeout(function(){ cartSummaries(id); }, 150); });
    window.addEventListener("pageshow", function(){ cartSummaries(id); });
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded", run);
  else run();
})();`;
