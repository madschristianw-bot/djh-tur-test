/* DJH 360 – broen til 3DVista.
   ALLE kald til 3DVistas JavaScript ligger her. Resten af laget (kort, rørdiagram, opgaver, login)
   bruger kun window.DJHBro. Kommer der en ny 3DVista-version, er det kun denne fil, der skal rettes.
   byg_test.py kopierer filen til tur/djh-bro.js og indlæser den før de andre scripts.

   DJHBro.sted()          -> {pano, yaw, pitch, hfov, panorama:true/false} eller null (turen ikke klar)
   DJHBro.gaa(pano,yaw,pitch) går til et panorama (yaw/pitch kan udelades)
   DJHBro.gaaHash(h)      går til en 3DVista-adresse (#media-name=…&yaw=…); kameraet sættes til yaw/pitch
   DJHBro.hash(sted)      laver adressen til et sted (bruges til «Del dette sted»)
   DJHBro.billede()       rektanglet, som 360-billedet tegnes i
   DJHBro.vindueAabent()  true, når turen viser et vindue (2D-model, info …) oven på billedet
   DJHBro.version         hvilken udgave af broen */
(function(){
  "use strict";
  function rod(){ try{ return window.tour && window.tour._getRootPlayer ? window.tour._getRootPlayer() : null; }catch(e){ return null; } }

  function sted(){
    var f=rod(); if(!f) return null;
    try{
      var v=f.getMainViewer(), md=f.getActiveMediaWithViewer(v), pl=f.getActivePlayerWithViewer(v);
      if(!md) return null;
      var d=md.get('data'), pano=d && d.label ? d.label : null, erPano=!!pl && pl.get('class')==='PanoramaPlayer';
      return {pano:pano, panorama:erPano,
              yaw:erPano ? (+pl.get('yaw')||0) : null, pitch:erPano ? (+pl.get('pitch')||0) : null, hfov:erPano ? (+pl.get('hfov')||90) : null};
    }catch(e){ return null; }
  }

  /* 3DVista skifter sted, når adressen (#media-name=…) ændres; n gør hver adresse ny, så samme sted kan vælges igen */
  function gaaHash(h){ location.hash=String(h||'').replace(/^#/,'')+'&n='+Date.now(); }
  function hash(s){
    if(!s || !s.pano) return '';
    return '#media-name='+encodeURIComponent(s.pano)+(s.yaw!=null ? '&yaw='+(+s.yaw).toFixed(1)+'&pitch='+(+(s.pitch||0)).toFixed(1) : '');
  }
  /* 3DVista drejer ikke altid kameraet, når adressen skifter (kun ved indlæsning, og animationen kan gå i stå).
     Derfor venter broen, til det nye panorama er aktivt, og sætter selv yaw/pitch på kameraet. */
  var vent=null;
  function saetKamera(pano,yaw,pitch,maks){
    clearInterval(vent); if(yaw==null) return; var t0=Date.now();
    vent=setInterval(function(){
      var f=rod(); if(Date.now()-t0>(maks||8000)){ clearInterval(vent); return; } if(!f) return;
      try{
        var v=f.getMainViewer(), md=f.getActiveMediaWithViewer(v), pl=f.getActivePlayerWithViewer(v);
        if(!md || !pl || pl.get('class')!=='PanoramaPlayer' || !md.get('data') || md.get('data').label!==pano) return;
        clearInterval(vent);
        setTimeout(function(){ try{ pl.set('yaw',+yaw); pl.set('pitch',+(pitch||0)); }catch(e){} },150);
      }catch(e){}
    },100);
  }
  function gaa(pano,yaw,pitch){ gaaHash(hash({pano:pano, yaw:yaw, pitch:yaw!=null ? (pitch||0) : null})); saetKamera(pano,yaw,pitch); }
  /* adresser fra tabellerne (#media-name=…&yaw=…&pitch=…) får samme behandling */
  function gaaAdresse(h){
    h=String(h||''); var q=function(k){ var m=h.match(new RegExp('[#&]'+k+'=([^&]*)')); return m ? decodeURIComponent(m[1]) : null; };
    var pano=q('media-name'), yaw=q('yaw');
    gaaHash(h); if(pano && yaw!=null) saetKamera(pano,parseFloat(yaw),parseFloat(q('pitch')||'0'));
  }

  /* 360-billedets lærred: det største canvas i 3DVistas #viewer (gemmes et sekund ad gangen) */
  var LR=null, LRt=0;
  function billede(){
    var nu=Date.now(); if(LR && nu-LRt<1000) return LR; LRt=nu;
    var bedst=null, A=0;
    Array.prototype.forEach.call(document.querySelectorAll('#viewer canvas'),function(c){ var r=c.getBoundingClientRect(); if(r.width*r.height>A){ A=r.width*r.height; bedst=r; } });
    return LR=bedst||document.body.getBoundingClientRect();
  }

  /* et 3DVista-vindue (popup med webside) er åbent, hvis en synlig iframe i #viewer fylder noget */
  function vindueAabent(){
    var aaben=false;
    Array.prototype.forEach.call(document.querySelectorAll('#viewer iframe'),function(fr){
      var r=fr.getBoundingClientRect(); if(r.width<=60 || r.height<=60 || getComputedStyle(fr).visibility==='hidden') return;
      for(var el=fr; el && el!==document.body; el=el.parentElement){ var cs=getComputedStyle(el); if(cs.display==='none' || cs.opacity==='0') return; }
      aaben=true; });
    return aaben;
  }

  /* åbnes turen med en adresse (QR-kode, delt link), sættes kameraet også, når turen er indlæst */
  if(/media-name=/.test(location.hash) && /[#&]yaw=/.test(location.hash)){
    var h0=location.hash, q0=function(k){ var m=h0.match(new RegExp('[#&]'+k+'=([^&]*)')); return m ? decodeURIComponent(m[1]) : null; };
    saetKamera(q0('media-name'), parseFloat(q0('yaw')), parseFloat(q0('pitch')||'0'), 30000);
  }

  window.DJHBro={version:'2 (3DVista 2025, testtur)', sted:sted, gaa:gaa, gaaHash:gaaAdresse, hash:hash, billede:billede, vindueAabent:vindueAabent};
})();
