/**
 * "Pay" booking forms (data-wb-booking-checkout, e.g. school fees), spliced into SHOP_DESIGN_HOOKS_SCRIPT: adding goes
 * straight to the cart. A visitor who must log in first keeps the choice in this tab (30 minutes); it is added to the
 * cart on the first page they open once logged in.
 */
export const SHOP_PAY_PENDING_SCRIPT = `
  var PAY_KEY="wb:pay:"+id;
  function pendingPay(){
    try{
      var line=JSON.parse(window.sessionStorage.getItem(PAY_KEY)||"null");
      return line&&line.id&&Date.now()-line.at<30*60*1000?line:null;
    }catch(_e){ return null; }
  }
  function keepPay(line){
    try{ if(line) window.sessionStorage.setItem(PAY_KEY,JSON.stringify(line)); else window.sessionStorage.removeItem(PAY_KEY); }catch(_e){}
  }
`;

export const SHOP_PAY_FORMS_SCRIPT = `
  function addAndPay(item){
    keepPay({ id:item.id, name:item.name, count:item.count, note:item.note, at:Date.now() });
    return addToCart(item.id,item.count,item.note,item.name).then(function(ok){
      if(!ok) return;
      keepPay(null);
      setTimeout(function(){ window.location.href=cartHref(); },500);
    });
  }
  (function(){
    var line=pendingPay();
    if(!line||document.querySelector("form[data-wb-booking-checkout]")) return;
    fetch(apiBase()+"/cart",{ credentials:"include", cache:"no-store" }).then(function(r){
      if(!r.ok) return;
      keepPay(null);
      return addToCart(line.id,line.count,line.note,line.name).then(function(ok){ if(ok) window.location.href=cartHref(); });
    }).catch(function(){});
  })();
`;
