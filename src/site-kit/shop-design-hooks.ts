/**
 * Published-page script that fills a website's own (imported) design with the live shop, keeping the design's
 * markup and CSS exactly (e.g. the Temple Connect template). It does nothing on pages without these marks.
 *
 * Product lists — `data-wb-products="<name>"` on the grid, with `data-wb-products-group` (shelf group) or
 * `data-wb-products-categories` ("A,B"), optional `data-wb-products-limit`, `data-wb-products-detail` (product
 * page, default /product) and `data-wb-products-book` (page with the booking form, e.g. /poojas). Sample cards in the
 * design stay until the products arrive (template previews and the editor show them). The first child
 * marked `data-wb-product-card` is the card design; it is copied for every product, filling inside it:
 * `data-wb-product-name`, `-desc`, `-price`, `-category`, `-image` (gets an <img>), `-link` (href to the product),
 * `-add` (adds a single-choice product to the cart, otherwise opens the product page) and `-book` (picks the product
 * in the booking form on this page, or opens the booking page). `data-wb-products-empty` shows when nothing is listed.
 * Controls for a list carry `data-wb-products-for="<name>"`: `data-wb-products-chips` (first child = chip design,
 * "All" then one per category, `aria-pressed` on the active one), `data-wb-products-search` and
 * `data-wb-products-sort` (values "lo" / "hi" sort by price).
 *
 * Booking forms — a <form data-wb-booking> with `data-wb-booking-group` / `-categories`: `data-wb-booking-product`
 * (select, filled), `data-wb-booking-option` (select of the chosen product's first option, e.g. Birth star; a first
 * option with an empty value is kept as the placeholder), `data-wb-booking-chips` (chip per option value, e.g.
 * donation amounts), `data-wb-booking-qty`, `data-wb-booking-total`, and fields marked `data-wb-booking-note="Label"`
 * whose values are saved with the cart line (devotee name, date, …). Submitting adds the line to the cart.
 */
export const SHOP_DESIGN_HOOKS_SCRIPT = `(function(){
  if(window.__wbDesignHooksReady) return;
  window.__wbDesignHooksReady=1;
  // Temple festivals: pages are cached, so past festivals are dropped and the countdown recounted on every visit.
  (function(){
    var now=new Date(), today=now.getFullYear()+"-"+("0"+(now.getMonth()+1)).slice(-2)+"-"+("0"+now.getDate()).slice(-2);
    document.querySelectorAll("[data-wb-festival-date]").forEach(function(card){ if(card.getAttribute("data-wb-festival-date")<today) card.remove(); });
    var W=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
    var M=["January","February","March","April","May","June","July","August","September","October","November","December"];
    document.querySelectorAll("[data-wb-festival-next]").forEach(function(box){
      var list=[]; try{ list=JSON.parse(box.getAttribute("data-wb-festival-upcoming")||"[]"); }catch(e){}
      var next=list.filter(function(f){ return f.d>=today; })[0];
      if(!next){ box.hidden=true; return; }
      var p=next.d.split("-").map(Number), t=today.split("-").map(Number);
      var days=Math.round((Date.UTC(p[0],p[1]-1,p[2])-Date.UTC(t[0],t[1]-1,t[2]))/864e5);
      var weekday=W[new Date(Date.UTC(p[0],p[1]-1,p[2])).getUTCDay()];
      var put=function(mark,value){ box.querySelectorAll("[data-wb-festival-"+mark+"]").forEach(function(n){ n.textContent=value; }); };
      put("name",next.n); put("desc",next.t); put("days",String(days));
      put("when",(days===0?"Today":days===1?"day to go":"days to go")+" · "+weekday+", "+p[2]+" "+M[p[1]-1]);
      box.hidden=false;
    });
  })();
  var site=document.querySelector(".wb-site");
  var id=site&&site.getAttribute("data-wb-shop-website");
  if(!id||!document.querySelector("[data-wb-products],[data-wb-booking]")) return;
  function apiBase(){
    var meta=document.querySelector('meta[name="wb-api"]');
    var content=meta&&meta.getAttribute("content");
    return (content?String(content).replace(/\\/$/,""):"/api")+"/shop/"+encodeURIComponent(id)+"/auth";
  }
  function siteHref(path){
    var match=(window.location.pathname||"/").match(/^\\/live\\/([^/]+)/);
    return match?"/live/"+match[1]+(path==="/"?"":path):path;
  }
  function inr(paise){ return "\\u20b9"+Math.round(Number(paise||0)/100).toLocaleString("en-IN"); }
  function unit(product, variant){
    var price=Number(variant&&variant.pricePaise)||0;
    return product.priceIncludesGst||!product.gstPercent?price:Math.round(price*(100+product.gstPercent)/100);
  }
  function lowest(product){
    var best=null;
    (product.variants||[]).forEach(function(v){ var p=unit(product,v); if(best===null||p<best) best=p; });
    return best||0;
  }
  var cache={};
  function load(group, categories, limit){
    var key=group+"|"+categories+"|"+limit;
    if(!cache[key]){
      var q="?group="+encodeURIComponent(group||"")+"&categories="+encodeURIComponent(categories||"")+"&limit="+encodeURIComponent(limit||60)+"&order=added";
      cache[key]=fetch(apiBase()+"/products"+q,{credentials:"include"}).then(function(r){ return r.ok?r.json():{products:[]}; })
        .then(function(json){ return json.products||[]; }).catch(function(){ return []; });
    }
    return cache[key];
  }
  function setText(root, mark, value){ root.querySelectorAll("[data-wb-product-"+mark+"]").forEach(function(n){ n.textContent=value; }); }
  var toastTimer;
  function toast(message){
    var t=document.getElementById("wb-design-toast");
    if(!t){
      t=document.createElement("div");
      t.id="wb-design-toast";
      t.setAttribute("role","status");
      t.style.cssText="position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#2a1712;color:#fbf3e2;padding:12px 20px;border-radius:999px;z-index:60;box-shadow:0 8px 24px #0005;font:500 15px Mukta,system-ui,sans-serif;transition:opacity .25s;max-width:90vw;text-align:center";
      document.body.appendChild(t);
    }
    t.textContent=message;
    t.style.opacity="1";
    clearTimeout(toastTimer);
    toastTimer=setTimeout(function(){ t.style.opacity="0"; },2600);
  }
  function addToCart(variantId, quantity, note, label){
    var body=JSON.stringify({ variantId:variantId, quantity:quantity||1, note:note||"" });
    function post(path){ return fetch(apiBase()+path,{ method:"POST", credentials:"include", cache:"no-store", headers:{ "Content-Type":"application/json" }, body:body }); }
    var guest=site.getAttribute("data-wb-shop-guest")==="1";
    return post("/cart").then(function(r){
      if(r.status!==401) return r;
      return fetch(apiBase()+"/refresh",{ method:"POST", credentials:"include", cache:"no-store" }).then(function(ref){
        if(ref.ok) return post("/cart");
        return guest?post("/guest/cart"):r;
      }).catch(function(){ return r; });
    }).then(function(r){
      if(r.status===401){
        toast("Please log in to add to your cart.");
        setTimeout(function(){ window.location.href=siteHref("/login"); },900);
        return;
      }
      return r.json().catch(function(){ return {}; }).then(function(json){
        if(!r.ok){ toast((json.error&&json.error.message)||"Could not add to cart."); return; }
        toast(label+" added to cart");
        try{ document.dispatchEvent(new CustomEvent("wb:cart-changed",{ detail:{ added:quantity||1 } })); }catch(_e){}
      });
    }).catch(function(){ toast("Can't reach the server. Try again."); });
  }

  // ---- Product lists ----
  document.querySelectorAll("[data-wb-products]").forEach(function(list){
    var name=list.getAttribute("data-wb-products");
    var proto=list.querySelector("[data-wb-product-card]");
    if(!proto) return;
    proto=proto.cloneNode(true);
    var detail=list.getAttribute("data-wb-products-detail")||"/product";
    var book=list.getAttribute("data-wb-products-book")||"";
    var controls=function(mark){ return document.querySelector('[data-wb-products-for="'+name+'"][data-wb-products-'+mark+']')||list.parentNode.querySelector("[data-wb-products-"+mark+"]"); };
    var empty=list.parentNode.querySelector("[data-wb-products-empty]");
    var chips=controls("chips"), search=controls("search"), sort=controls("sort");
    var chipProto=chips&&chips.firstElementChild?chips.firstElementChild.cloneNode(true):null;
    var wanted=new URLSearchParams(window.location.search).get("cat");
    var state={ cat:"All", products:[] };
    function card(product){
      var c=proto.cloneNode(true);
      setText(c,"name",product.name);
      setText(c,"desc",product.description||"");
      setText(c,"price",inr(lowest(product)));
      setText(c,"category",product.categoryName||"");
      var href=siteHref(detail.replace(/\\/$/,"")+"/"+product.slug);
      c.querySelectorAll("[data-wb-product-link]").forEach(function(a){ a.setAttribute("href",href); });
      var image=(product.images&&product.images[0])||((product.variants||[])[0]&&product.variants[0].images&&product.variants[0].images[0]);
      c.querySelectorAll("[data-wb-product-image]").forEach(function(box){
        if(!image) return;
        box.innerHTML="";
        var img=document.createElement("img");
        img.src=image.url; img.alt=image.alt||product.name; img.loading="lazy";
        img.style.cssText="width:100%;height:100%;object-fit:cover;display:block";
        box.appendChild(img);
      });
      c.querySelectorAll("[data-wb-product-add]").forEach(function(b){
        b.addEventListener("click",function(e){
          e.preventDefault();
          var variants=product.variants||[];
          if(variants.length===1) addToCart(variants[0].id,1,"",product.name);
          else window.location.href=href;
        });
      });
      c.querySelectorAll("[data-wb-product-book]").forEach(function(b){
        b.addEventListener("click",function(e){
          e.preventDefault();
          if(pickBooking(product.slug)) return;
          window.location.href=siteHref(book||detail.replace(/\\/$/,"")+"/"+product.slug)+(book?"?pick="+encodeURIComponent(product.slug):"");
        });
      });
      return c;
    }
    function draw(){
      var q=search?String(search.value||"").trim().toLowerCase():"";
      var rows=state.products.filter(function(p){
        return (state.cat==="All"||p.categoryName===state.cat)&&(!q||(p.name+" "+(p.description||"")).toLowerCase().indexOf(q)>=0);
      });
      var mode=sort?sort.value:"";
      if(mode==="lo") rows=rows.slice().sort(function(a,b){ return lowest(a)-lowest(b); });
      if(mode==="hi") rows=rows.slice().sort(function(a,b){ return lowest(b)-lowest(a); });
      list.innerHTML="";
      rows.forEach(function(p){ list.appendChild(card(p)); });
      if(empty) empty.hidden=rows.length>0;
      if(chips&&chipProto){
        var cats=["All"]; state.products.forEach(function(p){ if(p.categoryName&&cats.indexOf(p.categoryName)<0) cats.push(p.categoryName); });
        chips.innerHTML="";
        cats.forEach(function(cat){
          var chip=chipProto.cloneNode(true);
          chip.textContent=cat;
          chip.setAttribute("aria-pressed",String(cat===state.cat));
          chip.addEventListener("click",function(){ state.cat=cat; draw(); });
          chips.appendChild(chip);
        });
      }
    }
    if(search) search.addEventListener("input",draw);
    if(sort) sort.addEventListener("change",draw);
    load(list.getAttribute("data-wb-products-group"),list.getAttribute("data-wb-products-categories"),list.getAttribute("data-wb-products-limit")).then(function(products){
      state.products=products;
      // ?cat=Festival%20sevas (e.g. a festival's Sponsor button) opens on that category's chip.
      if(wanted&&chips&&products.some(function(p){ return p.categoryName===wanted; })) state.cat=wanted;
      draw();
    });
  });

  // ---- Booking forms ----
  var forms=[];
  function pickBooking(slug){
    for(var i=0;i<forms.length;i++){ if(forms[i].pick(slug)) return true; }
    return false;
  }
  document.querySelectorAll("form[data-wb-booking]").forEach(function(form){
    var productSel=form.querySelector("[data-wb-booking-product]");
    var optionSel=form.querySelector("[data-wb-booking-option]");
    var chips=form.querySelector("[data-wb-booking-chips]");
    var chipProto=chips&&chips.firstElementChild?chips.firstElementChild.cloneNode(true):null;
    var qty=form.querySelector("[data-wb-booking-qty]");
    var total=form.querySelector("[data-wb-booking-total]");
    var placeholder=optionSel&&optionSel.options[0]&&optionSel.options[0].value===""?optionSel.options[0].cloneNode(true):null;
    var products=[], chosen="";
    function product(){ return products.filter(function(p){ return p.id===(productSel&&productSel.value); })[0]||products[0]; }
    function values(p){
      var seen=[]; (p&&p.variants||[]).forEach(function(v){ var o=(v.options||[])[0]; if(o&&seen.indexOf(o.value)<0) seen.push(o.value); });
      return seen;
    }
    function variant(){
      var p=product(); if(!p) return null;
      var pick=chips?chosen:(optionSel?optionSel.value:"");
      return (p.variants||[]).filter(function(v){ var o=(v.options||[])[0]; return !o||o.value===pick; })[0]||null;
    }
    function count(){ return Math.max(1,Math.min(50,Math.floor(Number(qty&&qty.value)||1))); }
    function refresh(){
      var p=product(), v=variant();
      if(total) total.textContent=inr(p?(v?unit(p,v):lowest(p))*count():0);
    }
    function fillOptions(){
      var p=product(), list=values(p);
      if(optionSel){
        var keep=optionSel.value;
        optionSel.innerHTML="";
        if(placeholder) optionSel.appendChild(placeholder.cloneNode(true));
        list.forEach(function(value){ var o=document.createElement("option"); o.value=value; o.textContent=value; optionSel.appendChild(o); });
        if(list.indexOf(keep)>=0) optionSel.value=keep;
        optionSel.required=list.length>0;
        optionSel.disabled=list.length===0;
      }
      if(chips&&chipProto){
        if(list.indexOf(chosen)<0) chosen=list[Math.min(1,list.length-1)]||"";
        chips.innerHTML="";
        list.forEach(function(value){
          var chip=chipProto.cloneNode(true);
          chip.textContent=value;
          chip.setAttribute("type","button");
          chip.setAttribute("aria-pressed",String(value===chosen));
          chip.addEventListener("click",function(){ chosen=value; fillOptions(); });
          chips.appendChild(chip);
        });
      }
      refresh();
    }
    if(productSel) productSel.addEventListener("change",fillOptions);
    if(optionSel) optionSel.addEventListener("change",refresh);
    if(qty) qty.addEventListener("input",refresh);
    form.querySelectorAll('input[type="date"]').forEach(function(d){
      var t=new Date(), iso=function(x){ return x.getFullYear()+"-"+String(x.getMonth()+1).padStart(2,"0")+"-"+String(x.getDate()).padStart(2,"0"); };
      d.min=iso(t);
      if(!d.value){ t.setDate(t.getDate()+1); d.value=iso(t); }
    });
    form.addEventListener("submit",function(e){
      e.preventDefault();
      var p=product(), v=variant();
      if(!p||!v){ toast("Please choose an option."); return; }
      var note=[];
      form.querySelectorAll("[data-wb-booking-note]").forEach(function(f){
        var value=String(f.value||"").trim();
        if(!value) return;
        if(f.type==="date"){ var d=new Date(value+"T00:00:00"); if(!isNaN(d)) value=d.toLocaleDateString("en-IN",{ day:"numeric", month:"short", year:"numeric" }); }
        note.push(f.getAttribute("data-wb-booking-note")+": "+value);
      });
      addToCart(v.id,count(),note.join(" · ").slice(0,300),p.name);
    });
    forms.push({ pick:function(slug){
      var p=products.filter(function(x){ return x.slug===slug; })[0];
      if(!p||!productSel) return false;
      productSel.value=p.id; fillOptions();
      form.scrollIntoView({ behavior:"smooth", block:"start" });
      return true;
    } });
    load(form.getAttribute("data-wb-booking-group"),form.getAttribute("data-wb-booking-categories"),60).then(function(list){
      products=list;
      if(productSel){
        productSel.innerHTML="";
        list.forEach(function(p){
          // "Pushpanjali — ₹30" when every choice costs the same; just the name when the price depends on the choice.
          var prices=(p.variants||[]).map(function(v){ return unit(p,v); });
          var fixed=prices.every(function(x){ return x===prices[0]; });
          var o=document.createElement("option"); o.value=p.id; o.textContent=fixed?p.name+" \\u2014 "+inr(lowest(p)):p.name;
          productSel.appendChild(o);
        });
      }
      var wanted=new URLSearchParams(window.location.search).get("pick");
      var match=wanted&&list.filter(function(x){ return x.slug===wanted; })[0];
      if(match&&productSel){ productSel.value=match.id; setTimeout(function(){ form.scrollIntoView({ block:"start" }); },50); }
      fillOptions();
    });
  });
})();`;
