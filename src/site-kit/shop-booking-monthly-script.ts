/**
 * "How often" and "Notes" on the temple's booking forms (the Book a pooja form, which festival Sponsor buttons
 * also open, and the Donations form; not one-line fee forms). "How often" shows only for products the temple
 * ticked "Allow monthly / yearly booking" on: just once, every month for 3, 6 or 12 months, or (donations
 * only) every year for 2, 3 or 5 years, on the birth-star day, paid all now or each time (an emailed payment
 * link before each one). The choice rides in each line's note as "Every month: 6 months × 1, paid now",
 * which the server turns into a repeating booking once the order is paid or confirmed.
 */
export const SHOP_BOOKING_MONTHLY_SCRIPT = `
  function bookingMonthlyStyles(){
    if(document.getElementById("wb-book-monthly-css")) return;
    var s=document.createElement("style");
    s.id="wb-book-monthly-css";
    s.textContent=".wb-site form[data-wb-booking] .wb-book-pay{margin:8px 0 4px;display:grid;gap:6px}"+
      ".wb-site form[data-wb-booking] .wb-book-pay label{display:flex;gap:8px;align-items:flex-start;font-weight:500;font-size:14px;line-height:1.35;cursor:pointer}"+
      ".wb-site form[data-wb-booking] .wb-book-pay input{width:auto;min-height:0;margin:2px 0 0;flex:none}"+
      ".wb-site form[data-wb-booking] .wb-book-often-note{margin:6px 0 0;font-size:13px;opacity:.75}"+
      ".wb-site form[data-wb-booking] .wb-book-notes textarea{width:100%;min-height:64px;resize:vertical;font:inherit}";
    document.head.appendChild(s);
  }
  function bookingMonthly(form, before, onChange, yearly){
    bookingMonthlyStyles();
    var dated=Boolean(form.querySelector('input[type="date"]'));
    var id="wbOften"+Math.random().toString(36).slice(2,7);
    var box=document.createElement("div");
    box.className="field wb-book-often";
    box.hidden=true;
    box.innerHTML='<label for="'+id+'">How often</label>'+
      '<select id="'+id+'"><option value="m1">Just once</option>'+
      '<option value="m3">Every month for 3 months</option><option value="m6">Every month for 6 months</option><option value="m12">Every month for 12 months</option>'+
      (yearly?'<option value="y2">Every year for 2 years</option><option value="y3">Every year for 3 years</option><option value="y5">Every year for 5 years</option>':'')+'</select>'+
      '<div class="wb-book-pay" hidden>'+
      '<label><input type="radio" name="'+id+'pay" value="all" checked> <span class="wb-pay-all"></span></label>'+
      '<label><input type="radio" name="'+id+'pay" value="each"> <span class="wb-pay-each"></span></label>'+
      '</div><p class="wb-book-often-note" hidden></p>';
    var notes=document.createElement("div");
    notes.className="field wb-book-notes";
    notes.innerHTML='<label for="'+id+'n">Notes (optional)</label><textarea id="'+id+'n" maxlength="150" placeholder="Any request or detail for the temple"></textarea>';
    form.insertBefore(box,before);
    form.insertBefore(notes,before);
    var sel=box.querySelector("select"), pay=box.querySelector(".wb-book-pay"), note=box.querySelector(".wb-book-often-note");
    function every(){ return sel.value.charAt(0)==="y"?"year":"month"; }
    function times(){ return Math.max(1,Number(sel.value.slice(1))||1); }
    function payAll(){ var r=box.querySelector('input[value="all"]'); return !r||r.checked; }
    function update(){
      var n=times(), unit=every();
      pay.hidden=n<2; note.hidden=n<2;
      box.querySelector(".wb-pay-all").textContent="Pay for all "+n+" "+unit+"s now";
      box.querySelector(".wb-pay-each").textContent="Pay each "+unit+": we email a payment link a few days before each one";
      var when=dated?(unit==="year"?"each year on your birth-star day near this date":"on your birth-star day each month"):"each "+unit+" from today";
      note.textContent=n<2?"":"Done "+when+", "+n+" times."+(payAll()?" The total is for all "+n+".":" The total is for the first one.");
      onChange();
    }
    sel.addEventListener("change",update);
    box.querySelectorAll('input[type="radio"]').forEach(function(r){ r.addEventListener("change",update); });
    update();
    return {
      // Shown while a chosen product allows repeating; hidden, the booking is once.
      show:function(on){ box.hidden=!on; },
      // How many times the cart line pays for now.
      factor:function(){ return !box.hidden&&times()>1&&payAll()?times():1; },
      marker:function(count){
        var n=times(), unit=every();
        return box.hidden||n<2?"":"Every "+unit+": "+n+" "+unit+"s \\u00d7 "+count+", "+(payAll()?"paid now":"pay each "+unit);
      },
      extra:function(){ var t=String(notes.querySelector("textarea").value||"").trim().replace(/\\s+/g," "); return t?"Notes: "+t:""; }
    };
  }
`;
