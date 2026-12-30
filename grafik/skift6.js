/* ── 6CTEU-50LK: skift af ventilpladen, trin for trin ──
   Rækkefølgen følger BITZER Service Guide §6.5 (skruer, topstykke, plade, ny pakning, ny plade, ny pakning, topstykke, spænd over kryds i mindst to trin). CO₂-topstykket med CRII: KT-101-3 §7.2 og KW-234-2.
   Momenter: AW-100-7 kap. 12 og KB-130-9 §10.1.1 (M10 med pakning: 80 Nm, CO₂-topstykker fra serienummer 1602514314: 70 Nm). Trykløs, trykprøve, vakuum og start: KB-130-9 og KT-101-3.
   De tre skruer i CRII-flangen sidder på pladserne for topstykkets egne skruer, så topstykket holdes af 13 + 3 = 16. Skruernes nummerorden er et eksempel, for Bitzer skriver kun «over kryds».
   Alt styres af ét tal, sk6.T: trin n spiller fra T = n−1 til T = n, og hver dels plads regnes ud fra T. Derfor virker frem, tilbage og hop altid ens */
var sk6={paa:false,klar:false,bi:1,valgt:null,B:null,trin:1,T:0,maal:0,fart:1,vent:0,lbl:[],boks:null,kam:null,selv:false,gas:false,spil:false,faerdig:false};
/* rækkefølgen, når skruerne spændes: [x, z] som i BOLT6, fra midten og ud, på skift mellem siderne */
var SKO=[[0,-0.015],[0,0.023],[0.0215,-0.0475],[-0.0215,0.062],[-0.0215,-0.0475],[0.0215,0.062],[0.0535,-0.0475],[-0.0535,0.0463],[-0.0535,-0.0475],[0.0535,0.0463],[0.084,-0.0325],[-0.084,0.032],[-0.084,-0.0325],[0.084,0.032],[0.084,0],[-0.084,0]];
/* [overskrift, tekst, varighed i sekunder] */
var SKT=[
 ['Pump ned til receiveren','<p>Stop kompressoren. Med en knækket ventil kan den tage mere skade af at køre videre.</p><p>Luk så for væsken ud af receiveren (V-633 på rørdiagrammet), og lad de andre kompressorer suge kølemidlet ud af fordamperne. Det skal ligge i receiveren, før du går i gang.</p><p><a class="sk6l" href="../2D/roerdiagram.html#pumpdown">Vælg selv ventilerne på rørdiagrammet ›</a></p>',2.5],
 ['Sluk strømmen, og tag spolen af','<p>Slå strømmen fra på hovedafbryderen. Lås den, og mål, at der ikke er spænding.</p><p>Skru så møtrikken af CRII-spolen (nøgle 14), og løft spolen af. Nu er ledningen fri.</p>',3.5],
 ['Luk ventilerne, og tag trykket af','<p>Luk ventilen på sugesiden (SL), ventilen på tryksiden (DL) og olien til kompressoren. Sug resten af kølemidlet ud, til begge manometre viser 0 bar(g).</p><p class="sk6a"><b>Pas på:</b> CO₂ kan blive til tøris, når trykket falder hurtigt. Brug briller og handsker, og sørg for god udluftning.</p>',3],
 ['Skru de 16 skruer ud','<p>13 skruer har sekskanthoved (top 17). De sidste 3 sidder i CRII-ventilens flange (TX50).</p><p>Løsn alle lidt over kryds, før du skruer dem helt ud. De har forskellig længde, så læg mærke til, hvor de sidder.</p>',8],
 ['Løft topstykket af','<p>Tag CRII-ventilen af med pakning og fjeder. Løft så topstykket af.</p><p>Nedefra ser du de to kamre. Broen midt på den øverste pakning holder sugegas og trykgas adskilt.</p>',5],
 ['Løft ventilpladen af','<p><b>Her er fejlen:</b> Den ene trykventil er knækket, så trykgassen løb tilbage i cylinderen.</p><p>Find alle løse stumper, og se efter ridser i cylindrene.</p>',3],
 ['Rens fladerne','<p>Fjern alle rester af de gamle pakninger på blokken og topstykket. Rens også gevindene.</p><p>Pas på, at der ikke falder snavs ned i cylindrene.</p>',4.5],
 ['Læg ny pakning og ny plade på','<p>Brug kun nye pakninger fra Bitzer. Pakninger med metal må ikke få olie. Styrestifter holder pakning og plade på plads.</p><p>Den nye plade kan se lidt anderledes ud end den gamle. Det er helt normalt.</p>',4],
 ['Sæt topstykket på','<p>Læg den nye øverste pakning på, og sæt topstykket og CRII-ventilen på igen. Ventilen får ny pakning og ny fjeder.</p><p>Brug nye skruer, og skru dem i med hånden. Hver længde skal i de rigtige huller.</p>',6],
 ['Spænd over kryds i to omgange','<p>Spænd først alle skruer til halvt moment. Tag så en omgang mere til fuldt moment. Så bliver pakningen presset jævnt sammen.</p><table class="sk6t"><caption>M10-skruer i topstykket</caption><thead><tr><th scope="col">Serienummer</th><th scope="col">1. omgang</th><th scope="col">2. omgang</th></tr></thead><tbody><tr><th scope="row">Fra 1602514314</th><td>35 Nm</td><td>70 Nm</td></tr><tr><th scope="row">Lavere numre</th><td>40 Nm</td><td>80 Nm</td></tr></tbody></table><p>Serienummeret står på typeskiltet. Numrene på modellen er et eksempel på en rækkefølge.</p>',17],
 ['Prøv, om det er tæt','<p>Prøv kompressoren med tørt kvælstof, aldrig med ilt. Prøvetrykket er 1,1 gange det højeste tilladte tryk på typeskiltet. Sugesiden og tryksiden har hver sin grænse.</p><p>Sug den bagefter tom til under 1 mbar. Kompressoren må aldrig få strøm, mens der er vakuum.</p><p class="sk6a"><b>Pas på:</b> Et topstykke, der er sat forkert på, kan sprænge. Hold afstand under prøven.</p>',4],
 ['Sæt spolen på, og start','<p>Sæt spolen på igen (5 Nm). Fyld CO₂ på som gas, åbn ventilerne, og slå strømmen til. Olien skal være varm, før du starter.</p><p>Hold øje med oliestanden og trykgassen. Den skal være omkring 100 °C ved normal drift.</p><p><b>Find også årsagen:</b> En ventil knækker tit, fordi der kommer væske med sugegassen.</p>',3]];
function sk6L(a,b){ var t=(sk6.T-a)/(b-a); return t<0?0:t>1?1:t; }
function sk6S(t){ t=t<0?0:t>1?1:t; return t*t*(3-2*t); }
function sk6R(a,b){ return sk6S(sk6L(a,b)); }
/* panelets del: laves én gang, og flyttes ind i emnet «Skift ventilplade» af kompressor-panel.js */
function sk6Panel(){ if(document.getElementById('skiftBox')) return; var st=document.createElement('style'), b=document.createElement('div'), foer=document.getElementById('gasForkl');
  st.textContent='.sk6nav{display:grid;grid-template-columns:1fr auto 1fr;gap:10px;align-items:center;margin:0 0 12px} .sk6nav b{font-size:14px;font-variant-numeric:tabular-nums;white-space:nowrap} #skNaes{background:#215E99;border-color:#215E99;color:#fff;font-weight:600} #skNaes:hover{background:#1b4e80} .sk6bar{height:5px;border-radius:3px;background:#dfe6ec;overflow:hidden;margin:0 0 12px} .sk6bar i{display:block;height:100%;background:#215E99;border-radius:3px;transition:width .3s}'+
    '#skTrin h3{margin:0 0 6px;font-size:17px;line-height:1.3} #skX p{margin:0 0 10px;font-size:15px;line-height:1.5} #skX .sk6a{border-left:4px solid #E58A00;background:#FFF6E5;padding:8px 12px;border-radius:0 6px 6px 0} .sk6t{width:100%;border-collapse:collapse;font-size:14px;font-variant-numeric:tabular-nums;margin:0 0 10px} .sk6t caption{text-align:left;font-weight:600;font-size:13.5px;color:var(--ui-muted);padding-bottom:2px} .sk6t th,.sk6t td{padding:6px 0;border-bottom:1px solid var(--ui-rule);text-align:right;font-weight:400} .sk6t th:first-child{text-align:left}'+
    '.sk6i>.ekort{display:none} .sk6i>.eh{margin-bottom:12px} #skTrin[hidden],#skFaerdig[hidden]{display:none} #skFaerdig{margin:0 0 12px;font-size:15px;line-height:1.5} #skListe button{align-items:center} #skX .sk6l{display:inline-block;border:1px solid #215E99;border-radius:6px;padding:9px 14px;color:#215E99;font-weight:600;text-decoration:none} #skX .sk6l:hover{background:#EAF1F8} #skX .sk6l:focus-visible{outline:2px solid #215E99;outline-offset:2px} .lbl.ol6.sk6{padding:3px 11px} .lbl.ol6.sk6 i{display:none} .lbl.cr6.sk6{transform:translate(-50%,-50%)} .lbl.cr6.sk6 u{left:50%} .smal .lbl.ol6.sk6:not(.uden){padding:3px 9px;font-size:12px} .smal .lbl.ol6.sk6:not(.uden) span{display:inline} .lbl.ol6.sk6.roed{background:#C0392B} .lbl.ol6.sk6.groen{background:#1E7145}';
  document.head.appendChild(st); b.id='skiftBox';
  b.innerHTML='<p id="skFaerdig" hidden><b>✓ Ventilpladen er skiftet,</b> og kompressoren kører igen.</p><div class="rk ctrl"><button type="button" id="skiftBtn">Skift ventilpladen</button></div><div id="skTrin" hidden><div class="sk6nav ctrl"><button type="button" id="skFor">‹ Forrige</button><b id="skNr"></b><button type="button" id="skNaes">Næste ›</button></div><div class="sk6bar" aria-hidden="true"><i></i></div><div aria-live="polite"><h3 id="skT"></h3><div id="skX"></div></div><div class="rk ctrl"><button type="button" id="skIgen">Vis trinnet igen</button></div>'+
    '<details class="efold"><summary>Alle trin</summary><ol class="nrliste" id="skListe"></ol></details><details class="efold"><summary>Kilder</summary><p class="kilde">Rækkefølgen er fra BITZER Service Guide §6.5. Topstykket med CRII er fra KT-101-3 §7.2 og KW-234-2, hvor Bitzer også viser film af det. Momenterne er fra AW-100-7 og KB-130-9 §10. Trykprøve, vakuum og start er fra KB-130-9 §6. Se altid i den nyeste udgave, før du arbejder på et rigtigt anlæg.</p><p class="kilde">Skønnet på modellen: skruernes nummerorden og længder og pladsen til de to huller, hvor sugegas og trykgas går gennem pladen.</p></details></div>';
  foer.parentNode.insertBefore(b,foer); var ol=document.getElementById('skListe');
  SKT.forEach(function(q,i){ var li=document.createElement('li'); li.innerHTML='<button type="button"><i>'+(i+1)+'</i><span><b>'+q[0]+'</b></span></button>'; li.firstChild.onclick=function(){ sk6Til(i+1); }; ol.appendChild(li); });
  document.getElementById('skiftBtn').onclick=function(){ sk6Vis(); }; document.getElementById('skFor').onclick=function(){ if(sk6.trin>1) sk6Til(sk6.trin-1,true); };
  document.getElementById('skNaes').onclick=function(){ if(sk6.trin<SKT.length) sk6Til(sk6.trin+1); else sk6Faerdig(); }; document.getElementById('skIgen').onclick=function(){ sk6Til(sk6.trin); };
  document.addEventListener('click',function(e){ var t=e.target.closest&&e.target.closest('button'); if(!sk6.paa||sk6.selv||!t) return;
    if(t.id==='play'){ e.stopPropagation(); e.preventDefault(); sk6.besked=3; return; }      /* strømmen er låst, mens der arbejdes */
    if(/^(nulstil|stempelBtn|ventilBtn|gasBtn|rontBtn|termoBtn|olieBtn|pumpeBtn|criiBtn|crii1Btn|motorBtn|feltBtn|koelBtn|klemBtn|folgBtn|pakkeBtn|manoBtn|navnBtn|maalBtn|tilslBtn|grafikBtn)$/.test(t.id)) sk6Slut(); },true);
  ['snit','spr'].forEach(function(id){ document.getElementById(id).addEventListener('input',function(){ sk6Slut(); },true); });
  ctl.addEventListener('start',function(){ sk6.kam=null; }); }      /* tager man selv fat i modellen, slipper den automatiske kørsel */
function sk6Byg(){ sk6.lbl.forEach(function(l){ l.el.remove(); }); if(sk6.boks) sk6.boks.remove(); sk6.lbl=[]; sk6.boks=null; sk6.B=null; sk6.kam=null; if(sk6.paa){ sk6.paa=false; host.classList.remove('nrvis'); if(!sk6.spil!==!spiller) sk6Spil(sk6.spil); if(sk6.gas&&!visGas) document.getElementById('gasBtn').click(); }
  sk6Panel(); sk6.klar=komp.userData.T.cyl===6&&!!(anim.crii&&anim.crii[1]&&anim.crii[1].VE); sk6.valgt=null; sk6.faerdig=false; sk6Ui(); document.getElementById('skiftBox').hidden=!sk6.klar; }
function sk6Spil(til){ if(spiller!==til){ sk6.selv=true; document.getElementById('play').click(); sk6.selv=false; } }

/* ── delene, der kun bruges her ── */
function sk6Tal(n){ var c=document.createElement('canvas'), t; c.width=c.height=96; t=new THREE.CanvasTexture(c); t.encoding=THREE.sRGBEncoding; var s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthTest:false,depthWrite:false,toneMapped:false})); s.renderOrder=9; s.userData={n:n,k:-1,c:c}; return s; }
function sk6TalFarve(s,k){ if(s.userData.k===k) return; s.userData.k=k; var x=s.userData.c.getContext('2d'); x.clearRect(0,0,96,96); x.beginPath(); x.arc(48,48,43,0,7); x.fillStyle=['#ffffff','#F2B233','#1E7145'][k]; x.fill(); x.lineWidth=6; x.strokeStyle='#14202B'; x.stroke(); x.fillStyle=k===2?'#ffffff':'#14202B'; x.font='700 '+(s.userData.n>9?46:54)+'px Inter,"Segoe UI",system-ui,sans-serif'; x.textAlign='center'; x.textBaseline='middle'; x.fillText(s.userData.n,48,51); s.material.map.needsUpdate=true; }
function sk6Snavs(){ var c=document.createElement('canvas'), x, s=7, i; c.width=512; c.height=410; x=c.getContext('2d'); function r(){ s=(s*16807)%2147483647; return s/2147483647; }
  for(i=0;i<520;i++){ var g=30+r()*34|0; x.fillStyle='rgba('+(g+(i%5?0:22))+','+(g+(i%5?0:9))+','+g+','+(0.10+r()*0.34)+')'; x.beginPath(); x.ellipse(r()*512,r()*410,4+r()*26,3+r()*9,r()*3.14,0,7); x.fill(); } var t=new THREE.CanvasTexture(c); t.encoding=THREE.sRGBEncoding; return t; }
function sk6Dele(bi){ var B=sk6.B; if(B&&B.bi===bi&&B.komp===komp) return B; if(B){ B.rod.parent&&B.rod.parent.remove(B.rod); B.vaek(); }
  var ud=komp.userData, h=ud.spr.hoveder[bi], a=ud.dim.banker[bi]*Math.PI/180, fl=FL6[bi], f=bi===0?-1:1, cr=anim.crii[bi], g=ud.geo, i;
  B=sk6.B={komp:komp,bi:bi,h:h,a:a,fl:fl,f:f,cr:cr,u:h.u.clone(),F:V(0,-Math.sin(a),Math.cos(a)).multiplyScalar(f),m:V((ud.dim.cxs[0]+ud.dim.cxs[1])/2+XO6[bi],g.ay,0).addScaledVector(h.u,g.vpl)};
  /* rod: bankens egne akser med nulpunkt i ventilpladens underside. x langs akslen, y ud ad banken, z som i BOLT6. B.zF: vejen ud mod beskueren */
  var rod=B.rod=new THREE.Group(), sm=[]; B.zF=f*fl; rod.position.copy(B.m); rod.rotation.set(a,fl<0?Math.PI:0,0); komp.add(rod); rod.visible=false;
  function ny(par,geo,m,del,x,y,z){ var e=new THREE.Mesh(geo,m); e.position.set(x||0,y||0,z||0); e.castShadow=e.receiveShadow=true; e.userData.del=del; par.add(e); return e; }
  function cyl(r1,r2,hh,n){ return new THREE.CylinderGeometry(r1,r2,hh,n||24); }
  function cirkel(x,z,r){ var p=new THREE.Path(); p.absarc(x,-z,r,0,Math.PI*2,true); return p; }
  function skiver(L,y,m,par,del){ var G=new THREE.ShapeGeometry(L.map(function(q){ var s=new THREE.Shape(); s.absarc(q[0],-q[1],q[2],0,Math.PI*2,false); return s; }),22).rotateX(-Math.PI/2); return ny(par,G,m,del,0,y,0); }
  function kopi(e){ sm.push(e); return e; }
  var ST=mat('#c6cdd3',{m:.75,r:.34,klip:1}), MO=mat('#15191d',{r:.85,klip:1}), HR=hulR6(ud.dim.hulD);
  /* blokkens pakflade: planslebet, med huller til boringer, skruer, sugegas og trykgas. Ovenpå ligger resterne af den gamle pakning */
  function flade(m,y){ var s=omr6(-0.0016); [-1,1].forEach(function(q){ s.holes.push(cirkel(q*ud.dim.dx/2,0,HR)); }); var G=new THREE.ShapeGeometry(s,40).rotateX(-Math.PI/2), P=G.attributes.position, U=G.attributes.uv, j; for(j=0;j<P.count;j++) U.setXY(j,(P.getX(j)+0.1)/0.2,(P.getZ(j)+0.08)/0.16); return ny(rod,G,m,'cylinderblok',0,y,0); }
  B.flade=flade(ST,-0.0013); B.snavs=flade(new THREE.MeshStandardMaterial({map:sk6Snavs(),transparent:true,roughness:.9,metalness:0,depthWrite:false}),-0.00118); B.snavs.castShadow=false;
  B.huller=skiver(BOLT6.map(function(q){ return [q[0],q[1],0.0050]; }).concat([[-0.0705*fl,-0.0330,0.0068],[0.0690*fl,0.0325,0.0073]]),-0.00122,MO,rod,'cylinderblok'); B.huller.castShadow=false;
  /* den gamle plade: den ene trykventil er knækket ved roden og har drejet sig ud under fangeren */
  var p=anim.pistons.filter(function(q){ return q.bank===bi; })[0], G2=p.tv.geometry.clone(), zb=p.tv.userData.z0-ud.dim.hulD*0.06; G2.attributes.position.array.set(p.tv.userData.base); G2.translate(0,0,-zb); G2.computeVertexNormals(); B.tv=p.tv;
  B.doed=ny(p.tv.parent,G2,new THREE.MeshStandardMaterial({color:'#e23b2e',emissive:'#a01810',emissiveIntensity:.7,roughness:.4,metalness:.3,side:THREE.DoubleSide,clippingPlanes:[clip]}),'trykventil',p.tv.position.x-0.0014,0.0004,zb+0.0020); B.doed.rotation.y=-1.0; kopi(B.doed);
  /* pakningerne lægges i bankens akser, så de kan flyttes uden pladen */
  B.ventil=h.vg.children.filter(function(q){ return q.userData.del==='ventilplade'; })[0]; B.nyp=mat('#cdd4d9',{m:.7,r:.36,klip:1}); B.pak=B.ventil.children.filter(function(q){ return q.userData.del==='pakning'; }).sort(function(q,r){ return q.position.y-r.position.y; });
  /* skruerne: de gamle (malet over) og de nye (blanke). Skaftet ses kun, når de er på vej ud eller ind */
  var bg=h.g.children.filter(function(q){ return q.userData.bolte6; })[0], L=[]; bg.children.forEach(function(q){ L.push({o:q,tx:0}); }); cr.VE.children.forEach(function(q){ if(!q.isMesh) L.push({o:q,tx:1}); });
  var NYM=mat('#d3d9de',{m:.85,r:.26,klip:1}); B.skruer=SKO.map(function(k,nr){ var b=L.slice().sort(function(q,r){ return Math.hypot(q.o.position.x-k[0],q.o.position.z-k[1])-Math.hypot(r.o.position.x-k[0],r.o.position.z-k[1]); })[0], q=b.o.position, y0=q.y+(b.tx?0.0384:0), n=new THREE.Group(), l=b.tx?0.0800:y0+0.0180;
    if(b.tx) y0=q.y+0.0384; ny(n,b.tx?cyl(0.0060,0.0060,0.0060,24):cyl(0.0082,0.0100,0.0064,6),NYM,'topstykke',0,0.0031,0); if(b.tx) ny(n,cyl(0.0030,0.0030,0.0004,6),MO,'topstykke',0,0.0062,0); else ny(n,cyl(0.0104,0.0104,0.0012,24),NYM,'topstykke',0,0.0005,0);
    ny(n,cyl(0.0049,0.0049,l,16),NYM,'topstykke',0,-l/2,0); var gs=kopi(ny(b.o,cyl(0.0049,0.0049,l,16),NYM,'topstykke',0,-l/2,0)); n.position.set(q.x,y0,q.z); rod.add(n);
    var hd=b.tx?null:kopi(ny(bg,new THREE.CircleGeometry(0.0056,20).rotateX(-Math.PI/2),MO,'topstykke',q.x,q.y+0.0003,q.z)), t=sk6Tal(nr+1); t.position.set(q.x,y0+0.012,q.z); rod.add(t); return {o:b.o,oy:q.y,n:n,y0:y0,tx:b.tx,sk:gs,hd:hd,tal:t}; });
  /* det, der kommer til syne: ankerrøret under spolen og ventilsædet under flangen */
  var q6=CR6; B.anker=kopi(ny(cr.VE,cyl(0.0046,0.0046,0.0360,20),mat('#c9ced2',{m:.8,r:.28,klip:1}),'crii',0,q6.fl+0.0350,q6.z)); B.saede=[skiver([[0,q6.z-0.002,0.0215]],q6.top+0.0004,ST,cr.top,'crii'),skiver([[0,q6.z,0.0122],[-0.0205,0.0645,0.0052],[0.0205,0.0645,0.0052],[0,0.0235,0.0052]],q6.top+0.0006,MO,cr.top,'crii'),skiver([[0,q6.z,0.0092]],q6.top+0.0008,mat('#c4a24a',{m:.8,r:.3,klip:1}),cr.top,'styrestempel')]; B.saede.forEach(kopi);
  /* værktøj: top, skralde og skaft. Skaftet peger væk fra beskueren, så det ikke dækker skruerne */
  var K=B.noegle=new THREE.Group(), KS=mat('#dfe4e8',{m:.9,r:.22}), KG=mat('#23282d',{r:.6}); rod.add(K); [[cyl(0.0118,0.0118,0.0260),0.0150],[cyl(0.0075,0.0075,0.0120),0.0330],[cyl(0.0170,0.0170,0.0160,32),0.0450]].forEach(function(k){ ny(K,k[0],KS,'topstykke',0,k[1],0); });
  var arm=new THREE.Group(); arm.position.y=0.0450; arm.rotation.x=-B.zF*-0.16; K.add(arm); ny(arm,cyl(0.0056,0.0056,0.1900).rotateX(Math.PI/2),KS,'topstykke',0,0,-B.zF*0.105); ny(arm,cyl(0.0098,0.0098,0.0800).rotateX(Math.PI/2),KG,'topstykke',0,0,-B.zF*0.205); B.arm=arm;
  B.klud=ny(rod,rboks(0.052,0.010,0.040,0.0045),mat('#eceae4',{r:.95}),'cylinderblok');
  /* grøn ring langs samlingen: her skal der være tæt */
  var s1=omr6(0.0052); s1.holes.push(new THREE.Path(omr6(0.0016).getPoints().reverse())); B.ring=ny(rod,new THREE.ExtrudeGeometry(s1,{depth:0.0098,bevelEnabled:false}).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:'#2BB673',transparent:true,opacity:.8,toneMapped:false,depthWrite:false}),'pakning',0,-0.0014,0); B.ring.castShadow=false;
  /* spolens ledning, som følger med, når spolen flyttes */
  B.kab=ny(komp,new THREE.BufferGeometry(),cr.kab.material,'crii'); B.kab.visible=false; B.kabS=-1;
  B.kanal=(ud.broData||[]).filter(function(q){ return q.bi===bi; }).map(function(q){ return q.mesh; }); B.ve0=cr.VE.position.clone(); B.sp0=cr.SP.position.clone();
  B.vaek=function(){ sm.forEach(function(e){ if(e.parent) e.parent.remove(e); }); if(B.kab.parent) B.kab.parent.remove(B.kab); };
  sk6.lbl.forEach(function(l){ l.el.remove(); }); sk6.lbl=[]; sk6Maerker(B); return B; }
function hulR6(d){ return d/2+0.0015; }

/* ── mærkater: [trin, tekst, del, mærkets plads, punktet, farve] i delens egne akser ── */
function sk6Maerker(B){ var hr=klem.hinge.rotation.x; klem.hinge.rotation.x=0; S.updateMatrixWorld(true); var z=B.zF, ud=komp.userData, kb=new THREE.Box3().setFromObject(ud.spr.klem), km=komp.worldToLocal(kb.getCenter(new THREE.Vector3())), top=B.cr.top, sl=ud.slP, dl=ud.dlP; km.y=komp.worldToLocal(kb.max.clone()).y; klem.hinge.rotation.x=hr;      /* mål kassen med lukket låg, også når den lige har været åben */
  [[1,'De andre suger videre',komp,sl.clone().add(V(-0.02,0.15,0)),sl.clone().add(V(0,0.02,0))],[1,'Kompressoren er stoppet',komp,km.clone().add(V(0.02,0.06,0)),km.clone().add(V(0,-0.01,0))],
   [2,'Strømmen er afbrudt og låst',komp,km.clone().add(V(0.02,0.06,0)),km.clone().add(V(0,-0.01,0))],[2,'Spolen er løftet af',B.cr.SP,V(0,0.110,CR6.z),V(0,0.066,CR6.z)],
   [3,'SL er lukket',komp,sl.clone().add(V(-0.02,0.13,0)),sl.clone().add(V(0,0.02,0))],[3,'DL er lukket',komp,dl.clone().add(V(0.05,0.09,0)),dl.clone()],
   [4,'3 skruer i CRII-flangen',B.rod,V(-0.02*B.fl,0.105,CR6.z+0.030),V(0,0.064,0.0235)],[4,'13 skruer med sekskanthoved',B.rod,V(0.075*B.fl,0.100,-0.050),V(0.0535*B.fl,0.058,-0.0475)],
   [5,'Sugekammer',top,V(0.060*B.fl,-0.045,0.060),V(0.045*B.fl,-0.026,0.022)],[5,'Trykkammer',top,V(-0.060*B.fl,-0.045,-0.055),V(-0.045*B.fl,-0.026,-0.022)],[5,'Gammel øverste pakning',B.pak[1],V(-0.045*B.fl,0.010,z*0.085),V(-0.030*B.fl,0,z*0.050)],
   [6,'Knækket trykventil',B.doed,V(0.020,0.050,z*0.030),V(0,0.007,0.008),'roed'],[6,'Gammel nederste pakning',B.rod,V(0.075*B.fl,0.040,-z*0.050),V(0.090*B.fl,0,-z*0.010)],
   [7,'Blokkens pakflade',B.rod,V(-0.070*B.fl,0.040,-z*0.060),V(-0.080*B.fl,0,-z*0.020)],
   [8,'Ny ventilplade',B.ventil,V(-0.060*B.fl,0.055,-z*0.030),V(-0.050*B.fl,0.004,-z*0.015)],[8,'Ny nederste pakning',B.rod,V(0.075*B.fl,-0.020,z*0.095),V(0.060*B.fl,-0.0007,z*0.0585)],
   [9,'Ny øverste pakning',B.rod,V(0.060*B.fl,-0.030,z*0.095),V(0.050*B.fl,0.0077,z*0.0585)],[9,'Nye skruer, skruet i med hånden',B.rod,V(-0.030*B.fl,0.115,-z*0.030),V(-0.0535*B.fl,0.066,0.0463)],
   [11,'Skal være tæt hele vejen rundt',B.rod,V(-0.050*B.fl,-0.030,z*0.105),V(-0.040*B.fl,0.0035,z*0.0600),'groen'],
   [12,'Spolen er på igen: 5 Nm',B.cr.SP,V(0,0.110,CR6.z),V(0,0.074,CR6.z)]
  ].forEach(function(q){ var l=maerke6(q[2],'',q[1],q[3],q[4]); l.el.classList.add('sk6'); if(q[5]) l.el.classList.add(q[5]); l.trin=q[0]; sk6.lbl.push(l); }); }

/* mærket står med en streg ind til punktet. Det holdes inden for billedet og væk fra boksen øverst og knapperne nederst.
   Dækker det et punkt eller et andet mærke, flytter det sig til den nærmeste ledige plads, helst på samme side af sit eget punkt */
var SK6FLYT=(function(){ var L=[], x, y; for(x=-90;x<=90;x+=15) for(y=-60;y<=60;y+=10) L.push([x,y]); return L.sort(function(a,b){ return Math.hypot(a[0],a[1])-Math.hypot(b[0],b[1]); }); })();
function sk6Maerk(){ var W=cv.clientWidth, H=cv.clientHeight, a=new THREE.Vector3(), b=new THREE.Vector3(), bk=sk6.boks, bw=bk.offsetLeft+bk.offsetWidth+8, bh=bk.offsetTop+bk.offsetHeight+8, bund=document.getElementById('play').getBoundingClientRect().top<cv.getBoundingClientRect().bottom?76:8, sat=[];      /* på mobil står knapperne under billedet */
  var L=sk6.lbl.filter(function(l){ return !l.el.hidden; }).map(function(l){ l.el.style.display=''; l.o.getWorldPosition(a).project(cam); l.o2.getWorldPosition(b).project(cam); return {l:l,hw:l.el.offsetWidth/2,hh:l.el.offsetHeight/2,x:(a.x+1)/2*W,y:(1-a.y)/2*H,px:(b.x+1)/2*W,py:(1-b.y)/2*H}; });
  L.forEach(function(q){ var w=q.hw+8, h=q.hh+6, X=Math.max(w,Math.min(W-w,q.x)), Y=q.y, n=SK6FLYT.length, over=q.y<q.py, i, x, y, fri; if(X-w<bw) Y=Math.max(Y,bh+h); Y=Math.max(h,Math.min(H-bund-h,Y)); x=X; y=Y;
    for(i=0;i<2*n;i++){ x=X+SK6FLYT[i%n][0]; y=Y+SK6FLYT[i%n][1]; if(i<n&&(y<q.py)!==over||x<w||x>W-w||y<h||y>H-bund-h||x-w<bw&&y<bh+h) continue;
      fri=L.every(function(p){ return Math.abs(p.px-x)>q.hw+10||Math.abs(p.py-y)>q.hh+10; })&&sat.every(function(p){ return Math.abs(p.x-x)>p.hw+q.hw+4||Math.abs(p.y-y)>p.hh+q.hh+4; }); if(fri) break; }
    if(!fri){ x=X; y=Y; } sat.push({x:x,y:y,hw:q.hw,hh:q.hh});
    var s=q.l.el.firstChild.style, dx=q.px-x, dy=q.py-y, t=Math.min(1,q.hw/Math.max(1e-6,Math.abs(dx)),q.hh/Math.max(1e-6,Math.abs(dy)));      /* stregen begynder ved mærkets kant, så den ikke går hen over teksten */
    q.l.el.style.left=(cv.offsetLeft+x)+'px'; q.l.el.style.top=(cv.offsetTop+y)+'px'; s.left='calc(50% + '+(dx*t)+'px)'; s.top='calc(50% + '+(dy*t)+'px)'; s.width=Math.hypot(dx,dy)*(1-t)+'px'; s.transform='rotate('+Math.atan2(dy,dx)+'rad)'; }); }

/* ── hver dels plads ud fra T ── */
/* flyt en gruppe, der er tegnet i kompressorens akser: du ud ad banken, dF mod beskueren, dx langs akslen, v = hældning om punktet p */
function sk6Flyt(g,du,dF,dx,v,hojde){ var B=sk6.B, P=B.m.clone().addScaledVector(B.u,hojde), q=g.quaternion.setFromAxisAngle(V(1,0,0),v*B.f); g.position.copy(P).sub(P.clone().applyQuaternion(q)).addScaledVector(B.u,du).addScaledVector(B.F,dF); g.position.x+=dx; }
function sk6Pose(){ var B=sk6.B, T=sk6.T, z=B.zF, i, t, q, r1, r2;
  /* spolen og dens ledning */
  t=T<6?sk6L(1.35,1.95):1-sk6L(11.05,11.7); r1=sk6S(t*2.2); r2=sk6S(t*1.6-0.6); var od=V(0.112*r2,0,0).addScaledVector(B.u,0.052*r1-(B.bi===1?0.112:0.100)*r2).addScaledVector(B.F,(B.bi===1?0.070:-0.050)*r2);
  B.cr.SP.position.copy(B.sp0).add(V(od.x*B.fl,od.dot(B.u),od.dot(B.F)*z)); B.anker.visible=t>0; var fri=t>0; B.cr.kab.visible=!fri; B.kab.visible=fri;
  if(fri&&Math.abs(B.kabS-t)>1e-4){ B.kabS=t; var W=[1,1,0.62,0.30,0.08,0,0,0,0]; B.kab.geometry.dispose(); B.kab.geometry=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(B.cr.KP.map(function(k,j){ return k.clone().addScaledVector(od,W[j]||0); }),false,'centripetal'),70,0.0030,8,false); }
  /* topstykket løftes, føres bagud og vippes, så man ser ind i de to kamre */
  t=T<6?sk6L(4.22,4.66):1-sk6L(8.20,8.50); r1=sk6S(t/0.55); r2=sk6S((t-0.35)/0.65); q=T<6.5?sk6R(5.05,5.5):1-sk6R(8.02,8.20); sk6Flyt(B.h.g,0.085*r1+0.045*r2+0.10*q,-0.112*r2-0.10*q,0,-1.92*r2,0.030);     /* q: helt af vejen, mens pladen skiftes */
  /* CRII-ventilen (hører til topstykket, men tages af for sig) */
  t=T<6?sk6L(4,4.22):1-sk6L(8.48,8.68); r1=sk6S(t*1.8); r2=sk6S(t*1.8-0.8); B.cr.VE.position.set(B.ve0.x+0.20*r2*B.fl,B.ve0.y+0.050*r1,B.ve0.z+z*0.02*r2); B.cr.VE.visible=t<0.999;
  /* pladen: vises skråt foran, så både porte, ventiler og cylindre kan ses */
  var gl=T<6.20, pv=gl||T>7.351; t=gl?sk6L(5.08,5.80):1-sk6L(7.35,7.95); r1=sk6S(t/0.35); r2=sk6S((t-0.25)/0.75); q=gl?sk6R(6,6.2):0; sk6Flyt(B.h.vg,0.046*r1,0.128*r2+0.16*q,0,0.16*r2,0.004); B.h.vg.visible=pv;
  B.doed.visible=gl; B.tv.visible=!gl; B.ventil.material=gl?B.vm:B.nyp;
  /* pakningerne */
  function pak(m,y,ude,vis){ var s1=sk6S(ude/0.35), s2=sk6S((ude-0.25)/0.75); m.position.set(0,y+0.030*s1,z*0.135*s2); m.rotation.x=z*0.16*s2; m.visible=vis; }
  pak(B.pak[1],0.0077,T<6?sk6L(4.70,5):1-sk6L(8,8.18),T<5.06||T>8.001); pak(B.pak[0],-0.0007,T<6.5?sk6L(6.20,6.42):1-sk6L(7,7.32),T<6.42||T>7.001);
  /* snavset forsvinder, hvor kluden har været */
  t=sk6L(6.46,6.96); B.snavs.visible=T<6.96; B.snavs.material.opacity=1-t; B.klud.visible=t>0&&t<1; B.klud.position.set(0.068*Math.sin(t*19),0.0042,-0.040+0.085*t); B.klud.rotation.y=Math.sin(t*11)*0.35;
  /* skruer: løsnes lidt, skrues ud, nye skrues i med hånden og spændes i to omgange */
  var ak=-1, vink=0, N=B.skruer.length; for(i=0;i<N;i++){ var S=B.skruer[i], e1=sk6L(3+0.36*i/N,3+0.36*(i+1)/N), e2=sk6L(3.40+0.50*i/N,3.40+0.50*i/N+0.09), ny=T>=6; if(e1>0&&e1<1){ ak=i; vink=-e1; } if(T<3.92&&e2>0&&e2<0.4){ ak=i; vink=-e2*8; }
    S.o.position.y=S.oy+0.0010*e1+0.094*sk6S(e2); S.o.rotation.y=-0.6*e1-9*e2; S.o.visible=!ny&&e2<1; S.sk.visible=e2>0; if(S.hd) S.hd.visible=e2>0&&T<8.62;
    var n1=sk6L(8.66+0.20*i/N,8.78+0.20*i/N), s5=sk6L(9+0.48*i/N,9+0.48*(i+1)/N), s6=sk6L(9.52+0.48*i/N,9.52+0.48*(i+1)/N); if(s5>0&&s5<1){ ak=i; vink=s5; } if(s6>0&&s6<1){ ak=i; vink=s6; }
    S.n.visible=ny&&n1>0; S.n.position.y=S.y0+0.094*(1-sk6S(n1))+0.0014*(1-0.7*s5-0.3*s6); S.n.rotation.y=9*n1+0.7*s5+0.35*s6;
    S.tal.visible=T>9.001&&T<=10; if(S.tal.visible) sk6TalFarve(S.tal,s6>=1?2:s5>=1?1:0); }
  sk6.skrue=ak; B.noegle.visible=ak>=0; if(ak>=0){ S=B.skruer[ak]; B.noegle.position.set(S.o.position.x,T<6?S.y0+S.o.position.y-S.oy:S.n.position.y,S.o.position.z); B.arm.rotation.y=(-0.35+0.7*Math.abs(vink%1))*(vink<0?-1:1)*0.9; }
  /* fladerne ligger skjult under pakningen, til der skilles ad */
  B.ring.visible=T>10&&T<11.02; B.ring.material.opacity=0.35+0.45*Math.abs(Math.cos((sk6.ur||0)*2.4)); B.saede.forEach(function(e){ e.visible=t2(T); }); function t2(x){ return x>4&&x<8.7; } }

/* ── kameraet: [mål x, u, F, retning x, u, F, afstand]. F er vejen mod beskueren ── */
var SKKAM=[[0.10,-0.10,0,-0.25,0.75,0.95,1.22],[0.05,0.015,0.02,-0.18,0.72,0.70,0.68],[0.10,-0.10,0,-0.25,0.75,0.95,1.22],[0,0.045,0,0.02,0.80,0.62,0.50],[0,0.045,0.010,0.02,0.72,0.72,0.66],[0,-0.005,0.050,0.02,0.86,0.62,0.52],[0,0,0,0.02,0.86,0.55,0.42],[0,0.005,0.030,0.02,0.80,0.66,0.50],[0,0.045,0.005,0.02,0.76,0.70,0.60],[0,0.045,0,0.02,0.86,0.52,0.44],[0,0.020,0,-0.12,0.52,0.92,0.50],[0.05,0.015,0.02,-0.18,0.72,0.70,0.68]];
function sk6Kam(k,straks){ var B=sk6.B, q=SKKAM[k-1], ly=komp.position.y, asp=Math.min(1.25,Math.max(0.3,host.clientWidth/Math.max(1,host.clientHeight))), m=B.m.clone().addScaledVector(B.u,q[1]).addScaledVector(B.F,q[2]+(B.bi===0&&k>4&&k<9?(k===5?0.018:0.045):0)), d=V(q[3],0,0).addScaledVector(B.u,q[4]).addScaledVector(B.F,B.bi===0?q[5]*0.42:q[5]).normalize(); m.x+=q[0]; m.y+=ly; B.skruer.forEach(function(s){ s.tal.scale.setScalar(Math.min(0.0205,0.0150*1.25/asp)); });
  var K={t0:ctl.target.clone(),p0:cam.position.clone(),t1:m,p1:m.clone().addScaledVector(d,q[6]*1.25/asp),s:0}; if(straks){ ctl.target.copy(K.t1); cam.position.copy(K.p1); ctl.update(); sk6.kam=null; } else sk6.kam=K; }

/* ── styringen ── */
function sk6Roligt(){ return !!(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches); }
/* til trin k: det spilles fra begyndelsen. Tilbage: delene kører hurtigt baglæns til sådan, som de stod efter trin k */
function sk6Til(k,tilbage){ if(!sk6.paa) return; var ro=sk6Roligt(); sk6.trin=k; sk6.maal=k; sk6.besked=0;
  if(ro) sk6.T=k; else if(tilbage&&sk6.T>k) sk6.fart=-Math.max(0.6,(sk6.T-k)/1.3); else { sk6.T=k-1; sk6.fart=1/SKT[k-1][2]; sk6.vent=0.55; }
  sk6Spil(false); theta=Math.PI/2+sk6.B.a; sk6Ui(); sk6Kam(k,ro); sk6Pose(); sk6Skilt(); }
function sk6Ui(){ var k=sk6.trin, q=SKT[k-1], t=document.getElementById('skTrin'), b=document.getElementById('skiftBtn'), em; if(!t) return; em=t.closest('.emne'); if(em) em.classList.toggle('sk6i',sk6.paa); t.hidden=!sk6.paa; b.parentNode.hidden=sk6.paa; b.parentNode.style.display=sk6.paa?'none':''; b.textContent=sk6.faerdig?'Vis skiftet igen':'Skift ventilpladen'; document.getElementById('skFaerdig').hidden=sk6.paa||!sk6.faerdig; if(!sk6.paa) return;
  document.getElementById('skNr').textContent='Trin '+k+' af '+SKT.length; document.querySelector('.sk6bar i').style.width=(100*k/SKT.length)+'%'; document.getElementById('skT').textContent=q[0]; document.getElementById('skX').innerHTML=q[1];
  document.getElementById('skFor').disabled=k===1; document.getElementById('skNaes').textContent=k<SKT.length?'Næste ›':'Start kompressoren'; [].forEach.call(document.getElementById('skListe').children,function(li,i){ li.firstChild.setAttribute('aria-pressed',String(i+1===k)); }); }
/* den lille boks på modellen */
function sk6Status(){ var T=sk6.T, k=sk6.trin; if(sk6.besked>0) return k===1?'Kompressoren skal stå stille':'Strømmen er låst. Gør arbejdet færdigt først.'; if(k===1) return T<0.98?'De andre pumper ned':'Kølemidlet ligger i receiveren'; if(k===2) return T<1.35?'Strømmen er afbrudt og låst':T<1.97?'Spolen løftes af':'Ledningen er fri';
  if(k===3) return T<2.35?'Ventilerne lukkes':T<2.95?'Trykket falder':'0 bar(g) på begge sider'; if(k===4) return T<3.38?'Løsn alle lidt':T<3.97?'Skru dem ud':'Alle 16 skruer er ude';
  if(k===5) return T<4.22?'CRII-ventilen tages af':T<4.68?'Topstykket løftes':'Pakningen tages af'; if(k===6) return T<5.8?'Pladen løftes af':'Fejlen er fundet'; if(k===7) return T<6.44?'Den gamle pakning tages af':T<6.95?'Rester tørres af':'Fladen er ren'; if(k===8) return T<7.35?'Ny pakning':T<7.95?'Ny ventilplade':'Pladen er på plads';
  if(k===9) return T<8.19?'Ny pakning':T<8.5?'Topstykket sættes på':T<8.68?'CRII-ventilen sættes på':T<8.98?'Skruerne skrues i':'Alle 16 er skruet i med hånden'; if(k===10) return T>=9.999?'Alle 16 har fuldt moment':(T<9.5?'Halvt moment':'Fuldt moment')+': skrue '+(sk6.skrue>=0?sk6.skrue+1:T<9.5?1:T<9.53?1:16)+' af 16';
  if(k===11) return T<10.5?'Trykprøve med kvælstof':'Suges tom: under 1 mbar'; return T<11.68?'Spolen sættes på':'Klar til start'; }
function sk6Skilt(){ var s=sk6Status(), ro=Math.abs(sk6.T-sk6.maal)<0.03, k=sk6.trin+'|'+s+'|'+(sk6.besked>0)+ro; if(sk6.skK===k||!sk6.boks) return; sk6.skK=k; sk6.boks.innerHTML='<b>'+s+'</b><span>Trin '+sk6.trin+': '+SKT[sk6.trin-1][0]+'</span>'; sk6.boks.classList.toggle('fra',sk6.besked>0||sk6.trin===6&&sk6.T>=5.8);
  sk6.lbl.forEach(function(l){ l.el.hidden=!(l.trin===sk6.trin&&(ro||l.trin===1||l.trin===3)); }); }
function sk6Frame(dt){ if(!sk6.paa) return; dt=Math.min(dt,0.1); sk6.ur=(sk6.ur||0)+dt; host.classList.toggle('smal',host.clientWidth<560); host.classList.toggle('lavt',host.clientHeight<520); if(sk6.besked>0) sk6.besked=Math.max(0,sk6.besked-dt);
  if(sk6.kam){ var K=sk6.kam; K.s=Math.min(1,K.s+dt/1.15); var e=sk6S(K.s); ctl.target.lerpVectors(K.t0,K.t1,e); cam.position.lerpVectors(K.p0,K.p1,e); cam.lookAt(ctl.target); if(K.s>=1) sk6.kam=null; }
  if(sk6.vent>0) sk6.vent-=dt; else if(sk6.T!==sk6.maal){ var n=sk6.T+sk6.fart*dt; sk6.T=sk6.fart>0?Math.min(sk6.maal,n):Math.max(sk6.maal,n); R.shadowMap.needsUpdate=true; }
  sk6Pose(); sk6Skjul(false); sk6Skilt(); }
/* gassen er ude af maskinen, mens der arbejdes */
function sk6Skjul(vis){ anim.pistons.forEach(function(p){ p.gas.visible=vis; }); sk6.B.h.g.children.forEach(function(e){ if(/^(suge|tryk)kammer$/.test(e.userData.del)) e.visible=vis; }); sk6.B.kanal.forEach(function(m){ m.visible=vis; }); if(!vis&&gas){ gas.pts.visible=false; if(cylGas) cylGas.pts.visible=false; } }
function sk6Vis(){ if(!sk6.klar||typeof laer!=='undefined'&&laer.mode==='fejl') return false; if(sk6.paa) sk6Slut(); km6Luk(); sk6.selv=true; tilbage6(); sk6.selv=false; if(fokusBank!==null) fokus(false); ol6Slut(); cr6Slut(); ms6Slut(); ko6Slut(); ga6Slut();
  var bi=sk6.valgt===null?1:sk6.valgt, B; sk6.valgt=null; sk6.spil=spiller; sk6.gas=visGas; sk6.selv=true; if(visGas) document.getElementById('gasBtn').click(); sk6.selv=false; B=sk6Dele(bi); if(!sk6.boks) sk6.boks=boks6(); sk6.boks.setAttribute('aria-live','off'); sk6.boks.hidden=false;
  B.vm=B.ventil.material; B.pak.forEach(function(p){ B.rod.add(p); }); B.rod.visible=true; sk6.paa=true; sk6.skK=''; host.classList.add('nrvis'); sk6Til(sk6.start||1); sk6.start=0; return true; }
function sk6Slut(){ if(!sk6.paa) return; var B=sk6.B; sk6.paa=false; sk6.kam=null; sk6.T=0; sk6Pose(); sk6Skjul(true); B.rod.visible=false; B.h.g.position.set(0,0,0); B.h.vg.position.set(0,0,0); B.h.g.quaternion.identity(); B.h.vg.quaternion.identity(); B.h.vg.visible=true; B.doed.visible=false; B.tv.visible=true; B.ventil.material=B.vm;
  B.pak.forEach(function(p,i){ B.ventil.add(p); p.position.set(0,i?0.0042:-0.0042,0); p.rotation.set(0,0,0); p.visible=true; }); B.saede.forEach(function(e){ e.visible=false; }); B.skruer.forEach(function(s){ s.sk.visible=false; if(s.hd) s.hd.visible=false; }); B.anker.visible=false; B.cr.kab.visible=true; B.kab.visible=false; B.kabS=-1;
  sk6.lbl.forEach(function(l){ l.el.hidden=true; }); sk6.boks.hidden=true; host.classList.remove('nrvis'); sk6Spil(sk6.spil); sk6.selv=true; if(sk6.gas!==visGas) document.getElementById('gasBtn').click(); sk6.selv=false; R.shadowMap.needsUpdate=true; sk6Ui(); }
function sk6Faerdig(){ sk6.spil=true; sk6.faerdig=true; sk6Slut(); document.getElementById('skiftBtn').focus({preventScroll:true}); }
/* fra fejlen «Utæt trykventil»: skiftet vises på den bank, hvor ventilen knækkede */
/* link: #type=6CTEU-50LK&skift=6 åbner trin 6. Der ventes, til panelet er klar */
function sk6Link(n){ if(!(n>=1)) return; function f(){ sk6.start=Math.min(SKT.length,Math.round(n)); sk6Fra(1); } if(document.readyState==='complete') f(); else window.addEventListener('load',f); }
function sk6Fra(bi){ sk6.valgt=bi; var e=new CustomEvent('djh-skift',{cancelable:true}); if(!document.dispatchEvent(e)) return; document.querySelector('[data-lmode="udforsk"]').click(); sk6Vis(); document.getElementById('skiftBox').scrollIntoView({block:'nearest'}); }
