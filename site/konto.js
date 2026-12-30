/* DJH 360 – login med skolens Microsoft-konto og gemning af forløbet i skyen.
   To mulige «backends»:
     · Azure Static Web Apps (standard): /.auth og /api/forloeb – se AZURE_OPSAETNING.md
     · Firebase: konto-firebase.js indlæses før denne fil og sætter window.DJHKontoBackend – se FIREBASE_OPSAETNING.md
   Findes ingen af dem (fx GitHub Pages uden Firebase), gør scriptet ingenting, og alt gemmes kun i browseren som før.
   Forløbet ligger i localStorage «djh360:co2-rack». Ved login hentes skyens udgave, de to flettes, og ændringer sendes op. */
(function(){
  "use strict";
  var NOGLE='djh360:co2-rack', ANLAEG='co2-rack', KONTO='djh360:konto';
  var LOKALE=[NOGLE,'djh360:navn','djh360:hold',KONTO];   /* det, der hører til én elev */
  var SCRIPT=document.currentScript, BASE=SCRIPT && SCRIPT.src ? SCRIPT.src.replace(/konto\.js(\?.*)?$/,'') : '/';
  var bruger=null, sidst=null, sender=false, igen=false, boks=null, info={}, stop=false, klarFn, klar=new Promise(function(r){ klarFn=r; });
  function laes(){ try{ return JSON.parse(localStorage.getItem(NOGLE)||'{}')||{}; }catch(e){ return {}; } }
  function raa(){ try{ return localStorage.getItem(NOGLE)||'{}'; }catch(e){ return '{}'; } }
  function gemLokalt(d){ try{ localStorage.setItem(NOGLE,JSON.stringify(d)); }catch(e){} }
  function hent(k){ try{ return localStorage.getItem(k)||''; }catch(e){ return ''; } }
  function saet(k,v){ try{ localStorage.setItem(k,v); }catch(e){} }
  function ryd(){ LOKALE.forEach(function(k){ try{ localStorage.removeItem(k); }catch(e){} }); }

  /* samme regler som api/kerne.py: højeste trin, alle løste (tidligste dato), quiz og spørgsmål med flest forsøg */
  function flet(a,b){ a=a||{}; b=b||{}; var ud={}, k;
    for(k in a) ud[k]=a[k]; for(k in b) ud[k]=b[k];
    var t={}, m={}, q={}, s={}, p={};
    for(k in (a.opgaveTrin||{})) t[k]=a.opgaveTrin[k];
    for(k in (b.opgaveTrin||{})) if(typeof b.opgaveTrin[k]==='number') t[k]=Math.max(b.opgaveTrin[k], typeof t[k]==='number'?t[k]:0);
    for(k in (a.missioner||{})) m[k]=a.missioner[k];
    for(k in (b.missioner||{})) m[k]=(k in m && m[k]<b.missioner[k])?m[k]:b.missioner[k];
    for(k in (a.quiz||{})) q[k]=a.quiz[k];
    for(k in (b.quiz||{})){ var v=b.quiz[k]; if(v && (!(k in q) || (v.forsoeg||0)>=((q[k]||{}).forsoeg||0))) q[k]=v; }
    for(k in (a.svar||{})) s[k]=a.svar[k];
    for(k in (b.svar||{})) if(b.svar[k]!==null && b.svar[k]!=='') s[k]=b.svar[k];
    for(k in (a.spm||{})) p[k]=a.spm[k];
    for(k in (b.spm||{})){ var w=b.spm[k]; if(w && (!(k in p) || !p[k] || p[k].h!==w.h || (w.f||0)>=(p[k].f||0))) p[k]=w; }
    [['opgaveTrin',t],['missioner',m],['quiz',q],['svar',s],['spm',p]].forEach(function(p){ if(Object.keys(p[1]).length) ud[p[0]]=p[1]; else delete ud[p[0]]; });
    return ud; }

  /* ── Azure Static Web Apps ── */
  function json(r){ var ct=r.headers.get('content-type')||''; if(ct.indexOf('json')<0) throw new Error('HTTP '+r.status);
    return r.json().then(function(j){ if(!r.ok) throw new Error(j.fejl||('HTTP '+r.status)); return j; }); }
  var API='/api/forloeb?anlaeg='+ANLAEG;
  var AZURE={
    navn:'azure',
    naer:function(){ return fetch('/.auth/me',{credentials:'same-origin'}).then(function(r){
        var ct=r.headers.get('content-type')||''; if(!r.ok || ct.indexOf('json')<0) throw new Error('ingen'); return r.json(); })
      .then(function(j){ var p=j && j.clientPrincipal; if(!p) return null; var n='';
        (p.claims||[]).forEach(function(c){ if(c && (c.typ==='name'||/\/name$/.test(c.typ||'')) && c.val) n=c.val; });
        return {id:p.userId, email:p.userDetails, navn:n}; }); },
    hent:function(){ return fetch(API,{credentials:'same-origin'}).then(json); },
    gem:function(krop,keepalive){ return fetch(API,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(krop),credentials:'same-origin',keepalive:!!keepalive}).then(json); },
    slet:function(){ return fetch(API,{method:'DELETE',credentials:'same-origin'}); },
    login:function(){ location.href='/.auth/login/aad?post_login_redirect_uri='+encodeURIComponent(location.pathname+location.search+location.hash); return new Promise(function(){}); },
    logud:function(){ location.href='/.auth/logout?post_logout_redirect_uri='+encodeURIComponent(location.pathname+location.search+location.hash); return new Promise(function(){}); },
    hold:function(){ return fetch('/api/hold?anlaeg='+ANLAEG,{credentials:'same-origin'}).then(function(r){
        if(r.status===401||r.status===403) return r.json().catch(function(){ return {}; }).then(function(j){ var e=new Error(j.fejl||'Kun for lærere'); e.status=r.status; throw e; });
        return json(r); }); }
  };
  var B=window.DJHKontoBackend||AZURE;
  /* uden net: forløbet gemmes stadig i browseren og sendes, når nettet er tilbage */
  function net(e){ return !!(e && e.net) || navigator.onLine===false || /failed to fetch|networkerror|load failed|ingen forbindelse/i.test(String(e&&e.message||e)); }
  var UDEN_NET='Uden net – gemmes i browseren og sendes, når nettet er tilbage', ventNet=false;

  function status(t,fejl){ if(!boks) return; var s=boks.querySelector('.st'); if(s){ s.textContent=t; s.style.color=fejl==='net'?'#8A5A00':fejl?'#B42318':''; } }
  function send(keepalive){
    if(!bruger || stop) return Promise.resolve();
    var nu=raa(); if(nu===sidst && !igen) return Promise.resolve();
    if(sender){ igen=true; return Promise.resolve(); }
    sender=true; igen=false;
    var krop={data:laes(), navn:hent('djh360:navn')||info.navn||'', hold:hent('djh360:hold')};
    return Promise.resolve().then(function(){ return B.gem(krop,keepalive); })
      .then(function(j){ /* skyen kan have mere (fra en anden computer): flet ind lokalt */
        if(stop) return;   /* logget ud eller slettet imens: skriv intet tilbage i browseren */
        var lok=laes(), ny=flet(j.data,lok); gemLokalt(ny); sidst=raa();
        if(j.hold!==undefined && krop.hold && !j.hold){ status('Gemt ✓ – men holdkoden «'+krop.hold+'» findes ikke',true); return; }
        status('Gemt i skyen ✓'); })
      .catch(function(e){ if(net(e)){ igenNet(); status(UDEN_NET,'net'); } else status('Ikke gemt: '+e.message,true); })
      .then(function(){ sender=false; if(igen) send(); }); }

  function link(tekst,fed){ var a=document.createElement('a'); a.href='#'; a.textContent=tekst; a.style.color='#215E99'; if(fed) a.style.fontWeight='700'; return a; }
  function tegn(){
    if(boks) boks.remove();
    boks=document.createElement('div'); boks.id='djhKonto';
    var tur=/\/tur\//.test(location.pathname);
    boks.style.cssText='position:fixed;'+(tur?'left:10px;top:10px':'right:10px;top:10px')+';z-index:58;background:#fff;color:#14202B;border:1px solid #C9D6E0;border-radius:6px;padding:5px 9px;font:13px "Segoe UI",system-ui,sans-serif;box-shadow:0 2px 8px #0002;display:flex;gap:8px;align-items:center;max-width:calc(100vw - 20px)';
    if(!bruger){
      var s=document.createElement('span'); s.textContent='Gem dit forløb på tværs af computere:'; boks.appendChild(s);
      var ind=link('Log ind med skolekonto',true);
      ind.onclick=function(e){ e.preventDefault(); status(''); Promise.resolve().then(function(){ return B.login(); }).then(function(){ start(); },function(err){ visFejl('Login mislykkedes: '+(err&&err.message||err)); }); };
      boks.appendChild(ind);
      var st=document.createElement('span'); st.className='st'; boks.appendChild(st);
    } else {
      boks.innerHTML='<span>&#x1F464; <b class="nv"></b></span><span class="st" style="color:#5C6E7E"></span>';
      boks.querySelector('.nv').textContent=info.navn||bruger.email;
      if(info.laerer){ var l=link('Lærerside'); l.href=BASE+'laerer/'; boks.appendChild(l); }
      /* log ud: gem det sidste, og ryd browseren, så den næste elev starter blankt */
      var ud=link('Log ud'); boks.appendChild(ud);
      ud.onclick=function(e){ e.preventDefault(); igen=true; status('Gemmer …');
        send().then(function(){ stop=true; ryd(); return B.logud(); }).then(function(){ location.reload(); }); };
    }
    if(!tur && window.matchMedia && matchMedia('(max-width:640px)').matches){   /* mobil: øverst på siden i stedet for oven på overskriften */
      boks.style.position='static'; boks.style.margin='8px 10px'; boks.style.maxWidth='none'; document.body.insertBefore(boks,document.body.firstChild); }
    else document.body.appendChild(boks); }
  function visFejl(t){ if(!boks) tegn(); var s=boks.querySelector('.st'); if(s){ s.textContent=t; s.style.color='#B42318'; } }

  function start(){
    return Promise.resolve().then(function(){ return B.naer(); }).then(function(u){
      bruger=u; if(!bruger){ tegn(); klarFn({logget:false}); return; }
      /* fælles computer: hører forløbet i browseren til en anden konto, startes der fra denne kontos egne data */
      var ejer=hent(KONTO); if(ejer && ejer!==bruger.id) ryd();
      saet(KONTO,bruger.id); stop=false;
      info.kontonavn=bruger.navn||'';
      info.navn=hent('djh360:navn')||info.kontonavn||''; tegn(); status('Henter …');
      return Promise.resolve().then(function(){ return B.hent(); })
        .then(function(s){
          info.laerer=!!s.laerer;
          var foer=raa()+hent('djh360:navn')+hent('djh360:hold');
          if(s.navn && !hent('djh360:navn')) saet('djh360:navn',s.navn);
          if(s.hold && !hent('djh360:hold')) saet('djh360:hold',s.hold);
          if(!hent('djh360:navn') && info.kontonavn) saet('djh360:navn',info.kontonavn);
          info.navn=hent('djh360:navn')||s.navn||'';
          gemLokalt(flet(s.data,laes())); sidst=null; tegn();
          if(raa()+hent('djh360:navn')+hent('djh360:hold')!==foer){ try{ window.dispatchEvent(new Event('djh360:hentet')); }catch(e){} }   /* siden kan tegne sig selv igen */
          klarFn({logget:true, laerer:info.laerer});
          return send();
        })
        .catch(function(e){ tegn(); if(net(e)){ igenNet(true); status(UDEN_NET,'net'); } else status('Kan ikke hente: '+e.message,true); klarFn({logget:true, fejl:e.message, net:net(e)}); });
    })
    .catch(function(e){
      /* Firebase er sat op, men kan ikke nås (intet net, eller skolens net blokerer Google): sig det, og prøv igen, når nettet kommer */
      if(B!==AZURE && net(e)){ bruger=null; tegn(); var s=boks.firstChild; s.textContent='Login kan ikke nås lige nu (intet net?). Dit forløb gemmes i browseren.';
        /* login-biblioteket kunne ikke hentes, og browseren henter det først igen ved genindlæsning */
        var a=boks.querySelector('a'); if(a){ a.textContent='Prøv igen'; a.onclick=function(ev){ ev.preventDefault(); location.reload(); }; }
        window.addEventListener('online',function(){ if(!bruger && a){ s.textContent='Nettet er tilbage.'; a.textContent='Klik for at logge ind'; } });
        klarFn({logget:false, net:true}); return; }
      klarFn({logget:false, ingen:true}); /* ingen login her (GitHub Pages uden Firebase eller lokal fil): gør ingenting */ });
  }
  /* når nettet kommer igen: send det, der venter (eller start login-tjekket forfra) */
  var genstart=false;
  function igenNet(forfra){ ventNet=true; if(forfra) genstart=true; }
  window.addEventListener('online',function(){ if(!ventNet) return; ventNet=false;
    if(genstart){ genstart=false; start(); } else { igen=true; send(); } });
  window.addEventListener('offline',function(){ if(bruger){ ventNet=true; status(UDEN_NET,'net'); } });

  /* ændringer sendes op: tjek hvert 5. sekund, når siden skjules, og når en anden fane ændrer forløbet */
  setInterval(function(){ if(bruger && raa()!==sidst) send(); },5000);
  document.addEventListener('visibilitychange',function(){ if(document.visibilityState==='hidden') send(true); });
  window.addEventListener('storage',function(e){ if(e.key===NOGLE||e.key==='djh360:navn'||e.key==='djh360:hold'){ igen=true; send(); } });

  window.DJHKonto={
    backend:B.navn,
    klar:klar,
    logget:function(){ return !!bruger; },
    login:function(){ return Promise.resolve().then(function(){ return B.login(); }).then(start); },
    synk:function(){ igen=true; return send(); },
    slet:function(){ if(!bruger) return Promise.resolve(); stop=true;   /* send intet op, mens der slettes (siden genindlæses bagefter) */
      return Promise.resolve().then(function(){ return B.slet(); }); },
    hold:function(){ return Promise.resolve().then(function(){ return B.hold(); }); },
    /* holdkoder (kun Firebase): eleven slår sin kode op, læreren opretter og sletter hold */
    holdkoder:!!B.tjekHold,
    tjekHold:function(k){ return Promise.resolve().then(function(){ if(!B.tjekHold) throw new Error('Holdkoder findes ikke her'); return B.tjekHold(k); }); },
    holdListe:function(){ return Promise.resolve().then(function(){ return B.holdListe ? B.holdListe() : []; }); },
    opretHold:function(n){ return Promise.resolve().then(function(){ if(!B.opretHold) throw new Error('Holdkoder findes ikke her'); return B.opretHold(n); }); },
    sletHold:function(k){ return Promise.resolve().then(function(){ if(!B.sletHold) throw new Error('Holdkoder findes ikke her'); return B.sletHold(k); }); },
    secretUdloeber:B.secretUdloeber||'',
    flet:flet };
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',start); else start();
})();
