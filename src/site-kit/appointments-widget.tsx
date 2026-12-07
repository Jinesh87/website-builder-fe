/**
 * Book an appointment + My appointments, inside the signed-in visitor's account on websites that take
 * appointments. Live pages render the empty box and APPOINTMENTS_SCRIPT fills it from
 * /api/shop/:websiteId/appointments (slots, book, mine, cancel, reschedule).
 */

const CSS = `
.wb-appt { display: grid; gap: 22px; margin-top: 24px; }
.wb-appt[hidden], .wb-appt [hidden] { display: none !important; }
.wb-appt-card { border: 1px solid var(--wb-border, #e5e7eb); border-radius: var(--wb-acct-card-r, 14px); background: var(--wb-acct-card, var(--wb-bg, #fff)); padding: 20px; }
.wb-appt-title { margin: 0 0 4px; font-family: var(--wb-font-heading, inherit); font-size: 1.15rem; color: var(--wb-text, #111827); }
.wb-appt-sub { margin: 0 0 14px; color: var(--wb-muted, #6b7280); font-size: .92rem; }
.wb-appt-days, .wb-appt-times { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 14px; }
.wb-appt-chip { border: 1px solid var(--wb-border, #d1d5db); background: transparent; color: var(--wb-text, #111827); border-radius: 999px; padding: 7px 14px; font: inherit; font-size: .9rem; cursor: pointer; }
.wb-appt-chip small { display: block; font-size: .72rem; color: var(--wb-muted, #6b7280); }
.wb-appt-chip.is-on { border-color: var(--wb-acct-accent, var(--wb-primary, #2563eb)); background: color-mix(in srgb, var(--wb-acct-accent, var(--wb-primary, #2563eb)) 12%, transparent); font-weight: 600; }
.wb-appt-field { display: grid; gap: 6px; margin-bottom: 12px; font-size: .9rem; color: var(--wb-text, #111827); }
.wb-appt-field input, .wb-appt-field textarea { border: 1px solid var(--wb-border, #d1d5db); border-radius: var(--wb-acct-field-r, 10px); padding: 9px 12px; font: inherit; background: transparent; color: inherit; }
.wb-appt-actions { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; }
.wb-appt-btn { border: 0; border-radius: 999px; padding: 10px 20px; font: inherit; font-weight: 600; cursor: pointer; background: var(--wb-acct-accent, var(--wb-primary, #2563eb)); color: #fff; }
.wb-appt-btn[disabled] { opacity: .55; cursor: default; }
.wb-appt-link { border: 0; background: none; padding: 0; font: inherit; font-size: .9rem; cursor: pointer; color: var(--wb-acct-accent, var(--wb-primary, #2563eb)); text-decoration: underline; }
.wb-appt-link.is-danger { color: #b91c1c; }
.wb-appt-msg { margin: 10px 0 0; font-size: .9rem; }
.wb-appt-msg.is-ok { color: #15803d; } .wb-appt-msg.is-error { color: #b91c1c; }
.wb-appt-list { list-style: none; margin: 0; padding: 0; display: grid; gap: 10px; }
.wb-appt-item { display: flex; flex-wrap: wrap; gap: 10px 16px; align-items: center; justify-content: space-between; border: 1px solid var(--wb-border, #e5e7eb); border-radius: 12px; padding: 12px 14px; }
.wb-appt-when { font-weight: 600; color: var(--wb-text, #111827); } .wb-appt-meta { font-size: .85rem; color: var(--wb-muted, #6b7280); }
.wb-acct-badge.is-confirmed { background: color-mix(in srgb, #16a34a 14%, transparent); color: #15803d; }
.wb-acct-badge.is-completed { background: color-mix(in srgb, #64748b 14%, transparent); color: #475569; }
.wb-appt-empty { color: var(--wb-muted, #6b7280); font-size: .92rem; margin: 0; }
`;

/** The empty box; live pages fill it with APPOINTMENTS_SCRIPT. */
export function AppointmentsBox() {
  return (
    <div className="wb-appt" data-wb-appts hidden>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <section className="wb-appt-card" aria-labelledby="wb-appt-book-title">
        <h2 className="wb-appt-title" id="wb-appt-book-title" data-wb-appt-heading>Book an appointment</h2>
        <p className="wb-appt-sub" data-wb-appt-sub>Pick a day, then a time. Times are India time.</p>
        <div className="wb-appt-days" data-wb-appt-days role="list" />
        <div className="wb-appt-times" data-wb-appt-times role="list" />
        <p className="wb-appt-empty" data-wb-appt-noslots hidden>No times are open right now. Please check back soon.</p>
        <div data-wb-appt-form hidden>
          <label className="wb-appt-field" data-wb-appt-extra>Phone (optional)<input name="phone" type="tel" maxLength={32} autoComplete="tel" /></label>
          <label className="wb-appt-field" data-wb-appt-extra>Note (optional)<textarea name="note" rows={2} maxLength={1000} placeholder="Anything we should know?" /></label>
          <div className="wb-appt-actions">
            <button type="button" className="wb-appt-btn" data-wb-appt-submit disabled>Book appointment</button>
            <button type="button" className="wb-appt-link" data-wb-appt-stop hidden>Keep the current time</button>
          </div>
        </div>
        <p className="wb-appt-msg" role="status" data-wb-appt-msg hidden />
      </section>
      <section className="wb-appt-card" aria-labelledby="wb-appt-mine-title">
        <h2 className="wb-appt-title" id="wb-appt-mine-title">My appointments</h2>
        <p className="wb-appt-empty" data-wb-appt-none>You have no appointments yet.</p>
        <ul className="wb-appt-list" data-wb-appt-list />
      </section>
    </div>
  );
}

export const APPOINTMENTS_SCRIPT = `(function(){
  if(window.__wbAppts) return; window.__wbAppts=true;
  function apiBase(){ var m=document.querySelector('meta[name="wb-api"]'); var c=m&&m.getAttribute("content"); return c?String(c).replace(/\\/$/,""):"/api"; }
  function esc(v){ return String(v==null?"":v).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }
  function clock(t){ var p=String(t).split(":"), h=+p[0]; return (h%12||12)+":"+p[1]+(h<12?" am":" pm"); }
  function dayLabel(d){ try{ return new Date(d+"T00:00:00Z").toLocaleDateString("en-IN",{ weekday:"short", day:"numeric", month:"short", timeZone:"UTC" }); }catch(_e){ return d; } }
  var STATUS={ pending:"Waiting for confirmation", confirmed:"Confirmed", completed:"Completed", cancelled:"Cancelled" };
  function setup(box){
    var root=box.closest("[data-wb-account]"); var id=root&&root.getAttribute("data-wb-account");
    if(!id || box.getAttribute("data-wb-appt-ready")) return; box.setAttribute("data-wb-appt-ready","1");
    var base=apiBase()+"/shop/"+id+"/appointments", auth=apiBase()+"/shop/"+id+"/auth";
    function q(s){ return box.querySelector(s); }
    var daysEl=q("[data-wb-appt-days]"), timesEl=q("[data-wb-appt-times]"), formEl=q("[data-wb-appt-form]"), submit=q("[data-wb-appt-submit]"), stop=q("[data-wb-appt-stop]");
    var msgEl=q("[data-wb-appt-msg]"), listEl=q("[data-wb-appt-list]"), noneEl=q("[data-wb-appt-none]"), noSlots=q("[data-wb-appt-noslots]");
    var state={ slots:[], day:"", slotId:"", moving:null, busy:false };
    function call(method, path, body){
      function once(){ return fetch(base+path,{ method:method, headers:body?{ "Content-Type":"application/json" }:{}, credentials:"include", cache:"no-store", body:body?JSON.stringify(body):undefined })
        .then(function(r){ return r.json().catch(function(){ return {}; }).then(function(j){ return { ok:r.ok, status:r.status, json:j }; }); }); }
      return once().then(function(res){ if(res.status!==401) return res; return fetch(auth+"/refresh",{ method:"POST", credentials:"include", cache:"no-store" }).then(function(r){ return r.ok?once():res; }); });
    }
    function say(text, ok){ msgEl.textContent=text||""; msgEl.hidden=!text; msgEl.className="wb-appt-msg"+(text?(ok?" is-ok":" is-error"):""); }
    function errOf(res){ return (res.json&&res.json.error&&res.json.error.message)||"Something went wrong. Please try again."; }
    function drawSlots(){
      var days=[]; state.slots.forEach(function(s){ if(days.indexOf(s.date)<0) days.push(s.date); });
      if(days.indexOf(state.day)<0) state.day=days[0]||"";
      noSlots.hidden=days.length>0;
      daysEl.innerHTML=days.map(function(d){ return '<button type="button" role="listitem" class="wb-appt-chip'+(d===state.day?" is-on":"")+'" data-day="'+d+'">'+esc(dayLabel(d))+'</button>'; }).join("");
      timesEl.innerHTML=state.slots.filter(function(s){ return s.date===state.day; }).map(function(s){
        return '<button type="button" role="listitem" class="wb-appt-chip'+(s.id===state.slotId?" is-on":"")+'" data-slot="'+s.id+'">'+esc(clock(s.startTime))+'<small>'+(s.spotsLeft===1?"1 place left":esc(s.spotsLeft)+" places left")+'</small></button>';
      }).join("");
      formEl.hidden=days.length===0;
      submit.disabled=!state.slotId||state.busy;
      submit.textContent=state.moving?"Move appointment":"Book appointment";
      stop.hidden=!state.moving;
      box.querySelectorAll("[data-wb-appt-extra]").forEach(function(el){ el.hidden=!!state.moving; });
      q("[data-wb-appt-heading]").textContent=state.moving?"Pick a new time":"Book an appointment";
      q("[data-wb-appt-sub]").textContent=state.moving?"Moving your appointment on "+state.moving.label+". Your old time is released once you move.":"Pick a day, then a time. Times are India time.";
    }
    function drawMine(items){
      noneEl.hidden=items.length>0;
      listEl.innerHTML=items.map(function(a){
        var label=dayLabel(a.date)+", "+clock(a.startTime)+" – "+clock(a.endTime);
        var actions=a.canChange?'<button type="button" class="wb-appt-link" data-move="'+a.id+'" data-label="'+esc(label)+'">Reschedule</button> <button type="button" class="wb-appt-link is-danger" data-cancel="'+a.id+'" data-label="'+esc(label)+'">Cancel appointment</button>':"";
        var why=a.status==="cancelled"&&a.cancelReason?'<div class="wb-appt-meta">'+esc(a.cancelReason)+'</div>':"";
        return '<li class="wb-appt-item"><div><div class="wb-appt-when">'+esc(label)+'</div>'+why+'</div><div class="wb-appt-actions"><span class="wb-acct-badge is-'+a.status+'">'+esc(STATUS[a.status]||a.status)+'</span>'+actions+'</div></li>';
      }).join("");
    }
    function loadAll(){
      return Promise.all([call("GET","/slots"), call("GET","/mine")]).then(function(r){
        if(r[1].status===401||r[1].status===404){ box.hidden=true; return; }
        box.hidden=false;
        state.slots=(r[0].ok&&r[0].json.slots)||[];
        if(state.slotId && !state.slots.some(function(s){ return s.id===state.slotId; })) state.slotId="";
        drawSlots(); drawMine((r[1].ok&&r[1].json.appointments)||[]);
      }).catch(function(){ say("Can't reach the server. Please try again.", false); });
    }
    box.addEventListener("click", function(e){
      var t=e.target.closest("button"); if(!t||state.busy) return;
      if(t.hasAttribute("data-day")){ state.day=t.getAttribute("data-day"); state.slotId=""; drawSlots(); return; }
      if(t.hasAttribute("data-slot")){ state.slotId=t.getAttribute("data-slot"); drawSlots(); return; }
      if(t.hasAttribute("data-move")){ state.moving={ id:t.getAttribute("data-move"), label:t.getAttribute("data-label") }; state.slotId=""; say(""); drawSlots(); box.scrollIntoView({ behavior:"smooth", block:"start" }); return; }
      if(t===stop){ state.moving=null; state.slotId=""; drawSlots(); return; }
      if(t.hasAttribute("data-cancel")){
        if(!window.confirm("Are you sure you want to cancel this appointment?\\n\\n"+t.getAttribute("data-label"))) return;
        state.busy=true;
        call("POST","/"+t.getAttribute("data-cancel")+"/cancel",{}).then(function(res){
          state.busy=false; say(res.ok?"Your appointment is cancelled. We've emailed you a confirmation.":errOf(res), res.ok); return loadAll();
        }).catch(function(){ state.busy=false; say("Can't reach the server. Please try again.", false); });
        return;
      }
      if(t===submit && state.slotId){
        state.busy=true; drawSlots(); say("");
        var moving=state.moving;
        var req=moving?call("POST","/"+moving.id+"/reschedule",{ slotId:state.slotId })
          :call("POST","",{ slotId:state.slotId, phone:(q('input[name="phone"]').value||"").trim(), note:(q('textarea[name="note"]').value||"").trim() });
        req.then(function(res){
          state.busy=false;
          if(!res.ok){ say(errOf(res), false); return loadAll(); }
          var a=res.json.appointment; state.moving=null; state.slotId="";
          if(!moving){ q('textarea[name="note"]').value=""; }
          say((moving?"Your appointment is moved. ":"Booked! ")+(a.status==="confirmed"?"It's confirmed and we've emailed you the details.":"We'll email you once it's confirmed."), true);
          return loadAll();
        }).catch(function(){ state.busy=false; drawSlots(); say("Can't reach the server. Please try again.", false); });
      }
    });
    loadAll();
  }
  var queued=false;
  function scan(){ queued=false; document.querySelectorAll("[data-wb-appts]:not([data-wb-appt-ready])").forEach(function(box){ if(box.closest("[data-wb-account-state='member']") && box.closest("[data-wb-account-state='member']").hidden) return; setup(box); }); }
  function later(){ if(!queued){ queued=true; setTimeout(scan, 200); } }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded", scan); else scan();
  // The member view is shown after the session check, without a page load.
  new MutationObserver(later).observe(document.documentElement, { childList:true, subtree:true, attributes:true, attributeFilter:["hidden"] });
})();`;
