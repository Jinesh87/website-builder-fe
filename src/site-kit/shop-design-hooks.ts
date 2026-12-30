import { SHOP_BOOKING_FORMS_SCRIPT } from "./shop-booking-script.ts";
import { BOOKING_STICKY_SCRIPT } from "./booking-sticky-script.ts";
import { SHOP_FESTIVAL_SPONSOR_SCRIPT } from "./shop-festival-sponsor-script.ts";
import { SHOP_PAY_FORMS_SCRIPT, SHOP_PAY_PENDING_SCRIPT } from "./shop-pay-form-script.ts";
import { SHOP_PRODUCT_PAGE_SCRIPT } from "./shop-design-product-page.ts";

/**
 * Published-page script that fills a website's own (imported) design with the live shop, keeping the design's
 * markup and CSS exactly (e.g. the Temple Connect template). It does nothing on pages without these marks.
 *
 * Product lists — `data-wb-products="<name>"` on the grid, with `data-wb-products-group` (shelf group; "*" = every product) or
 * `data-wb-products-categories` ("A,B"), optional `data-wb-products-limit`, `data-wb-products-detail` (product
 * page, default /product) and `data-wb-products-book` (page with the booking form, e.g. /poojas). Sample cards in the
 * design stay until the products arrive (template previews and the editor show them). The first child
 * marked `data-wb-product-card` is the card design; it is copied for every product, filling inside it:
 * `data-wb-product-name`, `-desc`, `-price`, `-category`, `-image` (gets an <img>), `-link` (href to the product),
 * `-was` (price before a live offer's discount; hidden when not on sale), `-unit` ("Unit: " + the product's Unit of
 * measurement detail; hidden without one), `-ask` (Request quote: adds the product to the quote basket and opens the basket
 * page; shown only for products that are asked about while the quote basket is on — with the basket off `-add`
 * opens the one-product price form instead),
 * `-buy-now` (adds the product's first in-stock choice and opens the bag; hidden for products that are asked about),
 * `-add` (adds the product's first in-stock choice to the cart, or opens the product page when none is in stock; on price-on-request products it
 * reads the shop's button words, e.g. Request a quote, and opens the product page; `data-wb-product-buy-label` on it
 * is the wording for products with a price, e.g. Add to bag; with the quote basket on (Shop → Settings,
 * quote-basket-runtime.js) price-on-request products go into the basket, worded by `data-wb-product-quote-label`
 * (default Add to quote); with the cart off every product does, or the button hides when there is no basket) and `-book` (picks the product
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
 *
 * Product page — a design's own product page (`data-wb-pd`): see shop-design-product-page.ts.
 */
export const SHOP_DESIGN_HOOKS_SCRIPT = `(function(){
  if(window.__wbDesignHooksReady) return;
  window.__wbDesignHooksReady=1;
  // Temple festivals: pages are cached, so past festivals are dropped and the countdown recounted on every visit.
  (function(){
    var now=new Date(), today=now.getFullYear()+"-"+("0"+(now.getMonth()+1)).slice(-2)+"-"+("0"+now.getDate()).slice(-2);
    // A festival of several days stays until its last day.
    document.querySelectorAll("[data-wb-festival-date]").forEach(function(card){ var last=(card.getAttribute("data-wb-festival-days")||"").split(",").filter(Boolean).sort().pop()||card.getAttribute("data-wb-festival-date"); if(last<today) card.remove(); });
    var W=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
    var M=["January","February","March","April","May","June","July","August","September","October","November","December"];
    document.querySelectorAll("[data-wb-festival-next]").forEach(function(box){
      var list=[]; try{ list=JSON.parse(box.getAttribute("data-wb-festival-upcoming")||"[]"); }catch(e){}
      var next=list.filter(function(f){ return f.d>=today; })[0];
      if(!next){ box.hidden=true; return; }
      var p=next.d.split("-").map(Number), t=today.split("-").map(Number);
      var days=Math.round((Date.UTC(p[0],p[1]-1,p[2])-Date.UTC(t[0],t[1]-1,t[2]))/864e5);
      var on=new Date(Date.UTC(p[0],p[1]-1,p[2]));
      var dateText=W[on.getUTCDay()]+", "+p[2]+" "+M[p[1]-1];
      // A translated page carries its language and countdown words, so the recount stays in that language.
      var words={}; try{ words=JSON.parse(box.getAttribute("data-wb-festival-words")||"{}"); }catch(e){}
      var locale=box.getAttribute("data-wb-festival-locale");
      if(locale&&window.Intl){ try{ dateText=new Intl.DateTimeFormat(locale,{weekday:"long",day:"numeric",month:"long",timeZone:"UTC"}).format(on); }catch(e){} }
      var put=function(mark,value){ box.querySelectorAll("[data-wb-festival-"+mark+"]").forEach(function(n){ n.textContent=value; }); };
      put("name",next.n); put("desc",next.t); put("days",String(days));
      put("when",(days===0?(words.today||"Today"):days===1?(words.day||"day to go"):(words.days||"days to go"))+" · "+dateText);
      box.hidden=false;
    });
  })();
  // Header search (form[data-wb-search-to="/products"]): opens the products page with ?q=, where the list filters by it.
  document.querySelectorAll("form[data-wb-search-to]").forEach(function(form){
    var input=form.querySelector("input[type=search],input[name=q]");
    var q=new URLSearchParams(window.location.search).get("q");
    if(input&&q) input.value=q;
    form.addEventListener("submit",function(e){
      e.preventDefault();
      var text=input?String(input.value||"").trim():"";
      var match=(window.location.pathname||"/").match(/^\\/live\\/([^/]+)/);
      var to=form.getAttribute("data-wb-search-to")||"/products";
      window.location.href=(match?"/live/"+match[1]:"")+to+(text?"?q="+encodeURIComponent(text):"");
    });
  });
  var site=document.querySelector(".wb-site");
  var id=site&&site.getAttribute("data-wb-shop-website");
  if(!id) return;
${SHOP_PAY_PENDING_SCRIPT}
  if(!pendingPay()&&!document.querySelector("[data-wb-products],[data-wb-booking],[data-wb-pd],[data-wb-festival-product]")) return;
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
  function cheapest(product){
    var best=null;
    (product.variants||[]).forEach(function(v){ if(best===null||unit(product,v)<unit(product,best)) best=v; });
    return best;
  }
  function lowest(product){ var v=cheapest(product); return v?unit(product,v):0; }
  // Price before a live offer's discount (Offers), or 0 when the product is not on sale.
  function wasPrice(product){
    var v=cheapest(product);
    return v&&v.listPricePaise&&!product.priceRequest?unit(product,{pricePaise:v.listPricePaise}):0;
  }
  var cache={};
  function pageLang(){ var l=document.documentElement.getAttribute("lang")||""; return l?"&lang="+encodeURIComponent(l):""; }
  function load(group, categories, limit){
    var key=group+"|"+categories+"|"+limit;
    if(!cache[key]){
      // lang: a translated page gets the products in its language (Languages → Translate shop products).
      var q="?group="+encodeURIComponent(group||"")+"&categories="+encodeURIComponent(categories||"")+"&limit="+encodeURIComponent(limit||60)+"&order=added"+pageLang();
      cache[key]=fetch(apiBase()+"/products"+q,{credentials:"include"}).then(function(r){ return r.ok?r.json():{products:[]}; })
        .then(function(json){
          // "Every product" leaves out a temple's donations: they are given on the Donate page, not booked like a pooja.
          return (json.products||[]).filter(function(p){ return group!=="*"||String(p.categoryGroup||"").trim().toLowerCase()!=="donations"; });
        }).catch(function(){ return []; });
    }
    return cache[key];
  }
  function setText(root, mark, value){ root.querySelectorAll("[data-wb-product-"+mark+"]").forEach(function(n){ n.textContent=value; }); }
  var toastTimer;
  // link: an "added to cart" message also carries a cart icon that opens the cart.
  function toast(message, link){
    var t=document.getElementById("wb-design-toast");
    if(!t){
      t=document.createElement("div");
      t.id="wb-design-toast";
      t.setAttribute("role","status");
      t.style.cssText="position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#2a1712;color:#fbf3e2;padding:12px 20px;border-radius:999px;z-index:60;box-shadow:0 8px 24px #0005;font:500 15px Mukta,system-ui,sans-serif;transition:opacity .25s;max-width:90vw;text-align:center";
      document.body.appendChild(t);
    }
    t.textContent=message;
    t.style.pointerEvents=link?"auto":"none";
    if(link){
      var a=document.createElement("a");
      a.href=link;
      a.setAttribute("aria-label","Open cart");
      a.style.cssText="display:inline-flex;align-items:center;gap:6px;margin-left:12px;padding:4px 12px;border-radius:999px;background:#fbf3e2;color:#2a1712;text-decoration:none;font-weight:600;vertical-align:middle";
      a.innerHTML='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6"/></svg>View cart';
      t.appendChild(a);
    }
    t.style.opacity="1";
    clearTimeout(toastTimer);
    toastTimer=setTimeout(function(){ t.style.opacity="0"; t.style.pointerEvents="none"; },link?5000:2600);
  }
  function addToCart(variantId, quantity, note, label, quiet){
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
        return false;
      }
      return r.json().catch(function(){ return {}; }).then(function(json){
        if(!r.ok){ toast((json.error&&json.error.message)||"Could not add to cart."); return false; }
        if(quiet) return true;
        toast(label+" added to cart", cartLink());
        try{ document.dispatchEvent(new CustomEvent("wb:cart-changed",{ detail:{ added:quantity||1 } })); }catch(_e){}
        return true;
      });
    }).catch(function(){ toast("Can't reach the server. Try again."); return false; });
  }

  /** Marks a card button to open the one-product price form (product-ask-runtime.js), skipping the quote basket. */
  function directAsk(b,product){
    var variants=product.variants||[];
    b.setAttribute("data-wb-ask","price");
    b.setAttribute("data-wb-ask-direct","");
    b.setAttribute("data-wb-product-id",product.id);
    b.setAttribute("data-wb-product-name",product.name);
    if(variants.length===1) b.setAttribute("data-wb-variant-id",variants[0].id);
  }

  /** The variant a card adds: the first one in stock (quantity null = not counted). */
  function firstInStock(product){
    var variants=product.variants||[];
    return variants.filter(function(v){ return v.quantity===null||v.quantity===undefined||v.quantity>0; })[0]||null;
  }
  function cartName(product,variant){
    return (product.variants||[]).length>1&&variant.name?product.name+" ("+variant.name+")":product.name;
  }
  // Temple sites (their "Darshan today" bar): the added-to-cart message gets a cart icon. Other templates: plain.
  function cartLink(){ return document.querySelector("[data-wb-schedule-darshan]")?cartHref():""; }
  /** The bag page: the header's bag link, else the account page's cart. */
  function cartHref(){
    var link=document.querySelector("a[data-wb-cart-summary][href]");
    return link?link.getAttribute("href"):siteHref("/account?panel=cart");
  }

  // ---- Product lists ----
  function fillList(list){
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
    // ?q= from the header search starts the list filtered.
    var asked=new URLSearchParams(window.location.search).get("q");
    if(search&&asked) search.value=asked;
    var state={ cat:"All", products:[] };
    function card(product){
      var c=proto.cloneNode(true);
      setText(c,"name",product.name);
      setText(c,"desc",product.description||"");
      setText(c,"price",product.priceRequest?"Price on request":inr(lowest(product)));
      var was=wasPrice(product);
      c.querySelectorAll("[data-wb-product-was]").forEach(function(n){ n.textContent=was?inr(was):""; n.hidden=!was; });
      setText(c,"category",product.categoryName||"");
      var unitRow=(product.details||[]).filter(function(d){ return /^unit/i.test(d.label||""); })[0];
      c.querySelectorAll("[data-wb-product-unit]").forEach(function(n){
        n.textContent=unitRow?"Unit: "+String(unitRow.value).split(",").map(function(u){ return u.trim(); }).filter(Boolean).join(" or "):"";
        n.hidden=!unitRow;
      });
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
        var buyLabel=b.getAttribute("data-wb-product-buy-label");
        var quoteLabel=b.getAttribute("data-wb-product-quote-label")||"Add to quote";
        // Shop → Settings: cart off = every product is asked about; quote basket on = asking collects into the basket.
        var cartOff=site.getAttribute("data-wb-shop-cart")==="off";
        var basket=site.getAttribute("data-wb-quote-basket")==="on";
        var asks=Boolean(product.priceRequest)||cartOff;
        var direct=Boolean(c.querySelector("[data-wb-product-buy-now]"));
        var variants=product.variants||[];
        if(asks&&basket) b.textContent=quoteLabel;
        else if(asks){
          // No basket: this button asks about this one product straight away (product-ask-runtime.js).
          b.textContent=(product.priceRequest&&product.priceRequest.label)||"Request a quote";
          directAsk(b,product);
          return;
        }
        else if(buyLabel) b.textContent=buyLabel;
        b.addEventListener("click",function(e){
          e.preventDefault();
          if(asks&&basket&&window.wbQuote){ window.wbQuote.add(product.id,variants.length===1?variants[0].id:"",product.name); return; }
          // Cards with a Buy now button (Material Depot): straight into the cart with the first size / colour in stock.
          // Other designs: a single-choice product goes in, one with choices (e.g. a birth star) opens its page.
          var pick=direct?firstInStock(product):(variants.length===1&&!asks?variants[0]:null);
          if(pick) addToCart(pick.id,1,"",direct?cartName(product,pick):product.name);
          else window.location.href=href;
        });
      });
      c.querySelectorAll("[data-wb-product-buy-now]").forEach(function(b){
        var asks=Boolean(product.priceRequest)||site.getAttribute("data-wb-shop-cart")==="off";
        b.hidden=asks;
        if(asks) return;
        b.addEventListener("click",function(e){
          e.preventDefault();
          var pick=firstInStock(product);
          if(!pick){ window.location.href=href; return; }
          b.disabled=true;
          addToCart(pick.id,1,"",cartName(product,pick),true).then(function(added){
            b.disabled=false;
            if(added) window.location.href=cartHref();
          });
        });
      });
      c.querySelectorAll("[data-wb-product-ask]").forEach(function(b){
        var asks=Boolean(product.priceRequest)||site.getAttribute("data-wb-shop-cart")==="off";
        var basket=site.getAttribute("data-wb-quote-basket")==="on";
        b.hidden=!(asks&&basket);
        if(b.hidden) return;
        var variants=product.variants||[];
        // quote-basket-runtime.js: into the basket, then the basket page.
        b.setAttribute("data-wb-ask","price");
        b.setAttribute("data-wb-quote-go","");
        b.setAttribute("data-wb-product-id",product.id);
        b.setAttribute("data-wb-product-name",product.name);
        if(variants.length===1) b.setAttribute("data-wb-variant-id",variants[0].id);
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
      // Every word must match the name, description, category or a detail value (material, size, finish...).
      var words=q.split(/\\s+/).filter(Boolean);
      var rows=state.products.filter(function(p){
        if(state.cat!=="All"&&p.categoryName!==state.cat) return false;
        if(!words.length) return true;
        var hay=[p.name,p.description||"",p.categoryName||""].concat((p.details||[]).map(function(d){ return d.value||""; })).join(" ").toLowerCase();
        return words.every(function(w){ return hay.indexOf(w)>=0; });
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
      // A product page's related list leaves out the product itself.
      var skip=list.getAttribute("data-wb-products-skip");
      if(skip) products=products.filter(function(p){ return p.slug!==skip; }).slice(0,4);
      state.products=products;
      // ?cat=Festival%20sevas (e.g. a festival's Sponsor button) opens on that category's chip.
      if(wanted&&chips&&products.some(function(p){ return p.categoryName===wanted; })) state.cat=wanted;
      draw();
    });
  }
  // data-wb-products-wait: filled later (a product page's related list, once the product is known).
  document.querySelectorAll("[data-wb-products]:not([data-wb-products-wait])").forEach(fillList);

${SHOP_PAY_FORMS_SCRIPT}
${SHOP_BOOKING_FORMS_SCRIPT}
${BOOKING_STICKY_SCRIPT}
${SHOP_FESTIVAL_SPONSOR_SCRIPT}
${SHOP_PRODUCT_PAGE_SCRIPT}
})();`;
