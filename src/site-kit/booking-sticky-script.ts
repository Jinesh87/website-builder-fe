/**
 * The booking design's form stays in view beside the pooja list (position: sticky). It must sit below the site's
 * own sticky header, which differs per site (an imported header can be 150px tall), so the page measures that
 * header and gives the form --wb-book-top. The CSS then caps the form at the screen height, so Total and
 * Add to cart stay reachable however many fields the form has.
 */
export const BOOKING_STICKY_SCRIPT = `
  (function(){
    var forms=[].slice.call(document.querySelectorAll(".wb-book-form"));
    if(!forms.length) return;
    var bars=[];
    // Bars pinned to the top of the screen: sticky or fixed, at least half the screen wide, not most of its height.
    function findBars(){
      bars=[].slice.call(document.querySelectorAll("header, [class*=header], [class*=topbar], nav")).filter(function(el){
        if(el.closest(".wb-book-form")) return false;
        var cs=getComputedStyle(el);
        return (cs.position==="sticky"||cs.position==="fixed")&&el.offsetWidth>=window.innerWidth*0.5;
      });
    }
    var queued=false;
    function place(){
      queued=false;
      var bottom=0;
      bars.forEach(function(el){
        var r=el.getBoundingClientRect();
        if(r.top<=1&&r.bottom>bottom&&r.height<window.innerHeight*0.4) bottom=r.bottom;
      });
      var top=Math.round(bottom)+16;
      forms.forEach(function(f){ f.style.setProperty("--wb-book-top",top+"px"); });
    }
    function queue(){ if(!queued){ queued=true; requestAnimationFrame(place); } }
    findBars(); place();
    window.addEventListener("scroll",queue,{ passive:true });
    window.addEventListener("resize",function(){ findBars(); queue(); });
    window.addEventListener("load",function(){ findBars(); queue(); });
  })();
`;
