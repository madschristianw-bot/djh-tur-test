/* ── 6CTEU-50LK: skydere for sugegas og trykgas ved cylindersnittet ──
   Kølemiddel (m, kg/h), optaget effekt (P, kW) og trykgastemperatur (T, °C) er BITZER Software v7.2.1.6 for 6CTEU-50LK-40S: 50 Hz, fuld last, 10 K overhedning, foreløbige data.
   26 driftspunkter fra 20 til 35 bar(a) sugetryk er lagt i en formel, der rammer dem inden for 1 kg/h, 0,1 kW og 0,2 °C. rs og rd er CO₂-data (CoolProp): sugegassen 12 K varmere end ved SL
   og trykgassen ved Bitzers temperatur. Grænserne er KP-130-11 s. 8 (10 K overhedning) */
var DR={ps:26.5,pd:80.5,N:[26.5,80.5],ro:1,
  m:[2147.8,985.43,-239.79,66.897,-72.225,18.219,7.2973,-16.362,47.726,1.7155],
  P:[42.139,2.8762,16.772,-1.853,6.5176,-4.744,0.0059042,0.003665,-1.4433,1.7986],
  T:[100.07,-21.6,49.34,6.2705,-4.7594,-8.4528,-1.969,1.9137,-0.43661,4.0314],
  d:[0.56981,0.12012,-0.14827,-0.019148,0.0056592,0.021942,0.0068398,-0.0059844,0.001395,-0.014349],
  op:[[20,98],[24.3,105.5],[30.5,106],[35,100]],ned:[[20,40],[25,40],[35,52]],obs:[[25,40],[35,67.5]]};
function drLed(c,ps,pd){ var x=(ps-26.5)/10, y=(pd-80.5)/40; return c[0]+c[1]*x+c[2]*y+c[3]*x*x+c[4]*x*y+c[5]*y*y+c[6]*x*x*x+c[7]*x*x*y+c[8]*x*y*y+c[9]*y*y*y; }
function drTal(q){ var x=q[0]-26.5; return {m:drLed(DR.m,q[0],q[1]),P:drLed(DR.P,q[0],q[1]),T:drLed(DR.T,q[0],q[1]),rs:((3.9115e-5*x+0.004821)*x+2.2976)*x+59.654,rd:q[1]*Math.exp(drLed(DR.d,q[0],q[1]))}; }
function drLin(l,x){ for(var i=1;i<l.length-1&&x>l[i][0];i++); var a=l[i-1], b=l[i]; return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]); }
/* 0: inden for grænserne, 1: området hvor Bitzer beder om ekstra omhu, 2: afgangstrykket er for højt, 3: for lavt */
function drZone(ps,pd){ return pd>drLin(DR.op,ps)+1e-6?2:pd<drLin(DR.ned,ps)-1e-6?3:ps>25&&pd<drLin(DR.obs,ps)?1:0; }
/* trykkene i cylindersnittet. Alle andre visninger bruger modellens normale drift */
function drPr(fn){ return ga6.paa?[DR.ps,DR.pd]:PTRYK[fn]; }
function drFlyt(){ return DR.ps!==DR.N[0]||DR.pd!==DR.N[1]; }
/* ventilernes tidspunkter ved et sæt tryk (samme regning som i animationen) */
function drVt(q){ var t=drTal(q), r=t.rd/t.rs, c=1.5/komp.userData.T.slag, P=q[1]/q[0]; return {t:1-((1+c)/r-c),s:1-c*(r-1),r:r,c:c,P:P,n:Math.log(P)/Math.log(r)}; }
function drByg(){ if(document.getElementById('drRk')) return; var r=document.createElement('div'), t=document.createElement('div'), f=document.getElementById('pvFejlRk'), st=document.createElement('style'), x=document.getElementById('pvFejlTekst');
  st.textContent='#drRk{margin-top:14px} .drh{display:flex;justify-content:space-between;align-items:center;min-height:40px} .pn .ctrl #drNul{border:0;background:none;padding:0;min-height:40px;font-size:14px} #drNul[hidden]{display:none} #drRk .pv6{margin:4px 0 10px} .lbl.cr6.toli{white-space:pre-line;line-height:1.25;text-align:center} #drRk label{display:flex;justify-content:space-between;gap:10px;font-variant-numeric:tabular-nums} #drRk label b{font-weight:600} #drRk label+input{margin-bottom:8px} .drst{margin:0;font-size:14px;line-height:1.45;padding:6px 10px;border-left:4px solid #2E8B57;background:#f4f7fa;border-radius:0 6px 6px 0} .drst.z1{border-color:#E58A00} .drst.z2{border-color:#C0392B} '+
    '#drTal[hidden],#drRk[hidden]{display:none} #drTal table{width:100%;border-collapse:collapse;font-size:14px;font-variant-numeric:tabular-nums;margin-top:12px} #drTal caption{text-align:left;font-weight:600;font-size:13.5px;color:var(--ui-muted);padding-bottom:2px} #drTal th,#drTal td{padding:5px 0;border-bottom:1px solid var(--ui-rule);text-align:right;font-weight:400} #drTal th:first-child{text-align:left} #drTal thead th{font-size:13px;color:var(--ui-muted)} #drTal td:nth-child(2){font-weight:600}';
  document.head.appendChild(st); r.id='drRk'; r.className='ctrl';
  r.innerHTML='<div class="egh drh"><span>Skru på trykkene</span><button type="button" class="emere" id="drNul">Tilbage til normal</button></div><label for="drS"><span>Sugegas</span><b></b></label><input id="drS" type="range" min="20" max="35" step="0.5"><label for="drT"><span>Trykgas</span><b></b></label><input id="drT" type="range" min="40" max="106" step="0.5"><p id="drSt" class="drst"></p>';
  t.id='drTal'; t.innerHTML='<table><caption>Hele kompressoren ved fuld last og uden fejl</caption><thead><tr><th></th><th scope="col">Nu</th><th scope="col">Normal</th></tr></thead><tbody>'+['Trykgastemperatur','Kølemiddel','Optaget effekt'].map(function(n){ return '<tr><th scope="row">'+n+'</th><td></td><td></td></tr>'; }).join('')+'</tbody></table><div id="drTx"></div>';
  f.parentNode.insertBefore(r,f); grVejrByg(); x.parentNode.insertBefore(t,x.nextSibling);
  document.getElementById('drNul').addEventListener('click',function(){ if(ga6.paa){ drSaet(DR.N[0],DR.N[1]); document.getElementById('drS').focus({preventScroll:true}); } });
  ['drS','drT'].forEach(function(id){ document.getElementById(id).addEventListener('input',function(){ if(ga6.paa) drSaet(+document.getElementById('drS').value,+document.getElementById('drT').value); }); }); }
function drTi(v){ return String(Math.round(v)).replace(/(\d)(?=\d{3}$)/,'$1.'); }
/* nye tryk: ventilernes tidspunkter, kurven, gassens tæthed og tallene følger med. stille: visningen er ved at åbne */
function drSaet(ps,pd,stille){ DR.ps=ps; DR.pd=pd; DR.ro=drTal([ps,pd]).rs/drTal(DR.N).rs; komp.userData.vt=drVt([ps,pd]); komp.userData.pvn=null; drVis(); if(stille) return; if(!spiller) PV.tr=0.6; pvKurve(); pvNoteT(); }
function drSlut(){ DR.ps=DR.N[0]; DR.pd=DR.N[1]; DR.ro=1; komp.userData.vt=null; komp.userData.pvn=null; ['drRk','drTal'].forEach(function(id){ var e=document.getElementById(id); if(e) e.hidden=true; }); }
function drVis(){ var a=drTal([DR.ps,DR.pd]), b=drTal(DR.N), z=drZone(DR.ps,DR.pd), e=document.getElementById('drRk'), v=e.querySelectorAll('label b'), i=e.querySelectorAll('input'), ca=z>1?'ca. ':'', te=Math.round(tsatFraP(DR.ps)), te2=(te<0?'−':te>0?'+':'')+Math.abs(te)+'\u00a0°C', T=Math.round(a.T);
  i[0].value=DR.ps; i[1].value=DR.pd; v[0].textContent=pvTal(DR.ps,1)+' bar(a) · fordamper ved '+te2; v[1].textContent=pvTal(DR.pd,1)+' bar(a) · '+ca+T+'\u00a0°C'; i[0].setAttribute('aria-valuetext',v[0].textContent); i[1].setAttribute('aria-valuetext',v[1].textContent);
  var s=document.getElementById('drSt'); s.className='drst'+(z>1?' z2':z?' z1':'');
  s.innerHTML=z>1?'<b>✕ Uden for Bitzers grænser:</b> Trykgassens tryk er for '+(z===2?'højt':'lavt')+' til det sugetryk.'+(T>=140?' Trykgassen er over 140 °C, og så advarer IQ-modulet.':' Her må kompressoren ikke køre.'):z?'<b>⚠ Inden for grænserne, men Bitzer beder om ekstra omhu:</b> Hold sugetrykket stabilt, og undgå for mange starter.':'<b>✓ Inden for Bitzers grænser</b>';
  var c=document.querySelectorAll('#drTal td'); [[ca+T+' °C',Math.round(b.T)+' °C'],[ca+drTi(a.m)+' kg/h',drTi(b.m)+' kg/h'],[ca+pvTal(a.P,1)+' kW',pvTal(b.P,1)+' kW']].forEach(function(q,j){ c[2*j].textContent=q[0]; c[2*j+1].textContent=q[1]; });
  var t=''; if(DR.ps<DR.N[0]) t+='<p class="kobtekst"><b>Lavere sugetryk:</b> Gassen er tyndere, så hvert slag flytter mindre kølemiddel. Den skal presses mere sammen, så trykgassen bliver varmere.</p>'; if(DR.ps>DR.N[0]) t+='<p class="kobtekst"><b>Højere sugetryk:</b> Gassen er tættere, så hvert slag flytter mere kølemiddel. Den skal presses mindre sammen, så trykgassen bliver mindre varm.</p>';
  if(DR.pd>DR.N[1]) t+='<p class="kobtekst"><b>Højere tryk på trykgassen:</b> Stemplet skal presse hårdere, så kompressoren bruger mere strøm, og trykgassen bliver varmere. Der bliver mere restgas i cylinderen, så der er mindre plads til ny gas.</p>'; if(DR.pd<DR.N[1]) t+='<p class="kobtekst"><b>Lavere tryk på trykgassen:</b> Stemplet skal presse mindre, så kompressoren bruger mindre strøm, og trykgassen bliver mindre varm.</p>';
  document.getElementById('drTx').innerHTML=t||'<p class="kobtekst">Træk i skyderne, eller vælg vejret, og se, hvad der sker med kurven og tallene.</p>'; drKnap(); drMaerke(); grTegn(); }
/* «Normal drift» er valgt, når der hverken er en fejl eller flyttede tryk */
function drKnap(){ document.getElementById('drNul').hidden=!drFlyt(); var n=document.querySelector('#pvFejlRk button[data-f=""]'); if(n) n.setAttribute('aria-pressed',String(!PV.fejl&&!drFlyt())); }
/* trykgastemperaturen står på trykkammeret, men kun når banken arbejder uden fejl, for det er den, Bitzers tal gælder for */
function drMaerke(){ var l=ga6.lbl[4]; if(l){ l.el.classList.add('toli'); l.el.lastChild.textContent=PV.fejl?'Trykkammer':'Trykkammer\n'+(drZone(DR.ps,DR.pd)>1?'ca. ':'')+Math.round(drTal([DR.ps,DR.pd]).T)+'\u00a0°C'; } }
