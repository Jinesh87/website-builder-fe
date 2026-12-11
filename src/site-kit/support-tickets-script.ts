/**
 * Runs the support ticket markup of support-tickets-widget.tsx on live pages:
 * - `form[data-wb-ticket-form]`: raise a ticket. Guests send name/email plus the contact form's anti-bot
 *   proof; signed-in visitors are recognised from their session and skip both.
 * - `[data-wb-tk-helpcentre]`: help centre design: category tiles that open the form with that category chosen.
 * - `[data-wb-portal]`: the Support portal: sign in with an emailed code (no password; separate from shop
 *   accounts), then My Tickets.
 * - `[data-wb-tickets]`: My Tickets inside the portal (list, open one, reply, raise another).
 * Plain JS. Same API base as the other live scripts; the portal sign-in is an httpOnly cookie per website.
 */
import { OTHER_TILE_ICON, TILE_ICONS } from "./support-tile-icons.ts";

export const SUPPORT_TICKETS_SCRIPT = `(function(){
  if(window.__wbTickets) return; window.__wbTickets=true;
  var MAX_FILES=5, MAX_MB=15, FAILED="Something went wrong. Please try again.", OFFLINE="Can't reach the server. Please try again.";
  var STATUS={ OPEN:"Open", IN_PROGRESS:"In progress", WAITING_ON_CUSTOMER:"Waiting for your reply", RESOLVED:"Resolved", CLOSED:"Closed" };
  function apiBase(){ var m=document.querySelector('meta[name="wb-api"]'); var c=m&&m.getAttribute("content"); return c?String(c).replace(/\\/$/,""):"/api"; }
  function esc(v){ return String(v==null?"":v).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }
  function when(iso){ try{ return new Date(iso).toLocaleString("en-IN",{ day:"numeric", month:"short", year:"numeric", hour:"numeric", minute:"2-digit" }); }catch(_e){ return iso; } }
  function siteId(el){
    var acct=el.closest("[data-wb-account]"); var id=acct&&acct.getAttribute("data-wb-account"); if(id) return id;
    var site=el.closest("[data-wb-shop-website]")||document.querySelector("[data-wb-shop-website]");
    return site?site.getAttribute("data-wb-shop-website"):"";
  }
  function client(id){
    var base=apiBase()+"/shop/"+id+"/support";
    function send(url, method, body){
      var json=body&&!(body instanceof FormData);
      return fetch(url,{ method:method, headers:json?{ "Content-Type":"application/json" }:{}, credentials:"include", cache:"no-store", body:json?JSON.stringify(body):body })
        .then(function(r){ return r.json().catch(function(){ return {}; }).then(function(j){ return { ok:r.ok, status:r.status, json:j }; }); });
    }
    return {
      call:function(method, path, body){ return send(base+path, method, body); },
      me:function(){ return send(base+"/portal/me","GET"); },
      file:function(number, fileId, name){
        return fetch(base+"/tickets/"+number+"/files/"+fileId,{ credentials:"include", cache:"no-store" })
          .then(function(r){ if(!r.ok) throw new Error("file"); return r.blob(); })
          .then(function(blob){ var url=URL.createObjectURL(blob); var a=document.createElement("a"); a.href=url; a.download=name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function(){ URL.revokeObjectURL(url); }, 4000); });
      }
    };
  }
  function errOf(res){ return (res.json&&res.json.error&&res.json.error.message)||FAILED; }
  function fileProblem(input){
    var files=input&&input.files?Array.prototype.slice.call(input.files):[];
    if(files.length>MAX_FILES) return "Attach at most "+MAX_FILES+" files.";
    for(var i=0;i<files.length;i++){ if(files[i].size>MAX_MB*1024*1024) return '"'+files[i].name+'" is larger than '+MAX_MB+" MB."; }
    return "";
  }
  function say(el, text, ok){ if(!el) return; el.textContent=text||""; el.hidden=!text; el.className="wb-tk-msg"+(text?(ok?" is-ok":" is-error"):""); }

  /* ---------- Help centre tiles ---------- */
  var ICONS=${JSON.stringify(TILE_ICONS)}, OTHER_ICON=${JSON.stringify(OTHER_TILE_ICON)};
  function tileIcon(name){ var n=String(name).toLowerCase(); for(var i=0;i<ICONS.length;i++){ if(new RegExp(ICONS[i].words).test(n)) return ICONS[i].svg; } return OTHER_ICON; }
  function setupTiles(help, cats, select, form){
    var box=help.querySelector("[data-wb-tk-tiles]"), title=help.querySelector("[data-wb-tk-tilestitle]"), panel=help.querySelector("[data-wb-tk-panel]");
    if(!cats.length||!box){ if(box) box.hidden=true; help.removeAttribute("data-wb-tk-await"); return; }
    var items=cats.map(function(c){ return { id:c.id, name:c.name }; }).concat([{ id:"", name:help.getAttribute("data-wb-tk-other")||"Something else" }]);
    box.innerHTML=items.map(function(c){ return '<button type="button" class="wb-tks-tile" data-cat="'+esc(c.id)+'"><span class="wb-tks-tile-icon">'+(c.id?tileIcon(c.name):OTHER_ICON)+'</span>'+esc(c.name)+'</button>'; }).join("");
    if(title) title.hidden=false;
    box.addEventListener("click", function(e){
      var tile=e.target.closest(".wb-tks-tile"); if(!tile) return;
      box.querySelectorAll(".wb-tks-tile").forEach(function(t){ t.classList.toggle("is-active", t===tile); t.setAttribute("aria-pressed", t===tile?"true":"false"); });
      if(select) select.value=tile.getAttribute("data-cat")||"";
      var first=help.hasAttribute("data-wb-tk-await"); help.removeAttribute("data-wb-tk-await");
      if(first&&panel&&panel.scrollIntoView) panel.scrollIntoView({ behavior:"smooth", block:"start" });
      var subject=form.elements.namedItem("subject"); if(subject&&subject.focus) setTimeout(function(){ subject.focus({ preventScroll:true }); }, 250);
    });
  }

  /* ---------- Raise a ticket ---------- */
  function setupForm(form){
    if(form.getAttribute("data-wb-tk-ready")) return;
    form.setAttribute("data-wb-tk-ready","1");
    var id=siteId(form); var msg=form.querySelector("[data-wb-tk-msg]");
    if(!id){ say(msg,"Support tickets aren't available on this website yet.",false); form.querySelector("button[type=submit]").disabled=true; return; }
    var api=client(id), inAccount=form.getAttribute("data-wb-ticket-form")==="account", signedIn=inAccount, busy=false;
    var help=form.closest("[data-wb-tk-helpcentre]");
    api.call("GET","/config").then(function(res){
      if(!res.ok){ say(msg,"Support tickets aren't available right now.",false); form.querySelector("button[type=submit]").disabled=true; if(help) help.removeAttribute("data-wb-tk-await"); return; }
      var cats=res.json.categories||[], wrap=form.querySelector("[data-wb-tk-category]"), select=wrap&&wrap.querySelector("select");
      if(select && cats.length){ select.innerHTML='<option value="">Choose…</option>'+cats.map(function(c){ return '<option value="'+esc(c.id)+'">'+esc(c.name)+'</option>'; }).join(""); wrap.hidden=false; }
      if(help) setupTiles(help, cats, select, form);
    }).catch(function(){ if(help) help.removeAttribute("data-wb-tk-await"); });
    if(!inAccount){
      api.me().then(function(res){
        if(!res.ok||!res.json.visitor) return;
        signedIn=true; var v=res.json.visitor;
        form.querySelectorAll("[data-wb-tk-guest]").forEach(function(el){ el.hidden=true; });
        var who=form.querySelector("[data-wb-tk-who]"); who.textContent="Signed in as "+v.email+". We'll reply to this email."; who.hidden=false;
      }).catch(function(){});
    }
    function contactUrl(){ return document.body&&document.body.getAttribute("data-wb-contact"); }
    form.addEventListener("focusin", function(){ if(!signedIn&&window.wbContactProof) window.wbContactProof.prime(contactUrl()); });
    form.addEventListener("submit", function(e){
      e.preventDefault(); if(busy) return;
      var get=function(n){ var el=form.elements.namedItem(n); return el&&"value" in el?String(el.value||"").trim():""; };
      if(!signedIn && (!get("name")||!get("email"))){ say(msg,"Enter your name and email so we can reply.",false); return; }
      if(!get("subject")||!get("message")){ say(msg,"Add a subject and tell us how we can help.",false); return; }
      var filesInput=form.querySelector('input[type="file"]'), problem=fileProblem(filesInput);
      if(problem){ say(msg,problem,false); return; }
      busy=true; var button=form.querySelector("button[type=submit]"); button.disabled=true; say(msg,"Sending…",true);
      var data=new FormData();
      ["subject","message","priority","categoryId"].concat(signedIn?[]:["name","email","phone","_wb_hp"]).forEach(function(n){ var v=get(n); if(v) data.append(n,v); });
      if(filesInput&&filesInput.files) Array.prototype.forEach.call(filesInput.files,function(f){ data.append("files",f); });
      var proof=signedIn||!window.wbContactProof?Promise.resolve(null):window.wbContactProof.take(contactUrl());
      proof.then(function(p){ if(p) data.append("_wb_pow",p); return api.call("POST","/tickets",data); }).then(function(res){
        busy=false; button.disabled=false;
        if(!res.ok){ say(msg,errOf(res),false); return; }
        var done=document.createElement("div"); done.className="wb-tk-done"; done.setAttribute("role","status");
        done.innerHTML="<strong>"+esc(form.getAttribute("data-wb-tk-done-heading"))+" · "+esc(res.json.reference)+"</strong><p class='wb-tk-sub'>"+esc(form.getAttribute("data-wb-tk-done-text"))+"</p>";
        form.querySelector("[data-wb-tk-fields]").hidden=true; form.querySelector("[data-wb-tk-submitrow]").hidden=true; say(msg,"");
        var who=form.querySelector("[data-wb-tk-who]"); if(who) who.hidden=true;
        form.appendChild(done);
        form.dispatchEvent(new CustomEvent("wb-ticket-created",{ bubbles:true, detail:res.json }));
      }).catch(function(){ busy=false; button.disabled=false; say(msg,OFFLINE,false); });
    });
  }

  /* ---------- My tickets ---------- */
  function setupBox(box){
    var id=siteId(box); if(!id || box.getAttribute("data-wb-tk-ready")) return; box.setAttribute("data-wb-tk-ready","1");
    var api=client(id);
    function q(s){ return box.querySelector(s); }
    var listView=q("[data-wb-tk-listview]"), listEl=q("[data-wb-tk-list]"), noneEl=q("[data-wb-tk-none]"), detail=q("[data-wb-tk-detail]");
    var detailBody=q("[data-wb-tk-detailbody]"), replyForm=q("[data-wb-tk-reply]"), replyMsg=q("[data-wb-tk-replymsg]"), newWrap=q("[data-wb-tk-newform]");
    var current=null, busy=false;
    function drawList(items){
      noneEl.hidden=items.length>0;
      listEl.innerHTML=items.map(function(t){
        return '<li><button type="button" class="wb-tk-item" data-open="'+t.number+'"><span><span class="wb-tk-subject">'+(t.unread?'<span class="wb-tk-dot" aria-label="New reply"></span>':"")+esc(t.subject)+'</span><br><span class="wb-tk-meta">'+esc(t.reference)+(t.category?" · "+esc(t.category):"")+" · updated "+esc(when(t.lastMessageAt))+'</span></span><span class="wb-tk-badge is-'+esc(t.status)+'">'+esc(STATUS[t.status]||t.status)+'</span></button></li>';
      }).join("");
    }
    function loadList(){
      return api.call("GET","/tickets").then(function(res){
        if(!res.ok){ box.hidden=true; return; }
        box.hidden=false; drawList(res.json.tickets||[]);
      }).catch(function(){});
    }
    function drawDetail(t){
      current=t;
      detailBody.innerHTML='<div class="wb-tk-head" style="margin-top:12px"><div><h2 class="wb-tk-title">'+esc(t.subject)+'</h2><span class="wb-tk-meta">'+esc(t.reference)+" · raised "+esc(when(t.createdAt))+'</span></div><span class="wb-tk-badge is-'+esc(t.status)+'">'+esc(STATUS[t.status]||t.status)+'</span></div>'
        +'<ol class="wb-tk-thread">'+t.messages.map(function(m){
          var team=m.author!=="CUSTOMER";
          var files=(m.attachments||[]).map(function(f){ return '<button type="button" class="wb-tk-file" data-file="'+esc(f.id)+'" data-name="'+esc(f.fileName)+'">📎 '+esc(f.fileName)+'</button>'; }).join("");
          return '<li class="wb-tk-msgitem'+(team?" is-team":"")+'"><div class="wb-tk-from"><b>'+esc(team?m.authorName+" (support team)":"You")+'</b><span>'+esc(when(m.createdAt))+'</span></div><p class="wb-tk-body">'+esc(m.body)+'</p>'+(files?'<div class="wb-tk-files">'+files+'</div>':"")+'</li>';
        }).join("")+'</ol>'
        +((t.status==="RESOLVED"||t.status==="CLOSED")?'<p class="wb-tk-sub">This ticket is '+esc(STATUS[t.status].toLowerCase())+'. Replying opens it again.</p>':"");
      listView.hidden=true; newWrap.hidden=true; detail.hidden=false; say(replyMsg,"");
    }
    function open(number){
      return api.call("GET","/tickets/"+number).then(function(res){ if(res.ok) drawDetail(res.json.ticket); }).catch(function(){});
    }
    box.addEventListener("click", function(e){
      var t=e.target.closest("button"); if(!t) return;
      if(t.hasAttribute("data-open")){ open(t.getAttribute("data-open")); return; }
      if(t.hasAttribute("data-wb-tk-back")){ detail.hidden=true; listView.hidden=false; current=null; loadList(); return; }
      if(t.hasAttribute("data-wb-tk-new")){ newWrap.hidden=!newWrap.hidden; if(!newWrap.hidden) newWrap.scrollIntoView({ behavior:"smooth", block:"start" }); return; }
      if(t.hasAttribute("data-file") && current){ api.file(current.number, t.getAttribute("data-file"), t.getAttribute("data-name")).catch(function(){ say(replyMsg,"That file couldn't be opened.",false); }); }
    });
    replyForm.addEventListener("submit", function(e){
      e.preventDefault(); if(busy||!current) return;
      var text=String(replyForm.elements.namedItem("body").value||"").trim(); if(!text){ say(replyMsg,"Write your reply first.",false); return; }
      var filesInput=replyForm.querySelector('input[type="file"]'), problem=fileProblem(filesInput); if(problem){ say(replyMsg,problem,false); return; }
      var data=new FormData(); data.append("body",text);
      if(filesInput&&filesInput.files) Array.prototype.forEach.call(filesInput.files,function(f){ data.append("files",f); });
      busy=true; say(replyMsg,"Sending…",true);
      api.call("POST","/tickets/"+current.number+"/messages",data).then(function(res){
        busy=false;
        if(!res.ok){ say(replyMsg,errOf(res),false); return; }
        replyForm.reset(); drawDetail(res.json.ticket); say(replyMsg,"Reply sent.",true);
      }).catch(function(){ busy=false; say(replyMsg,OFFLINE,false); });
    });
    box.addEventListener("wb-ticket-created", function(){ loadList(); });
    loadList();
  }

  /* ---------- Support portal: email code sign-in ---------- */
  function setupPortal(root){
    root.setAttribute("data-wb-tk-ready","1");
    var id=siteId(root), api=id?client(id):null, email="", busy=false;
    function q(s){ return root.querySelector(s); }
    var loading=q("[data-wb-portal-loading]"), signin=q("[data-wb-portal-signin]"), member=q("[data-wb-portal-state='member']");
    var emailForm=q("[data-wb-portal-email]"), codeForm=q("[data-wb-portal-code]");
    var emailMsg=emailForm.querySelector("[data-wb-portal-msg]"), codeMsg=codeForm.querySelector("[data-wb-portal-msg]");
    function showMember(v){ loading.hidden=true; signin.hidden=true; q("[data-wb-portal-who]").textContent=v.email; member.hidden=false; }
    function showSignin(){ loading.hidden=true; member.hidden=true; signin.hidden=false; }
    function contactUrl(){ return document.body&&document.body.getAttribute("data-wb-contact"); }
    if(!api){ showSignin(); say(emailMsg,"Support tickets aren't available on this website yet.",false); return; }
    api.me().then(function(res){ if(res.ok&&res.json.visitor) showMember(res.json.visitor); else showSignin(); }).catch(showSignin);
    emailForm.addEventListener("focusin", function(){ if(window.wbContactProof) window.wbContactProof.prime(contactUrl()); });
    function askCode(msg){
      if(busy) return; busy=true; say(msg,"Sending…",true);
      var proof=window.wbContactProof?window.wbContactProof.take(contactUrl()):Promise.resolve(null);
      proof.then(function(p){ return api.call("POST","/portal/code",{ email:email, _wb_pow:p||"", _wb_hp:String(emailForm.elements.namedItem("_wb_hp").value||"") }); }).then(function(res){
        busy=false;
        if(!res.ok){ say(msg,errOf(res),false); return; }
        email=res.json.email||email; q("[data-wb-portal-sentto]").textContent=email;
        emailForm.hidden=true; codeForm.hidden=false; say(emailMsg,""); say(codeMsg, msg===codeMsg?"We sent a new code.":"", true);
        var input=codeForm.elements.namedItem("code"); input.value=""; input.focus();
      }).catch(function(){ busy=false; say(msg,OFFLINE,false); });
    }
    emailForm.addEventListener("submit", function(e){
      e.preventDefault();
      email=String(emailForm.elements.namedItem("email").value||"").trim();
      if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){ say(emailMsg,"Enter a valid email address.",false); return; }
      askCode(emailMsg);
    });
    codeForm.addEventListener("submit", function(e){
      e.preventDefault(); if(busy) return;
      var code=String(codeForm.elements.namedItem("code").value||"").replace(/\D/g,"");
      if(code.length!==6){ say(codeMsg,"Enter the 6-digit code from the email.",false); return; }
      busy=true; say(codeMsg,"Checking…",true);
      api.call("POST","/portal/verify",{ email:email, code:code }).then(function(res){
        busy=false;
        if(!res.ok){ say(codeMsg,errOf(res),false); return; }
        say(codeMsg,""); showMember(res.json.visitor);
      }).catch(function(){ busy=false; say(codeMsg,OFFLINE,false); });
    });
    root.addEventListener("click", function(e){
      var t=e.target.closest("button"); if(!t) return;
      if(t.hasAttribute("data-wb-portal-change")){ codeForm.hidden=true; emailForm.hidden=false; say(codeMsg,""); emailForm.elements.namedItem("email").focus(); }
      if(t.hasAttribute("data-wb-portal-resend")) askCode(codeMsg);
      if(t.hasAttribute("data-wb-portal-signout")) api.call("POST","/portal/logout").then(function(){ location.reload(); }).catch(function(){ location.reload(); });
    });
  }

  var queued=false;
  function visible(el){ var member=el.closest("[data-wb-account-state='member'],[data-wb-portal-state='member']"); return !member||!member.hidden; }
  function scan(){
    queued=false;
    document.querySelectorAll("[data-wb-portal]:not([data-wb-tk-ready])").forEach(setupPortal);
    document.querySelectorAll("[data-wb-tickets]:not([data-wb-tk-ready])").forEach(function(box){ if(visible(box)) setupBox(box); });
    document.querySelectorAll("form[data-wb-ticket-form]:not([data-wb-tk-ready])").forEach(function(form){ if(visible(form)) setupForm(form); });
  }
  function later(){ if(!queued){ queued=true; setTimeout(scan, 200); } }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded", scan); else scan();
  // The portal's signed-in view appears after the session check or sign-in, without a page load.
  new MutationObserver(later).observe(document.documentElement, { childList:true, subtree:true, attributes:true, attributeFilter:["hidden"] });
})();`;
