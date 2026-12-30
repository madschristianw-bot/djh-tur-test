/* DJH 360 – AI-mærket på siderne (AI-forordningens artikel 50: klart og synligt fra første øjekast).
   Teksterne står i links/ai-maerke.csv. ai_maerke.py sætter scriptet ind på hver side med sidens egen række i data-ai.
   Kompressoren i 3D og dens lærervejledning har deres eget mærke og bruger ikke denne fil. */
(function(){
  "use strict";
  var s=document.currentScript, d; try{ d=JSON.parse(s.getAttribute('data-ai')); }catch(e){ return; }
  if(/[?&](mini|plan)=1/.test(location.search)) return;            /* det lille kort i turen: turen har selv mærket */
  var rod=s.getAttribute('src').replace(/ai-maerke\.js.*$/,'');
  function el(t,k,x){ var e=document.createElement(t); if(k) e.className=k; if(x!=null) e.textContent=x; return e; }
  var c=el('style'); c.textContent=
    '.djhai{all:unset;box-sizing:border-box;display:inline-block;position:relative;vertical-align:middle;margin:0 0 0 8px;padding:4px 7px;border:1.5px solid currentColor;border-radius:4px;font:700 11.5px/1.1 "Segoe UI",system-ui,sans-serif;letter-spacing:.3px;text-transform:none;color:inherit;white-space:nowrap;cursor:pointer}'+
    '.djhai::after{content:"";position:absolute;inset:-10px -5px} .djhai:hover{background:#8aa4bd40} .djhai:focus-visible,.djhaib :focus-visible{outline:3px solid #E58A00;outline-offset:2px}'+
    '.djhai.fri{position:fixed;right:12px;bottom:12px;z-index:38;margin:0;padding:8px 11px;background:#14202BE6;color:#fff;border-color:#9fc3e6} .djhVindue .djhai.fri{display:none} @media (max-width:640px){ .djhai.fri{bottom:58px} }'+
    /* i 360-turen: over kortet nederst til venstre, for opgavepanelet fylder højre side */
    '@media (min-width:641px){ #djhPlan ~ .djhai.fri{right:auto;left:12px;bottom:272px;transition:bottom .25s ease} #djhPlan.skjult ~ .djhai.fri{bottom:58px} } @media (min-width:1700px){ #djhPlan:not(.skjult) ~ .djhai.fri{bottom:342px} }'+
    '.djhaib{box-sizing:border-box;width:min(460px,calc(100vw - 24px));max-height:calc(100vh - 24px);overflow:auto;border:0;border-radius:12px;padding:18px 20px 20px;background:#fff;color:#14202B;font:15px/1.5 "Segoe UI",system-ui,sans-serif;text-align:left;box-shadow:0 12px 50px #0006} .djhaib::backdrop{background:#0b151d99}'+
    '.djhaib h2{all:unset;display:block;font-size:19px;font-weight:700;margin-bottom:4px} .djhaib dl{margin:0} .djhaib dt{font-weight:600;font-size:14px;margin:10px 0 0;padding:0} .djhaib dd{margin:0;padding:0} .djhaib p{margin:14px 0 0;font-size:15px;color:inherit}'+
    '.djhaib .tj{padding:9px 12px;border:1px solid #F2B233;border-radius:8px;background:#fdf6e3} .djhaib a{color:#215E99} .djhaib button{all:unset;box-sizing:border-box;display:block;width:100%;margin-top:16px;padding:11px;border-radius:8px;background:#215E99;color:#fff;font-weight:600;text-align:center;cursor:pointer} .djhaib button:hover{background:#1b4e80}'+
    '@media print{ .djhai.kunside{display:none} }';
  document.head.appendChild(c);

  var boks=null;
  function byg(){
    boks=el('dialog','djhaib'); boks.setAttribute('aria-labelledby','djhaiT');
    var h=el('h2','','Hvad er lavet med AI?'); h.id='djhaiT'; boks.appendChild(h);
    var l=el('dl'); [['Lavet med AI',d.ai],['Fra virkeligheden',d.fra],['Husk',d.husk],['AI-værktøjet','Claude. En underviser på DJH har styret arbejdet.'],
      ['Mens du bruger siden','Der kører ingen AI.'+(document.querySelector('.djh-lyt,.laes,#djhPlan')?' Oplæsningen er en computerstemme.':'')]].forEach(function(q){ if(q[1]){ l.appendChild(el('dt','',q[0])); l.appendChild(el('dd','',q[1])); } });
    boks.appendChild(l);
    if(d.tjek){ var t=el('p','tj'); t.appendChild(el('b','','Tjek AI’en: ')); t.appendChild(document.createTextNode(d.tjek)); boks.appendChild(t); }
    if(d.oev){ var p=el('p'), a=el('a','','Øv dig på kompressoren: Find seks steder, hvor modellen er skønnet'); a.href=rod+'3D/kompressor-3d.html#type=6CTEU-50LK&emne=ai'; p.appendChild(a); boks.appendChild(p); }
    if(d.tjek) boks.appendChild(el('p','','Er siden og anlægget uenige, så har anlægget ret. Sig det til din lærer.'));
    var k=el('button','','Luk'); k.type='button'; k.onclick=function(){ boks.close(); }; boks.appendChild(k);
    boks.addEventListener('click',function(e){ e.stopPropagation(); if(e.target===boks) boks.close(); });      /* tryk uden for boksen */
    ['keydown','keyup','pointerdown','mousedown'].forEach(function(n){ boks.addEventListener(n,function(e){ e.stopPropagation(); }); });      /* spillet og turen lytter på tasterne */
    document.body.appendChild(boks); }
  function maerke(){ var b=el('button','djhai'+(d.maerke==='Kun siden er AI'?' kunside':''),d.maerke); b.type='button'; b.setAttribute('aria-haspopup','dialog'); b.title='Se, hvad der er lavet med AI';
    b.addEventListener('click',function(e){ e.preventDefault(); e.stopPropagation(); if(!boks) byg(); boks.showModal(); boks.scrollTop=0; }); return b; }
  function ind(par,foer){ par.insertBefore(document.createTextNode(' '),foer); par.insertBefore(maerke(),foer); par.insertBefore(document.createTextNode(' '),foer); }

  var oej=document.querySelector('header .eyebrow'), h=document.querySelector('header h1')||document.querySelector('main > h1'), fod=document.getElementById('fod'), start=document.querySelector('#start h1,#start h2');
  if(oej) ind(oej,null);
  else if(h){ var sp=null; [].some.call(h.children,function(q){ if(q.tagName==='SPAN'){ sp=q; return true; } }); ind(h,sp); }
  else if(fod){ if(start) ind(start,null); ind(fod,null); }
  else { var f=maerke(); f.classList.add('fri'); document.body.appendChild(f); }
})();
