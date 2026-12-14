/**
 * Book an appointment + My appointments, inside the signed-in visitor's account on websites that take
 * appointments. Live pages render the empty box and APPOINTMENTS_SCRIPT fills it from
 * /api/shop/:websiteId/appointments (slots, book, mine, cancel, reschedule).
 * Booking reads like a calendar: month → date → time (morning / afternoon / evening) → confirm.
 */
import { APPOINTMENTS_CSS } from "./appointments-widget-styles.ts";
import { parseRichText } from "./rich-text.tsx";

/**
 * The public "Booking calendar" section: every visitor sees the open times; signing in is asked for only when
 * they book, and they come back to this page with the time still picked.
 */
export type PublicBooking = {
  websiteId: string;
  /** Site paths such as "/login" and "/account"; the script adds the /live/<site> prefix on preview links. */
  loginHref: string;
  accountHref: string;
  heading?: string;
  text?: string;
  myLinkLabel?: string;
  variant?: "split" | "stacked";
};

const HEADING = "Book an appointment";

/** "My appointments" link at the top right of the public Booking calendar (also drawn in the editor preview). */
export function MyAppointmentsLink({ href, label }: { href: string; label: string }) {
  return (
    <a className="wb-appt-mylink" href={href} data-wb-appt-mylink>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" />
      </svg>
      {label}
    </a>
  );
}
const SUB = "Choose a date, then a time. Times are India time.";

/** The empty box; live pages fill it with APPOINTMENTS_SCRIPT. Without `publicSite` it sits in the account. */
export function AppointmentsBox({ publicSite }: { publicSite?: PublicBooking } = {}) {
  const pub = publicSite;
  const rootProps = pub
    ? {
        "data-wb-appt-public": "",
        "data-wb-appt-site": pub.websiteId,
        "data-wb-appt-login": pub.loginHref,
        "data-wb-appt-account": pub.accountHref,
      }
    : { hidden: true };
  return (
    <div className={`wb-appt${pub ? ` is-public is-${pub.variant === "stacked" ? "stacked" : "split"}` : ""}`} data-wb-appts {...rootProps}>
      <style dangerouslySetInnerHTML={{ __html: APPOINTMENTS_CSS }} />
      <section className="wb-appt-card" aria-labelledby="wb-appt-book-title">
        <div className="wb-appt-head">
          <div>
            <h2 className="wb-appt-title" id="wb-appt-book-title" data-wb-appt-heading>{parseRichText(pub?.heading?.trim() || HEADING)}</h2>
            <p className="wb-appt-sub" data-wb-appt-sub>{pub?.text?.trim() || SUB}</p>
          </div>
          {/* Top right for every visitor; signed-out visitors sign in first on the account page. */}
          {pub?.myLinkLabel?.trim() && <MyAppointmentsLink href={pub.accountHref} label={pub.myLinkLabel.trim()} />}
        </div>
        {/* Shown while the visitor moves an existing appointment, so it reads as a reschedule, not a new booking. */}
        <div className="wb-appt-moving" data-wb-appt-moving role="status" hidden>
          <span className="wb-appt-moving-icon" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 1 1-3-6.7L21 8" /><path d="M21 3v5h-5" /></svg>
          </span>
          <div className="wb-appt-moving-text">
            <strong>Rescheduling your appointment</strong>
            <span data-wb-appt-moving-from />
          </div>
          <button type="button" className="wb-appt-moving-x" data-wb-appt-unmove>Keep current time</button>
        </div>
        <ol className="wb-appt-steps" data-wb-appt-steps>
          <li data-step="1"><b>1</b>Date</li>
          <li data-step="2"><b>2</b>Time</li>
          <li data-step="3"><b>3</b>Confirm</li>
        </ol>
        <p className="wb-appt-hint" data-wb-appt-noslots hidden>No times are open right now. Please check back soon.</p>
        <div className="wb-appt-grid" data-wb-appt-picker>
          <div>
            <div className="wb-appt-month">
              <button type="button" className="wb-appt-nav" data-nav="-1" aria-label="Previous month">‹</button>
              <strong data-wb-appt-monthname aria-live="polite" />
              <button type="button" className="wb-appt-nav" data-nav="1" aria-label="Next month">›</button>
            </div>
            <div className="wb-appt-cal" data-wb-appt-cal />
            <p className="wb-appt-legend"><i aria-hidden="true" /> Dates with open times</p>
          </div>
          <div data-wb-appt-times />
        </div>
        <div className="wb-appt-summary" data-wb-appt-summary hidden>
          <div className="wb-appt-summary-when" data-wb-appt-when />
          <div className="wb-appt-wa" data-wb-appt-wa hidden>
            <label className="wb-appt-check">
              <input type="checkbox" name="whatsapp" />
              <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path fill="#25d366" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.3 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.5-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.8s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.4.6-.3.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.6-.1l2 .9c.3.1.5.2.5.3.1.1.1.6-.1 1.2Z"/></svg>
              <span>Send me updates on WhatsApp</span>
            </label>
            <p className="wb-appt-wa-note">Confirmation, changes and a reminder. Reply STOP anytime to stop.</p>
            <label className="wb-appt-field" data-wb-appt-wa-phone hidden>WhatsApp number<input name="waphone" type="tel" maxLength={32} autoComplete="tel" placeholder="98765 43210" /></label>
          </div>
          <details className="wb-appt-more" data-wb-appt-extra open>
            <summary data-wb-appt-extra-label>Add a phone number or note (optional)</summary>
            <label className="wb-appt-field" data-wb-appt-phone>Phone<input name="phone" type="tel" maxLength={32} autoComplete="tel" /></label>
            <label className="wb-appt-field">Note<textarea name="note" rows={2} maxLength={1000} placeholder="Anything we should know?" /></label>
          </details>
          {pub && <p className="wb-appt-signin" data-wb-appt-signin hidden>You'll sign in or create an account, then come back here to confirm this time.</p>}
          <div className="wb-appt-actions">
            <button type="button" className="wb-appt-btn" data-wb-appt-submit>Book appointment</button>
            <button type="button" className="wb-appt-link" data-wb-appt-stop hidden>Keep the current time</button>
          </div>
        </div>
        <p className="wb-appt-msg" role="status" data-wb-appt-msg hidden />
      </section>
      {/* Booking calendar section: the signed-in visitor's appointments sit right below the calendar. */}
      <section className="wb-appt-card" aria-labelledby="wb-appt-mine-title" {...(pub ? { "data-wb-appt-mine": "", hidden: true } : {})}>
        <h2 className="wb-appt-title" id="wb-appt-mine-title">My appointments</h2>
        <div className="wb-appt-tabs" role="tablist" aria-label="My appointments">
          <button type="button" role="tab" data-tab="upcoming">Upcoming</button>
          <button type="button" role="tab" data-tab="past">Past</button>
        </div>
        <p className="wb-appt-empty" data-wb-appt-none />
        <ul className="wb-appt-list" data-wb-appt-list />
      </section>
    </div>
  );
}

export const APPOINTMENTS_SCRIPT = `(function(){
  if(window.__wbAppts) return; window.__wbAppts=true;
  function apiBase(){ var m=document.querySelector('meta[name="wb-api"]'); var c=m&&m.getAttribute("content"); return c?String(c).replace(/\\/$/,""):"/api"; }
  function esc(v){ return String(v==null?"":v).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }
  function pad(n){ return (n<10?"0":"")+n; }
  function clock(t){ var p=String(t).split(":"), h=+p[0]; return (h%12||12)+":"+p[1]+(h<12?" am":" pm"); }
  function fmt(d, o){ try{ o.timeZone="UTC"; return new Date(d+"T00:00:00Z").toLocaleDateString("en-IN",o); }catch(_e){ return d; } }
  function dayLabel(d){ return fmt(d,{ weekday:"short", day:"numeric", month:"short" }); }
  function longDay(d){ return fmt(d,{ weekday:"long", day:"numeric", month:"long" }); }
  function today(){ try{ return new Intl.DateTimeFormat("en-CA",{ timeZone:"Asia/Kolkata", year:"numeric", month:"2-digit", day:"2-digit" }).format(new Date()); }catch(_e){ return new Date().toISOString().slice(0,10); } }
  function shift(m,k){ var y=+m.slice(0,4), i=+m.slice(5,7)-1+k; y+=Math.floor(i/12); i=((i%12)+12)%12; return y+"-"+pad(i+1); }
  function lastDay(m){ return new Date(Date.UTC(+m.slice(0,4), +m.slice(5,7), 0)).getUTCDate(); }
  var MONTHS=["January","February","March","April","May","June","July","August","September","October","November","December"];
  var STATUS={ pending:"Waiting for confirmation", confirmed:"Confirmed", completed:"Completed", cancelled:"Cancelled" };
  function setup(box){
    var isPublic=box.hasAttribute("data-wb-appt-public");
    var root=box.closest("[data-wb-account]"); var id=box.getAttribute("data-wb-appt-site")||(root&&root.getAttribute("data-wb-account"));
    if(!id || box.getAttribute("data-wb-appt-ready")) return; box.setAttribute("data-wb-appt-ready","1");
    var base=apiBase()+"/shop/"+id+"/appointments", auth=apiBase()+"/shop/"+id+"/auth";
    function q(s){ return box.querySelector(s); }
    var calEl=q("[data-wb-appt-cal]"), timesEl=q("[data-wb-appt-times]"), sumEl=q("[data-wb-appt-summary]"), submit=q("[data-wb-appt-submit]"), stop=q("[data-wb-appt-stop]");
    var msgEl=q("[data-wb-appt-msg]"), listEl=q("[data-wb-appt-list]"), noneEl=q("[data-wb-appt-none]");
    var TODAY=today(), FIRST=TODAY.slice(0,7), LAST=shift(FIRST,12);
    var state={ month:FIRST, cache:{}, day:"", slotId:"", moving:null, busy:false, loading:false, none:false, tab:"upcoming", mine:[], wa:{ available:false, phone:"" }, signedIn:!isPublic, off:false };
    var HEAD=q("[data-wb-appt-heading]").innerHTML, SUBTEXT=q("[data-wb-appt-sub]").textContent;
    var PENDING="wb_appt_pending", RETURN="wb_return_to", MAX_WAIT=30*60*1000;
    // Site paths ("/login") on preview links live under /live/<site>/.
    function sitePath(raw){ raw=raw||"/"; if(raw.indexOf("http")===0) return raw; if(raw.charAt(0)!=="/") raw="/"+raw; if(raw.indexOf("/live/")===0) return raw; var p=window.location.pathname||""; return p.indexOf("/live/")===0?"/live/"+p.split("/")[2]+raw:raw; }
    var myLink=q("[data-wb-appt-mylink]"), mineEl=q("[data-wb-appt-mine]");
    if(myLink){
      myLink.setAttribute("href", sitePath(myLink.getAttribute("href")));
      // Signed in: jump to the list below. Not signed in: sign in, then come back to this page.
      myLink.addEventListener("click", function(e){
        if(!isPublic) return; e.preventDefault();
        if(state.signedIn){ if(mineEl) mineEl.scrollIntoView({ behavior:"smooth", block:"start" }); return; }
        store(RETURN, { path:(window.location.pathname||"/")+(window.location.search||""), at:Date.now() });
        window.location.href=sitePath(box.getAttribute("data-wb-appt-login")||"/login");
      });
    }
    function store(k,v){ try{ if(v==null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, JSON.stringify(v)); }catch(_s){} }
    function stored(k){ try{ var v=JSON.parse(sessionStorage.getItem(k)||"null"); return v&&Date.now()-(+v.at||0)<MAX_WAIT?v:null; }catch(_s){ return null; } }
    var waEl=q("[data-wb-appt-wa]"), waBox=q('input[name="whatsapp"]'), waPhone=q('input[name="waphone"]');
    waBox.addEventListener("change", function(){ q("[data-wb-appt-wa-phone]").hidden=!waBox.checked; if(waBox.checked&&!waPhone.value) waPhone.focus(); });
    function call(method, path, body){
      function once(){ return fetch(base+path,{ method:method, headers:body?{ "Content-Type":"application/json" }:{}, credentials:"include", cache:"no-store", body:body?JSON.stringify(body):undefined })
        .then(function(r){ return r.json().catch(function(){ return {}; }).then(function(j){ return { ok:r.ok, status:r.status, json:j }; }); }); }
      return once().then(function(res){ if(res.status!==401) return res; return fetch(auth+"/refresh",{ method:"POST", credentials:"include", cache:"no-store" }).then(function(r){ return r.ok?once():res; }); });
    }
    function say(text, ok){ msgEl.textContent=text||""; msgEl.hidden=!text; msgEl.className="wb-appt-msg"+(text?(ok?" is-ok":" is-error"):""); }
    function errOf(res){ return (res.json&&res.json.error&&res.json.error.message)||"Something went wrong. Please try again."; }
    // Confirmation popup (instead of the browser's alert). Lives on <body> so page transforms can't clip it.
    var modal=document.createElement("div"); modal.className="wb-appt-modal"; modal.hidden=true;
    modal.innerHTML='<div class="wb-appt-dialog" role="dialog" aria-modal="true" aria-labelledby="wb-appt-dialog-title"><h3 id="wb-appt-dialog-title"></h3><p></p><div class="wb-appt-dialog-when"></div><div class="wb-appt-dialog-actions"><button type="button" class="wb-appt-dialog-no"></button><button type="button" class="wb-appt-dialog-yes"></button></div></div>';
    document.body.appendChild(modal);
    var answer=null, back=null;
    function closeModal(ok){ if(modal.hidden) return; modal.hidden=true; document.removeEventListener("keydown", onKey); var done=answer; answer=null; if(back&&back.focus) back.focus(); if(done) done(ok); }
    function onKey(e){ if(e.key==="Escape") closeModal(false); }
    modal.addEventListener("click", function(e){ if(e.target===modal||e.target.closest(".wb-appt-dialog-no")) closeModal(false); else if(e.target.closest(".wb-appt-dialog-yes")) closeModal(true); });
    function ask(o){
      modal.querySelector("h3").textContent=o.title; modal.querySelector("p").textContent=o.text||"";
      modal.querySelector(".wb-appt-dialog-when").innerHTML=(o.rows||[]).map(function(r){ return '<div class="'+(r.old?"is-old":"")+'"><small>'+esc(r.label)+'</small>'+esc(r.value)+'</div>'; }).join("");
      var no=modal.querySelector(".wb-appt-dialog-no"), yes=modal.querySelector(".wb-appt-dialog-yes");
      no.textContent=o.no||"Go back"; yes.textContent=o.yes; yes.className="wb-appt-dialog-yes"+(o.danger?" is-danger":"");
      back=document.activeElement; modal.hidden=false; document.addEventListener("keydown", onKey); yes.focus();
      return new Promise(function(resolve){ answer=resolve; });
    }
    function loadMonth(m){
      if(state.cache[m]) return Promise.resolve(state.cache[m]);
      var from=m===FIRST?TODAY:m+"-01";
      return call("GET","/slots?from="+from+"&to="+m+"-"+pad(lastDay(m))).then(function(res){ var s=(res.ok&&res.json.slots)||[]; state.cache[m]=s; return s; });
    }
    function firstOpen(m, tries){ return loadMonth(m).then(function(s){ return s.length?m:(tries>0&&m<LAST?firstOpen(shift(m,1),tries-1):""); }); }
    function slots(){ return state.cache[state.month]||[]; }
    function slot(){ var id=state.slotId; return slots().filter(function(s){ return s.id===id; })[0]; }
    function drawSteps(){
      var at=state.slotId?3:state.day?2:1;
      box.querySelectorAll("[data-step]").forEach(function(li){ var n=+li.getAttribute("data-step"); li.className=n===at?"is-on":n<at?"is-done":""; });
    }
    function drawCal(){
      var m=state.month, open={};
      slots().forEach(function(s){ open[s.date]=(open[s.date]||0)+1; });
      q("[data-wb-appt-monthname]").textContent=MONTHS[+m.slice(5,7)-1]+" "+m.slice(0,4);
      q('[data-nav="-1"]').disabled=m<=FIRST||state.busy; q('[data-nav="1"]').disabled=m>=LAST||state.busy;
      var html=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map(function(w){ return '<span class="wb-appt-wd">'+w+'</span>'; }).join("");
      var lead=new Date(Date.UTC(+m.slice(0,4), +m.slice(5,7)-1, 1)).getUTCDay();
      for(var b=0;b<lead;b++) html+='<span></span>';
      for(var d=1, n=lastDay(m); d<=n; d++){
        var date=m+"-"+pad(d), c=open[date];
        var cls="wb-appt-day"+(c?" is-open":"")+(date===TODAY?" is-today":"")+(date===state.day?" is-on":"");
        html+='<button type="button" class="'+cls+'"'+(c?' data-day="'+date+'" aria-label="'+esc(longDay(date))+", "+c+(c===1?" time":" times")+' open"':' disabled aria-hidden="true"')+'>'+d+'</button>';
      }
      calEl.innerHTML=html;
    }
    function drawTimes(){
      if(state.loading){ timesEl.innerHTML='<p class="wb-appt-hint">Loading times…</p>'; return; }
      if(!slots().length){ timesEl.innerHTML='<p class="wb-appt-hint">No open times in '+esc(MONTHS[+state.month.slice(5,7)-1])+'. Try the next month.</p>'; return; }
      if(!state.day){ timesEl.innerHTML='<p class="wb-appt-hint">Pick a date with a dot to see the open times.</p>'; return; }
      var groups=[["Morning",0,12],["Afternoon",12,17],["Evening",17,24]], day=slots().filter(function(s){ return s.date===state.day; });
      timesEl.innerHTML='<p class="wb-appt-dayhead">'+esc(longDay(state.day))+'</p>'+groups.map(function(g){
        var list=day.filter(function(s){ var h=+String(s.startTime).split(":")[0]; return h>=g[1]&&h<g[2]; });
        if(!list.length) return "";
        return '<div class="wb-appt-group"><h4>'+g[0]+'</h4><div class="wb-appt-times">'+list.map(function(s){
          var few=s.spotsLeft<=3?'<small>'+(s.spotsLeft===1?"Last place":esc(s.spotsLeft)+" left")+'</small>':"";
          return '<button type="button" class="wb-appt-time'+(s.id===state.slotId?" is-on":"")+'" data-slot="'+s.id+'">'+esc(clock(s.startTime))+few+'</button>';
        }).join("")+'</div></div>';
      }).join("");
    }
    function drawSummary(){
      var s=slot(); sumEl.hidden=!s;
      if(s) q("[data-wb-appt-when]").innerHTML=state.moving
        ? '<div class="wb-appt-swap"><div class="is-old"><small>Current time</small><s>'+esc(state.moving.label)+'</s></div><span class="wb-appt-swap-arrow" aria-hidden="true">→</span><div class="is-new"><small>New time</small>'+esc(longDay(s.date))+'<span>'+esc(clock(s.startTime))+" – "+esc(clock(s.endTime))+'</span></div></div>'
        : esc(longDay(s.date))+'<span>'+esc(clock(s.startTime))+" – "+esc(clock(s.endTime))+'</span>';
      var guest=isPublic&&!state.signedIn;
      submit.disabled=state.busy; submit.textContent=state.busy?"Please wait…":state.moving?"Move to this time":guest?"Sign in to book":"Book appointment";
      var signNote=q("[data-wb-appt-signin]"); if(signNote) signNote.hidden=!guest;
      stop.hidden=!state.moving; q("[data-wb-appt-extra]").hidden=!!state.moving||guest;
      waEl.hidden=!state.wa.available||!!state.moving; q("[data-wb-appt-phone]").hidden=state.wa.available;
      q("[data-wb-appt-extra-label]").textContent=state.wa.available?"Add a note (optional)":"Add a phone number or note (optional)";
    }
    function draw(){
      var hint=q("[data-wb-appt-noslots]"); hint.hidden=!(state.none||state.off); q("[data-wb-appt-picker]").hidden=state.none||state.off;
      if(state.off) hint.textContent="Online booking isn't open right now.";
      var headEl=q("[data-wb-appt-heading]"); if(state.moving) headEl.textContent="Pick a new time"; else headEl.innerHTML=HEAD;
      q("[data-wb-appt-sub]").textContent=state.moving?"Choose the new date and time for this appointment.":SUBTEXT;
      if(mineEl) mineEl.hidden=!state.signedIn;
      box.classList.toggle("is-moving", !!state.moving);
      q("[data-wb-appt-moving]").hidden=!state.moving;
      if(state.moving) q("[data-wb-appt-moving-from]").textContent="Now: "+state.moving.label+". Pick a new date and time below; your current time stays until you confirm.";
      drawMine();
      drawSteps(); drawCal(); drawTimes(); drawSummary();
    }
    function drawMine(){
      if(!listEl) return;
      var up=state.tab==="upcoming";
      box.querySelectorAll("[data-tab]").forEach(function(b){ var on=b.getAttribute("data-tab")===state.tab; b.className=on?"is-on":""; b.setAttribute("aria-selected", on?"true":"false"); });
      var items=state.mine.filter(function(a){ var live=a.status==="pending"||a.status==="confirmed"; return up?live:!live; });
      noneEl.hidden=items.length>0; noneEl.textContent=up?"You have no upcoming appointments.":"No past appointments yet.";
      listEl.innerHTML=items.map(function(a){
        var label=dayLabel(a.date)+", "+clock(a.startTime)+" – "+clock(a.endTime);
        var actions=a.canChange?'<button type="button" class="wb-appt-link" data-move="'+a.id+'" data-label="'+esc(label)+'">Reschedule</button><button type="button" class="wb-appt-link is-danger" data-cancel="'+a.id+'" data-label="'+esc(label)+'">Cancel</button>':"";
        var why=a.status==="cancelled"&&a.cancelReason?'<div class="wb-appt-meta">'+esc(a.cancelReason)+'</div>':"";
        var isMoving=state.moving&&state.moving.id===a.id;
        if(isMoving) actions='<span class="wb-appt-moving-tag">Picking a new time…</span>';
        return '<li class="wb-appt-item'+(isMoving?" is-moving":"")+'"><div class="wb-appt-date"><b>'+esc(+a.date.slice(8,10))+'</b><span>'+esc(MONTHS[+a.date.slice(5,7)-1].slice(0,3))+'</span></div>'
          +'<div class="wb-appt-info"><div class="wb-appt-when">'+esc(fmt(a.date,{ weekday:"long" }))+'</div><div class="wb-appt-meta">'+esc(clock(a.startTime))+" – "+esc(clock(a.endTime))+'</div>'+why+'</div>'
          +'<div class="wb-appt-actions"><span class="wb-acct-badge is-'+a.status+'">'+esc(STATUS[a.status]||a.status)+'</span>'+actions+'</div></li>';
      }).join("");
    }
    function goMonth(m){
      state.month=m; state.day=""; state.slotId=""; state.loading=!state.cache[m]; draw();
      return loadMonth(m).then(function(){ state.loading=false; draw(); }).catch(function(){ state.loading=false; draw(); say("Can't reach the server. Please try again.", false); });
    }
    function loadMine(){ return call("GET","/mine").then(function(res){
      if(res.status===401||res.status===404){
        if(!isPublic){ box.hidden=true; return false; }
        // Visitors who aren't signed in still see the open times; 404 means booking is switched off.
        state.signedIn=false; state.off=res.status===404; return true;
      }
      state.signedIn=true; state.mine=(res.ok&&res.json.appointments)||[];
      var wa=(res.ok&&res.json.whatsapp)||{}; state.wa={ available:!!wa.available, phone:wa.phone||"" };
      if(state.wa.available&&!waPhone.value&&state.wa.phone) waPhone.value=state.wa.phone;
      drawMine(); return true; }); }
    function refresh(){ delete state.cache[state.month]; return Promise.all([loadMine(), goMonth(state.month)]); }
    box.addEventListener("click", function(e){
      var t=e.target.closest("button"); if(!t||state.busy) return;
      if(t.hasAttribute("data-nav")){ say(""); goMonth(shift(state.month, +t.getAttribute("data-nav"))); return; }
      if(t.hasAttribute("data-day")){ state.day=t.getAttribute("data-day"); state.slotId=""; draw(); return; }
      if(t.hasAttribute("data-slot")){ state.slotId=t.getAttribute("data-slot"); draw(); if(window.matchMedia&&matchMedia("(max-width: 720px)").matches) sumEl.scrollIntoView({ behavior:"smooth", block:"center" }); return; }
      if(t.hasAttribute("data-tab")){ state.tab=t.getAttribute("data-tab"); drawMine(); return; }
      if(t.hasAttribute("data-move")){ state.moving={ id:t.getAttribute("data-move"), label:t.getAttribute("data-label") }; state.slotId=""; say(""); draw(); box.scrollIntoView({ behavior:"smooth", block:"start" }); return; }
      if(t===stop||t.hasAttribute("data-wb-appt-unmove")){ state.moving=null; state.slotId=""; say(""); draw(); return; }
      if(t.hasAttribute("data-cancel")){
        var cancelId=t.getAttribute("data-cancel");
        ask({ title:"Cancel this appointment?", text:"The time is freed for someone else. We'll email you a confirmation.", rows:[{ label:"Appointment", value:t.getAttribute("data-label") }], yes:"Yes, cancel it", no:"Keep it", danger:true }).then(function(ok){
          if(!ok) return;
          state.busy=true;
          call("POST","/"+cancelId+"/cancel",{}).then(function(res){
            state.busy=false; say(res.ok?"Your appointment is cancelled. We've emailed you a confirmation.":errOf(res), res.ok); return refresh();
          }).catch(function(){ state.busy=false; say("Can't reach the server. Please try again.", false); });
        });
        return;
      }
      if(t===submit && state.slotId && state.moving && !t.hasAttribute("data-confirmed")){
        var to=slot();
        ask({ title:"Move your appointment?", text:"Your old time is freed once you move.", rows:[{ label:"From", value:state.moving.label, old:true }, { label:"To", value:to?dayLabel(to.date)+", "+clock(to.startTime)+" – "+clock(to.endTime):"" }], yes:"Yes, move it" }).then(function(ok){
          if(!ok) return; submit.setAttribute("data-confirmed","1"); submit.click(); submit.removeAttribute("data-confirmed");
        });
        return;
      }
      if(t===submit && state.slotId && isPublic && !state.signedIn){
        // Remember the time and this page; the login page sends the visitor back here afterwards.
        var picked=slot(); store(PENDING, { site:id, slotId:state.slotId, date:picked?picked.date:state.day, at:Date.now() });
        store(RETURN, { path:(window.location.pathname||"/")+(window.location.search||""), at:Date.now() });
        window.location.href=sitePath(box.getAttribute("data-wb-appt-login")||"/login");
        return;
      }
      if(t===submit && state.slotId){
        var waOn=state.wa.available&&!state.moving&&waBox.checked;
        if(waOn&&(waPhone.value||"").replace(/[^0-9]/g,"").length<10){ say("Enter your WhatsApp number to get updates there.", false); q("[data-wb-appt-wa-phone]").hidden=false; waPhone.focus(); return; }
        state.busy=true; draw(); say("");
        var moving=state.moving;
        var req=moving?call("POST","/"+moving.id+"/reschedule",{ slotId:state.slotId })
          :call("POST","",{ slotId:state.slotId, phone:(waOn?waPhone.value:state.wa.available?"":q('input[name="phone"]').value||"").trim(), whatsappUpdates:waOn, note:(q('textarea[name="note"]').value||"").trim() });
        req.then(function(res){
          state.busy=false;
          if(!res.ok){ say(errOf(res), false); return refresh(); }
          var a=res.json.appointment; state.moving=null; state.slotId=""; state.tab="upcoming";
          if(!moving) q('textarea[name="note"]').value="";
          say((moving?"Your appointment is moved to ":"Booked for ")+dayLabel(a.date)+", "+clock(a.startTime)+". "+(a.status==="confirmed"?(waOn?"It's confirmed; we've sent the details by email and WhatsApp.":"It's confirmed and we've emailed you the details."):(waOn?"We'll let you know on WhatsApp and by email once it's confirmed.":"We'll email you once it's confirmed.")), true);
          return refresh();
        }).catch(function(){ state.busy=false; draw(); say("Can't reach the server. Please try again.", false); });
      }
    });
    loadMine().then(function(ok){
      if(!ok) return;
      box.hidden=false; state.loading=true; draw();
      if(state.off){ state.loading=false; draw(); return; }
      // Back from signing in: open the month of the time they picked and select it again.
      var back=state.signedIn?stored(PENDING):null;
      if(state.signedIn){ store(RETURN, null); }
      if(back&&back.site===id&&back.date){
        store(PENDING, null);
        var m=String(back.date).slice(0,7);
        return loadMonth(m).then(function(list){
          state.loading=false; state.month=m;
          var still=list.filter(function(s){ return s.id===back.slotId; })[0];
          if(still){ state.day=still.date; state.slotId=still.id; draw(); say("You're signed in. Check your time and confirm.", true); sumEl.scrollIntoView({ behavior:"smooth", block:"center" }); }
          else { state.day=back.date; draw(); say("That time was just taken. Please pick another.", false); }
        });
      }
      return firstOpen(FIRST, 6).then(function(m){ state.loading=false; state.none=!m; state.month=m||FIRST; draw(); });
    }).catch(function(){ box.hidden=false; state.loading=false; draw(); say("Can't reach the server. Please try again.", false); });
  }
  var queued=false;
  function scan(){ queued=false; document.querySelectorAll("[data-wb-appts]:not([data-wb-appt-ready])").forEach(function(box){ if(box.closest("[data-wb-account-state='member']") && box.closest("[data-wb-account-state='member']").hidden) return; setup(box); }); }
  function later(){ if(!queued){ queued=true; setTimeout(scan, 200); } }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded", scan); else scan();
  // The member view is shown after the session check, without a page load.
  new MutationObserver(later).observe(document.documentElement, { childList:true, subtree:true, attributes:true, attributeFilter:["hidden"] });
})();`;
