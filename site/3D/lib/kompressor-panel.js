/* Kontrolpanelet til kompressoren i 3D: modellen fylder skærmen, og man vælger ét emne ad gangen.
   Panelet laver ingen nye funktioner. De samme knapper, skydere og tekster flyttes og grupperes, så id'er, klik, opgaver og direkte links virker som før.
   ?panel=gammel viser det oprindelige panel. */
(function(){
"use strict";
var $=function(id){ return document.getElementById(id); }, H=document.documentElement, D=window.DJH3D, L=window.DJHLAER;
var aside=document.querySelector('aside'), scene=$('scene'), rum=document.querySelector('.rum'), typer=document.querySelector('.typer');
if(!aside||!scene||!rum||!typer||!D||!L) return;
function typeNu(){ var b=typer.querySelector('button[aria-pressed="true"]'); return b?b.firstChild.textContent:''; }
function adr(p){ var q=new URLSearchParams(location.search); if(p) q.set('panel',p); else q.delete('panel'); q.set('type',typeNu()); return '?'+q.toString(); }
function el(t,k,h){ var e=document.createElement(t); if(k) e.className=k; if(h!=null) e.innerHTML=h; return e; }
if(new URLSearchParams(location.search).get('panel')==='gammel'){ var ny=el('a','kilde','Skift til det nye panel'); ny.href=adr(''); aside.appendChild(ny); return; }
H.classList.add('pn');
function knap(k,h,f){ var b=el('button',k,h); b.type='button'; b.onclick=f; return b; }
function paa(id){ var b=$(id); return !!b&&b.getAttribute('aria-pressed')==='true'; }
function saetPaa(id,til){ if($(id)&&paa(id)!==til) $(id).click(); }
function skyd(id,v){ var e=$(id); e.value=v; e.dispatchEvent(new Event('input')); }
function seks(){ var k=D.komp(); return !!k&&k.userData.T.cyl===6; }
function iOpgave(){ return /^(fejl|beregn|forudsig)$/.test(L.laer.mode); }

var IK={
 sti:'<path d="M6 21c0-4 12-4 12-8s-12-4-12-8"/><circle cx="6" cy="4" r="1.6"/><circle cx="6" cy="21" r="1.6"/><path d="M18 13v-.1"/>',
 ind:'<path d="M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6z"/><circle cx="12" cy="12" r="2.6"/>',
 gas:'<path d="M3 8h11a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h7a2.5 2.5 0 1 1-2.5 2.5"/>',
 crii:'<path d="M4 17a8.5 8.5 0 1 1 16 0"/><path d="M12 15l4-5"/><circle cx="12" cy="15" r="1.4"/>',
 olie:'<path d="M12 3s6.5 7 6.5 11.3A6.5 6.5 0 0 1 5.500 14.300C5.500 10 12 3 12 3z"/>',
 koel:'<path d="M12 3v18M4.200 7.500l15.600 9M19.800 7.500l-15.600 9"/><path d="M9.500 4.500L12 7l2.500-2.500M9.500 19.500L12 17l2.500 2.500"/>',
 motor:'<circle cx="12" cy="12" r="8.500"/><path d="M13 6.500l-4 6h5.500l-3.500 5"/>',
 klem:'<path d="M12 12V4M12 12l-7 5M12 12l7 5"/><circle cx="12" cy="12" r="1.600"/><circle cx="12" cy="4" r="1.300"/><circle cx="5" cy="17" r="1.300"/><circle cx="19" cy="17" r="1.300"/>',
 laer:'<path d="M14.500 5.500a4 4 0 0 0-5.200 5.200L4 16v4h4l5.300-5.300a4 4 0 0 0 5.200-5.200l-2.700 2.700-2.500-.700-.700-2.500z"/>',
 skift:'<path d="M4 15.500l8 3.500 8-3.500M4 11.500l8 3.500 8-3.500M12 3v7M9 7.500l3 3 3-3"/>',
 ai:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.500 15.500L21 21M7.800 10.600l2 2 3.500-4"/>',
 data:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5.500M12 7.500v.1"/>'};
function ikon(n){ return '<svg viewBox="0 0 24 24" aria-hidden="true">'+IK[n]+'</svg>'; }

var EMNER={
 sti:{navn:'Guide',sp:'Hvor skal jeg begynde?',kort:'Ni trin fra den første rundtur til en reparation. I hvert trin gætter du først, prøver i modellen, forklarer og tjekker. Du kan altid stoppe og udforske selv.'},
 ind:{navn:'Se ind',sp:'Hvordan ser den ud indeni?',kort:'Træk i «Snit» for at skære huset væk. Tryk på en del på modellen for at få den forklaret.'},
 gas:{navn:'Gassen',sp:'Hvad sker der med gassen?',kort:'Gassen suges ind ved lavt tryk, presses sammen af stemplerne og sendes ud ved højt tryk.'},
 crii:{navn:'Kapacitet',sp:'Hvordan skruer den ned?',kort:function(){ return seks()?'Når der er brug for mindre køling, kan en eller to af de tre cylinderbanker kobles fra, mens motoren kører videre.':''; }},
 olie:{navn:'Olien',sp:'Hvordan bliver den smurt?',kort:function(){ return seks()?'Pumpen for enden af akslen suger olie op fra bunden og trykker den ud til lejerne. Tryk på et trin for at se det tæt på.':'En skive på akslen slynger olien op, så den når ud til lejerne.'; }},
 koel:{navn:'Køling',sp:'Hvordan bliver motoren kølet?',kort:'Den kolde sugegas løber gennem motoren, før den når cylindrene. Det er gassen, der køler motoren.'},
 motor:{navn:'Elmotor',sp:'Hvad driver den?',kort:'Elmotoren sidder inde i kompressoren på samme aksel som stemplerne. Drejefeltet trækker rotoren med rundt.'},
 klem:{navn:'Klemkasse',sp:'Hvordan er den koblet?',kort:function(){ return seks()?'Motoren er koblet i stjerne ved 400 V. Mål den igennem, som når motorværnet har slået fra.':'Motoren er koblet i stjerne ved 400 V. Åbn klemkassen, og find lasken, der samler de tre viklinger.'; }},
 laer:{navn:'Opgaver',sp:'Kan du finde fejlen?',kort:function(){ return iOpgave()||(L&&L.laer.mode==='log')?'':'Vælg en opgave. I «Fejlfinding» ringer en butik, og du skal finde fejlen med de værktøjer, en tekniker har med.'; }},
 skift:{navn:'Skift ventilplade',sp:'Hvordan skifter man ventilpladen?',kort:'Følg en tekniker trin for trin: fra kølemidlet pumpes ned, til kompressoren kører igen.'},
 data:{navn:'Data',sp:'Hvad står der i databladet?',kort:''},
 ai:{navn:'Kilder og AI',sp:'Hvad er lavet med AI?',kort:'3D-modellen, teksterne, opgaverne og lydene er lavet med AI.'}};
var GRUPPER=[['sti','Guide',['sti']],['ind','Se ind',['ind']],['gas','Gassen',['gas','crii']],['olie','Olien',['olie']],['motor','Motoren',['koel','motor','klem']],['laer','Opgaver',['laer','skift']],['data','Data',['data','ai']]];

/* ── byg emnerne af de knapper og tekster, der allerede findes ── */
var ind=el('div','pind'), boks={}, tm=Object.create(null); aside.appendChild(ind);   /* skal ligge i siden hele tiden, ellers finder getElementById ikke delene */
Object.keys(EMNER).forEach(function(k){ var e=boks[k]=el('section','emne'); e.dataset.e=k; e.hidden=true; e.setAttribute('aria-label',EMNER[k].navn);
  e.appendChild(el('h2','eh',ikon(k)+'<span>'+EMNER[k].sp+'</span>')); var p=el('p','ekort'); p.dataset.kort=k; e.appendChild(p);
  if(k==='ind') e.appendChild(el('ul','efarv',[['#ecd25a','Støbegods'],['#b7c2cc','Stål'],['#d98a55','Kobber'],['#3b4249','Plast']].map(function(q){ return '<li><i style="background:'+q[0]+'"></i>'+q[1]+'</li>'; }).join(''))).setAttribute('aria-label','Farver, hvor delene er skåret over');   /* gælder snitfladerne på den 6-cylindrede (snit6.js) */
  ind.appendChild(e); });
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
  var st=el('p','sprtip'); st.id='sprTip'; st.hidden=true; st.textContent='Krumtaphus og motorhus er støbt i ét stykke. Derfor tages motordækslet af, og rotoren trækkes ud af statoren.'; e.appendChild(st);
  e.appendChild(gruppe('Se på en anden måde',[$('stempelBtn'),$('rontBtn')]));
  var st=el('p','sprtip'); st.id='synTip'; st.hidden=true; e.appendChild(st);   /* forklaring til stempler og røntgen (kompressor-grafik.js) */
  e.appendChild(gruppe('Skriv på modellen',[$('navnBtn'),$('maalBtn'),$('tilslBtn')]));
  e.appendChild(gruppe('Teknikerens værktøj',[$('termoBtn'),$('manoBtn'),$('lydBtn')]));
  var vt=el('p','sprtip'); vt.id='vkTip'; vt.hidden=true; e.appendChild(vt); })();   /* forklaring til mål, varmekamera og manometersæt (vaerk6.js) */
(function(){ var e=boks.gas; e.appendChild(gruppe('',[$('ventilBtn'),$('pakkeBtn'),$('folgBtn'),$('gasBtn')].filter(Boolean))); e.appendChild($('pakkeBox'));
  var b=el('div','eboks ctrl'); b.appendChild($('takt')); b.appendChild($('maaler')); e.appendChild(b); if($('gasVej')) e.appendChild($('gasVej')); e.appendChild($('gasForkl')); e.appendChild(skyder('fart','Hastighed'));
  e.appendChild(fold('Hvorfor fylder trykgassen mindre?',[$('taethed')])); })();
/* de store paneler flyttes hele, så opgavernes «skjul svaret» stadig virker. Knapperne deles i «vis» og «prøv en fejl», lange tekster foldes */
function del1(p,fejl){ var rk=p.querySelector('.rk'), g=el('div','rk efejl'); g.appendChild(el('span','efl','Prøv en fejl:')); fejl.forEach(function(id){ g.appendChild($(id)); }); rk.parentNode.insertBefore(g,rk.nextSibling); }
omdoeb('olieFejlBtn','For lidt olie'); omdoeb('olieKoldBtn','Kold olie ved start'); omdoeb('olieFyldBtn','Normal drift'); del1($('oliePanel'),['olieFejlBtn','olieKoldBtn','olieSiBtn','olieFyldBtn'].filter($));
omdoeb('koelLavBtn','For lav overhedning'); omdoeb('koelHojBtn','For høj overhedning'); omdoeb('koelNormBtn','Normal drift'); del1($('koelPanel'),['koelLavBtn','koelHojBtn','koelNormBtn']);
if($('olieVej')) $('oliePanel').insertBefore($('olieVej'),$('oliePanel').querySelector('.efejl'));   /* oliens vej kommer før fejlene */
(function(){ var p=$('oliePanel'), k=p.querySelector(':scope > p.kilde'); p.appendChild(fold('Krav og eftersyn',[$('olieData')])); p.appendChild(k);
  p=$('koelPanel'); p.appendChild(fold('Kilder',[p.querySelector(':scope > p.kilde')]));
  p=$('motorPanel'); p.appendChild(fold('Data om motoren',[$('motorData'),$('motorTekst')]));
  p=$('criiPanel'); $('criiFindes').appendChild(fold('Sådan virker CRII',[$('criiFindes').querySelector(':scope > p.kilde')])); })();
boks.crii.appendChild($('criiPanel')); boks.olie.appendChild($('oliePanel')); boks.koel.appendChild($('koelPanel')); boks.motor.appendChild($('motorPanel')); boks.klem.appendChild($('klemPanel'));
boks.laer.appendChild($('laerPanel')); if($('skiftBox')) boks.skift.appendChild($('skiftBox')); boks.data.appendChild(dataP);
/* «Udforsk» er her det samme som at afslutte opgaven, og vises kun, når der er en */
var udf=document.querySelector('[data-lmode="udforsk"]'); udf.textContent='Afslut opgaven';
(function(){ var p=$('lUdforsk'), a=p.querySelector('a'); if(a){ p.innerHTML=''; a.textContent='Lærervejledning'; p.appendChild(a); p.style.marginTop='14px'; } })();
var gl=el('a','elink','Skift til det gamle panel'); gl.href=adr('gammel'); boks.data.appendChild(gruppe('Indstilling',[$('grafikBtn'),gl]));
gamleSe.remove();

/* lange tekster vises med de første linjer og «Læs mere» */
function klip(n){ var u=el('div','eklip'), b=knap('emere','Læs mere',function(){ saet(!u.classList.contains('aaben')); });
  function saet(a){ u.classList.toggle('aaben',a); b.textContent=a?'Vis mindre':'Læs mere'; b.setAttribute('aria-expanded',String(a)); if(a) u.classList.remove('kort'); else maal(); }
  n.parentNode.insertBefore(u,n); u.appendChild(n); u.parentNode.insertBefore(b,u.nextSibling);
  function maal(){ if(!u.getClientRects().length) return; var a=u.classList.contains('aaben'), l=n.scrollHeight>u.clientHeight+4; b.hidden=!a&&!l; u.classList.toggle('kort',!a&&l); }
  new MutationObserver(function(){ requestAnimationFrame(maal); }).observe(n,{childList:true,subtree:true,characterData:true});
  tm[n.id||'del']={maal:maal,saet:saet}; return u; }
['olieStatus','koelTekst','kobTekst'].forEach(function(id){ klip($(id)); });
['olieFejlBtn','olieKoldBtn'].forEach(function(id){ $(id).addEventListener('click',function(){ tm.olieStatus.saet(true); }); });
['koelLavBtn','koelHojBtn'].forEach(function(id){ $(id).addEventListener('click',function(){ tm.koelTekst.saet(true); }); });

/* ── forklaringen af en del vises ved modellen, ikke nede i panelet ── */
var kort=el('div','delkort'); kort.hidden=true; kort.setAttribute('role','status'); gamleDel.className=''; kort.appendChild(gamleDel); klip(gamleDel);
var mere=knap('emere edel','',function(){ var k=mere.dataset.e; kort.hidden=true; vis(k); }); kort.appendChild(mere);
kort.appendChild(knap('dluk','×',function(){ kort.hidden=true; })); kort.lastChild.setAttribute('aria-label','Luk forklaringen');
/* hvilket emne hører delen til? Første regel, der passer, gælder */
var HOER=[['crii',/CRII|kontraventil/i],['klem',/klemkasse|klemme|stjernelask|jordklemme|kabel|PTC|modul/i],['olie',/olie|sump|skueglas|slyngeskive|samlelomme|krumtaphusvarmer/i],
  ['motor',/stator|rotor|magnet|motorledning|motorhus/i],['koel',/sugestuds|sugeafsp|sugegas i/i],['gas',/stempel|plejl|cylinder|ventil|kompressionsrum|port|kammer|trykgas|trykstuds|excenter|topstykke|fanger/i]];
new MutationObserver(function(){ var h=gamleDel.querySelector('h3'), t=h?h.textContent:'', m=HOER.filter(function(r){ return r[1].test(t); })[0], k=m&&m[0];
  if(k&&!laast(k)&&k!==nu){ mere.dataset.e=k; mere.textContent='Se emnet: '+EMNER[k].navn+' ›'; mere.hidden=false; } else mere.hidden=true;
  kort.hidden=false; tm.del.saet(false); kort.scrollTop=0; requestAnimationFrame(tm.del.maal); }).observe(gamleDel,{childList:true});
/* en kort ring dér, hvor man trykkede, så man ser, hvad der blev ramt */
var ned=null, cv=$('c3d'); cv.addEventListener('pointerdown',function(e){ ned=[e.clientX,e.clientY]; });
cv.addEventListener('pointerup',function(e){ if(!ned||Math.hypot(e.clientX-ned[0],e.clientY-ned[1])>6) return; var r=scene.getBoundingClientRect(), o=el('i','pring'); o.style.left=(e.clientX-r.left)+'px'; o.style.top=(e.clientY-r.top)+'px'; scene.appendChild(o); setTimeout(function(){ o.remove(); },700); });

/* ── kameraet passer til pladsen: når billedet bliver smallere, end modellen er bred, rykker det tilbage, og omvendt ── */
var BRED=1.25, aFoer=null;
function asp(){ return Math.min(BRED,Math.max(0.3,scene.clientWidth/Math.max(1,scene.clientHeight))); }
function ryk(f){ if(Math.abs(f-1)<0.002) return; D.cam.position.sub(D.ctl.target).multiplyScalar(f).add(D.ctl.target); D.ctl.update(); }
function tilpas(){ ryk(BRED/asp()); }              /* efter en ny kameravinkel, som er lavet til et bredt billede */
window.addEventListener('resize',function(){ var a=asp(); if(aFoer) ryk(aFoer/a); aFoer=a; });
function nyStr(){ window.dispatchEvent(new Event('resize')); }

/* ── navigation ── */
var nav=el('nav','pnav'), under=el('div','punder'), nu=null, sidst=null, fejlTrykket={};
nav.setAttribute('aria-label','Emner');
$('oliePanel').addEventListener('click',function(e){ if(e.target.closest('#olieFejlBtn,#olieKoldBtn,#olieSiBtn')) fejlTrykket.olie=1; });
['koelLavBtn','koelHojBtn'].forEach(function(id){ $(id).addEventListener('click',function(){ fejlTrykket.koel=1; }); }); ['input','click'].forEach(function(h){ $('koelPanel').addEventListener(h,function(e){ if(e.target.closest('#koS,#koVj button')) fejlTrykket.koel=1; }); });
$('olieFyldBtn').addEventListener('click',function(){ fejlTrykket.olie=0; }); $('koelNormBtn').addEventListener('click',function(){ fejlTrykket.koel=0; });

/* rydder op efter det emne, man forlader, så modellen altid passer til det, der står i panelet. Aldrig midt i en opgave */
function ryd(){ aiSlut(); if(iOpgave()){ if(seks()&&D.komp().userData.spr.klem.userData.vaek6) $('nulstil').click(); return; }   /* «Se fejlen» viser kun nogle af delene, så maskinen samles, når man går videre */
  if(fejlTrykket.olie) $('olieFyldBtn').click(); if(fejlTrykket.koel) $('koelNormBtn').click();
  ['pakkeBtn','termoBtn','manoBtn','rontBtn','koelBtn','feltBtn','klemBtn','navnBtn','maalBtn','tilslBtn'].forEach(function(id){ saetPaa(id,false); });
  if(+$('kap').value<100&&!$('criiFindes').hidden) skyd('kap',100); }
/* modellen stiller sig selv, så den viser emnet */
var VIS={sti:function(){ $('nulstil').click(); },ind:function(){ $('nulstil').click(); skyd('snit',50); },gas:function(){ if(seks()&&$('ventilBtn')) $('ventilBtn').click(); else if(seks()) D.grafik.stempler(false); else { $('nulstil').click(); skyd('snit',50); } saetPaa('gasBtn',true); },
  crii:function(){ if(!$('criiFindes').hidden) $('criiBtn').click(); else $('nulstil').click(); },olie:function(){ $('olieBtn').click(); if(!seks()){ D.ctl.target.y+=0.06; D.cam.position.y+=0.06; D.ctl.update(); } },koel:function(){ saetPaa('koelBtn',true); },
  motor:function(){ $('motorBtn').click(); },klem:function(){ $('nulstil').click(); saetPaa('klemBtn',true); },laer:function(){ $('nulstil').click(); },skift:function(){ $('skiftBtn').click(); return 'eget'; },ai:function(){ $('nulstil').click(); },data:function(){ $('nulstil').click(); saetPaa('maalBtn',true); if(window.__menneske) window.__menneske.visible=false; }};   /* målestokken er for stor til dette billede */
function stil(k){ if(!k||iOpgave()||laast(k)) return; if(VIS[k]()!=='eget') tilpas(); }     /* «eget»: visningen passer selv kameraet til pladsen */
function naarKlar(f){ requestAnimationFrame(function(){ requestAnimationFrame(f); }); }      /* efter et typeskift skal den nye model være tegnet først */
function laast(k){ if(k==='skift') return iOpgave(); var p={crii:'criiPanel',olie:'oliePanel',koel:'koelPanel',motor:'motorPanel',klem:'klemPanel'}[k]; return !!p&&$(p).hidden; }
function tekster(){ Object.keys(EMNER).forEach(function(k){ var p=boks[k].querySelector('.ekort'), t=EMNER[k].kort; t=typeof t==='function'?t():t;
    if(laast(k)) t='Skjult, mens du løser en opgave, så svaret ikke bliver afsløret.'; p.hidden=!t; if(p.textContent!==t) p.textContent=t; }); boks.ind.querySelector('.efarv').hidden=!seks()||laast('ind'); }
function findes(k){ return k==='sti'?seks()&&!!SJ:k!=='skift'||seks()&&!!$('skiftBox'); }
function gruppeAf(k){ return GRUPPER.filter(function(g){ return g[2].indexOf(k)>=0; })[0]; }
function maalAlle(){ Object.keys(tm).forEach(function(k){ tm[k].maal(); }); }

/* vis(emne) åbner panelet, vis(null) lukker det. Når det lukkes, bliver modellen stående, så man kan se den stort */
function vis(k){ if(k!==null&&!findes(k)) k='ind'; var nyt=k!==null&&k!==sidst; if(nyt&&sidst!==null) ryd(); nu=k; if(k!==null) sidst=k;
  Object.keys(boks).forEach(function(x){ boks[x].hidden=x!==k; }); tekster(); ind.scrollTop=0;
  var g=k&&gruppeAf(k); [].forEach.call(nav.children,function(b){ var til=!!g&&b.dataset.g===g[0]; b.setAttribute('aria-pressed',String(til)); });
  under.textContent=''; var ug=g?g[2].filter(findes):[]; under.hidden=ug.length<2; if(!under.hidden) ug.forEach(function(x){ var b=knap('',EMNER[x].navn,function(){ vis(x); }); b.setAttribute('aria-pressed',String(x===k)); under.appendChild(b); });
  aiTegn(); stiTegn(); if(LS.i!==null&&k===STR[LS.i].e) under.hidden=true;
  if(k===null) H.classList.remove('pstor'); H.classList.toggle('paaben',k!==null); greb.textContent=H.classList.contains('pstor')?'Mindre panel':'Større panel';
  nyStr(); if(nyt) stil(k); if(k!==null){ kort.hidden=true; hint.hidden=true; }
  opgaveTegn(); requestAnimationFrame(maalAlle); }
/* ── «Kilder og AI»: hvad der er lavet med AI, og hvor modellen er skønnet (AI-forordningens artikel 50: klart og synligt fra første øjekast) ──
   Hvert skøn står også i delens egen tekst i siden. Ret begge steder, når anlægget har givet svar (SPOERGSMAAL_TIL_ANLAEGGET.md, A og B).
   v: visningen · m: mærker i visningen, der får «skønnet» på · d: ellers delen, der får en prik */
var AISK=[
 {n:'Modulets plads',h:'Placeret efter et foto af en anden Bitzer-klemkasse.',t:'Kig efter, når låget alligevel er af, og strømmen er afbrudt og låst.',v:function(){ saetPaa('klemBtn',true); },d:'modul6'},
 {n:'Oliepumpens tandhjul',h:'Tandhjulenes form og kanalerne er tegnet uden mål.',t:'Sammenlign med en oliepumpe, der er skilt ad.',v:function(){ $('pumpeBtn').click(); },m:['Sidder på akslen','Trækkes med rundt']},
 {n:'Trykventilens løft',h:'Modellen regner med ca. 2 mm.',t:'Mål på en ventilplade, der er taget af. Bitzer skriver, at 1 mm forkert er nok til, at ventilen ikke virker rigtigt.',v:function(){ $('ventilBtn').click(); },m:['Trykventil']},
 {n:'Modvægtene på rotoren',h:'De findes, men deres præcise plads er ukendt.',t:'Se på rotoren på en kompressor, der er åbnet i motorenden.',v:function(){ skyd('snit',85); },d:'balancevaegt',naer:0.42,fra:-1},
 {n:'CRII-ventilen indeni',h:'Målene inde i ventilen er ikke fra Bitzer.',t:'Skil en kasseret CRII-ventil ad, og mål den.',v:function(){ $('criiBtn').click(); },m:['Styrestempel']},
 {n:'Olieniveauregulatoren',h:'Typen på E-111 er vurderet ud fra 360-billederne.',t:'Læs mærkningen på regulatoren ved skueglasset.',v:function(){},d:'oliesensor',naer:0.5}];
var ai={nr:-1,selv:false,o:null,p:el('div','aipkt','<u></u><span>Skønnet</span>')}, aiL=el('ol','nrliste aisk'), aiB=el('div','aitjek ctrl');
ai.p.hidden=true; scene.appendChild(ai.p); aiL.setAttribute('aria-label','Dele, der er skønnet');
boks.ai.appendChild(el('dl','aidl','<dt>AI-værktøjet</dt><dd>Claude. En underviser på DJH har styret arbejdet.</dd><dt>Fra virkeligheden</dt><dd>Udvendige mål og data fra Bitzer, Advansors komponentliste og fotos af anlægget.</dd><dt>Mens du bruger den</dt><dd>Der kører ingen AI. «Lyt» er en computerstemme.</dd>'));
aiB.appendChild(el('h3','','Tjek AI’en')); aiB.appendChild(el('p','','AI kan lyde sikker, også når den gætter. Her er de vigtigste steder, hvor modellen er skønnet. Hvordan ville du tjekke dem? Tænk først, og tryk så.')); aiB.appendChild(aiL);
aiB.appendChild(el('p','','<b>Tallene</b> er ikke målt på E-111. De kommer fra Bitzer, er beregnet eller er eksempler.')); boks.ai.appendChild(aiB);
boks.ai.appendChild(el('p','airet','Er modellen og anlægget uenige, så har anlægget ret. Sig det til din lærer.'));
AISK.forEach(function(q,i){ var li=el('li'), b=knap('','<i>'+(i+1)+'</i><span><b>'+q.n+'</b>'+q.h+'<em hidden><strong>Sådan tjekker du:</strong> '+q.t+'</em></span>',function(){ aiVis(i); }); b.setAttribute('aria-expanded','false'); li.appendChild(b); aiL.appendChild(li); });
function aiTegn(){ aiB.hidden=!seks()||iOpgave(); if(nu!=='ai') aiSlut(); }
function aiKnapper(){ [].forEach.call(aiL.querySelectorAll('button'),function(b,j){ var til=j===ai.nr; b.setAttribute('aria-expanded',String(til)); b.setAttribute('aria-pressed',String(til)); b.querySelector('em').hidden=!til; }); }
function aiMaerk(L){ [].forEach.call(scene.querySelectorAll('.lbl'),function(l){ var s=l.querySelector('span'), til=!!s&&L.indexOf(s.textContent)>=0; l.classList.toggle('aiskoen',til); }); }
function aiSlut(){ if(ai.nr<0||ai.selv) return; ai.nr=-1; ai.o=null; ai.p.hidden=true; aiMaerk([]); aiKnapper(); }
/* den største synlige del med navnet d, som ikke er skåret væk. Kabler hører til samme del, men er lange, så de tæller ikke med */
function aiFind(d){ var bedst=null, st=0, B=new THREE.Box3(), c=new THREE.Vector3(), s=new THREE.Vector3(); D.komp().traverse(function(o){ if(!o.isMesh||o.userData.del!==d) return; for(var q=o;q;q=q.parent) if(!q.visible) return; B.setFromObject(o); B.getCenter(c); B.getSize(s);
    var m=Array.isArray(o.material)?o.material[0]:o.material; if((m.clippingPlanes||[]).some(function(p){ return p.distanceToPoint(c)<0; })) return; var a=s.x*s.y+s.y*s.z+s.x*s.z; if(Math.max(s.x,s.y,s.z)<0.16&&a>st*1.02){ st=a; bedst=o; } }); return bedst; }
function aiSted(){ var g=ai.o.geometry; if(!g.boundingBox) g.computeBoundingBox(); ai.o.updateWorldMatrix(true,false); return ai.o.localToWorld(g.boundingBox.getCenter(new THREE.Vector3())); }      /* delen kan dreje med akslen */
function aiVis(i){ var q=AISK[i], luk=ai.nr===i; ai.nr=-1; ai.o=null; ai.p.hidden=true; aiMaerk([]); if(luk){ aiKnapper(); return; }
  ai.selv=true; saetPaa('klemBtn',false); $('nulstil').click(); q.v(); tilpas(); ai.selv=false; ai.nr=i; aiKnapper();
  if(q.m) aiMaerk(q.m); if(q.d) naarKlar(function(){ if(ai.nr!==i) return; ai.o=aiFind(q.d); if(!ai.o) return; if(q.naer){ var v=D.cam.position.clone().sub(D.ctl.target).multiplyScalar(q.naer), m=aiSted(); if(q.fra) v.x*=q.fra; D.ctl.target.copy(m); D.cam.position.copy(m).add(v); D.ctl.update(); } aiFoelg(); }); }
function aiFoelg(){ if(!ai.o) return; D.cam.updateMatrixWorld(); var v=aiSted().project(D.cam), r=cv.getBoundingClientRect(), s=scene.getBoundingClientRect(), x=(v.x+1)/2*r.width, y=(1-v.y)/2*r.height; ai.p.hidden=v.z>1||x<0||y<0||x>r.width||y>r.height; ai.p.style.left=Math.round(x+r.left-s.left)+'px'; ai.p.style.top=Math.round(y+r.top-s.top)+'px'; requestAnimationFrame(aiFoelg); }
/* vælger man selv en anden visning, slipper mærkningen */
document.addEventListener('click',function(e){ var b=e.target.closest&&e.target.closest('button'); if(ai.nr>=0&&!ai.selv&&b&&!aiL.contains(b)&&(b.id==='nulstil'||typer.contains(b))) aiSlut(); },true);
$('snit').addEventListener('input',function(){ aiSlut(); }); $('spr').addEventListener('input',function(){ aiSlut(); });
/* mærket i topbjælken: synligt hele tiden, også mens man løser opgaver */
var aiM=knap('aimrk','<i>Lavet med </i>AI',function(){ vis('ai'); }); aiM.title='Lavet med AI. Se hvordan, og hvad der er skønnet'; aiM.setAttribute('aria-label','Lavet med AI. Se hvordan');

/* ── læringsstien: et kort øverst i panelet styrer eleven gennem gæt, prøv, forklar og tjek. Indholdet ligger i sti6.js ──
   Mens eleven gætter og svarer, er emnets eget indhold skjult, så svaret ikke står der. LS.i er trinnet, LS.f er fasen, LS.g er det, der er gemt */
var SJ=window.DJHSTI, STR=SJ?SJ.trin:[], LS={i:null,f:'g',gaet:null,rigtig:null,fejl:0,siden:0,fundet:[],rep:null,start:true,g:SJ&&SJ.hent('djh-komp-sti',{})||{}};
var stiK=el('section','stikort ctrl'), stiT=knap('pigang','',function(){ vis(STR[LS.i].e); }), stiS=el('div','stivalg ctrl','<p>Hvordan vil du lære kompressoren at kende?</p>');
/* valget, når man åbner kompressoren: guide eller frit. Det forsvinder, når man vælger, eller når man åbner et emne */
stiS.setAttribute('role','group'); stiS.setAttribute('aria-label','Vælg guide, eller udforsk selv');
stiS.appendChild(knap('stig','',function(){ if(stiAntal()) vis('sti'); else stiVis(0); })); stiS.appendChild(knap('','<b>Udforsk selv</b><small>Vælg emner og opgaver frit</small>',function(){ LS.start=false; stiValgVis(); hint.hidden=false; }));
function stiValgVis(){ var v=LS.start&&nu===null&&findes('sti'); stiS.hidden=!v; if(LS.start&&nu===null) hint.hidden=v; }
stiK.hidden=stiT.hidden=stiS.hidden=true; stiK.tabIndex=-1; scene.appendChild(stiS);
function stiAntal(){ return STR.filter(function(q){ return LS.g[q.id]; }).length; }
function stiNaeste(){ for(var i=0;i<STR.length;i++) if(!LS.g[STR[i].id]) return i; return -1; }
function navTegn(){ [].forEach.call(nav.children,function(b){ b.hidden=b.dataset.g==='sti'&&!findes('sti'); }); stiValgVis(); }
function stiGem(){ SJ.gem('djh-komp-sti',LS.g); }
/* begynder et trin forfra. Modellen ryddes altid, så opgaven ikke er løst på forhånd */
function stiVis(i){ if(iOpgave()||L.laer.mode==='log') udf.click(); if(sidst!==null) ryd(); LS.i=i; LS.f='g'; LS.gaet=null; LS.fejl=0; LS.siden=0; LS.fundet=[]; LS.rep=null; sidst=null; vis(STR[i].e); if(STR[i].id==='dele') skyd('snit',0); }      /* lukket hus: ellers kan man se svaret på gættet */
function stiFase(f){ LS.f=f; if(f==='f') kort.hidden=true; LS.siden=0; if(f==='p'&&LS.i!==null) { SJ.start(STR[LS.i].id); } stiTegn(); if(f==='p'){ ind.scrollTop=0; if(LS.i!==null&&STR[LS.i].p.dele) ryk(asp()<1?0.62:0.75); }      /* tættere på, så delene er store nok at ramme med en finger */ requestAnimationFrame(maalAlle); if(nu!==null) stiK.focus({preventScroll:true}); }
function stiSlut(){ LS.i=null; LS.rep=null; if(nu!==null) vis(nu); }
function stiValg(q,klik,blandet){ var d=el('div','stio'), r=q.o.map(function(o,j){ return j; }); if(blandet) r.sort(function(){ return Math.random()-0.5; });
  r.forEach(function(j){ var b=knap('',q.o[j],function(){ klik(j,b); }); d.appendChild(b); }); return d; }
/* tjek: et forkert svar koster ikke noget. Eleven får et hint og prøver igen */
function stiTjek(q,b,rigtigt,blandet){ var h=el('p','stih'); h.setAttribute('role','status'); h.hidden=true; b.appendChild(el('p','stiq',q.t.q));
  b.appendChild(stiValg(q.t,function(j,k){ if(j===q.t.r) return rigtigt(); LS.fejl++; k.disabled=true; k.classList.add('nej'); h.hidden=false; h.innerHTML='<b>Ikke helt.</b> '+q.t.n; h.scrollIntoView({block:'nearest'}); },blandet)); b.appendChild(h); }
function stiFrem(b,t,f){ var k=knap('stifrem',t,f); b.appendChild(k); return k; }
function stiTegn(){ var q=LS.i===null?null:STR[LS.i], rep=LS.rep&&nu==='sti', til=rep||!!q&&nu===q.e, aaben=til&&!rep&&(LS.f==='p'||LS.f==='h');
  stiK.hidden=!til; aside.classList.toggle('stifuld',til&&!aaben); aside.classList.toggle('stihf',aaben&&LS.f==='h'); H.classList.toggle('stia',til); ind.classList.toggle('stiproev',aaben); if(nu!==null){ LS.start=false; stiS.hidden=true; } if(nu==='sti'&&!rep) stiOversigt(); if(q) stiT.textContent='Tilbage til trin '+(LS.i+1)+' · '+q.navn; var n=stiAntal(); stiS.querySelector('.stig').innerHTML='<b>'+(n?'Fortsæt guiden':'Bliv guidet')+'</b><small>'+(n?n+' af '+STR.length+' trin klaret':'Ni trin, der bygger på hinanden')+'</small>';
  if(!til) return; stiK.textContent=''; var b=el('div','stib'), hd=el('div','stihd'), k;
  if(rep){ stiGenvis(hd,b); stiK.appendChild(hd); stiK.appendChild(b); return; }
  hd.appendChild(el('b','','Trin '+(LS.i+1)+' af '+STR.length+' · '+q.navn)); hd.appendChild(knap('stilink','Oversigt',function(){ vis('sti'); })); stiK.setAttribute('aria-label','Læringssti, trin '+(LS.i+1)+': '+q.navn);
  var fs=el('ol','stif'), nr={g:0,p:1,h:2,f:2,t:3,s:4}[LS.f]; ['Gæt','Prøv','Forklar','Tjek'].forEach(function(t,j){ var li=el('li',j<nr?'faerdig':j===nr?'nu':'',t); if(j===nr) li.setAttribute('aria-current','step'); fs.appendChild(li); });
  if(LS.f==='g'){ b.appendChild(el('p','stim','Bagefter kan du <b>'+q.maal+'</b>.')); b.appendChild(el('p','stiq',q.g.q)); b.appendChild(stiValg(q.g,function(j){ LS.gaet=j; stiFase('p'); })); b.appendChild(el('p','stim','Bare gæt. Du får svaret, når du har prøvet det i modellen.')); }
  if(LS.f==='p'){ b.appendChild(el('p','stit',q.p.t)); if(q.p.dele){ k=el('ul','stid'); q.p.dele.forEach(function(d,j){ k.appendChild(el('li',LS.fundet[j]?'faerdig':'',d[0])); }); b.appendChild(k); }
    k=el('div','stir'); k.appendChild(el('p','stim','Dit gæt: '+q.g.o[LS.gaet])); b.appendChild(k); if(q.p.hvor) k.appendChild(knap('stilink','Vis mig hvor',function(){ stiHvor(q.p.hvor); })); }
  if(LS.f==='h'){ b.appendChild(el('p','stiok','✓ Det lykkedes')); b.appendChild(el('p','stiq',q.h)); b.appendChild(el('p','stim','Sig dit svar højt til din makker, før du går videre.')); stiFrem(b,'Vis forklaringen',function(){ stiFase('f'); }); }
  if(LS.f==='f'){ k=LS.gaet===q.g.r; b.appendChild(el('p',k?'stiok':'stiq',k?'✓ Dit gæt holdt: '+q.g.o[q.g.r]:'Det gik anderledes, end du gættede.')); if(!k) b.appendChild(el('p','stit','Du gættede: '+q.g.o[LS.gaet]+'<br><b>Det rigtige er: '+q.g.o[q.g.r]+'</b>')); b.appendChild(el('p','stit',q.f)); stiFrem(b,'Videre til tjek',function(){ stiFase('t'); }); }
  if(LS.f==='t') stiTjek(q,b,function(){ var gl=LS.g[q.id], foerst=LS.fejl===0; LS.g[q.id]={g:LS.gaet===q.g.r?1:0,t:foerst?1:0,r:Date.now()}; stiGem();
    SJ.log({type:'Læringssti',opgave:'trin '+(LS.i+1)+', '+q.navn.toLowerCase(),ok:foerst,point:gl?0:10,detalje:'gæt '+(LS.gaet===q.g.r?'rigtigt':'forkert')+', tjek '+(foerst?'rigtigt i første forsøg':'rigtigt efter '+LS.fejl+(LS.fejl===1?' forkert svar':' forkerte svar'))}); stiFase('s'); });
  if(LS.f==='s'){ b.appendChild(el('p','stiok','✓ Rigtigt: '+q.t.o[q.t.r])); b.appendChild(el('p','stit','<b>Næste gang ved anlægget:</b> '+q.a)); k=LS.i+1; if(k>=STR.length||LS.g[STR[k].id]) k=stiNaeste();
    if(k>=0) stiFrem(b,'Næste trin: '+STR[k].navn,function(){ stiVis(k); }); else { b.appendChild(el('p','stiq','Du har klaret alle '+STR.length+' trin.')); stiFrem(b,'Til oversigten',function(){ LS.i=null; vis('sti'); }); }
    if(q.e!=='laer'&&q.e!=='skift') b.appendChild(knap('stilink','Udforsk emnet selv',stiSlut)); }
  stiK.appendChild(hd); stiK.appendChild(fs); stiK.appendChild(b); stiK.scrollTop=0; }
function stiHvor(s){ var a=[].filter.call(document.querySelectorAll('.pind '+s.split(',').join(',.pind ')+',.pbar '+s.split(',')[0]),function(e){ return !!e.getClientRects().length; }); if(!a.length) return; a[0].scrollIntoView({block:'center'}); a.forEach(function(e){ e.classList.remove('stiblink'); void e.offsetWidth; e.classList.add('stiblink'); setTimeout(function(){ e.classList.remove('stiblink'); },3200); }); }
/* oversigten: alle trin i tre etaper. Rækkefølgen er et forslag, og man kan springe frit */
function stiOversigt(){ var e=boks.sti, o=e.querySelector('.stiov'), n=stiAntal(), m=stiNaeste(); if(o) o.remove(); o=el('div','stiov ctrl'); var i0=LS.i!==null&&LS.f!=='s'?LS.i:m;
  if(i0>=0) stiFrem(o,(LS.i!==null&&LS.f!=='s'?'Fortsæt trin ':n?'Næste: trin ':'Begynd med trin ')+(i0+1)+' · '+STR[i0].navn,function(){ if(LS.i===i0&&LS.f!=='s') vis(STR[i0].e); else stiVis(i0); });
  var l=el('div','stimaal','<div class="bar" role="img" aria-label="'+n+' af '+STR.length+' trin klaret"><i style="width:'+n/STR.length*100+'%"></i></div><span>'+n+' af '+STR.length+'</span>'); o.appendChild(l);
  if(n>=2) o.appendChild(knap('','Genopfrisk '+Math.min(3,n)+' spørgsmål',stiGen));
  SJ.et.forEach(function(t,x){ o.appendChild(el('h3','egh',t)); var ol=el('ol','stil'); STR.forEach(function(q,j){ if(q.et!==x) return; var g=LS.g[q.id], li=el('li'), b=knap(g?'faerdig':'','<i aria-hidden="true">'+(g?'✓':j+1)+'</i><span><b>'+q.navn+'</b><small>'+q.maal.charAt(0).toUpperCase()+q.maal.slice(1)+'</small></span>',function(){ if(LS.i===j&&LS.f!=='s') vis(q.e); else stiVis(j); }); b.setAttribute('aria-label','Trin '+(j+1)+', '+q.navn+(g?', klaret':'')); li.appendChild(b); ol.appendChild(li); }); o.appendChild(ol); });
  if(LS.i!==null) o.insertBefore(knap('','Stop guiden, og udforsk selv',function(){ LS.i=null; if(iOpgave()) udf.click(); vis(null); hint.hidden=false; }),l);
  if(n){ o.appendChild(knap('stilink','Begynd forfra',function(){ if(!confirm('Slet dine klarede trin på denne computer? Logbogen bliver stående.')) return; LS.g={}; LS.i=null; stiGem(); stiOversigt(); })); }
  e.appendChild(o); }
/* genopfrisk: op til tre spørgsmål fra klarede trin. Dem, der var svære, og dem, der er længst siden, kommer først */
function stiGen(){ LS.i=null; LS.rep={q:STR.filter(function(q){ return LS.g[q.id]; }).sort(function(a,b){ return LS.g[a.id].t-LS.g[b.id].t||LS.g[a.id].r-LS.g[b.id].r; }).slice(0,3),n:0,ok:0,svar:false}; LS.fejl=0; stiTegn(); stiK.focus({preventScroll:true}); }
function stiGenvis(hd,b){ var R=LS.rep, q=R.q[R.n]; stiK.setAttribute('aria-label','Genopfrisk'); hd.appendChild(el('b','',q?'Genopfrisk · '+(R.n+1)+' af '+R.q.length+' · '+q.navn:'Genopfrisk')); hd.appendChild(knap('stilink','Oversigt',function(){ LS.rep=null; stiTegn(); }));
  if(!q){ b.appendChild(el('p','stiok',R.ok+' af '+R.q.length+' rigtige i første forsøg')); b.appendChild(el('p','stit',R.ok===R.q.length?'Det sidder fast. Kom tilbage om nogle dage, og prøv igen.':'De spørgsmål, der drillede, kommer først næste gang.')); stiFrem(b,'Til oversigten',function(){ LS.rep=null; stiTegn(); }); return; }
  if(R.svar){ b.appendChild(el('p','stiok','✓ Rigtigt: '+q.t.o[q.t.r])); stiFrem(b,R.n+1<R.q.length?'Næste spørgsmål':'Se resultatet',function(){ R.n++; R.svar=false; LS.fejl=0; if(R.n===R.q.length) SJ.log({type:'Genopfrisk',opgave:R.q.length+' spørgsmål',ok:R.ok===R.q.length,point:0,detalje:R.ok+'/'+R.q.length+' rigtige i første forsøg'}); stiTegn(); stiK.focus({preventScroll:true}); }); return; }
  stiTjek(q,b,function(){ if(!LS.fejl) R.ok++; LS.g[q.id].t=LS.fejl?0:1; LS.g[q.id].r=Date.now(); stiGem(); R.svar=true; stiTegn(); stiK.focus({preventScroll:true}); },true); }
/* modellen ser selv, om opgaven er løst. Den skal være løst i et øjeblik, så man ikke bare trækker forbi */
if(SJ) setInterval(function(){ if(LS.i===null||LS.f!=='p'||nu!==STR[LS.i].e) return; var q=STR[LS.i], ok=q.p.dele?q.p.dele.every(function(d,j){ return LS.fundet[j]; }):SJ.klar(q.id); if(!ok){ LS.siden=0; return; } if(!LS.siden) LS.siden=Date.now(); else if(Date.now()-LS.siden>700) stiFase('h'); },250);
new MutationObserver(function(){ if(LS.i===null||LS.f!=='p'||!STR[LS.i].p.dele) return; var h=gamleDel.querySelector('h3'), t=h?h.textContent:'', nyt=false; STR[LS.i].p.dele.forEach(function(d,j){ if(!LS.fundet[j]&&new RegExp(d[1],'i').test(t)) nyt=LS.fundet[j]=true; }); if(nyt) stiTegn(); }).observe(gamleDel,{childList:true});
var STICSS='\n.stikort{flex:none;max-height:62%;overflow:auto;padding:12px 16px 14px;background:#eef4fa;border-bottom:1px solid var(--ui-rule);outline:none} .stifuld .stikort{flex:1 1 auto;max-height:none;min-height:0;background:var(--ui-panel);border-bottom:0} .stifuld .pind{display:none} .pind.stiproev .eh,.pind.stiproev .ekort{display:none} .pn .pind.stiproev .emne{padding-top:14px}'+
'\n.stihd{display:flex;align-items:center;gap:8px;min-height:32px;padding-right:40px;font-size:14px} .stihd b{flex:1 1 auto} .pn .stikort .stilink,.pn .stiov .stilink{appearance:none;border:0;background:none;padding:6px 0;min-height:36px;color:var(--ui-accent);font-weight:600;font-size:14px;text-decoration:underline;text-underline-offset:3px;text-align:left}'+
'\n.stif{list-style:none;display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:8px 0 12px;padding:0;font-size:13px;color:var(--ui-muted)} .stif li{border-top:4px solid #cfdae4;padding-top:5px} .stif li.faerdig{border-color:#2E8B57} .stif li.nu{border-color:var(--ui-accent);color:#14202B;font-weight:600}'+
'\n.stib p{margin:0 0 10px;font-size:15px;line-height:1.5} .stib .stim{font-size:14px;color:var(--ui-muted)} .stib .stim b{color:#14202B;font-weight:600} .stib .stiq{font-size:17px;font-weight:600;line-height:1.35} .stib .stiok{color:#1d6b40;font-weight:600} .stib .stih{border-left:4px solid #E58A00;background:#FFF6E5;padding:8px 12px;border-radius:0 6px 6px 0;margin-top:10px}'+
'\n.stir{display:flex;align-items:center;justify-content:space-between;gap:14px} .stib .stir p{margin:0} .stir button{flex:none}'+
'\n@media (max-width:900px) and (orientation:portrait){ .stia .pgreb{display:none} .stikort{padding:8px 16px 10px} .stihd{min-height:36px} .stif{margin:4px 0 8px} .pas:not(.stifuld) .stif li{font-size:0;padding-top:0} .stihf .pind{display:none} .stihf .stikort{flex:1 1 auto;max-height:none} .pn.stia.paaben .delkort{max-height:160px;padding:8px 14px 4px} .pn.stia .delkort .eklip:not(.aaben){max-height:5em} .pn.stia.paaben .delkort:has(.eklip.aaben){max-height:46%} }'+
'\n.stio{display:grid;gap:8px;margin:0 0 12px} .pn .stio button{text-align:left;padding:11px 14px;min-height:46px;font-size:15px;line-height:1.35;white-space:normal} .pn .stio button.nej{opacity:.6;text-decoration:line-through} .pn .stifrem{display:block;width:100%;min-height:46px;margin:12px 0 4px;background:#215E99;border-color:#215E99;color:#fff;font-weight:600;font-size:15px} .pn .stifrem:hover{background:#1b4e80}'+
'\n.stid{list-style:none;margin:0 0 10px;padding:0;display:grid;grid-template-columns:1fr 1fr;gap:4px 12px;font-size:14.5px} .stid li:before{content:"○";display:inline-block;width:20px;color:var(--ui-muted)} .stid li.faerdig{color:#1d6b40;font-weight:600} .stid li.faerdig:before{content:"✓";color:#1d6b40}'+
'\n.stimaal{display:flex;align-items:center;gap:10px;font-size:13.5px;color:var(--ui-muted);margin:10px 0;font-variant-numeric:tabular-nums} .stimaal .bar{flex:1 1 auto;height:8px;border-radius:4px;background:#dfe6ec;overflow:hidden;margin:0} .stimaal .bar i{display:block;height:100%;background:#2E8B57} .stiov .egh{margin:16px 0 6px}'+
'\n.stil{list-style:none;margin:0;padding:0;display:grid;gap:4px} .pn .stil button{display:flex;align-items:center;gap:12px;width:100%;text-align:left;padding:7px 10px;min-height:48px;white-space:normal} .stil i{flex:none;width:26px;height:26px;border-radius:50%;background:#e4ebf2;display:grid;place-items:center;font-style:normal;font-weight:600;font-size:13.5px} .stil .faerdig i{background:#2E8B57;color:#fff} .stil b{display:block;font-size:14.5px;font-weight:600} .stil small{display:block;font-size:13px;color:var(--ui-muted);line-height:1.3}'+
'\n.stivalg{position:absolute;left:50%;bottom:92px;transform:translateX(-50%);z-index:4;width:min(520px,calc(100% - 24px));box-sizing:border-box;display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:12px 14px 14px;border-radius:12px;background:#fffffff2;box-shadow:0 4px 18px #14202b33} .stivalg p{grid-column:1/3;margin:0;font-size:15px;font-weight:600;text-align:center} .pn .stivalg button{display:block;text-align:center;min-height:56px;padding:8px 10px;white-space:normal;line-height:1.3} .stivalg b{display:block;font-size:15.5px;font-weight:600} .stivalg small{display:block;font-size:13px;color:var(--ui-muted)} .pn .stivalg .stig{background:#215E99;border-color:#215E99;color:#fff} .pn .stivalg .stig:hover{background:#1b4e80} .stivalg .stig small{color:#e3edf6} .pn .stiov>button:not(.stifrem):not(.stilink){margin-top:8px}'+
'\n@media (max-width:900px) and (orientation:portrait){ .stivalg{bottom:12px} } @media (max-height:560px){ .stivalg{bottom:66px;padding:8px 10px 10px} .pn .stivalg button{min-height:44px} .stivalg small{display:none} }'+
'\n@keyframes stiblink{0%,100%{box-shadow:0 0 0 0 #E58A0000}50%{box-shadow:0 0 0 5px #E58A00cc}} .stiblink{animation:stiblink .8s ease-in-out 4;border-radius:6px} @media (prefers-reduced-motion:reduce){.stiblink{animation:none;box-shadow:0 0 0 4px #E58A00}}';

var igang=knap('pigang','Opgave i gang · tilbage til opgaven',function(){ vis('laer'); });
function opgaveTegn(){ udf.hidden=!iOpgave()&&L.laer.mode!=='log'; igang.hidden=!iOpgave()||nu==='laer'; stiT.hidden=!igang.hidden||LS.i===null||nu===null||nu===STR[LS.i].e||nu==='sti'; }
[].forEach.call(document.querySelectorAll('[data-lmode]'),function(b){ b.addEventListener('click',function(){ setTimeout(function(){ tekster(); opgaveTegn(); },0); }); });
GRUPPER.forEach(function(g){ var b=knap('',ikon(g[0])+'<span>'+g[1]+'</span>',function(){ if(nu&&gruppeAf(nu)===g) vis(null); else vis(g[2].indexOf(sidst)>=0?sidst:g[2][0]); }); b.dataset.g=g[0]; nav.appendChild(b); });
/* «Nulstil» trykket af et menneske rydder det hele: visninger, fejl og kamera */
$('nulstil').addEventListener('click',function(e){ if(!e.isTrusted) return; ryd(); kort.hidden=true; tilpas(); });
$('stempelBtn').addEventListener('click',function(){ if(D.grafik.loeftet()) tilpas(); });   /* når topstykket lægges på igen, passer billedet i forvejen */
if($('olieVej')){ $('olieVej').addEventListener('click',function(e){ if(e.target.closest('button')) tilpas(); }); $('pumpeBtn').addEventListener('click',tilpas); $('olieBtn').addEventListener('click',function(e){ if(e.isTrusted&&seks()) tilpas(); }); }
$('pakkeBtn').addEventListener('click',function(){ if(!$('pakkeBox').hidden) requestAnimationFrame(function(){ $('pakkeBox').scrollIntoView({block:'nearest'}); }); });
/* fra fejlen «Utæt trykventil» til skiftet: opgaven afsluttes, og emnet åbnes */
document.addEventListener('djh-skift',function(e){ e.preventDefault(); if(iOpgave()) udf.click(); if(sidst==='skift') sidst=null; vis('skift'); });
document.addEventListener('keydown',function(e){ if(e.key!=='Escape') return; if(!kort.hidden) kort.hidden=true; else if(nu!==null) vis(null); });

/* ── sæt siden sammen ── */
while(aside.firstChild) aside.removeChild(aside.firstChild); aside.classList.add('pas');
var greb=knap('pgreb','Større panel',function(){ var s=H.classList.toggle('pstor'); greb.textContent=s?'Mindre panel':'Større panel'; nyStr(); }), luk=knap('pluk','×',function(){ vis(null); }); luk.setAttribute('aria-label','Luk panelet');
[greb,luk,igang,stiT,under,stiK,ind].forEach(function(n){ aside.appendChild(n); });
rum.insertBefore(nav,scene); rum.insertBefore(bar,aside); rum.appendChild(kort);
var hint=scene.querySelector('.hint'); hint.innerHTML='Træk for at dreje · tryk på en del, eller vælg et emne';
cv.addEventListener('pointerdown',function(){ setTimeout(function(){ hint.hidden=true; },1500); });
/* kompressorvalget: knapper i topbjælken på brede skærme, en liste på smalle */
var hd=document.querySelector('header'), h1=hd.querySelector('h1'), val=el('select','ptype'); val.setAttribute('aria-label','Vælg kompressor');
[].forEach.call(typer.querySelectorAll('button'),function(b){ var o=el('option',null,b.firstChild.textContent); o.value=o.textContent; val.appendChild(o); }); val.value=typeNu();
val.onchange=function(){ [].forEach.call(typer.querySelectorAll('button'),function(b){ if(b.firstChild.textContent===val.value) b.click(); }); };
h1.replaceChild(el('b','ptit','Kompressor<i>en i 3D</i> '),h1.firstChild); hd.insertBefore(typer,hd.querySelector('.tools')); hd.insertBefore(val,typer);
typer.addEventListener('click',function(e){ if(!e.target.closest('button')) return; val.value=typeNu(); kort.hidden=true; tekster(); if(gl) gl.href=adr('gammel');
  if(!seks()){ LS.i=null; LS.rep=null; } navTegn();
  if(sidst&&!findes(sidst)){ if(nu) vis('laer'); else sidst='laer'; }
  if(nu) vis(nu);
  if(sidst&&!iOpgave()){ ryd(); naarKlar(function(){ stil(sidst); maalAlle(); }); } else { tilpas(); requestAnimationFrame(maalAlle); } });
$('betaBtn').parentNode.insertBefore(aiM,$('betaBtn').nextSibling); $('betaInfo').insertBefore(knap('','Hvad er lavet med AI?',function(){ $('betaLuk').click(); vis('ai'); }),$('betaLuk'));
var til2d=hd.querySelector('.tools a.back'); if(til2d) til2d.innerHTML='← 2D<i>-tegningen</i>';
if($('betaInfo')) scene.appendChild($('betaInfo'));
/* «Lyt» læser det, der står fremme: forklaringen af en del eller emnets tekst */
var laesT=el('p'), laesX=el('p'); laesT.id='rTitle'; laesX.id='rText'; laesT.hidden=laesX.hidden=true; document.body.appendChild(laesT); document.body.appendChild(laesX);
document.addEventListener('click',function(e){ if(!e.target.closest||!e.target.closest('.djh-lyt')) return; var t='Kompressoren i 3D', x='Træk i modellen for at dreje den. Tryk på en del for at få den forklaret, eller vælg et emne.';
  if(!kort.hidden){ t=gamleDel.querySelector('h3').textContent; x=[].map.call(gamleDel.querySelectorAll('p'),function(p){ return p.textContent; }).join(' '); }
  else if(!stiK.hidden){ t=stiK.getAttribute('aria-label'); x=stiK.querySelector('.stib').textContent; }
  else if(nu){ t=EMNER[nu].sp; var q=boks[nu].querySelector('.eklip'); x=boks[nu].querySelector('.ekort').textContent+' '+(q&&q.getClientRects().length?q.textContent:''); }
  laesT.textContent=t; laesX.textContent=x; },true);

var c=el('style'); c.textContent=[
'.pn [hidden]{display:none!important}',
'html.pn,.pn body{height:100%;overflow:hidden} .pn .wrap{height:100vh;height:100dvh;padding:0 10px 10px} .pn .djh-trykfarver{display:none}',
/* topbjælken */
'.pn header,html.pn.indlejret header{padding:6px 12px!important;margin:0 -10px 8px!important;min-height:52px;flex-wrap:nowrap;gap:10px;border-radius:0} .pn header h1{font-size:19px!important;white-space:nowrap} .pn header h1 .ptit{font-weight:700} .pn header i{font-style:normal} .pn header h1 span{font-size:12.5px;overflow:hidden;text-overflow:ellipsis} .pn header h1{min-width:0;overflow:hidden}',
'.pn header .tools{flex:none;flex-wrap:nowrap} .pn header .tools a,.pn header .tools button{display:inline-flex;align-items:center;box-sizing:border-box;min-height:40px;padding:4px 12px!important;line-height:1.2;white-space:nowrap}',
'.pn .typer{flex:none;margin:0 0 0 auto;flex-wrap:nowrap;gap:4px} .pn .typer>b,.pn .typer small{display:none} .pn .typer>button{min-height:40px;padding:4px 11px;font-size:13.5px;white-space:nowrap;background:transparent;color:#fff;border-color:#ffffff40} .pn .typer>button[aria-pressed=true]{background:#fff;color:#14202B;border-color:#fff;font-weight:600}',
/* mærket «Lavet med AI» og emnet bag det */
'.pn header .aimrk{appearance:none;font:700 11.5px/1 "Segoe UI",system-ui,sans-serif;letter-spacing:.3px;color:#fff;background:none;border:1.5px solid #9fc3e6;border-radius:4px;padding:4px 7px;margin-left:8px;position:relative;top:-2px;cursor:pointer} .pn header .aimrk:hover{background:#ffffff1f} .pn header .aimrk::after{content:"";position:absolute;inset:-11px -4px}',
'.aidl{margin:4px 0 0;display:grid;gap:2px} .aidl dt{font-weight:600;font-size:14px;margin-top:8px} .aidl dd{margin:0;font-size:14.5px;line-height:1.45} .aitjek{margin-top:18px;padding-top:14px;border-top:1px solid var(--ui-rule)} .aitjek h3{margin:0 0 4px;font-size:16px} .aitjek p{margin:0;font-size:14.5px;line-height:1.45} .aitjek p+ol{margin-top:8px} .aitjek ol+p{margin-top:10px} .pn .aisk button[aria-pressed=true]{background:#fdf6e3;color:var(--ui-ink,#14202B)} .aisk em{display:block;font-style:normal;margin-top:6px;padding:8px 10px;border-radius:6px;background:#fff;border:1px solid #F2B233} .airet{margin:14px 0 4px;font-size:14.5px;line-height:1.45;font-weight:600}',
'.lbl.aiskoen span::after{content:" · skønnet"} .pn :is(.smal,.lavt) .lbl.ol6.aiskoen:not(.x) span{display:inline;font-size:0} :is(.smal,.lavt) .lbl.aiskoen span::after{content:"skønnet";font-size:12px;padding:0 4px} .pn .lbl.aiskoen{background:#F2B233;color:#14202B} .pn .lbl.aiskoen i{background:#14202B;color:#fff} .aipkt{position:absolute;z-index:3;pointer-events:none;width:0;height:0} .aipkt u{position:absolute;left:-13px;top:-13px;width:26px;height:26px;box-sizing:border-box;border:3px solid #F2B233;border-radius:50%;box-shadow:0 0 0 2px #14202bb0,inset 0 0 0 1px #14202b80} .aipkt span{position:absolute;left:20px;top:-14px;padding:5px 10px;border-radius:14px;background:#F2B233;color:#14202B;font-weight:600;font-size:13px;line-height:18px;white-space:nowrap;box-shadow:0 2px 8px #0004}',
'.ptype{display:none;font:600 14px/1.2 "Segoe UI",system-ui,sans-serif;min-height:40px;min-width:0;padding:4px 6px;border-radius:6px;border:1px solid #ffffff55;background:#fff;color:#14202B}',
/* grundplan: emner · model · panel */
'.pn .rum{position:relative;display:grid;grid-template-columns:84px minmax(0,1fr);grid-template-rows:minmax(0,1fr);gap:10px} .pn.paaben .rum{grid-template-columns:84px minmax(0,1fr) 380px} .pn .pnav{grid-area:1/1} .pn .scene{grid-area:1/2;min-height:0;height:auto} .pn .pbar{grid-area:1/2} .pn .delkort{grid-area:1/2} .pn .pas{grid-area:1/3;margin:0}',
'.pnav{display:flex;flex-direction:column;gap:4px;background:var(--ui-chrome-solid);border-radius:8px;padding:6px;overflow:auto} .pnav button{appearance:none;border:0;border-radius:6px;background:none;color:#cfdae4;font:inherit;font-size:13px;line-height:1.2;min-height:66px;padding:6px 0;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px} .pnav button:hover{background:#ffffff14} .pnav button[aria-pressed=true]{background:#fff;color:#14202B;font-weight:600}',
'.pn svg{fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round} .pnav svg{width:26px;height:26px} .pn .skema svg{stroke:none;stroke-width:0} .pn .skema .val{font-size:10.5px}',
/* altid ved hånden */
'.pbar{align-self:end;justify-self:center;margin-bottom:12px;width:min(520px,calc(100% - 24px));box-sizing:border-box;display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:12px;align-items:center;padding:8px 12px;border-radius:12px;background:#fffffff2;box-shadow:0 4px 18px #14202b33;z-index:4} .pbar .eskyd{margin:0;display:grid;grid-template-columns:auto 1fr;gap:8px;align-items:center} .pn .pbar label{margin:0} .pbar #play{min-width:78px}',
'.pn .hint{left:50%;bottom:86px;transform:translateX(-50%);white-space:nowrap;background:#ffffffd9;color:#14202B} .pn .lydChip{bottom:86px}',
/* panelet */
'.pas{display:none!important} .paaben .pas{display:flex!important;flex-direction:column;gap:0!important;position:relative;background:var(--ui-panel);border:1px solid var(--ui-rule);border-radius:8px;overflow:hidden!important}',
'.pind{flex:1 1 auto;min-height:0;overflow:auto;overscroll-behavior:contain} .emne{padding:14px 16px 20px} .emne .panel{border:0;padding:0;background:none} .emne .panel>h3{display:none} .emne[data-e=data] .panel>h3{display:block}',
'.eh{display:flex;align-items:center;gap:10px;margin:0 34px 4px 0;font-size:19px;line-height:1.25} .eh svg{width:26px;height:26px;flex:none;color:var(--ui-accent)} .ekort{margin:0 0 12px;font-size:15px;line-height:1.5;max-width:60ch} .efarv{list-style:none;margin:0 0 12px;padding:0;display:flex;flex-wrap:wrap;gap:4px 14px;font-size:14px} .efarv[hidden]{display:none} .efarv li{display:flex;align-items:center;gap:6px} .efarv i{width:14px;height:14px;border-radius:3px;border:1px solid #0003}',
'.punder{display:flex;gap:4px;padding:10px 52px 0 16px;flex:none} .punder button{appearance:none;flex:1;border:1px solid var(--ui-rule);background:#fff;font:inherit;font-size:14px;min-height:42px;border-radius:8px;cursor:pointer} .punder button[aria-pressed=true]{background:#e4eef8;border-color:var(--ui-accent);color:#143f6b;font-weight:600} .punder:not([hidden])~.pind .eh{margin-right:0}',
'.pn .ctrl button{min-height:44px;border-radius:8px} .pn .ctrl label{margin:0 0 2px;font-size:14px} .pn .ctrl button:disabled{opacity:.45;cursor:default} .egr{margin-top:14px} .egh{margin:0 0 6px;font-size:13.5px;font-weight:600;color:var(--ui-muted)} .egr .rk{margin-top:0;align-items:center} .elink{font-size:14px;color:var(--ui-accent);padding:12px 6px}',
'.eskyd{margin-top:14px} .eskyd input{height:28px} .eboks{background:#f4f7fa;border-radius:8px;padding:10px 12px;margin-top:12px} .eboks .takt{margin:0;min-height:3em} .emne>.gas{margin-top:12px} .efejl{align-items:center} .efl{font-size:13.5px;color:var(--ui-muted);flex:1 0 100%;font-weight:600;margin-top:4px}',
'.eskyd input:disabled,.pbar input:disabled{opacity:.35;cursor:default} .sprtip{margin:2px 0 0;font-size:13.5px;line-height:1.45;color:var(--ui-muted)}'+
'.efold{margin-top:14px;border-top:1px solid var(--ui-rule)} .efold summary{cursor:pointer;padding:12px 0;font-weight:600;font-size:14.5px;color:var(--ui-accent)} .efold .kilde{font-size:13.5px;line-height:1.5;margin:0 0 8px!important;color:var(--ui-ink)} .efold dl.data{grid-template-columns:1fr;gap:0;margin:0!important} .efold dl.data dt{font-size:13px;margin-top:8px} .efold dl.data dt:first-child{margin-top:0}',
'.eklip{max-height:6.1em;overflow:hidden;position:relative;margin-top:10px} .eklip.aaben{max-height:none} .eklip.kort::after{content:"";position:absolute;left:0;right:0;bottom:0;height:2em;background:linear-gradient(#fff0,#fff)} .eklip .kobtekst{margin:0;line-height:1.5}',
'.pn .emere{appearance:none;border:0;background:none;color:var(--ui-accent);font-family:inherit;font-weight:600;font-size:14px;padding:8px 0;min-height:40px;cursor:pointer;text-decoration:underline;text-underline-offset:3px} .pn .edel{float:right;text-decoration:none}',
'.pigang{appearance:none;border:0;background:#FFD100;color:#14202B;font-family:inherit;font-weight:600;font-size:14px;padding:14px 52px 14px 16px;text-align:left;cursor:pointer;flex:none} .pgreb{display:none}',
'.pn .dluk,.pn .pluk{appearance:none;position:absolute;right:4px;top:4px;width:44px;height:44px;border:0;background:none;font-family:inherit;font-size:28px;line-height:1;color:var(--ui-ink);cursor:pointer;z-index:2}',
/* forklaringen af en del */
'.delkort{position:relative;align-self:start;justify-self:end;margin:12px;width:min(350px,calc(100% - 24px));box-sizing:border-box;max-height:calc(100% - 110px);overflow:auto;background:#fff;border-radius:10px;padding:14px 16px 8px;box-shadow:0 6px 24px #14202b40;font-size:14.5px;z-index:6} .delkort h3{margin:0 34px 4px 0;font-size:17px;color:var(--ui-accent)} .delkort .eklip{margin:0;max-height:8.6em}',
'.pring{position:absolute;width:34px;height:34px;margin:-17px 0 0 -17px;border:3px solid #fff;border-radius:50%;box-shadow:0 0 0 2px #14202b88;pointer-events:none;animation:pring .7s ease-out forwards} @keyframes pring{from{transform:scale(.3);opacity:1}to{transform:scale(1.3);opacity:0}} @media (prefers-reduced-motion:reduce){.pring{animation:none;opacity:.8}}',
'.pn .betaInfo{position:absolute;left:12px;top:12px;right:12px;max-width:520px;margin:0;z-index:5;max-height:calc(100% - 110px);overflow:auto;box-shadow:0 6px 24px #14202b33} .pn .betaInfo button{min-height:40px}',
'@media (max-width:1240px){ .pn .typer{display:none} .ptype{display:block;margin-left:auto} .pn header .tools{margin-left:0} }',
/* lave skærme (telefon på langs) */
'@media (max-height:560px){ .pn header,html.pn.indlejret header{min-height:44px;padding:2px 10px!important;margin-bottom:6px!important} .pn header h1 span{display:none} .pn .wrap{padding-bottom:6px} .pn .rum{gap:6px;grid-template-columns:66px minmax(0,1fr)} .pn.paaben .rum{grid-template-columns:66px minmax(0,1fr) min(320px,42%)} .pnav{padding:4px;gap:0} .pnav button{min-height:46px;font-size:11.5px;padding:3px 0;gap:1px;flex:1 0 auto} .pnav svg{width:20px;height:20px} .pbar{margin-bottom:6px;padding:4px 8px} .pn .hint,.pn .lydChip{bottom:66px} }',
/* telefon og tablet på højkant: emnerne ligger nederst ved tommelfingeren, og panelet skubber modellen op */
'@media (max-width:900px) and (orientation:portrait){ .pn .wrap{padding:0} .pn header,html.pn.indlejret header{margin:0!important;position:static} .pn header h1 span,.pn header .tools i{display:none}',
' .pn .rum,.pn.paaben .rum{display:flex;flex-direction:column;gap:0} .pn .scene{order:1;flex:1 1 0;height:auto;border-radius:0} .pn .pbar{order:2;flex:none;align-self:stretch;width:auto;margin:0;border-radius:0;box-shadow:none;background:#f4f7fa;border-top:1px solid var(--ui-rule);padding:6px 12px} .pn .pas{order:3;flex:0 0 47%;margin:0;border-width:1px 0 0;border-radius:0} .pn.pstor .pas{flex-basis:72%} .pnav{order:4;flex:none;flex-direction:row;border-radius:0;padding:4px 4px calc(4px + env(safe-area-inset-bottom));gap:2px} .pnav button{flex:1 1 0;min-width:0;min-height:54px;font-size:12px;padding:4px 0} .pnav svg{width:23px;height:23px}',
' .pn .hint,.pn .lydChip{bottom:10px} .pn .pgreb{display:block;appearance:none;border:0;background:none;font-family:inherit;font-size:13px;font-weight:600;color:var(--ui-accent);min-height:44px;padding:0 16px;text-align:left;flex:none} .pn .emne{padding-top:2px} .pn .eh{margin-right:0} .pn .punder{padding:0 16px 10px} .pigang{padding-right:16px}',
' .pn .delkort{position:absolute;left:8px;right:8px;bottom:calc(128px + env(safe-area-inset-bottom));width:auto;margin:0;max-height:46%;padding:12px 14px 6px} .pn.paaben .delkort{bottom:calc(70px + env(safe-area-inset-bottom))} .pn .delkort .eklip{max-height:7.4em} }',
'@media (max-width:560px){ .pn header{gap:8px} .pn header h1 .ptit{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)} .pn header h1{order:2;flex:none} .pn header h1 .beta{margin:0;top:-1px} .pn header .aimrk{margin-left:6px;top:-1px} .pn header .aimrk i{display:none} .ptype{order:1;margin:0;font-size:16px;flex:0 1 auto} .pn header .tools{order:3;margin-left:auto} .pn header .djh-lyt{width:40px;padding:0 0 0 10px!important;overflow:hidden;justify-content:flex-start;letter-spacing:1em} }'
].join('\n')+STICSS; document.head.appendChild(c);

/* start: lukket panel, så modellen fylder. Direkte links til en opgave åbner den, og #emne=olie åbner et emne */
var q0=/(?:^|[#&])emne=([a-z]+)/.exec(location.hash), st=iOpgave()||L.laer.mode==='log'?'laer':(q0&&EMNER[q0[1]]?q0[1]:null);
aFoer=null; nyStr(); if(!/cam=/.test(location.hash)&&!iOpgave()) tilpas();
if(st==='sti'&&!findes('sti')) st='ind'; navTegn(); var q1=/[#&]trin=([a-z]+)/.exec(location.hash), n1=q1&&st==='sti'?STR.map(function(q){ return q.id; }).indexOf(q1[1]):-1;
if(st==='laer') sidst='laer'; if(st) naarKlar(function(){ if(n1>=0) stiVis(n1); else vis(st); }); else { vis(null); stiValgVis(); }
window.DJHPANEL={vis:vis,nu:function(){ return nu; }};
})();
