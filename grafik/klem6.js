/* ── 6CTEU-50LK: emnet «Klemkasse» – mål motoren igennem med teknikerens instrumenter ──
   Fra BITZER: Motoren må aldrig køre med åben klemkasse, og drejer rotoren, kommer der spænding på klemmerne, også når strømmen er slået fra (KB-130-9 §5.5.2).
   Isolationen prøves højst med 1000 V AC (§5.11) og aldrig under vakuum (§6.4). Der må ikke sættes spænding på modulets klemmer CN7 til CN12, og for varm motor låser modulet straks (KT-230-4).
   Bitzers amerikanske servicemanual §6.6: samme modstand i alle viklinger og mindst 50 MΩ til stel. Følerne er typisk 150–650 Ω, og det ældre INT-modul slår fra ved 4500 Ω.
   Skønnet: Viklingernes modstand (0,04 Ω pr. vikling, ca. 2 % tab ved 99,5 A) og værdierne ved fejl. Varmt kobber: 0,39 % mere pr. K */
var KM={el:null,inst:'',fejl:'',i:0,t:0,n:0,lask:true,lf:0,stod:false,kig:false,g:null,boks:null,fra:null,til:null};
var KMN={volt:['Spænding','Krav: 0 V. Prøv først testeren et sted, hvor der er spænding.'],vikl:['Viklinger','Krav: samme tal i alle tre. Så lille en modstand kræver et milliohmmeter.'],
  iso:['Isolation','Krav: mindst 50 MΩ. Testeren bruger 500 V. Mål aldrig, når der er vakuum i kompressoren.'],ptc:['Temperaturføler','Normalt 150–650 Ω. Brug aldrig isolationstesteren her.']};
function km6(){ return !!(klem&&klem.ptc&&komp&&komp.userData.T.cyl===6); }
function kmPar(){ return KM.inst==='ptc'?[['M1','M2']]:KM.inst==='iso'?[['U','PE'],['V','PE'],['W','PE']]:KM.inst==='vikl'&&!KM.lask?[['U','X'],['V','Y'],['W','Z']]:[['U','V'],['V','W'],['U','W']]; }
/* den røde spids sidder altid længst til venstre, så ledningerne ikke krydser hinanden */
function kmRS(){ var p=kmPar()[KM.i]; return kmPos(p[0]).x>kmPos(p[1]).x+.001?[p[1],p[0]]:p; }
/* [tekst, i orden] for måling nr. i */
function kmVal(i){ var f=KM.fejl, p=kmPar()[i];
  if(KM.inst==='volt') return ['0 V',true];
  if(KM.inst==='vikl') return f==='brud'&&p.indexOf('V')>=0?['∞ Ω',false]:[(KM.lask?(f==='varm'?'0,11':'0,08'):(f==='varm'?'0,06':'0,04'))+' Ω',true];
  if(KM.inst==='iso') return f==='stel'&&(KM.lask||p[0]==='W')?['0,2 MΩ',false]:[f==='varm'?'300 MΩ':'>1000 MΩ',true];
  return f==='varm'?['6000 Ω',false]:['320 Ω',true]; }
function kmTekst(){ var f=KM.fejl, l=KM.lask;
  if(!KM.inst) return '<b>Kompressoren er stoppet, for den må aldrig køre med åben klemkasse.</b> Forsyningen er afbrudt og låst. Begynd med spændingen.';
  if(KM.inst==='volt') return '<b>0 V mellem alle klemmer: Nu må du måle.</b> Men drejer akslen, laver magneterne spænding på klemmerne, også når strømmen er slået fra.';
  if(KM.inst==='vikl') return f==='brud'?(l?'<b>To af målingerne viser ∞, og de går begge gennem V.</b> Så er det vikling V–Y, der er afbrudt.':'<b>V–Y viser ∞.</b> Den vikling er afbrudt. Motoren er defekt.'):
    f==='stel'?'<b>Viklingerne ser fine ud.</b> Forbindelse til huset ser du kun med isolationstesteren.':f==='varm'?'<b>Alle tre er ens.</b> Tallene er højere end normalt, fordi kobberet er varmt.':
    l?'<b>Alle tre er ens, så viklingerne er i orden.</b> Du måler gennem to viklinger ad gangen, fordi lasken samler dem i stjernepunktet.':'<b>Alle tre er ens.</b> Uden lasken måler du én vikling ad gangen, så tallet er det halve.';
  if(KM.inst==='iso') return f==='stel'?(l?'<b>Alle tre er dårlige, men kun én vikling har fejl.</b> Lasken forbinder dem. Tag lasken af, og mål igen.':'<b>Kun W har forbindelse til huset.</b> Motoren er defekt. Start ikke kompressoren.'):
    f==='brud'?'<b>Isolationen er i orden.</b> En afbrudt vikling ser du kun, når du måler viklingerne.':f==='varm'?'<b>Stadig over kravet.</b> Isolationen falder, når motoren er varm.':'<b>Langt over kravet.</b> Der er ingen forbindelse mellem viklingerne og huset.';
  return f==='varm'?'<b>Motoren er for varm, og modulet har låst kompressoren.</b> Lad den køle af, og find årsagen: for lidt kold sugegas, for mange starter eller en låst rotor.':
    f?'<b>Føleren er i orden.</b> Den måler kun, om motoren er for varm.':'<b>Motoren er kold nok.</b> Tag de to orange ledninger af modulet, før du måler. Ellers måler du også gennem modulet.'; }
/* tegningen: de to viklinger, måleren går gennem, lyser op */
function kmSvg(){ var p=kmPar()[KM.i], P={U:[130,30],V:[62,134],W:[198,134],C:[130,94],PE:[34,30],M1:[222,30],M2:[222,58]}, E={U:KM.lask?P.C:[130,84],V:KM.lask?P.C:[118,102],W:KM.lask?P.C:[142,102]}, maal=KM.inst==='vikl'||KM.inst==='iso', s='<svg viewBox="0 0 260 175" role="img" aria-label="Måling '+p.join(' til ')+'">';
  function lin(a,b,st){ return '<line x1="'+a[0].toFixed(1)+'" y1="'+a[1].toFixed(1)+'" x2="'+b[0].toFixed(1)+'" y2="'+b[1].toFixed(1)+'" style="'+st+'"/>'; } function mel(a,b,k){ return [a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k]; } function prik(a,r,f){ return '<circle cx="'+a[0]+'" cy="'+a[1]+'" r="'+r+'" style="fill:'+f+';stroke:#fff;stroke-width:1.5"/>'; } function txt(x,y,t,k,st){ return '<text x="'+x+'" y="'+y+'" class="'+(k||'fase')+'"'+(st?' style="'+st+'"':'')+'>'+t+'</text>'; }
  s+='<rect x="34" y="8" width="192" height="146" rx="14" style="fill:none;stroke:'+(KM.inst==='iso'?'#14202B':'#c3cdd6')+';stroke-width:'+(KM.inst==='iso'?2.5:1.5)+'"/>'+txt(42,168,'Kompressorens hus (PE)','lille');
  ['U','V','W'].forEach(function(n){ var hi=maal&&(p.indexOf(n)>=0||(KM.inst==='iso'&&KM.lask)), c=hi?'#0F62B5':maal||KM.inst==='ptc'?'#dcc6b0':'#b87333', a=P[n], b=E[n];
    s+=lin(a,b,'stroke:'+(hi?c:'#5C6E7E')+';stroke-width:2'); if(KM.fejl==='brud'&&n==='V'){ s+=lin(mel(a,b,.22),mel(a,b,.43),'stroke:'+c+';stroke-width:9;stroke-linecap:round')+lin(mel(a,b,.60),mel(a,b,.80),'stroke:'+c+';stroke-width:9;stroke-linecap:round')+lin(mel(a,b,.46),mel(a,b,.57),'stroke:#f7f9fb;stroke-width:9'); var m=mel(a,b,.515); s+=txt(m[0]-5,m[1]+5,'✕','val','fill:#B3261E;font-size:14px'); } else s+=lin(mel(a,b,.22),mel(a,b,.80),'stroke:'+c+';stroke-width:9;stroke-linecap:round'); });
  if(KM.fejl==='stel'){ var w=mel(P.W,E.W,.4); s+='<polyline points="'+w[0].toFixed(0)+','+w[1].toFixed(0)+' 192,100 204,108 210,92 226,96" style="fill:none;stroke:#B3261E;stroke-width:2.5"/>'; }
  if(KM.inst==='ptc'){ var q=['U','V','W'].map(function(n){ return mel(P[n],E[n],.5); }); s+='<polyline points="222,30 '+(q[0][0]+12)+','+q[0][1]+' '+q[0].join(',')+' '+q[1].join(',')+' '+q[2].join(',')+' 206,92 222,58" style="fill:none;stroke:#E8792A;stroke-width:2"/>'+q.map(function(a){ return prik(a,5,KM.fejl==='varm'?'#B3261E':'#E8792A'); }).join('')+txt(196,26,'M1')+txt(196,54,'M2'); }
  s+=KM.lask?prik(P.C,5,'#14202B')+(KM.inst==='ptc'?'':txt(140,92,'stjernelask','lille')):['U','V','W'].map(function(n){ return prik(E[n],3.5,'#14202B'); }).join('')+txt(136,86,'X')+txt(100,100,'Y')+txt(150,100,'Z');
  s+=prik(P.U,3.5,'#14202B')+prik(P.V,3.5,'#14202B')+prik(P.W,3.5,'#14202B')+txt(114,28,'U')+txt(44,140,'V')+txt(207,140,'W');
  kmRS().forEach(function(n,i){ var a=P[n]||E[{X:'U',Y:'V',Z:'W'}[n]]; s+=prik(a,7,i?'#14202B':'#D3352B'); });
  return s+'</svg>'; }
/* målespidser i 3D: rød og sort, med spidsen i gruppens nulpunkt */
function kmSpids(farve,u){ var g=new THREE.Group(), m=mat(farve,{r:.45}), st=mat('#c9ccc8',{m:.85,r:.25}), a=[[.0009,.0012,.022,.011,st],[.0030,.0042,.014,.029,m],[.0070,.0070,.0022,.037,m],[.0052,.0044,.075,.0755,m],[.0036,.0046,.010,.118,m]];
  a.forEach(function(q){ var o=new THREE.Mesh(new THREE.CylinderGeometry(q[1],q[0],q[2],20),q[4]); o.position.y=q[3]; o.castShadow=true; g.add(o); }); g.quaternion.setFromUnitVectors(V(0,1,0),u.clone().normalize());
  var e=u.clone().normalize().multiplyScalar(.122), s=u.x<0?-1:1, k=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([e,e.clone().multiplyScalar(1.2),V(e.x+s*.050,e.y+.044,e.z+.022),V(e.x+s*.105,e.y+.030,e.z+.042),V(e.x+s*.170,e.y+.004,e.z+.090),V(e.x+s*.250,e.y-.030,e.z+.180),V(e.x+s*.310,e.y-.130,e.z+.290),V(e.x+s*.330,e.y-.330,e.z+.350),V(e.x+s*.335,e.y-.560,e.z+.360)],false,'centripetal'),96,.0021,10,false),m); k.castShadow=true;
  var G=new THREE.Group(); G.add(g); G.add(k); G.visible=false; return G; }
function kmPos(n){ return (klem.pos[n]||(n==='PE'?klem.pe:klem.ptc[n==='M1'?0:1])).clone(); }
function km6Byg(){ KM.inst=''; KM.fejl=''; KM.lask=true; KM.lf=0; KM.kig=false; KM.til=null; KM.g=[kmSpids('#C8271E',V(-.62,1,.30)),kmSpids('#1a1c1f',V(.62,1,.30))]; KM.g.forEach(function(q){ klem.g.add(q); });
  ['M1','M2','PE'].forEach(function(n){ var o=new THREE.Object3D(); o.position.copy(kmPos(n)).add(V(0,0.012,0)); klem.g.add(o); var el=document.createElement('div'); el.className='lbl kl'; el.textContent=n; el.hidden=true; host.appendChild(el); klemLbl.push({ el:el, o:o, km:1 }); }); }
function kmStart(){ KM.i=0; KM.n=0; KM.t=0; kmFlyt(); kmVis(); }
function kmFlyt(){ KM.fra=KM.til&&KM.g[0].visible?KM.g.map(function(q){ return q.position.clone(); }):null; KM.til=kmRS().map(kmPos); KM.t=0; }
function kmVaelg(k){ if(!klemMaal) document.getElementById('klemBtn').click(); KM.inst=k; if(!KM.kig){ KM.kig=true; kmKig(); } kmStart(); }
function kmKig(){ var a=klem.g.localToWorld(klem.pos.X.clone()), f=1.15/Math.min(1.15,Math.max(.5,host.clientWidth/Math.max(1,host.clientHeight))); ctl.target.copy(a).add(V(.012,0,.004)); cam.position.copy(ctl.target).add(V(.085,.34,.215).multiplyScalar(f)); ctl.update(); }
/* hvert billede: spidserne flytter sig fra klemme til klemme, lasken løftes af, og kompressoren står stille, mens kassen er åben */
/* lukker kassen, rydder målingen og lader kompressoren køre videre med det samme, hvis det var klemkassen, der stoppede den */
function km6Luk(){ if(!km6()||!(klemMaal||KM.stod||KM.inst||KM.fejl)) return; var igen=KM.stod; KM.stod=false; if(klemMaal) document.getElementById('klemBtn').click(); KM.inst=''; KM.fejl=''; KM.lask=true; KM.kig=false; KM.til=null; kmVis(); if(igen&&!spiller&&!olieStop&&!koelStop) document.getElementById('play').click(); }
function km6Frame(dt){ if(!km6()){ if(KM.stod){ KM.stod=false; if(!spiller) document.getElementById('play').click(); } return; }
  if(klemMaal&&spiller&&!KM.stod){ KM.stod=true; document.getElementById('play').click(); kmVis(); }
  if(!klemMaal) km6Luk();
  KM.lf+=((KM.lask?0:1)-KM.lf)*Math.min(1,dt*4); var b=klem.broY; b.position.set(0,-.0135*KM.lf+.05*Math.sin(Math.PI*KM.lf),.105*KM.lf);
  var paa=!!KM.inst&&klemT>.6; KM.g.forEach(function(q){ q.visible=paa&&!!KM.til; }); if(!paa||!KM.til) return;
  KM.t+=dt; var k=Math.min(1,KM.t/.7), e=k*k*(3-2*k); KM.g.forEach(function(q,i){ var t=KM.til[i]; if(KM.fra) q.position.copy(KM.fra[i]).lerp(t,e); else q.position.copy(t); q.position.y+=KM.fra?.030*Math.sin(Math.PI*k):.06*(1-e); });
  if(k>=1&&KM.n<=KM.i){ KM.n=KM.i+1; kmVis(); } if(KM.t>1.7&&KM.n<kmPar().length&&KM.n===KM.i+1){ KM.i++; kmFlyt(); kmVis(); } }
/* «Afspil» med åben kasse: luk den først */
function km6Start(){ if(!km6()||!klemMaal||spiller) return false; KM.stod=true; document.getElementById('klemBtn').click(); return true; }
function km6Panel(S){ var e=KM.el; if(!e){ if(!S) return; e=KM.el=document.createElement('div'); e.id='km6'; var s=document.createElement('style');
    s.textContent='#km6{margin-top:14px}#km6[hidden]{display:none}#km6 .egh{margin-bottom:6px}#kmI{display:grid;grid-template-columns:1fr 1fr;gap:6px}#kmI button{text-align:left;padding:6px 10px}#kmI b{display:inline-block;width:18px;color:var(--ui-accent)}#kmI [aria-pressed=true] b{color:inherit}#kmR{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:10px}#kmR:empty{display:none}#kmR .kmr{padding:5px 4px;font-size:13px;color:var(--ui-muted);text-align:center;line-height:1.35;font-variant-numeric:tabular-nums}#kmR .kmr:only-child{grid-column:1/4}#kmR .kmr b{display:block;font-size:14.5px;color:#14202B;white-space:nowrap}#kmR .kmr.fejl b{color:#B3261E}#kmR .kmr[aria-pressed=true]{background:#e8f0f8;border-color:var(--ui-accent);box-shadow:inset 0 0 0 1px var(--ui-accent)}'+
      '#km6 .kmk{margin:8px 0 0;font-size:13px;color:var(--ui-muted);line-height:1.4}#km6 .kot{margin-top:10px}#kmL{margin-top:8px}#kmF{display:flex;flex-wrap:wrap;gap:6px;margin-top:0}'; document.head.appendChild(s);
    e.innerHTML='<p class="egh">Mål motoren igennem</p><div id="kmI">'+Object.keys(KMN).map(function(k,i){ return '<button type="button" data-k="'+k+'"><b>'+(i+1)+'</b>'+KMN[k][0]+'</button>'; }).join('')+'</div><div id="kmR"></div><p class="kot" role="status"></p><p class="kmk"></p><button type="button" id="kmL"></button><div id="kmS"></div><p class="egh" style="margin-top:14px">Prøv en motor med fejl</p><div class="rk" id="kmF">'+
      [['brud','Afbrudt vikling'],['stel','Forbindelse til huset'],['varm','For varm motor'],['','Rask motor']].map(function(q){ return '<button type="button" data-f="'+q[0]+'">'+q[1]+'</button>'; }).join('')+'</div><p class="kilde">Kun for dig, der må arbejde på el. Tallene er eksempler, og viklingernes modstand er skønnet. Kilder: BITZER KB-130-9, KT-230-4 og Bitzers servicemanual fra USA.</p>';
    var t=document.getElementById('skema'); t.parentNode.insertBefore(e,t.nextSibling); KM.boks=document.createElement('div'); KM.boks.className='cr6til'; KM.boks.hidden=true; host.appendChild(KM.boks);
    e.addEventListener('click',function(ev){ var b=ev.target.closest('button'); if(!b) return; if(b.dataset.k) kmVaelg(b.dataset.k); else if(b.dataset.i){ KM.i=+b.dataset.i; KM.n=Math.max(KM.n,KM.i); kmFlyt(); kmVis(); } else if(b.id==='kmL'){ KM.lask=!KM.lask; kmStart(); } else { KM.fejl=b.dataset.f; kmVaelg({brud:'vikl',stel:'iso',varm:'ptc'}[KM.fejl]||KM.inst||'volt'); } }); }
  var sk=document.getElementById('skema'); if(S) document.getElementById('kmS').appendChild(sk); else e.parentNode.insertBefore(sk,e);   /* på 6-cyl står tegningen under målingen */
  e.hidden=!S; if(S) kmVis(); else KM.boks.hidden=true; }
function kmVis(){ var e=KM.el; if(!e||e.hidden) return; var K=KM.inst, p=K?kmPar():[], faerdig=K&&KM.n>=p.length, daarlig=false;
  e.querySelectorAll('[data-k]').forEach(function(b){ b.setAttribute('aria-pressed',String(b.dataset.k===K)); }); e.querySelectorAll('[data-f]').forEach(function(b){ b.setAttribute('aria-pressed',String(!!K&&b.dataset.f===KM.fejl)); });
  document.getElementById('kmR').innerHTML=p.map(function(q,i){ var v=kmVal(i), m=i<KM.n; if(m&&!v[1]) daarlig=true; return '<button type="button" class="kmr'+(m&&!v[1]?' fejl':'')+'" data-i="'+i+'" aria-pressed="'+(i===KM.i)+'"><span>'+q.join(' – ')+'</span><b>'+(m?v[0]:'…')+'</b></button>'; }).join('');
  e.querySelector('.kmk').textContent=K?KMN[K][1]:''; var t=e.querySelector('.kot'), x=!K&&!klemMaal?'':K&&!faerdig?'Måler …':kmTekst(); t.hidden=!x; if(t.innerHTML!==x) t.innerHTML=x; t.classList.toggle('adv',!!faerdig&&daarlig);
  var L=document.getElementById('kmL'); L.hidden=!(K==='vikl'||K==='iso'); L.textContent=KM.lask?'Tag stjernelasken af':'Sæt stjernelasken på';
  klemLbl.forEach(function(l){ if(l.km) l.el.style.visibility=K?'':'hidden'; });   /* M1, M2 og PE vises kun, når der måles */
  document.getElementById('skema').innerHTML=K?kmSvg():skemaSVG('Y'); var B=KM.boks; B.hidden=!K; if(K){ var v=kmVal(KM.i), m=KM.i<KM.n; B.innerHTML='<b>'+p[KM.i].join(' – ')+': '+(m?v[0]:'…')+'</b><span>'+KMN[K][1].split('. ')[0].replace(/\.$/,'')+'.</span>'; B.classList.toggle('fra',m&&!v[1]); } }
