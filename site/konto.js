/* DJH 360 – login med skolens Microsoft-konto og gemning af forløbet i skyen (Azure Static Web Apps).
   Uden Azure (fx på GitHub Pages) findes /.auth/me ikke: så gør scriptet ingenting, og alt gemmes kun i browseren som før.
   Forløbet ligger i localStorage «djh360:co2-rack». Ved login hentes skyens udgave, de to flettes, og ændringer sendes op. */
(function(){
  "use strict";
  var NOGLE='djh360:co2-rack', ANLAEG='co2-rack', API='/api/forloeb?anlaeg='+ANLAEG, KONTO='djh360:konto';
  var LOKALE=[NOGLE,'djh360:navn','djh360:hold',KONTO];   /* det, der hører til én elev */
  var bruger=null, sidst=null, sender=false, igen=false, boks=null, info={}, stop=false;
  function laes(){ try{ return JSON.parse(localStorage.getItem(NOGLE)||'{}')||{}; }catch(e){ return {}; } }
  function raa(){ try{ return localStorage.getItem(NOGLE)||'{}'; }catch(e){ return '{}'; } }
  function gemLokalt(d){ try{ localStorage.setItem(NOGLE,JSON.stringify(d)); }catch(e){} }
  function hent(k){ try{ return localStorage.getItem(k)||''; }catch(e){ return ''; } }
  function saet(k,v){ try{ localStorage.setItem(k,v); }catch(e){} }
  function ryd(){ LOKALE.forEach(function(k){ try{ localStorage.removeItem(k); }catch(e){} }); }

  /* samme regler som api/kerne.py: højeste trin, alle løste (tidligste dato), quiz med flest forsøg */
  function flet(a,b){ a=a||{}; b=b||{}; var ud={}, k;
    for(k in a) ud[k]=a[k]; for(k in b) ud[k]=b[k];
    var t={}, m={}, q={}, s={};
    for(k in (a.opgaveTrin||{})) t[k]=a.opgaveTrin[k];
    for(k in (b.opgaveTrin||{})) if(typeof b.opgaveTrin[k]==='number') t[k]=Math.max(b.opgaveTrin[k], typeof t[k]==='number'?t[k]:0);
    for(k in (a.missioner||{})) m[k]=a.missioner[k];
    for(k in (b.missioner||{})) m[k]=(k in m && m[k]<b.missioner[k])?m[k]:b.missioner[k];
    for(k in (a.quiz||{})) q[k]=a.quiz[k];
    for(k in (b.quiz||{})){ var v=b.quiz[k]; if(v && (!(k in q) || (v.forsoeg||0)>=((q[k]||{}).forsoeg||0))) q[k]=v; }
    for(k in (a.svar||{})) s[k]=a.svar[k];
    for(k in (b.svar||{})) if(b.svar[k]!==null && b.svar[k]!=='') s[k]=b.svar[k];
    [['opgaveTrin',t],['missioner',m],['quiz',q],['svar',s]].forEach(function(p){ if(Object.keys(p[1]).length) ud[p[0]]=p[1]; else delete ud[p[0]]; });
    return ud; }

  function status(t,fejl){ if(!boks) return; var s=boks.querySelector('.st'); if(s){ s.textContent=t; s.style.color=fejl?'#B42318':''; } }
  function send(keepalive){
    if(!bruger || stop) return Promise.resolve();
    var nu=raa(); if(nu===sidst && !igen) return Promise.resolve();
    if(sender){ igen=true; return Promise.resolve(); }
    sender=true; igen=false;
    var krop={data:laes(), navn:hent('djh360:navn')||info.navn||'', hold:hent('djh360:hold')};
    return fetch(API,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(krop),credentials:'same-origin',keepalive:!!keepalive})
      .then(function(r){ return r.json().then(function(j){ if(!r.ok) throw new Error(j.fejl||('HTTP '+r.status)); return j; }); })
      .then(function(j){ /* serveren kan have mere (fra en anden computer): flet ind lokalt */
        if(stop) return;   /* logget ud eller slettet imens: skriv intet tilbage i browseren */
        var lok=laes(), ny=flet(j.data,lok); gemLokalt(ny); sidst=raa(); status('Gemt i skyen ✓'); })
      .catch(function(e){ status('Ikke gemt: '+e.message,true); })
      .then(function(){ sender=false; if(igen) send(); }); }

  function tegn(){
    if(boks) boks.remove();
    boks=document.createElement('div'); boks.id='djhKonto';
    var tur=/\/tur\//.test(location.pathname);
    boks.style.cssText='position:fixed;'+(tur?'left:10px;top:10px':'right:10px;top:10px')+';z-index:58;background:#fff;color:#14202B;border:1px solid #C9D6E0;border-radius:6px;padding:5px 9px;font:13px "Segoe UI",system-ui,sans-serif;box-shadow:0 2px 8px #0002;display:flex;gap:8px;align-items:center;max-width:calc(100vw - 20px)';
    var tilbage=encodeURIComponent(location.pathname+location.search+location.hash);
    if(!bruger){
      boks.innerHTML='<span>Gem dit forløb på tværs af computere:</span> <a style="color:#215E99;font-weight:700" href="/.auth/login/aad?post_login_redirect_uri='+tilbage+'">Log ind med skolekonto</a>';
    } else {
      boks.innerHTML='<span>&#x1F464; <b class="nv"></b></span><span class="st" style="color:#5C6E7E"></span>'+
        (info.laerer?'<a style="color:#215E99" href="/laerer/">Lærerside</a>':'')+
        '<a style="color:#215E99" href="/.auth/logout?post_logout_redirect_uri='+tilbage+'">Log ud</a>';
      boks.querySelector('.nv').textContent=info.navn||bruger.userDetails;
      /* log ud: gem det sidste, og ryd browseren, så den næste elev starter blankt */
      var ud=boks.querySelector('a[href^="/.auth/logout"]');
      ud.onclick=function(e){ e.preventDefault(); var href=ud.href; igen=true; status('Gemmer …');
        send().then(function(){ stop=true; ryd(); location.href=href; }); };
    }
    document.body.appendChild(boks); }

  function start(){
    fetch('/.auth/me',{credentials:'same-origin'}).then(function(r){
      var ct=r.headers.get('content-type')||''; if(!r.ok || ct.indexOf('json')<0) throw 0; return r.json(); })
    .then(function(j){
      bruger=j && j.clientPrincipal; if(!bruger){ tegn(); return; }
      /* fælles computer: hører forløbet i browseren til en anden konto, startes der fra denne kontos egne data */
      var ejer=hent(KONTO); if(ejer && ejer!==bruger.userId) ryd();
      saet(KONTO,bruger.userId);
      (bruger.claims||[]).forEach(function(c){ if(c && (c.typ==='name'||/\/name$/.test(c.typ||'')) && c.val) info.kontonavn=c.val; });
      info.navn=hent('djh360:navn')||info.kontonavn||''; tegn(); status('Henter …');
      return fetch(API,{credentials:'same-origin'}).then(function(r){ return r.json().then(function(j){ if(!r.ok) throw new Error(j.fejl||('HTTP '+r.status)); return j; }); })
        .then(function(s){
          info.laerer=!!s.laerer;
          var foer=raa()+hent('djh360:navn')+hent('djh360:hold');
          if(s.navn && !hent('djh360:navn')) saet('djh360:navn',s.navn);
          if(s.hold && !hent('djh360:hold')) saet('djh360:hold',s.hold);
          if(!hent('djh360:navn') && info.kontonavn) saet('djh360:navn',info.kontonavn);
          info.navn=hent('djh360:navn')||s.navn||'';
          gemLokalt(flet(s.data,laes())); sidst=null; tegn();
          if(raa()+hent('djh360:navn')+hent('djh360:hold')!==foer){ try{ window.dispatchEvent(new Event('djh360:hentet')); }catch(e){} }   /* siden kan tegne sig selv igen */
          return send();
        })
        .catch(function(e){ tegn(); status('Kan ikke hente: '+e.message,true); });
    })
    .catch(function(){ /* ingen Azure-login her (GitHub Pages eller lokal fil): gør ingenting */ });
  }

  /* ændringer sendes op: tjek hvert 5. sekund, når siden skjules, og når en anden fane ændrer forløbet */
  setInterval(function(){ if(bruger && raa()!==sidst) send(); },5000);
  document.addEventListener('visibilitychange',function(){ if(document.visibilityState==='hidden') send(true); });
  window.addEventListener('storage',function(e){ if(e.key===NOGLE||e.key==='djh360:navn'||e.key==='djh360:hold'){ igen=true; send(); } });

  window.DJHKonto={
    logget:function(){ return !!bruger; },
    synk:function(){ igen=true; return send(); },
    slet:function(){ if(!bruger) return Promise.resolve(); stop=true;   /* send intet op, mens der slettes (siden genindlæses bagefter) */
      return fetch(API,{method:'DELETE',credentials:'same-origin'}); },
    flet:flet };
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',start); else start();
})();
