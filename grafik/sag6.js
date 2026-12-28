/* ── 6CTEU-50LK: to ekstra opgaver i «Fejlfinding» – tilstoppet si, og en fase, der mangler ──
   Olietryk: krav 1,4–3,5 bar målt på 11 og 12 (KB-130-9 §6.7.3). Vagten skifter ved ca. 0,65 bar, og CM-RC-01 advarer efter 5 s og låser efter 90 s mere (KT-230-4 §9.4, KT-170-7).
   Snavset si som årsag: Bitzers servicemanual. Strøm: 74,4 A pr. fase i normal drift og 54,3 A med én bank afkoblet (BITZER Software, 80,5 bar(a)), startstrøm 329 A (KP-130-11). Uden den ene fase: 329 × √3/2 = 285 A i de to andre.
   Trykkene ved fejl er de samme eksempler som i tryk6.js. Spændingen er målt på forsyningen, mens kontaktoren er åben. Sagerne har kun:'6cyl', så de ikke kommer på de andre typer */
var FS6={diag:[['si','Tilstoppet si foran oliepumpen'],['fase','En fase mangler i forsyningen til motoren'],['fast','Krumtappen sidder fast']],
  hand:[['h_si','Gør kompressoren trykløs, rens sien, og skift olien'],['h_fase','Afbryd og lås forsyningen, og find den manglende fase (sikringer og klemmer)'],['h_start','Nulstil alarmen, og prøv at starte igen']]};
function fs6Sag(k){ return typeof laer!=='undefined'&&!!laer&&laer.mode==='fejl'&&laer.sag===k; }
function fs6Sager(S){
  S.si={titel:'Tilstoppet si foran oliepumpen',kun:'6cyl',
    opkald:function(){ return 'Alarm fra IQ-modulet på '+anlaegsNr()+': «Olieforsyning.» Der blev fyldt olie på i går, men kompressoren er stoppet igen i nat.'; },
    saet:function(){ OT.si=true; OT.t=0; },
    noegle:['skue','oliep'], handling:'h_si',
    hint:'Er der olie i skueglasset? Mål så trykket før og efter oliepumpen, og regn forskellen ud.',
    forklar:'Der er olie nok i skueglasset, men olietrykket er kun 0,4 bar. Bitzer kræver 1,4–3,5 bar, og under ca. 0,65 bar låser IQ-modulet kompressoren efter halvandet minut. Trykket før pumpen er lavere end sugetrykket. Pumpen suger altså, men olien kommer ikke gennem sien. Derfor hjalp det ikke at fylde olie på. Rens sien, skift olien, og find ud af, hvor snavset kommer fra.'};
  S.fase={titel:'En fase mangler i forsyningen til motoren',kun:'6cyl',
    opkald:function(){ return 'Alarm fra styringen: «Motorværn på '+anlaegsNr()+'.» Kompressoren vil ikke starte efter en pause.'; },
    saet:function(){ trykT=50; },
    noegle:['strom','volt'], handling:'h_fase',
    hint:'Lyt til kompressoren, når den prøver at starte. Mål så strømmen og spændingen på alle tre faser.',
    forklar:'Der er 400 V mellem L1 og L2, men ingen spænding til L3. Så skifter motorens felt frem og tilbage i stedet for at dreje rundt, og rotoren kommer ikke i gang. De to andre faser trækker ca. 285 A, indtil motorværnet slår fra. Havde krumtappen siddet fast, ville strømmen være høj i alle tre faser. Spændingen mangler allerede, før kontaktoren slutter. Fejlen sidder derfor i forsyningen og ikke i motoren, ofte som en sprunget sikring eller en løs klemme. Start ikke igen og igen, for det skader rotorens magneter. Kun den, der må arbejde på el, må åbne tavlen.'}; }
/* aflæsninger med de nye værktøjer. Manometrene viser overtryk ligesom de andre i opgaverne */
function fs6Oliep(s,pe){ var stod=s==='fase', dp=stod?0:s==='si'?.4:s==='olielav'?.3:s==='kold'?1.1:2.4, f=pe-1-(s==='si'?.3:0), a=dk(f+dp,1)+' bar(g)', b=dk(f,1)+' bar(g)';
  fejlVis.lbl.forEach(function(l){ if(l.fs6){ var x=l.fs6+': '+(l.fs6==='11'?a:b); if(l.el.textContent!==x) l.el.textContent=x; } });
  return {t:'11 (efter): '+a+'<br>12 (før): '+b+(stod?'<br>ens, for den står stille':laer.niveau==='begynder'?'<br>forskel: '+dk(dp,1)+' bar<br>krav: 1,4–3,5 bar':'')+(olieStop?'<br>kort startforsøg':'')}; }
function fs6Volt(s){ return {t:s==='fase'?'L1–L2: 400 V<br>L2–L3: 0 V<br>L3–L1: 0 V':'400 V mellem alle tre faser'}; }
function fs6Strom(s,af){ if(s==='fase') return {t:'L1: 285 A<br>L2: 285 A<br>L3: 0 A<br>kort startforsøg'}; return {t:dk(74.4*(s==='lavoh'?1.03:s==='hojoh'?1.17:s==='ventil'?.88:af?.73:1),1)+' A i alle tre faser<br>højst 99,5 A i drift'+(olieStop?'<br>kort startforsøg':'')}; }
/* «Afspil» og «Lyt» i sagen med den manglende fase: motoren brummer, men drejer ikke */
function fs6Start(){ if(!fs6Sag('fase')||spiller||ms6.paa) return false; lydSpil('brum',3); visChip('Motoren brummer, men kommer ikke i gang'); if(!lyd.stopT) lyd.stopT=setTimeout(lydStop,3000); return true; }
function fs6Brum(ud,ctx,gain,sek){ [[100,.20],[200,.10],[300,.05]].forEach(function(h){ var o=ctx.createOscillator(), g=gain(h[1]); o.type='sine'; o.frequency.value=h[0]; o.connect(g); g.connect(ud); o.start(); lyd.noder.push(o); }); lyd.stopT=setTimeout(lydStop,(sek||3)*1000); }
/* målestederne 11 og 12 får et mærke med trykket, så længe man kigger på dem */
function fs6Ryd(){ fejlVis.lbl=fejlVis.lbl.filter(function(l){ if(!l.fs6) return true; l.el.remove(); if(l.o.parent) l.o.parent.remove(l.o); return false; }); }
function fs6Kig(){ if(fokusBank!==null) fokus(false); var d=komp.userData.dim, ly=komp.position.y;
  tilsl.lbl.forEach(function(q){ var n=q.el.textContent; if(n!=='11'&&n!=='12') return; var o=new THREE.Object3D(), el=document.createElement('div'); o.position.copy(q.o.position); q.o.parent.add(o); el.className='lbl temp'; host.appendChild(el); fejlVis.lbl.push({el:el,o:o,par:q.o.parent,fs6:n}); });
  ctl.target.set(d.x0,d.ay+ly,0); cam.position.set(d.x0-.46,d.ay+ly+.16,.40); ctl.update(); }
function fs6Se(sag){ if(sag==='si'){ ol6Vis(0); ot6Roed(true); return 'Sien nederst er stoppet af snavs. Pumpen kan ikke suge olie nok op, selv om der er olie i bunden.'; }
  stVaelg('fase'); return 'Fase L3 mangler. Feltet skifter frem og tilbage i stedet for at dreje rundt, så rotoren kommer ikke i gang.'; }
/* ny opgave: luk den visning, der viste fejlen i den forrige */
function fs6Luk(){ if(!harCRII()||!(ol6.paa||cr6.paa||ms6.paa||ko6.paa||ga6.paa||sk6.paa||fokusBank!==null)) return; if(fokusBank!==null) fokus(false); ol6Slut(); cr6Slut(); ms6Slut(); ko6Slut(); ga6Slut(); sk6Slut(); kamera(); }
/* skifter man kompressor midt i en opgave, der kun findes på 6-cyl, så stop den. Vælger man 6-cyl igen, begynder den forfra */
function fs6Type(){ if(typeof laer==='undefined'||!laer||laer.mode!=='fejl'||!laer.sag||!SAGER[laer.sag].kun) return; if(harCRII()){ startSag(laer.sag); return; } laer.sag=null; laerNormal(); visSag(); }
