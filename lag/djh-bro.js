/* DJH 360 – broen til 3DVista.
   ALLE kald til 3DVistas JavaScript ligger her. Resten af laget (kort, rørdiagram, opgaver, login)
   bruger kun window.DJHBro. Kommer der en ny 3DVista-version, er det kun denne fil, der skal rettes.
   byg_test.py kopierer filen til tur/djh-bro.js og indlæser den før de andre scripts.

   DJHBro.sted()          -> {pano, yaw, pitch, hfov, panorama:true/false} eller null (turen ikke klar)
   DJHBro.gaa(pano,yaw,pitch) går til et panorama (yaw/pitch kan udelades)
   DJHBro.gaaHash(h)      går til en 3DVista-adresse (#media-name=…&yaw=…)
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
  function gaa(pano,yaw,pitch){ gaaHash(hash({pano:pano, yaw:yaw, pitch:yaw!=null ? (pitch||0) : null})); }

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

  window.DJHBro={version:'1 (3DVista 2025, testtur)', sted:sted, gaa:gaa, gaaHash:gaaHash, hash:hash, billede:billede, vindueAabent:vindueAabent};
})();
