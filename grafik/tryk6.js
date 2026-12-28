/* ── 6CTEU-50LK: emnet «Olien» – trykket før og efter oliepumpen, og hvornår IQ-modulet stopper kompressoren ──
   Fra BITZER: forskellen mellem målested 11 og 12 skal være 1,4–3,5 bar (KB-130-9 §6.7.3). Vagten DP-1 måler den, og CM-RC-01 advarer efter 5 s og låser efter 90 s mere (KT-230-4 §9.4).
   Vagten skifter ved 0,65 bar: DP-2 og Delta-PII har samme føler (AT-170-6), og Delta-PII skifter ved 0,65 bar (KT-170-7). Bitzers servicemanual siger 9,5 ± 2 psi.
   En snavset si er en af årsagerne til lavt olietryk (servicemanualen). Trykkene i modellen er eksempler: 2,4 bar i normal drift, 1,1 med skum, 0,4 med tilstoppet si og ca. 0,3 uden olie.
   I opgaverne regner modellen som før */
var OT={si:false,dp:2.4,t:0,n:'',tid:0,el:null,boks:null,X:10};
function ot6Seks(){ return !!(olie&&olie.pumpe&&komp&&komp.userData.T.cyl===6); }
function ot6Fri(){ return ot6Seks()&&!(typeof laer!=='undefined'&&laer&&laer.mode==='fejl'); }
function ot6Nul(){ if(OT.si) olieStop=false; OT.si=false; OT.t=0; OT.n=''; ot6Roed(false); }
function ot6Vaelg(k){ if(!ot6Fri()) return false; var stod=olieStop; olieFejl=k==='lav'; olieKold=k==='kold'; OT.si=k==='si'; olieStop=false; olieAlarm=0; OT.t=0; olieTemp=olieKold?6:40; olieNiveau=olie.nNorm; saetOlieNiveau();
  if(!spiller&&(k||stod)) document.getElementById('play').click();
  if(k&&(!ol6.paa||ol6.pv)){ ol6Vis(0); var f=1.25/Math.min(1.25,Math.max(.3,host.clientWidth/Math.max(1,host.clientHeight))); cam.position.sub(ctl.target).multiplyScalar(f).add(ctl.target); ctl.update(); }
  OT.n=''; visOlieStatus(); return true; }
/* hvert billede: trykket følger oliestanden, sien og skummet. Modulets tid går 10 gange hurtigere end i virkeligheden */
function ot6Frame(dt){ if(!ot6Seks()) return; var koer=spiller&&!olieStop, f=Math.max(0,Math.min(1,(olieNiveau/olie.nNorm-.55)/.25)), maal=!koer?0:OT.si?.4:olieSkum>.3?1.1:.3+2.1*f+(f?0:.07*Math.sin(olie.tid*9));
  OT.dp+=(maal-OT.dp)*Math.min(1,dt*2.5); if(!ot6Fri()&&!fs6Sag('si')) return;
  if(koer&&OT.dp<.65){ OT.t+=dt*OT.X; if(OT.t>=95){ OT.t=95; olieStop=true; spiller=false; var pb=document.getElementById('play'); pb.textContent='Afspil'; pb.setAttribute('aria-pressed','false'); visOlieStatus(); } } else if(!olieStop) OT.t=0;
  OT.tid+=dt; if((olieFejl||OT.si)&&!olieStop&&OT.tid>.2){ OT.tid=0; visOlieStatus(); } }
function ot6Panel(S){ var b=document.getElementById('olieSiBtn'); ot6Nul(); if(b) b.hidden=!S; if(OT.el) OT.el.hidden=!S; if(OT.boks) OT.boks.hidden=true; if(!S){ ['olieFejlBtn','olieKoldBtn','olieFyldBtn'].forEach(function(i){ document.getElementById(i).removeAttribute('aria-pressed'); }); return; } if(OT.el) return;
  var s=document.createElement('style'); s.textContent='#ot7 .bar{position:relative}#ot7 .bar i{position:relative}#ot7 .bar em{position:absolute;top:0;bottom:0;background:#bfe0cb}#ot7 .bar u{position:absolute;top:-3px;bottom:-3px;width:2px;background:#14202B}#ot7 .ott2{margin-top:14px}#olieSiBtn[hidden]{display:none}.lbl.ol6.roed{background:#B3261E}#ot7 .ott{margin-top:14px}'; document.head.appendChild(s);
  b=document.createElement('button'); b.type='button'; b.id='olieSiBtn'; b.textContent='Tilstoppet si'; b.onclick=function(){ ot6Vaelg('si'); }; var k=document.getElementById('olieKoldBtn'); k.parentNode.insertBefore(b,k.nextSibling);
  var e=OT.el=document.createElement('div'), m=document.getElementById('olieMaal'); e.id='ot7'; e.innerHTML='<div class="maaler ott"></div><p class="kot" role="status"></p><div class="maaler ott2"></div><p class="kilde">Trykkene er eksempler. Kilder: BITZER KB-130-9 (krav), KT-230-4 (tider) og AT-170-6 (olievagt). Vagtens grænse på 0,65 bar er fra KT-170-7, som gælder samme føler.</p>'; m.parentNode.insertBefore(e,m);
  OT.boks=document.createElement('div'); OT.boks.className='cr6til fra'; OT.boks.hidden=true; host.appendChild(OT.boks); }
/* skriver panelet på 6-cyl. Giver falsk, når den gamle tekst skal bruges (andre typer og opgaver) */
function ot6Vis(){ var e=OT.el; if(!ot6Fri()||!e){ if(e) e.hidden=true; if(OT.boks) OT.boks.hidden=true; return false; } e.hidden=false;
  var koer=spiller&&!olieStop, lav=koer&&OT.dp<.65&&OT.t>5, fejl=olieFejl||OT.si||olieKold, p12=26.5-(koer&&OT.si?.3:0), dp=Math.round(OT.dp*10)/10, T=Math.round(olieTemp), rest=Math.max(0,Math.ceil(95-OT.t));
  function r(a,b){ return '<div class="mr"><span>'+a+'</span><b>'+b+'</b></div>'; }
  e.querySelector('.ott').innerHTML=r('Tryk efter pumpen (11)',pvTal(p12+dp,1)+' bar(a)')+r('Tryk før pumpen (12)',pvTal(p12,1)+' bar(a)')+r('Forskel = olietryk',pvTal(dp,1)+' bar')+
    '<div class="bar"><em style="left:35%;width:52.5%"></em><i style="width:'+Math.min(100,dp/4*100)+'%;background:'+(dp<.65?'#C0392B':dp<1.4?'#E58A00':'#2E8B57')+'"></i><u style="left:16.25%"></u></div><div class="mr lille"><span>modulet griber ind under 0,65</span><span>krav 1,4–3,5 bar</span></div>'+
    (OT.t>5||olieStop?r('Modulet tæller',Math.floor(OT.t)+' af 95 s')+'<div class="bar"><i style="width:'+OT.t/.95+'%;background:#C0392B"></i></div><div class="mr lille"><span>låser ved 95 s</span><span>10 gange hurtigere her</span></div>':'');
  e.querySelector('.ott2').innerHTML=r('Olietemperatur under skueglasset',T+' °C')+'<div class="bar"><i style="width:'+Math.min(100,olieTemp/60*100)+'%;background:'+(olieTemp<20?'#C0392B':olieTemp<30?'#E58A00':'#2E8B57')+'"></i></div><div class="mr lille"><span>min. 20 °C ved start</span><span>min. 30 °C i drift</span></div>';
  document.getElementById('olieMaal').innerHTML=''; var n=[olieStop,lav,olieFejl,OT.si,olieKold,olieSkum>.15,spiller].join('|');
  if(n!==OT.n){ OT.n=n; document.getElementById('olieStatus').innerHTML='';
    var x=olieStop?'<b>IQ-modulet har låst kompressoren.</b> '+(OT.si?'Skueglasset viser olie nok, så fejlen sidder mellem bunden og pumpen: Sien er stoppet. Rens den, og skift olien samtidig.':'Skueglasset er tomt. Find først ud af, hvor olien er blevet af: fordampere, olieudskiller eller oliereturen.')+' Tryk «Normal drift», når fejlen er rettet.':
      olieKold?(olieSkum>.15?'<b>Olien skummer og smører dårligt.</b> Trykket er under kravet på 1,4 bar, men over 0,65 bar, så modulet stopper ikke. ':'<b>Olien varmes op.</b> ')+'Varmeren har været slukket, så olien har optaget CO₂, som koger ud ved start. Olien skal være mindst 30 K varmere end omgivelserne, før du starter.':
      OT.si?'<b>Skueglasset ser normalt ud, men trykket mangler.</b> Trykket før pumpen er faldet under de 26,5 bar i krumtaphuset. Så kommer olien ikke gennem sien.':
      olieFejl?(lav?'<b>Pumpen suger gas i stedet for olie.</b> Modulet advarer efter 5 sekunder og låser kompressoren efter 90 mere.':'<b>Olien falder i skueglasset.</b> Hold øje med olietrykket.'):
      !spiller?'<b>Kompressoren står stille.</b> Så er trykket ens før og efter pumpen. Varmeren holder olien varm.':
      '<b>Olietrykket er i orden.</b> Se på forskellen, ikke kun på trykket efter pumpen. Det er også højt, når smøringen svigter, for der er 26,5 bar i krumtaphuset.';
    var p=e.querySelector('.kot'); p.innerHTML=x; p.classList.toggle('adv',fejl||olieStop);
    [['olieFejlBtn',olieFejl],['olieKoldBtn',olieKold],['olieSiBtn',OT.si],['olieFyldBtn',!fejl&&!olieStop]].forEach(function(b){ document.getElementById(b[0]).setAttribute('aria-pressed',String(!!b[1])); }); }
  ot6Boks(lav,dp,rest); return true; }
/* boksen i billedet og de røde mærker, så fejlen også ses på telefonen */
function ot6Boks(lav,dp,rest){ var B=OT.boks, x=!ol6.paa||ol6.pv?'':olieStop?'<b>Låst: for lavt olietryk</b><span>IQ-modulet stoppede kompressoren efter 95 sekunder.</span>':lav?'<b>Olietryk '+pvTal(dp,1)+' bar: stopper om '+rest+' s</b><span>IQ-modulet griber ind, når trykket er under 0,65 bar.</span>':
    olieKold&&olieSkum>.15?'<b>Olien skummer: olietryk '+pvTal(dp,1)+' bar</b><span>Kravet er mindst 1,4 bar.</span>':''; B.hidden=!x; if(x&&B.innerHTML!==x) B.innerHTML=x;
  ot6Roed(lav||olieStop); }
function ot6Roed(vagt){ var L=ol6.lbl; if(!L.length) return; L[6].el.classList.toggle('roed',vagt); L[0].el.classList.toggle('roed',OT.si); var s=L[0].el.querySelector('span'), t=OT.si?'Tilstoppet si':'Si'; if(s.textContent!==t) s.textContent=t; if(ol6.siM) ol6.siM.color.set(OT.si?'#6b4f26':'#ffffff'); }
