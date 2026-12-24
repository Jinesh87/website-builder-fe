/**
 * A design's own product page on the live site (e.g. Material Depot's /product/<name>), filled with the product whose
 * name is in the address. Runs inside SHOP_DESIGN_HOOKS_SCRIPT (apiBase, inr, unit, toast, addToCart, cartHref,
 * fillList come from there). Marks:
 * - `data-wb-pd` (block; `data-wb-pd-loading` hides it until the product is in), `-image` (main picture), `-thumbs` (first child = thumbnail button design), `-category`,
 *   `-name`, `-desc`, `-price`, `-option` (field with a <label> and <select>, cloned per product option),
 *   `-unit-field` / `-unit` (select filled from the product's "Unit…" detail), `-qty`, `-note`, `-status`;
 *   breadcrumb `-crumb` / `-crumb-category`; specifications `-specs-section` / `-specs` (tbody); `-apps` (list,
 *   first <li> = item design) from the product's "Application" detail rows, `-apps-box` hides without any.
 * - Buttons `data-wb-pd-action`: priced products get `buy` (adds, then opens the bag) and `cart`; products whose
 *   price is on request (and every product while the cart is off) get `quote` (adds to the quote basket and opens
 *   it, or opens the one-product price form while the basket is off) and `add-quote`; `whatsapp` for all.
 * - A related list (`[data-wb-products][data-wb-products-wait]`) is filled with the product's category.
 */
export const SHOP_PRODUCT_PAGE_SCRIPT = `
  (function(){
    var root=document.querySelector("[data-wb-pd]");
    if(!root) return;
    var match=(window.location.pathname||"").match(/\\/product\\/([^/?#]+)/);
    var related=document.querySelector("[data-wb-products][data-wb-products-wait]");
    var specsSection=document.querySelector("[data-wb-pd-specs-section]");
    function q(mark){ return root.querySelector("[data-wb-pd-"+mark+"]"); }
    function all(mark){ return Array.prototype.slice.call(document.querySelectorAll("[data-wb-pd-"+mark+"]")); }
    // Hidden while the live product loads, so the design's sample product never shows.
    root.setAttribute("data-wb-pd-loading","");
    if(specsSection) specsSection.setAttribute("data-wb-pd-loading","");
    function ready(){ root.removeAttribute("data-wb-pd-loading"); if(specsSection) specsSection.removeAttribute("data-wb-pd-loading"); }
    if(!match){ ready(); return; }
    var slug=decodeURIComponent(match[1]);
    fetch(apiBase()+"/products?slug="+encodeURIComponent(slug)+pageLang(),{credentials:"include"})
      .then(function(r){ return r.ok?r.json():{products:[]}; })
      .then(function(json){ var p=(json.products||[])[0]; if(p) fill(p); ready(); })
      .catch(ready);

    function fill(product){
      var variants=product.variants||[];
      var cartOff=site.getAttribute("data-wb-shop-cart")==="off";
      var basket=site.getAttribute("data-wb-quote-basket")==="on"&&window.wbQuote;
      var asks=Boolean(product.priceRequest)||cartOff;
      document.title=product.name+" | "+(document.title.split("|").pop()||"").trim();
      all("name").forEach(function(n){ n.textContent=product.name; });
      all("crumb").forEach(function(n){ n.textContent=product.name; });
      var desc=q("desc"); if(desc){ desc.textContent=product.description||""; desc.hidden=!product.description; }
      // Category: its page in the menu (e.g. /pvc-products), else the catalogue.
      var catHref=null;
      Array.prototype.slice.call(document.querySelectorAll("header a[href], footer a[href]")).some(function(a){
        if(a.textContent.trim()===product.categoryName){ catHref=a.getAttribute("href"); return true; }
        return false;
      });
      all("category").concat(all("crumb-category")).forEach(function(a){
        a.textContent=product.categoryName||"Products";
        if(catHref) a.setAttribute("href",catHref);
      });

      // ---- Gallery ----
      var main=q("image"), thumbs=q("thumbs");
      var pics=[];
      (product.images||[]).concat.apply(product.images||[],variants.map(function(v){ return v.images||[]; })).forEach(function(img){
        if(img&&img.url&&!pics.some(function(p){ return p.url===img.url; })) pics.push(img);
      });
      function show(url){
        if(main){ main.src=url; main.alt=product.name; main.removeAttribute("srcset"); }
        if(thumbs) Array.prototype.forEach.call(thumbs.children,function(b){ b.setAttribute("aria-pressed",String(b.getAttribute("data-gallery")===url)); });
      }
      if(thumbs){
        var proto=thumbs.firstElementChild&&thumbs.firstElementChild.cloneNode(true);
        thumbs.innerHTML="";
        if(proto&&pics.length>1) pics.forEach(function(img,i){
          var b=proto.cloneNode(true);
          b.setAttribute("data-gallery",img.url);
          b.setAttribute("aria-label","Image "+(i+1));
          var t=b.querySelector("img"); if(t){ t.src=img.url; t.removeAttribute("srcset"); }
          b.addEventListener("click",function(){ show(img.url); });
          thumbs.appendChild(b);
        });
        thumbs.hidden=pics.length<2;
      }
      if(pics[0]) show(pics[0].url);

      // ---- Options (one select per option, e.g. Size, Colour) ----
      var names=[];
      variants.forEach(function(v){ (v.options||[]).forEach(function(o){ if(names.indexOf(o.name)<0) names.push(o.name); }); });
      var fields=Array.prototype.slice.call(root.querySelectorAll("[data-wb-pd-option]"));
      var fieldProto=fields[0]&&fields[0].cloneNode(true);
      var selects=[];
      fields.forEach(function(f,i){ if(i>0) f.remove(); });
      names.forEach(function(name,i){
        var f=i===0?fields[0]:fieldProto.cloneNode(true);
        if(!f) return;
        if(i>0) selects[i-1].closest("[data-wb-pd-option]").after(f);
        var label=f.querySelector("label"), select=f.querySelector("select");
        var fid="wb-pd-opt-"+i;
        if(label){ label.textContent=name; label.setAttribute("for",fid); }
        select.id=fid;
        select.innerHTML="";
        var first=document.createElement("option"); first.value=""; first.textContent="Select "+name.toLowerCase(); select.appendChild(first);
        var values=[];
        variants.forEach(function(v){ (v.options||[]).forEach(function(o){ if(o.name===name&&values.indexOf(o.value)<0) values.push(o.value); }); });
        values.forEach(function(value){ var o=document.createElement("option"); o.textContent=value; o.value=value; select.appendChild(o); });
        if(values.length===1) select.value=values[0];
        select.setAttribute("data-wb-pd-option-name",name);
        select.addEventListener("change",function(){ var e=f.querySelector(".field-error"); if(e) e.textContent=""; update(); });
        selects.push(select);
      });
      if(!names.length&&fields[0]) fields[0].remove();
      function chosen(){
        if(!selects.length) return variants[0]||null;
        if(selects.some(function(s){ return !s.value; })) return null;
        return variants.filter(function(v){
          return selects.every(function(s){ return (v.options||[]).some(function(o){ return o.name===s.getAttribute("data-wb-pd-option-name")&&o.value===s.value; }); });
        })[0]||null;
      }
      function missing(){
        var gap=selects.filter(function(s){ return !s.value; });
        gap.forEach(function(s){ var e=s.closest("[data-wb-pd-option]").querySelector(".field-error"); if(e) e.textContent="Please select "+s.getAttribute("data-wb-pd-option-name").toLowerCase()+"."; });
        if(gap[0]) gap[0].focus();
        return gap.length>0;
      }

      // ---- Unit, quantity, price ----
      var unitRow=(product.details||[]).filter(function(d){ return /^unit/i.test(d.label||""); })[0];
      var units=unitRow?String(unitRow.value).split(",").map(function(u){ return u.trim(); }).filter(Boolean):[];
      var unitField=q("unit-field"), unitSelect=q("unit");
      if(unitSelect){
        unitSelect.innerHTML="";
        units.forEach(function(u){ var o=document.createElement("option"); o.textContent=u; o.value=u; unitSelect.appendChild(o); });
      }
      if(unitField) unitField.hidden=!asks||!units.length;
      var qty=q("qty");
      if(qty&&!asks) qty.value="1";
      var stepper=qty&&qty.parentNode;
      if(stepper) Array.prototype.forEach.call(stepper.querySelectorAll("[data-step]"),function(b){
        var fresh=b.cloneNode(true); b.replaceWith(fresh);
        fresh.addEventListener("click",function(){ qty.value=String(Math.max(1,(parseInt(qty.value,10)||1)+Number(fresh.getAttribute("data-step")))); });
      });
      function amount(){ return Math.max(1,parseInt(qty&&qty.value,10)||1); }
      var priceEl=q("price"), status=q("status");
      function update(){
        if(status) status.textContent="";
        if(!priceEl) return;
        if(asks){ priceEl.textContent=product.priceRequest?"Price on request":"Contact for pricing"; return; }
        var v=chosen();
        priceEl.textContent=v?inr(unit(product,v)):(variants.length>1?"From ":"")+inr(lowest(product));
        if(v&&v.quantity!==null&&v.quantity!==undefined&&v.quantity<=0&&status) status.textContent="This choice is out of stock.";
        var img=v&&v.images&&v.images[0]; if(img) show(img.url);
      }
      update();

      // ---- Specifications and Applications ("Application" rows) ----
      var isApp=function(d){ return /^applications?$/i.test(String(d.label||"").trim()); };
      var specRows=(product.details||[]).filter(function(d){ return !isApp(d); });
      var apps=(product.details||[]).filter(isApp).map(function(d){ return d.value; }).filter(Boolean);
      var appsList=document.querySelector("[data-wb-pd-apps]"), appsBox=document.querySelector("[data-wb-pd-apps-box]");
      if(appsList){
        var li=appsList.firstElementChild&&appsList.firstElementChild.cloneNode(true);
        appsList.innerHTML="";
        if(li) apps.forEach(function(text){
          var item=li.cloneNode(true), icon=item.querySelector("svg");
          item.textContent=""; if(icon) item.appendChild(icon); item.appendChild(document.createTextNode(text));
          appsList.appendChild(item);
        });
      }
      if(appsBox) appsBox.hidden=!apps.length;
      var specs=q("specs")||document.querySelector("[data-wb-pd-specs]");
      if(specs){
        var rows=[["Category",product.categoryName]].concat(names.map(function(n){
          var vals=[]; variants.forEach(function(v){ (v.options||[]).forEach(function(o){ if(o.name===n&&vals.indexOf(o.value)<0) vals.push(o.value); }); });
          return ["Available "+n.toLowerCase(),vals.join(", ")];
        })).concat(specRows.map(function(d){ return [d.label,d.value]; })).filter(function(r){ return r[0]&&r[1]; });
        specs.innerHTML="";
        rows.forEach(function(r){
          var tr=document.createElement("tr"), th=document.createElement("th"), td=document.createElement("td");
          th.scope="row"; th.textContent=r[0]; td.textContent=r[1];
          tr.appendChild(th); tr.appendChild(td); specs.appendChild(tr);
        });
        if(specsSection) specsSection.hidden=rows.length<2&&!apps.length;
      }

      // ---- Buttons ----
      function note(){
        var n=q("note"), text=n?n.value.trim():"";
        var u=unitSelect&&!unitField.hidden?unitSelect.value:"";
        return { unit:u, note:text };
      }
      function button(action){ return root.querySelector('[data-wb-pd-action="'+action+'"]'); }
      var buy=button("buy"), cart=button("cart"), quote=button("quote"), addQuote=button("add-quote"), wa=button("whatsapp");
      if(buy) buy.hidden=asks;
      if(cart) cart.hidden=asks;
      if(quote) quote.hidden=!asks;
      if(addQuote) addQuote.hidden=!asks||!basket;
      if(quote&&asks&&!basket){
        // Basket off: Request a Quote opens the one-product price form (product-ask-runtime.js).
        quote.setAttribute("data-wb-ask","price");
        quote.setAttribute("data-wb-ask-direct","");
        quote.setAttribute("data-wb-product-id",product.id);
        quote.setAttribute("data-wb-product-name",product.name);
        quote.addEventListener("click",function(){ var v=chosen(); quote.setAttribute("data-wb-variant-id",v?v.id:""); },true);
      }
      function toBag(go){
        if(missing()) return;
        var v=chosen();
        if(!v){ if(status) status.textContent="This combination is not available."; return; }
        var b=go?buy:cart; b.disabled=true;
        addToCart(v.id,amount(),"",variants.length>1&&v.name?product.name+" ("+v.name+")":product.name,go).then(function(added){
          b.disabled=false;
          if(added&&go) window.location.href=cartHref();
        });
      }
      if(buy) buy.addEventListener("click",function(){ toBag(true); });
      if(cart) cart.addEventListener("click",function(){ toBag(false); });
      function toBasket(go){
        var v=chosen(), extra=note();
        window.wbQuote.add(product.id,v?v.id:"",product.name,go,{ quantity:amount(), unit:extra.unit, note:extra.note });
        if(go) window.location.href=window.wbQuote.href();
      }
      if(quote&&basket) quote.addEventListener("click",function(){ toBasket(true); });
      if(addQuote&&basket) addQuote.addEventListener("click",function(){ toBasket(false); });
      if(wa) wa.addEventListener("click",function(){
        var link=document.querySelector('a[href*="wa.me/"]');
        var number=link?(link.getAttribute("href").match(/wa\\.me\\/(\\d+)/)||[])[1]:"";
        var v=chosen(), extra=note();
        var lines=["Hello, I would like to enquire about "+product.name+(v&&v.name&&variants.length>1?" ("+v.name+")":"")+"."];
        lines.push("Quantity: "+amount()+(extra.unit?" "+extra.unit:""));
        if(extra.note) lines.push(extra.note);
        lines.push(window.location.href);
        window.open("https://wa.me/"+(number||"")+"?text="+encodeURIComponent(lines.join("\\n")),"_blank","noopener");
      });

      // ---- More products from the same category ----
      if(related){
        related.setAttribute("data-wb-products-categories",product.categoryName||"");
        related.setAttribute("data-wb-products-skip",product.slug);
        related.removeAttribute("data-wb-products-wait");
        fillList(related);
      }
    }
  })();
`;
