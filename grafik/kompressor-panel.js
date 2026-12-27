/* Forslag til nyt kontrolpanel. Virker KUN med ?panel=1, 2 eller 3 i adressen; uden den er siden uændret.
   1 = faner · 2 = emner med spørgsmål · 3 = stor model med værktøjslinje.
   Panelet laver ingen nye funktioner: de samme knapper, skydere og tekster flyttes og grupperes, så id'er og klik virker som før. */
(function(){
"use strict";
var Q=new URLSearchParams(location.search), BUD=+Q.get('panel'); if(!(BUD>=1&&BUD<=3)) return;
var $=function(id){ return document.getElementById(id); }, H=document.documentElement, D=window.DJH3D, L=window.DJHLAER;
var aside=document.querySelector('aside'), scene=$('scene'), rum=document.querySelector('.rum');
if(!aside||!scene||!D) return;
H.classList.add('pn','p'+BUD);
function el(t,k,h){ var e=document.createElement(t); if(k) e.className=k; if(h!=null) e.innerHTML=h; return e; }
function knap(k,h,f){ var b=el('button',k,h); b.type='button'; b.onclick=f; return b; }
function paa(id){ var b=$(id); return !!b&&b.getAttribute('aria-pressed')==='true'; }
function saetPaa(id,til){ if($(id)&&paa(id)!==til) $(id).click(); }
function skyd(id,v){ var e=$(id); e.value=v; e.dispatchEvent(new Event('input')); }
function seks(){ var k=D.komp(); return !!k&&k.userData.T.cyl===6; }
function iOpgave(){ return !!L&&/^(fejl|beregn|forudsig)$/.test(L.laer.mode); }

var IK={
 ind:'<path d="M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6z"/><circle cx="12" cy="12" r="2.6"/>',
 gas:'<path d="M3 8h11a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h7a2.5 2.5 0 1 1-2.5 2.5"/>',
 crii:'<path d="M4 17a8.5 8.5 0 1 1 16 0"/><path d="M12 15l4-5"/><circle cx="12" cy="15" r="1.4"/>',
 olie:'<path d="M12 3s6.5 7 6.5 11.3A6.5 6.5 0 0 1 5.500 14.300C5.500 10 12 3 12 3z"/>',
 koel:'<path d="M12 3v18M4.200 7.500l15.600 9M19.800 7.500l-15.600 9"/><path d="M9.500 4.500L12 7l2.500-2.500M9.500 19.500L12 17l2.500 2.500"/>',
 motor:'<circle cx="12" cy="12" r="8.500"/><path d="M13 6.500l-4 6h5.500l-3.500 5"/>',
 klem:'<path d="M12 12V4M12 12l-7 5M12 12l7 5"/><circle cx="12" cy="12" r="1.600"/><circle cx="12" cy="4" r="1.300"/><circle cx="5" cy="17" r="1.300"/><circle cx="19" cy="17" r="1.300"/>',
 laer:'<path d="M14.500 5.500a4 4 0 0 0-5.200 5.200L4 16v4h4l5.300-5.300a4 4 0 0 0 5.200-5.200l-2.700 2.700-2.500-.700-.700-2.500z"/>',
 data:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5.500M12 7.500v.1"/>'};
function ikon(n){ return '<svg viewBox="0 0 24 24" aria-hidden="true">'+IK[n]+'</svg>'; }

/* emnerne: kort navn (faner), spørgsmål (bud 2), én linje om hvad man får, og en kort forklaring på almindeligt dansk */
var EMNER={
 ind:{navn:'Se ind',sp:'Hvordan ser den ud indeni?',om:'Skær den op, skil den ad, brug røntgen',
  kort:'Træk i «Snit» for at skære huset væk. Tryk på en del på modellen for at få den forklaret.'},
 gas:{navn:'Gassen',sp:'Hvad sker der med gassen?',om:'Følg kølemidlet fra sug til tryk',
  kort:'Gassen suges ind ved lavt tryk, presses sammen af stemplerne og sendes ud ved højt tryk.'},
 crii:{navn:'Kapacitet',sp:'Hvordan skruer den ned?',om:'Kobl cylindre fra med CRII',
  kort:function(){ return seks()?'Når der er brug for mindre køling, kan en eller to af de tre cylinderbanker kobles fra, mens motoren kører videre.':''; }},
 olie:{navn:'Olien',sp:'Hvordan bliver den smurt?',om:'Oliestand, tryk og to typiske fejl',
  kort:function(){ return seks()?'Pumpen for enden af akslen suger olie op fra bunden og trykker den ud til lejerne.':'En skive på akslen slynger olien op, så den når ud til lejerne.'; }},
 koel:{navn:'Køling',sp:'Hvordan bliver motoren kølet?',om:'Den kolde sugegas løber gennem motoren',
  kort:'Den kolde sugegas løber gennem motoren, før den når cylindrene. Det er gassen, der køler motoren.'},
 motor:{navn:'Elmotor',sp:'Hvad driver den?',om:'Elmotoren og drejefeltet',
  kort:'Elmotoren sidder inde i kompressoren på samme aksel som stemplerne. Drejefeltet trækker rotoren med rundt.'},
 klem:{navn:'Klemkasse',sp:'Hvordan er den koblet?',om:'Åbn klemkassen og se stjernekoblingen',
  kort:'Motoren er koblet i stjerne ved 400 V. Åbn klemkassen, og find lasken, der samler de tre viklinger.'},
 laer:{navn:'Opgaver',sp:'Kan du finde fejlen?',om:'Fejlfinding, beregning og logbog',
  kort:function(){ return iOpgave()||(L&&L.laer.mode==='log')?'':'Vælg en opgave. I «Fejlfinding» ringer en butik, og du skal finde fejlen med de værktøjer, en tekniker har med.'; }},
 data:{navn:'Data',sp:'Hvad står der i databladet?',om:'Mål, vægt, stutse og slagvolumen',kort:''}};
var GRUPPER=[['ind','Se ind',['ind']],['gas','Gassen',['gas','crii']],['olie','Olien',['olie']],['motor','Motoren',['koel','motor','klem']],['laer','Opgaver',['laer']],['data','Data',['data']]];

/* ── byg emnerne af de knapper og tekster, der allerede findes ── */
var ind=el('div','pind'), boks={}, tm=Object.create(null); aside.appendChild(ind);   /* skal ligge i siden hele tiden, ellers finder getElementById ikke delene */
Object.keys(EMNER).forEach(function(k){ var e=boks[k]=el('section','emne'); e.dataset.e=k; e.hidden=true; e.setAttribute('aria-label',EMNER[k].navn);
  e.appendChild(el('h2','eh',ikon(k)+'<span>'+EMNER[k].sp+'</span>')); var p=el('p','ekort'); p.dataset.kort=k; e.appendChild(p); ind.appendChild(e); });
function gruppe(titel,noder){ var g=el('div','egr ctrl'); if(titel) g.appendChild(el('h3','egh',titel)); var rk=el('div','rk');
  noder.forEach(function(n){ if(n) rk.appendChild(n); }); g.appendChild(rk); return g; }
function fold(titel,noder){ var d=el('details','efold'), s=el('summary',null,titel); d.appendChild(s); noder.forEach(function(n){ if(n) d.appendChild(n); }); return d; }
function skyder(id,navn){ var g=el('div','eskyd ctrl'), l=document.querySelector('label[for="'+id+'"]'); l.textContent=navn; g.appendChild(l); g.appendChild($(id)); return g; }
function omdoeb(id,t){ if($(id)) $(id).textContent=t; }

var gamleSe=$('snit').closest('.panel'), gamleDel=$('del'), dataP=$('data').closest('.panel');
/* den faste bjælke: det, man altid skal kunne nå */
var bar=el('div','pbar ctrl'); bar.setAttribute('role','group'); bar.setAttribute('aria-label','Altid ved hånden'); aside.appendChild(bar);
bar.appendChild($('play')); bar.appendChild(skyder('snit','Snit')); bar.appendChild($('nulstil'));

(function(){ var e=boks.ind;
  e.appendChild(skyder('spr','Skil delene ad'));
  e.appendChild(gruppe('Se på en anden måde',[$('stempelBtn'),$('rontBtn')]));
  e.appendChild(gruppe('Skriv på modellen',[$('navnBtn'),$('maalBtn'),$('tilslBtn')]));
  e.appendChild(gruppe('Teknikerens værktøj',[$('termoBtn'),$('manoBtn'),$('lydBtn')])); })();
(function(){ var e=boks.gas; e.appendChild(gruppe('',[$('pakkeBtn'),$('folgBtn'),$('gasBtn')])); e.appendChild($('pakkeBox'));
  var b=el('div','eboks ctrl'); b.appendChild($('takt')); b.appendChild($('maaler')); e.appendChild(b); e.appendChild($('gasForkl')); e.appendChild(skyder('fart','Hastighed'));
  e.appendChild(fold('Hvorfor fylder trykgassen mindre?',[$('taethed')])); })();
/* de store paneler flyttes hele, så opgavernes «skjul svaret» stadig virker. Knapperne deles i «vis» og «prøv en fejl», lange tekster foldes */
function del1(p,fejl){ var rk=p.querySelector('.rk'), g=el('div','rk efejl'); g.appendChild(el('span','efl','Prøv en fejl:')); fejl.forEach(function(id){ g.appendChild($(id)); }); rk.parentNode.insertBefore(g,rk.nextSibling); }
omdoeb('olieFejlBtn','For lidt olie'); omdoeb('olieKoldBtn','Kold olie ved start'); omdoeb('olieFyldBtn','Normal drift'); del1($('oliePanel'),['olieFejlBtn','olieKoldBtn','olieFyldBtn']);
omdoeb('koelLavBtn','For lav overhedning'); omdoeb('koelHojBtn','For høj overhedning'); omdoeb('koelNormBtn','Normal drift'); del1($('koelPanel'),['koelLavBtn','koelHojBtn','koelNormBtn']);
(function(){ var p=$('oliePanel'), k=p.querySelector(':scope > p.kilde'); p.appendChild(fold('Krav og eftersyn',[$('olieData')])); p.appendChild(k);
  p=$('koelPanel'); p.appendChild(fold('Kilder',[p.querySelector(':scope > p.kilde')]));
  p=$('motorPanel'); p.appendChild(fold('Data om motoren',[$('motorData'),$('motorTekst')]));
  p=$('criiPanel'); $('criiFindes').appendChild(fold('Sådan virker CRII',[$('criiFindes').querySelector(':scope > p.kilde')])); })();
boks.crii.appendChild($('criiPanel')); boks.olie.appendChild($('oliePanel')); boks.koel.appendChild($('koelPanel')); boks.motor.appendChild($('motorPanel')); boks.klem.appendChild($('klemPanel'));
boks.laer.appendChild($('laerPanel')); boks.data.appendChild(dataP);
/* «Udforsk» er her det samme som at afslutte opgaven, og vises kun, når der er en */
var udf=document.querySelector('[data-lmode="udforsk"]'); udf.textContent='Afslut opgaven';
(function(){ var p=$('lUdforsk'), a=p.querySelector('a'); if(a){ p.innerHTML=''; a.textContent='Lærervejledning'; p.appendChild(a); p.style.marginTop='14px'; } })();
if($('grafikBtn')) boks.data.appendChild(gruppe('Indstilling',[$('grafikBtn')]));
gamleSe.remove();

/* lange tekster vises med de første linjer og «Læs mere» */
function klip(n){ var u=el('div','eklip'), b=knap('emere','Læs mere',function(){ saet(!u.classList.contains('aaben')); });
  function saet(a){ u.classList.toggle('aaben',a); b.textContent=a?'Vis mindre':'Læs mere'; b.setAttribute('aria-expanded',String(a)); }
  n.parentNode.insertBefore(u,n); u.appendChild(n); u.parentNode.insertBefore(b,u.nextSibling);
  function maal(){ if(u.offsetParent) b.hidden=!u.classList.contains('aaben')&&n.scrollHeight<=u.clientHeight+4; }
  new MutationObserver(function(){ requestAnimationFrame(maal); }).observe(n,{childList:true,subtree:true,characterData:true});
  tm[n.id||'del']={maal:maal,saet:saet}; return u; }
['olieStatus','koelTekst','kobTekst'].forEach(function(id){ klip($(id)); });
['olieFejlBtn','olieKoldBtn'].forEach(function(id){ $(id).addEventListener('click',function(){ tm.olieStatus.saet(true); }); });
['koelLavBtn','koelHojBtn'].forEach(function(id){ $(id).addEventListener('click',function(){ tm.koelTekst.saet(true); }); });

/* ── forklaringen af en del vises oven på modellen, hvor man trykkede ── */
var kort=el('div','delkort'); kort.hidden=true; kort.setAttribute('role','status'); gamleDel.className=''; kort.appendChild(gamleDel); klip(gamleDel);
kort.appendChild(knap('dluk','×',function(){ kort.hidden=true; })); kort.lastChild.setAttribute('aria-label','Luk forklaringen'); scene.appendChild(kort);
new MutationObserver(function(){ kort.hidden=false; tm.del.saet(false); requestAnimationFrame(tm.del.maal); }).observe(gamleDel,{childList:true});
scene.querySelector('.hint').textContent='Træk for at dreje · tryk på en del for forklaring';

/* ── navigation ── */
var nav=el('nav','pnav'), under=el('div','punder'), nu=null, fejlTrykket={}, tilbage=null;
nav.setAttribute('aria-label','Emner');
['olieFejlBtn','olieKoldBtn'].forEach(function(id){ $(id).addEventListener('click',function(){ fejlTrykket.olie=1; }); });
['koelLavBtn','koelHojBtn'].forEach(function(id){ $(id).addEventListener('click',function(){ fejlTrykket.koel=1; }); });
$('olieFyldBtn').addEventListener('click',function(){ fejlTrykket.olie=0; }); $('koelNormBtn').addEventListener('click',function(){ fejlTrykket.koel=0; });

/* rydder op efter det emne, man forlader, så modellen altid passer til det, der står i panelet. Aldrig midt i en opgave */
function ryd(){ if(iOpgave()) return; if(fejlTrykket.olie) $('olieFyldBtn').click(); if(fejlTrykket.koel) $('koelNormBtn').click();
  saetPaa('koelBtn',false); saetPaa('feltBtn',false); saetPaa('klemBtn',false); if(+$('kap').value<100&&!$('criiFindes').hidden) skyd('kap',100); }
/* bud 2: modellen stiller sig selv, så den viser emnet */
var VIS={ind:function(){ $('nulstil').click(); skyd('snit',50); },gas:function(){ if(seks()&&$('stempelBtn')) $('stempelBtn').click(); else { $('nulstil').click(); skyd('snit',50); } saetPaa('gasBtn',true); },
  crii:function(){ if(!$('criiFindes').hidden) $('criiBtn').click(); },olie:function(){ $('olieBtn').click(); },koel:function(){ saetPaa('koelBtn',true); },
  motor:function(){ $('motorBtn').click(); },klem:function(){ $('nulstil').click(); saetPaa('klemBtn',true); },laer:function(){ $('nulstil').click(); },data:function(){ $('nulstil').click(); }};
function laast(k){ var p={crii:'criiPanel',olie:'oliePanel',koel:'koelPanel',motor:'motorPanel',klem:'klemPanel'}[k]; return !!p&&$(p).hidden; }
function tekster(){ Object.keys(EMNER).forEach(function(k){ var p=boks[k].querySelector('.ekort'), t=EMNER[k].kort; t=typeof t==='function'?t():t;
    if(laast(k)) t='Skjult, mens du løser en opgave, så svaret ikke bliver afsløret.'; p.hidden=!t; if(p.textContent!==t) p.textContent=t; }); }
function gruppeAf(k){ return GRUPPER.filter(function(g){ return g[2].indexOf(k)>=0; })[0]; }
function maalAlle(){ Object.keys(tm).forEach(function(k){ tm[k].maal(); }); }
function nyStr(){ window.dispatchEvent(new Event('resize')); }

function vis(k,stil){ var skift=k!==nu; if(skift&&nu!==null) ryd(); nu=k;
  Object.keys(boks).forEach(function(x){ boks[x].hidden=x!==k; }); tekster();
  H.classList.toggle('phjem',k===null); ind.scrollTop=0;
  if(BUD===2){ fliser.hidden=k!==null; tilb.hidden=k===null; }
  else { var g=k&&gruppeAf(k); [].forEach.call(nav.children,function(b){ b.setAttribute('aria-pressed',String(!!g&&b.dataset.g===g[0])); });
    under.innerHTML=''; under.hidden=!g||g[2].length<2; if(g&&g[2].length>1) g[2].forEach(function(x){ var b=knap('',EMNER[x].navn,function(){ vis(x,true); }); b.setAttribute('aria-pressed',String(x===k)); under.appendChild(b); }); }
  if(BUD===3){ H.classList.toggle('paaben',k!==null); nyStr(); }
  if(stil&&skift&&k&&!iOpgave()&&!laast(k)) VIS[k]();
  if(k===null&&stil&&!iOpgave()) $('nulstil').click();
  opgaveTegn(); requestAnimationFrame(maalAlle); if(stil) kort.hidden=true; }

var igang=knap('pigang','Opgave i gang · tilbage til opgaven',function(){ vis('laer'); });
function opgaveTegn(){ udf.hidden=!iOpgave()&&L.laer.mode!=='log'; igang.hidden=!iOpgave()||nu==='laer'; }
[].forEach.call(document.querySelectorAll('[data-lmode]'),function(b){ b.addEventListener('click',function(){ setTimeout(function(){ tekster(); opgaveTegn(); },0); }); });
document.querySelector('.typer').addEventListener('click',function(){ setTimeout(function(){ tekster(); maalAlle(); kort.hidden=true; },0); });

var fliser=el('div','pfliser'), tilb=el('div','ptilb');
if(BUD===2){
  fliser.appendChild(el('h2','pfh','Hvad vil du se?'));
  Object.keys(EMNER).forEach(function(k){ fliser.appendChild(knap('flise'+(k==='laer'?' opg':''),ikon(k)+'<span><b>'+EMNER[k].sp+'</b><small>'+EMNER[k].om+'</small></span>',function(){ vis(k,true); })); });
  tilb.appendChild(knap('','‹ Alle emner',function(){ vis(null,true); }));
  var raekke=Object.keys(EMNER); tilb.appendChild(knap('pnaeste','Næste ›',function(){ vis(raekke[(raekke.indexOf(nu)+1)%raekke.length],true); }));
} else GRUPPER.forEach(function(g){ var b=knap('',ikon(g[0])+'<span>'+g[1]+'</span>',function(){ if(BUD===3&&nu&&gruppeAf(nu)===g){ vis(null); return; } vis(g[2][0]); }); b.dataset.g=g[0]; nav.appendChild(b); });

while(aside.firstChild) aside.removeChild(aside.firstChild); aside.classList.add('pas');
if(BUD===1) [bar,nav,igang,under,ind].forEach(function(n){ aside.appendChild(n); });
if(BUD===2) [bar,tilb,igang,fliser,ind].forEach(function(n){ aside.appendChild(n); });
if(BUD===3){ [igang,under,ind].forEach(function(n){ aside.appendChild(n); }); aside.insertBefore(knap('pluk','×',function(){ vis(null); }),aside.firstChild); aside.firstChild.setAttribute('aria-label','Luk panelet');
  scene.appendChild(bar); rum.insertBefore(nav,scene); }

/* skift mellem buddene, så de er lette at sammenligne (kun i afprøvningen) */
var valg=el('div','pvalg','<span>Prøv:</span>');
[['1','Faner'],['2','Emner'],['3','Stor model'],['','Som nu']].forEach(function(v){ var q=new URLSearchParams(location.search); if(v[0]) q.set('panel',v[0]); else q.delete('panel'); q.delete('emne');
  var k=D.komp(), t=document.querySelector('.typer button[aria-pressed="true"]'); if(k&&t) q.set('type',t.firstChild.textContent);
  var a=el('a',null,(v[0]?v[0]+' · ':'')+v[1]); a.href='?'+q.toString(); if(+v[0]===BUD) a.setAttribute('aria-current','true'); valg.appendChild(a); });
var ty=document.querySelector('.typer'), prow=el('div','prow'); ty.parentNode.insertBefore(prow,ty); prow.appendChild(ty); prow.appendChild(valg);
var tb2=document.querySelector('header .tools a.back'); if(tb2) tb2.innerHTML='← 2D<span class="plang">-tegningen</span>';

var c=el('style'); c.textContent=[
'.pn [hidden]{display:none!important}',
'.pn .wrap{padding:0 10px 10px} .pn header{padding:6px 14px!important;margin:0 0 8px!important;min-height:44px} .pn header h1{font-size:19px!important} .pn header h1 span{font-size:12.5px}',
'.pn .djh-trykfarver{display:none} .pn header .tools a,.pn header .tools button{display:inline-flex;align-items:center;box-sizing:border-box;min-height:36px;padding:4px 12px!important;line-height:1.2;white-space:nowrap} .prow{display:flex;align-items:center;gap:10px;flex:none;margin:0 0 8px} .pn .typer{flex:1 1 auto;min-width:0;margin:0;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none} .pn .typer>button{padding:4px 12px;min-height:36px;white-space:nowrap;font-size:13.5px} .pn .typer small{display:none} .pn .typer>b{display:none}',
'.pvalg{display:flex;gap:4px;align-items:center;flex:none;font-size:13px;white-space:nowrap} .pvalg span{color:var(--ui-muted)} .pvalg a{padding:7px 10px;border-radius:6px;color:#8a1450;text-decoration:none;border:1px dashed #C8287A} .pvalg a[aria-current]{background:#C8287A;color:#fff;border-style:solid}',
'.pn .rum{grid-template-columns:minmax(0,1fr) 372px;gap:10px}',
'.pas{gap:0!important;background:var(--ui-panel);border:1px solid var(--ui-rule);border-radius:8px;overflow:hidden!important;display:flex;flex-direction:column}',
'.pind{flex:1 1 auto;min-height:0;overflow:auto;overscroll-behavior:contain} .emne{padding:14px 16px 18px}',
'.emne .panel{border:0;padding:0;background:none} .emne .panel>h3{display:none} .emne .lpanel{border:0} .emne[data-e=data] .panel>h3{display:block}',
'.eh{display:flex;align-items:center;gap:10px;margin:0 0 4px;font-size:19px;line-height:1.25} .pn svg{fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round} .eh svg{width:26px;height:26px;flex:none;color:var(--ui-accent)} .pn .skema svg{stroke:none;stroke-width:0}',
'.pn .skema .val{font-size:10.5px}',
'.ekort{margin:0 0 12px;font-size:15px;line-height:1.5;max-width:60ch}',
'.egr{margin-top:14px} .egh{margin:0 0 6px;font-size:13.5px;font-weight:600;color:var(--ui-muted)} .egr .rk{margin-top:0}',
'.pn .ctrl button{min-height:44px;border-radius:8px} .pn .ctrl label{margin:0 0 2px;font-size:14px}',
'.eskyd{margin-top:14px} .eskyd input{height:28px} .eboks{background:#f4f7fa;border-radius:8px;padding:10px 12px;margin-top:12px} .eboks .takt{margin:0;min-height:3em} .emne>.gas{margin-top:12px}',
'.efejl{align-items:center} .efl{font-size:13.5px;color:var(--ui-muted);flex:1 0 100%;font-weight:600;margin-top:4px}',
'.efold{margin-top:14px;border-top:1px solid var(--ui-rule)} .efold+.efold{margin-top:0} .efold summary{cursor:pointer;padding:12px 0;font-weight:600;font-size:14.5px;color:var(--ui-accent);min-height:20px} .efold .kilde{font-size:13.5px;line-height:1.5;margin:0 0 8px!important;color:var(--ui-ink)}',
'.efold dl.data{grid-template-columns:1fr;gap:0;margin:0!important} .efold dl.data dt{font-size:13px;margin-top:8px} .efold dl.data dt:first-child{margin-top:0}',
'.eklip{max-height:6.1em;overflow:hidden;position:relative;margin-top:10px} .eklip.aaben{max-height:none} .eklip:not(.aaben):not(:has(+.emere[hidden]))::after{content:"";position:absolute;left:0;right:0;bottom:0;height:2em;background:linear-gradient(#fff0,#fff)} .eklip .kobtekst{margin:0;line-height:1.5}',
'.pn .emere{appearance:none;border:0;background:none;color:var(--ui-accent);font-family:inherit;font-weight:600;font-size:14px;padding:8px 0;min-height:36px;cursor:pointer;text-decoration:underline;text-underline-offset:3px}',
/* den faste bjælke */
'.pbar{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:12px;align-items:center;padding:8px 12px;border-bottom:1px solid var(--ui-rule);background:#f4f7fa;flex:none} .pbar .eskyd{margin:0;display:grid;grid-template-columns:auto 1fr;gap:8px;align-items:center} .pn .pbar label{margin:0} .pbar #play{min-width:78px}',
/* faner */
'.pnav{display:grid;grid-template-columns:repeat(6,1fr);flex:none;border-bottom:1px solid var(--ui-rule)} .pnav button{appearance:none;border:0;background:none;font:inherit;font-size:12.5px;color:var(--ui-muted);padding:8px 0 7px;min-height:56px;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:3px;border-bottom:3px solid transparent} .pnav svg{width:22px;height:22px} .pnav button[aria-pressed=true]{color:var(--ui-accent);border-bottom-color:var(--ui-accent);font-weight:600} .pnav button:hover{background:#f4f7fa}',
'.punder{display:flex;gap:4px;padding:10px 16px 0;flex:none} .punder button{appearance:none;flex:1;border:1px solid var(--ui-rule);background:#fff;font:inherit;font-size:14px;min-height:40px;border-radius:8px;cursor:pointer} .punder button[aria-pressed=true]{background:#e4eef8;border-color:var(--ui-accent);color:#143f6b;font-weight:600}',
'.pigang{appearance:none;border:0;background:#FFD100;color:#14202B;font-family:inherit;font-weight:600;font-size:14px;padding:12px 16px;text-align:left;cursor:pointer;flex:none}',
/* emner */
'.pfliser{overflow:auto;flex:1 1 auto;padding:12px 12px 14px} .pfh{margin:0 4px 6px;font-size:19px} .flise{appearance:none;width:100%;display:flex;align-items:center;gap:14px;text-align:left;border:0;border-top:1px solid var(--ui-rule);background:none;font:inherit;padding:8px 8px;min-height:56px;cursor:pointer;color:inherit} .flise:hover{background:#eef4fa} .flise svg{width:28px;height:28px;flex:none;color:var(--ui-accent)} .flise b{display:block;font-size:15.5px;line-height:1.3} .flise small{display:block;font-size:13px;color:var(--ui-muted)}',
'.ptilb{display:flex;justify-content:space-between;padding:6px 8px;border-bottom:1px solid var(--ui-rule);flex:none} .ptilb button{appearance:none;border:0;background:none;color:var(--ui-accent);font:inherit;font-weight:600;min-height:44px;padding:0 8px;cursor:pointer}',
/* forklaring på modellen */
'.delkort{position:absolute;right:12px;top:12px;width:min(340px,calc(100% - 24px));box-sizing:border-box;max-height:calc(100% - 90px);overflow:auto;background:#fff;border-radius:10px;padding:14px 16px 10px;box-shadow:0 6px 24px #14202b40;font-size:14.5px;z-index:5} .delkort h3{margin:0 34px 4px 0;font-size:17px;color:var(--ui-accent)} .delkort .eklip{margin:0;max-height:8.6em}',
'.pn .dluk,.pn .pluk{appearance:none;position:absolute;right:4px;top:4px;width:44px;height:44px;border:0;background:none;font-family:inherit;font-size:28px;line-height:1;color:var(--ui-ink);cursor:pointer}',
/* bud 3 */
'.p3 .rum{grid-template-columns:84px minmax(0,1fr)} .p3.paaben .rum{grid-template-columns:84px minmax(0,1fr) 372px} .p3 .pas{position:relative;display:none!important} .p3.paaben .pas{display:flex!important} .p3 .pnav{display:flex;flex-direction:column;border:0;background:var(--ui-chrome-solid);border-radius:8px;padding:6px;gap:4px} .p3 .pnav button{color:#cfdae4;border:0;border-radius:6px;min-height:66px;font-size:13px;justify-content:center} .p3 .pnav svg{width:26px;height:26px} .p3 .pnav button:hover{background:#ffffff14} .p3 .pnav button[aria-pressed=true]{background:#fff;color:#14202B}',
'.p3 .pbar{position:absolute;left:50%;bottom:12px;transform:translateX(-50%);width:min(520px,calc(100% - 24px));box-sizing:border-box;border:0;border-radius:12px;background:#fffffff2;box-shadow:0 4px 18px #14202b33;z-index:4} .p3 .hint{bottom:84px;left:50%;transform:translateX(-50%);white-space:nowrap} .p3 .emne .eh{margin-right:34px} .p3 .punder{padding-right:52px}',
/* mobil */
'@media (max-width:900px){ .pn .wrap{padding:0 0 0} .pn header{border-radius:0;margin:0!important;position:static} .pn header h1{font-size:17px!important} .pn header{flex-wrap:nowrap;min-height:48px} .pn header h1 span,.pn header .djh-lyt,.plang{display:none} .pn header h1 .beta{top:-1px} .pn .betaInfo{margin:0} .prow{flex-direction:column-reverse;align-items:stretch;gap:6px;margin:0;padding:6px 8px} .pvalg a{padding:7px 9px} .pvalg span{display:none}',
' .p1 .scene,.p2 .scene{position:sticky;top:0;z-index:20;height:42vh;min-height:270px;border-radius:0} .p1 .pas,.p2 .pas{overflow:visible!important;margin:0;border-width:0;border-radius:0} .pind,.pfliser{overflow:visible} .p1 .pnav{position:sticky;top:max(42vh,270px);z-index:19;background:#fff} .p2 .ptilb{position:sticky;top:max(42vh,270px);z-index:19;background:#fff}',
' .pas .pind{min-height:58vh} .delkort{right:8px;left:8px;top:auto;bottom:8px;width:auto;max-height:calc(100% - 16px);padding:10px 14px 6px} .delkort .eklip{max-height:7.4em}  .pn .hint{font-size:12px}',
/* bud 3 på mobil: modellen fylder skærmen, fanerne ligger nederst ved tommelfingeren, og panelet skubber modellen op */
' .p3,.p3 body{height:100%;overflow:hidden} .p3 .wrap{height:100dvh} .p3 .rum,.p3.paaben .rum{display:flex;flex-direction:column;gap:0} .p3 .scene{order:1;flex:1 1 0;height:auto;min-height:0;border-radius:0} .p3 .pas{order:2;flex:0 0 46%;margin:0;border-width:1px 0 0;border-radius:0} .p3 .pas .pind{overflow:auto;min-height:0} .p3 .pnav{order:3;flex-direction:row;border-radius:0;padding:4px;gap:2px} .p3 .pnav button{flex:1;min-height:54px;font-size:12px;padding:4px 0} .p3 .pnav svg{width:23px;height:23px} .p3.paaben .hint{display:none} }'
].join('\n'); document.head.appendChild(c);

var start=Q.get('emne'); vis(start&&EMNER[start]?start:(iOpgave()?'laer':(BUD===1?'ind':null))); nyStr();
if(start&&BUD===2&&EMNER[start]&&!iOpgave()) requestAnimationFrame(function(){ requestAnimationFrame(function(){ if(nu===start&&!laast(nu)) VIS[nu](); }); });   /* når modellen er klar */
window.DJHPANEL={vis:vis,nu:function(){ return nu; },bud:BUD};
})();
