/* DJH 360 – Firebase som backend til konto.js (login med Microsoft-konto, forløb i Firestore).
   byg_test.py sætter projektets web-opsætning (firebase/config.json) ind i stedet for {"apiKey": "AIzaSyB_qFF6KpzV4WvPsGFjOU5tibOM_VyZXMo", "authDomain": "djh-360.firebaseapp.com", "projectId": "djh-360", "appId": "1:410588749166:web:cb59f5ffb28e2a37c6357f", "secretUdloeber": "2027-06-01"}.
   Web-opsætningen er ikke hemmelig: adgangen styres af Firestore-reglerne (firebase/firestore.rules).
   Indlæses FØR konto.js og sætter window.DJHKontoBackend. */
(function(){
  "use strict";
  var CFG={"apiKey": "AIzaSyB_qFF6KpzV4WvPsGFjOU5tibOM_VyZXMo", "authDomain": "djh-360.firebaseapp.com", "projectId": "djh-360", "appId": "1:410588749166:web:cb59f5ffb28e2a37c6357f", "secretUdloeber": "2027-06-01"}, ANLAEG='co2-rack', V='10.12.2', U='https://www.gstatic.com/firebasejs/'+V+'/';
  var TENANT=CFG.microsoftTenant||'common';   /* «organizations» = kun skole-/arbejdskonti, eller et bestemt tenant-id */
  var app=null;
  var sdk=Promise.all([import(U+'firebase-app.js'),import(U+'firebase-auth.js'),import(U+'firebase-firestore.js')]).then(function(m){
    var A=m[1], F=m[2], fb=m[0].initializeApp({apiKey:CFG.apiKey,authDomain:CFG.authDomain,projectId:CFG.projectId,appId:CFG.appId});
    var auth=A.getAuth(fb), db=F.getFirestore(fb);
    var klar=new Promise(function(r){ var af=A.onAuthStateChanged(auth,function(){ af(); r(); }); });
    return app={A:A,F:F,auth:auth,db:db,klar:klar}; });
  sdk.catch(function(){});   /* uden net: fejlen vises af konto.js, ikke som «Uncaught» i konsollen */
  function fejl(e){ var t=String(e&&(e.code||e.message)||e);
    if(/permission-denied|insufficient permissions/i.test(t)){ var x=new Error('Ingen adgang'); x.status=403; return x; }
    if(/popup-closed|cancelled-popup/i.test(t)) return new Error('Login blev lukket');
    if(/popup-blocked/i.test(t)) return new Error('Browseren blokerede login-vinduet');
    if(/invalid_client|AADSTS7000215|AADSTS7000222/i.test(t)) return new Error('Microsoft-login er sat forkert op: client secret er forkert eller udløbet (se FIREBASE_OPSAETNING.md, trin 3–4)');
    if(/unavailable|offline|network|failed to fetch|load failed|dynamically imported module|importing a module/i.test(t) || (typeof navigator!=='undefined' && navigator.onLine===false)){ var n=new Error('Ingen forbindelse til nettet'); n.net=true; return n; }
    if(/unauthorized-domain/i.test(t)) return new Error('Domænet er ikke godkendt i Firebase (Authentication → Settings → Authorized domains)');
    return e instanceof Error ? e : new Error(t); }
  function mig(){ var u=app.auth.currentUser; if(!u) throw new Error('Ikke logget ind'); return u; }
  function mail(u){ return String(u.email||'').toLowerCase(); }
  function laerer(u){ var F=app.F; return F.getDoc(F.doc(app.db,'laerere',mail(u))).then(function(d){ return d.exists(); },function(){ return false; }); }
  /* holdkoder: læreren opretter et hold (fx «K1-7QX4»), og eleven skriver koden i «Mit forløb».
     Reglerne tillader kun koder, der findes i «hold». Uden de nye regler (firestore.rules) kan koden ikke slås op,
     og så gemmes den, som eleven har skrevet den (som før). */
  var HOLDKODE=/^[A-Z0-9]{1,6}-[A-Z0-9]{4}$/, holdSet={};
  function normKode(k){ return String(k||'').trim().toUpperCase().replace(/\s+/g,''); }
  function slaaOp(k){ var F=app.F; k=normKode(k);
    if(!HOLDKODE.test(k)) return Promise.resolve({kode:k, findes:false, gyldig:false});
    if(holdSet[k]) return Promise.resolve(holdSet[k]);
    return F.getDoc(F.doc(app.db,'hold',k)).then(function(d){ var r={kode:k, gyldig:true, findes:d.exists(), navn:d.exists()?(d.data().navn||''):''}; if(r.findes) holdSet[k]=r; return r; },
      function(e){ if(/permission/i.test(String(e&&(e.code||e.message)))) return {kode:k, gyldig:true, findes:null, ukendt:true}; throw e; }); }
  function tilfaeldig(){ var A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789', t=''; var b=new Uint8Array(4); (window.crypto||{getRandomValues:function(x){ for(var i=0;i<x.length;i++) x[i]=Math.random()*256; return x; }}).getRandomValues(b);
    for(var i=0;i<4;i++) t+=A[b[i]%A.length]; return t; }
  function forled(navn){ var f=String(navn||'').toUpperCase().replace(/Æ/g,'AE').replace(/Ø/g,'OE').replace(/Å/g,'AA').replace(/[^A-Z0-9]/g,'').slice(0,6); return f||'HOLD'; }
  function tid(t){ try{ return t && t.toDate ? t.toDate().toISOString() : (t||''); }catch(e){ return ''; } }

  window.DJHKontoBackend={
    navn:'firebase',
    naer:function(){ return sdk.then(function(){ return app.klar; }).then(function(){ var u=app.auth.currentUser;
      return u ? {id:u.uid, email:mail(u), navn:u.displayName||''} : null; }).catch(function(e){ throw fejl(e); }); },
    hent:function(){ return sdk.then(function(){ var u=mig(), F=app.F;
      return Promise.all([F.getDoc(F.doc(app.db,'forloeb',u.uid)), laerer(u)]).then(function(r){ var d=r[0].exists()?r[0].data():{};
        return {data:d.data||{}, navn:d.navn||'', hold:d.hold||'', laerer:r[1], email:mail(u)}; }); }).catch(function(e){ throw fejl(e); }); },
    gem:function(krop){ return sdk.then(function(){ var u=mig(), F=app.F, ref=F.doc(app.db,'forloeb',u.uid);
      return F.getDoc(ref).then(function(gl){ var g=gl.exists()?gl.data():{};
        var data=window.DJHKonto.flet(g.data||{}, krop.data||{});
        var hold=normKode(krop.hold||g.hold||'').slice(0,40);
        /* en ukendt holdkode gemmes ikke (reglerne ville afvise hele forløbet); kan koden ikke slås op (gamle regler), gemmes den som skrevet */
        return (hold ? slaaOp(hold).then(function(r){ return r.findes===false ? '' : hold; },function(){ return hold; }) : Promise.resolve('')).then(function(hold){
          var ny={anlaeg:ANLAEG, email:mail(u), navn:String(krop.navn||g.navn||'').slice(0,80), hold:hold, data:data, opdateret:F.serverTimestamp()};
          return F.setDoc(ref,ny).then(function(){ return {data:data, hold:hold}; }); }); }); }).catch(function(e){ throw fejl(e); }); },
    slet:function(){ return sdk.then(function(){ var u=mig(); return app.F.deleteDoc(app.F.doc(app.db,'forloeb',u.uid)); }).catch(function(e){ throw fejl(e); }); },
    login:function(){ return sdk.then(function(){ var A=app.A, p=new A.OAuthProvider('microsoft.com');
      p.setCustomParameters({prompt:'select_account', tenant:TENANT});
      return A.signInWithPopup(app.auth,p); }).catch(function(e){ throw fejl(e); }); },
    logud:function(){ return sdk.then(function(){ return app.A.signOut(app.auth); }); },
    secretUdloeber:CFG.secretUdloeber||'',
    tjekHold:function(k){ return sdk.then(function(){ return app.klar; }).then(function(){ if(!app.auth.currentUser){ var e=new Error('Ikke logget ind'); e.status=401; throw e; } return slaaOp(k); }).catch(function(e){ throw e.status?e:fejl(e); }); },
    holdListe:function(){ return sdk.then(function(){ var F=app.F; mig();
      return F.getDocs(F.query(F.collection(app.db,'hold'),F.where('anlaeg','==',ANLAEG))).then(function(r){
        return r.docs.map(function(d){ var x=d.data(); return {kode:d.id, navn:x.navn||'', laerer:x.laerer||'', oprettet:tid(x.oprettet)}; }); }); }).catch(function(e){ throw fejl(e); }); },
    opretHold:function(navn){ return sdk.then(function(){ var u=mig(), F=app.F; navn=String(navn||'').trim().slice(0,40); if(!navn) throw new Error('Skriv holdets navn');
      var kode=forled(navn)+'-'+tilfaeldig();
      return F.setDoc(F.doc(app.db,'hold',kode),{navn:navn, laerer:mail(u), anlaeg:ANLAEG, oprettet:F.serverTimestamp()}).then(function(){ return {kode:kode, navn:navn}; }); }).catch(function(e){ throw fejl(e); }); },
    sletHold:function(kode){ return sdk.then(function(){ mig(); return app.F.deleteDoc(app.F.doc(app.db,'hold',normKode(kode))); }).catch(function(e){ throw fejl(e); }); },
    hold:function(){ return sdk.then(function(){ return app.klar; }).then(function(){ var u=app.auth.currentUser, F=app.F;
      if(!u){ var e=new Error('Ikke logget ind'); e.status=401; throw e; }
      return Promise.all([F.getDocs(F.query(F.collection(app.db,'forloeb'),F.where('anlaeg','==',ANLAEG))),
                          F.getDocs(F.collection(app.db,'laerere')).catch(function(){ return {docs:[]}; })]).then(function(r){
        var lae={}; r[1].docs.forEach(function(d){ lae[d.id]=1; });
        var elever=r[0].docs.map(function(d){ var x=d.data(), dd=x.data||{};
          return {navn:x.navn||'', email:x.email||'', hold:x.hold||'', opdateret:tid(x.opdateret), missioner:dd.missioner||{}, opgaveTrin:dd.opgaveTrin||{}, quiz:dd.quiz||{}, spm:dd.spm||{}}; })
          .filter(function(e){ return !lae[e.email]; });   /* lærernes egne forløb tæller ikke som elever */
        return {anlaeg:ANLAEG, elever:elever}; }); }).catch(function(e){ throw fejl(e); }); }
  };
})();
