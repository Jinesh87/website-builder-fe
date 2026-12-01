/**
 * Map pin on shopper address forms, for shops that charge delivery by distance and locate shoppers by the
 * pin they set ("customer pin" method). Embedded in the storefront scripts in shop-auth.ts after
 * SHOP_DELIVERY_JS (it uses wbPinLocation and wbPinOf).
 *
 * Leaflet loads from unpkg with an integrity hash (allowed by the live-site CSP), only when a form needs the
 * map. Tiles come from OpenStreetMap.
 */
export const SHOP_ADDRESS_MAP_JS = `
  var WB_LEAFLET_CSS={ href:"https://unpkg.com/leaflet@1.9.4/dist/leaflet.css", integrity:"sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=" };
  var WB_LEAFLET_JS={ src:"https://unpkg.com/leaflet@1.9.4/dist/leaflet.js", integrity:"sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=" };
  var wbLeafletLoading=null;
  function wbLoadLeaflet(){
    if(window.L && window.L.map) return Promise.resolve(window.L);
    if(wbLeafletLoading) return wbLeafletLoading;
    wbLeafletLoading=new Promise(function(resolve, reject){
      if(!document.querySelector('link[data-wb-leaflet]')){
        var css=document.createElement("link");
        css.rel="stylesheet"; css.href=WB_LEAFLET_CSS.href; css.integrity=WB_LEAFLET_CSS.integrity; css.crossOrigin="";
        css.setAttribute("data-wb-leaflet","");
        document.head.appendChild(css);
      }
      var script=document.createElement("script");
      script.src=WB_LEAFLET_JS.src; script.integrity=WB_LEAFLET_JS.integrity; script.crossOrigin="";
      script.onload=function(){ window.L?resolve(window.L):reject(new Error("Map failed to load")); };
      script.onerror=function(){ wbLeafletLoading=null; reject(new Error("Map failed to load")); };
      document.head.appendChild(script);
    });
    return wbLeafletLoading;
  }
  /** True when this shop needs shoppers to set a map pin on their address. */
  function wbAddressMapNeeded(rule){
    return !!(rule && rule.enabled && rule.mode==="distance" && rule.locationMethod==="pin" && rule.origin);
  }
  /**
   * Adds (or removes) the "Delivery location" map block in an address form. The pin is kept in hidden
   * lat/lng inputs. current: the address being edited ({lat,lng}) or null.
   */
  function wbAttachAddressMap(form, rule, current){
    if(!form) return;
    var block=form.querySelector("[data-wb-address-map]");
    if(!wbAddressMapNeeded(rule)){
      if(block) block.remove();
      return;
    }
    if(block) block.remove();
    block=document.createElement("div");
    block.className="wb-addr-map";
    block.setAttribute("data-wb-address-map","");
    block.innerHTML=
      '<div class="wb-addr-map-head"><strong>Delivery location</strong>'+
      '<button type="button" class="wb-addr-map-locate" data-wb-address-map-locate>Use my location</button></div>'+
      '<p class="wb-addr-map-hint" data-wb-address-map-hint>Drag the pin or tap the map to mark where we deliver. The delivery charge depends on the distance.</p>'+
      '<div class="wb-addr-map-canvas" data-wb-address-map-canvas></div>'+
      '<input type="hidden" name="lat" /><input type="hidden" name="lng" />';
    var anchor=form.querySelector("[data-wb-guest-address-error],[data-wb-guest-error],button[type=submit]");
    if(anchor && anchor.parentNode===form) form.insertBefore(block, anchor); else form.appendChild(block);
    var latInput=block.querySelector('input[name="lat"]');
    var lngInput=block.querySelector('input[name="lng"]');
    var hint=block.querySelector("[data-wb-address-map-hint]");
    var has=current && current.lat!=null && current.lng!=null && isFinite(Number(current.lat)) && isFinite(Number(current.lng));
    if(has){ latInput.value=String(current.lat); lngInput.value=String(current.lng); }
    var map=null, marker=null;
    function setPin(lat, lng, pan){
      latInput.value=String(Math.round(lat*1e6)/1e6);
      lngInput.value=String(Math.round(lng*1e6)/1e6);
      block.classList.remove("is-missing");
      if(marker) marker.setLatLng([lat, lng]);
      if(map && pan) map.setView([lat, lng], Math.max(map.getZoom(), 15));
      latInput.dispatchEvent(new Event("input", { bubbles:true }));
    }
    wbLoadLeaflet().then(function(L){
      var start=has?[Number(current.lat), Number(current.lng)]:[rule.origin.lat, rule.origin.lng];
      map=L.map(block.querySelector("[data-wb-address-map-canvas]"), { scrollWheelZoom:false }).setView(start, has?16:13);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom:19, attribution:"&copy; OpenStreetMap contributors" }).addTo(map);
      marker=L.marker(start, { draggable:true }).addTo(map);
      if(!has) marker.setOpacity(0.55);
      marker.on("dragend", function(){ var p=marker.getLatLng(); marker.setOpacity(1); setPin(p.lat, p.lng, false); });
      map.on("click", function(e){ marker.setOpacity(1); setPin(e.latlng.lat, e.latlng.lng, false); });
      setTimeout(function(){ map.invalidateSize(); }, 60);
      // Until a pin is set, follow the PIN code the shopper types so the map opens near them.
      var postal=form.querySelector('input[name="postalCode"]');
      if(postal) postal.addEventListener("input", function(){
        if(latInput.value) return;
        var pin=wbPinOf(postal.value);
        if(!pin) return;
        var found=wbPinLocation(pin, function(){ var loc=wbPinLocation(pin); if(loc && !latInput.value){ map.setView([loc.lat, loc.lng], 14); marker.setLatLng([loc.lat, loc.lng]); } });
        if(found){ map.setView([found.lat, found.lng], 14); marker.setLatLng([found.lat, found.lng]); }
      });
    }).catch(function(){
      hint.textContent="The map couldn't load. Use \\"Use my location\\" instead, or try again later.";
    });
    block.querySelector("[data-wb-address-map-locate]").addEventListener("click", function(){
      if(!navigator.geolocation){ hint.textContent="Your browser can't share your location. Drag the pin instead."; return; }
      hint.textContent="Finding you…";
      navigator.geolocation.getCurrentPosition(function(position){
        hint.textContent="Got it. Drag the pin if it isn't quite right.";
        if(marker) marker.setOpacity(1);
        setPin(position.coords.latitude, position.coords.longitude, true);
      }, function(){
        hint.textContent="We couldn't get your location. Drag the pin or tap the map instead.";
      }, { enableHighAccuracy:true, timeout:10000 });
    });
  }
  /**
   * The pin set in an address form: { lat, lng } numbers, {} when the form has no map, or null when the map
   * is there but no pin is set yet (the form shows it as missing).
   */
  function wbReadAddressPin(form){
    var block=form&&form.querySelector("[data-wb-address-map]");
    if(!block) return {};
    var lat=Number((block.querySelector('input[name="lat"]')||{}).value);
    var lng=Number((block.querySelector('input[name="lng"]')||{}).value);
    if(!(block.querySelector('input[name="lat"]')||{}).value || !isFinite(lat) || !isFinite(lng)){
      block.classList.add("is-missing");
      var hint=block.querySelector("[data-wb-address-map-hint]");
      if(hint) hint.textContent="Set your delivery location on the map (or tap \\"Use my location\\") so we can work out delivery.";
      return null;
    }
    return { lat:lat, lng:lng };
  }
`;

export const SHOP_ADDRESS_MAP_CSS = `
.wb-addr-map { display: grid; gap: 6px; margin: 4px 0; }
.wb-addr-map-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 0.9rem; }
.wb-addr-map-locate {
  border: 1px solid color-mix(in srgb, currentColor 25%, transparent); background: transparent; color: inherit;
  border-radius: 999px; padding: 4px 12px; font-size: 0.8rem; cursor: pointer;
}
.wb-addr-map-hint { margin: 0; font-size: 0.8rem; opacity: 0.75; }
.wb-addr-map-canvas { height: 220px; border-radius: 10px; overflow: hidden; border: 1px solid color-mix(in srgb, currentColor 15%, transparent); }
.wb-addr-map.is-missing .wb-addr-map-canvas { border-color: #dc2626; }
.wb-addr-map.is-missing .wb-addr-map-hint { color: #b91c1c; opacity: 1; font-weight: 600; }
`;
