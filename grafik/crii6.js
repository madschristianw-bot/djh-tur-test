/* ── 6CTEU-50LK: topstykke med CRII og visningen «Hvordan skruer den ned?» ──
   Placering efter BITZERs tegning af 6FTEU-35LK .. 6CTEU-50LK med 2 CRII og CM-RC-01 (KT-101-3, fig. 15): CRII 1 på sidebanken modsat skueglasset, CRII 2 på den midterste banke,
   begge midt på topstykket ude i udvidelsen. Det passer med 360-billederne af E-111: spolen står på den midterste banke, og banken ved skueglasset har ingen.
   Virkemåden efter KT-101-3 fig. 4 / KT-102-1 fig. 6: styrestemplet hviler på et hult sæde. Når det løftes, løber gassen fra trykkammeret ned gennem sædet til sugekammeret.
   Målene indeni er skønnet. Lokale mål i topstykket: x langs akslen, y ud ad banken (0 = 38,4 mm over ventilpladens underside), z > 0 mod sugesiden */
var CR6={z:0.049,bund:-0.0140,top:0.0111,fl:0.0235,r:0.0125,rs:0.0062,loeft:0.0055,py:-0.0005};
function form6(P){ return new THREE.Shape(P.map(function(q){ return new THREE.Vector2(q[0],-q[1]); })); }
function crii6(bi,top,c,c6S){ var q=CR6, GR='#c9ced2', ROED='#c0392b', G, o, VE=new THREE.Group(), SP=new THREE.Group(); top.add(VE); top.add(SP);   /* VE: ventilen med flange og 3 skruer. SP: spolen med stik. Hver for sig, så de kan tages af (skift6.js) */
  function ny(geo,m,del,x,y,z,par){ var e=new THREE.Mesh(geo,m); e.position.set(x||0,y||0,z||0); e.userData.del=del; e.castShadow=e.receiveShadow=true; (par||top).add(e); parts.push(e); return e; }
  function cyl(r1,r2,h,n,aaben){ return new THREE.CylinderGeometry(r1,r2,h,n||32,1,!!aaben); }
  function lathe(P){ return new THREE.LatheGeometry(P.map(function(k){ return new THREE.Vector2(k[0],k[1]); }),40); }
  function staal(e){ stencil(e,e.geometry,'h4').forEach(function(s){ s.renderOrder=1.92; }); return e; }      /* tegnes efter, at kanalerne er renset: stålet får sin grå, krydsskraverede snitflade */
  /* sugekammeret går helt ud under CRII (kun loft og sider er malet; bunden er ventilpladen) */
  G=opad6(form6([[-0.076,0.004],[0.076,0.004],[0.076,0.040],[0.023,0.040],[0.023,0.066],[-0.023,0.066],[-0.023,0.040],[-0.076,0.040]]),-0.030,0.004); hulrum(top,G,G,[null,GR]);
  o=new THREE.Mesh(opad6(form6([[-0.076,0.004],[0.076,0.004],[0.076,0.040],[0.023,0.040],[0.023,0.066],[-0.023,0.066],[-0.023,0.040],[-0.076,0.040]]),0.00395,0.00400),mat(GR,{r:.72,m:.04,klip:1,side:THREE.BackSide})); o.userData.del='topstykke'; o.userData.indv=1; top.add(o); snitObj.push(o);
  /* støbt klods om ventilen med en bro til skillevæggen: gassen løber gennem broen */
  var P=[[-0.0085,0.0035],[0.0085,0.0035]], R=0.0178, a0=Math.asin(0.0085/R), a1=Math.asin((q.z-0.0405)/R), i;
  for(i=0;i<=8;i++){ var v=-Math.PI/2+a0+(Math.PI/2-a0-a1)*i/8; P.push([Math.cos(v)*R,q.z+Math.sin(v)*R]); }
  P.push([0.0235,0.0405],[0.0235,0.0665],[-0.0235,0.0665],[-0.0235,0.0405]); for(i=8;i>=0;i--){ v=-Math.PI/2+a0+(Math.PI/2-a0-a1)*i/8; P.push([-Math.cos(v)*R,q.z+Math.sin(v)*R]); }
  fast(ny(opad6(form6(P),q.bund,0.0045),mat(GR,{r:.72,m:.04,klip:1}),'topstykke'));
  /* dækslet (flangen) under spolen, i fordybningen oven på topstykket */
  var D=[]; for(i=0;i<=20;i++){ v=-Math.PI+Math.PI*i/20; D.push([Math.cos(v)*0.0300,0.0455+Math.sin(v)*0.0300]); } D.push([0.0300,0.0700],[0.0245,0.0762],[-0.0245,0.0762],[-0.0300,0.0700]);
  G=klods6(form6(D),q.top-0.0002,q.fl,0.0014); o=ny(G,M.gron,'crii',0,0,0,VE); stencil(o,G,'+');
  [[-0.0205,0.0645],[0.0205,0.0645],[0,0.0235]].forEach(function(k){ skrue6(VE,V(k[0],q.fl,k[1]),V(0,1,0),0.0052,0.0060,'crii',1); });
  /* ventilrummet, kanalen fra trykkammeret og den lille styrekanal op til spolen */
  function hul(g,m,x,y,z,rx){ var h=new THREE.Mesh(g[0],m); h.position.set(x,y,z); if(rx) h.rotation.x=rx; h.userData.del='styrestempel'; h.userData.indv=1; top.add(h); snitObj.push(h); stencil(h,g[1],'h5'); }
  var y2=0.0195; hul([cyl(q.r,q.r,y2-q.bund,36,1),cyl(q.r,q.r,y2-q.bund,36)],indMat(ROED),0,(y2+q.bund)/2,q.z);
  hul([cyl(0.0052,0.0052,0.0428,24,1),cyl(0.0052,0.0052,0.0428,24)],indMat(ROED),0,q.py,0.0154,Math.PI/2);
  hul([cyl(0.0017,0.0017,q.fl-y2,12,1),cyl(0.0017,0.0017,q.fl-y2,12)],indMat(ROED),0,(q.fl+y2)/2,q.z);
  /* det hule sæde og styrestemplet */
  staal(ny(lathe([[q.rs,-0.0140],[0.0124,-0.0140],[0.0124,-0.0095],[0.0088,-0.0035],[q.rs+0.0008,-0.0035],[q.rs,-0.0043],[q.rs,-0.0140]]),mat('#c4a24a',{m:.75,r:.32,klip:1}),'styrestempel',0,0,q.z));
  var stp=staal(ny(lathe([[0,-0.0034],[0.0092,-0.0034],[0.0092,0.0038],[0.0121,0.0060],[0.0121,0.0130],[0.0050,0.0130],[0.0050,0.0085],[0,0.0085]]),mat('#dfe5ea',{m:.7,r:.28,klip:1}),'styrestempel',0,0,q.z)); stp.userData.y0=0;
  /* spolen: messingfarvet ventilhals, sort firkantet spole med møtrik og stik. Snitfladen midt i spolen er malet på forhånd */
  staal(ny(cyl(0.0120,0.0120,0.0060,6),mat('#c9b06a',{m:.75,r:.32,klip:1}),'crii',0,q.fl+0.0030,q.z,VE)); staal(ny(cyl(0.0085,0.0095,0.0125,28),mat('#c9ced2',{m:.75,r:.3,klip:1}),'crii',0,q.fl+0.01225,q.z,VE));
  var spm=new THREE.MeshStandardMaterial({color:'#1d2126',roughness:.48,metalness:.12,emissive:'#FFD100',emissiveIntensity:0,clippingPlanes:[clip]}), y3=q.fl+0.0185, ud=bi===1?-1:1;
  ny(rboks(0.0330,0.0300,0.0370,0.0026),spm,'crii',0,y3+0.0150,q.z,SP);
  ny(cyl(0.0075,0.0075,0.0050,6),mat('#b9c2c8',{m:.8,r:.3,klip:1}),'crii',0,y3+0.0325,q.z,SP); ny(cyl(0.0030,0.0030,0.0040,12),mat('#b9c2c8',{m:.8,r:.3,klip:1}),'crii',0,y3+0.0365,q.z,VE);
  ny(rboks(0.0270,0.0270,0.0190,0.0022),mat('#23282d',{r:.6,klip:1}),'crii',0,y3+0.0130,q.z+ud*0.0282,SP); var sx=Math.cos(top.rotation.y), KA=mat('#1b1e21',{r:.55,klip:1}); [[0.0062,0.0062,0.0050,6,0.0155],[0.0040,0.0056,0.0070,18,0.0210]].forEach(function(k){ ny(cyl(k[0],k[1],k[2],k[3]).rotateZ(-Math.PI/2*sx),KA,'crii',sx*k[4],y3+0.0130,q.z+ud*0.0282,SP); });
  /* ledningen til CM-RC-01 i klemkassen (forløbet er skønnet) */
  var ay=komp.userData.ay6, w=V(sx*0.0230,y3+0.0130,q.z+ud*0.0282).applyEuler(top.rotation).add(top.position);
  var KP=[w.clone().add(V(-0.004,0,0)),w.clone().add(V(0.012,0.0005,0))].concat(bi===1?[V(-0.062,ay+0.262,0.010),V(-0.022,ay+0.256,0.043),V(0.004,ay+0.2355,0.0515),V(0.022,ay+0.2339,0.0515)]:[V(-0.090,ay+0.104,-0.226),V(-0.045,ay+0.180,-0.150),V(-0.016,ay+0.228,-0.082),V(0.004,ay+0.2345,-0.0625),V(0.022,ay+0.2339,-0.0625)]), kb=add(komp,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(KP),70,0.0030,8,false),KA,'crii'); kb.userData.bank=bi; komp.userData.kab6.push(kb);
  var sf=new THREE.Mesh(new THREE.PlaneGeometry(0.0366,0.0296).rotateY(Math.PI/2),new THREE.MeshStandardMaterial({map:spoleSnit6(),roughness:.6,metalness:.1,emissive:'#FFD100',emissiveIntensity:0,side:THREE.DoubleSide,clippingPlanes:[clip]})); sf.position.set(0,y3+0.0150,q.z); sf.userData.del='crii'; SP.add(sf); parts.push(sf);
  /* gassen, der løber fra tryksiden tilbage til sugesiden, når stemplet er løftet */
  var N=34, geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(N*3),3)); geo.setAttribute('color',new THREE.BufferAttribute(new Float32Array(N*3),3));
  var pt=new THREE.Points(geo,new THREE.PointsMaterial({vertexColors:true,size:0.0046,map:gasSprite,transparent:true,opacity:1,depthWrite:false})); pt.frustumCulled=false; pt.renderOrder=5; top.add(pt);
  anim.crii[bi]={soejle:c6S,spm:spm,sf:sf.material,nr:c.banker.indexOf(bi)+1,stp:stp,pt:pt,aab:0,bi:bi,top:top,VE:VE,SP:SP,kab:kb,KP:KP}; }
/* snit gennem spolen: sort hus, kobbervikling og jernkerne */
function spoleSnit6(){ var c=document.createElement('canvas'); c.width=222; c.height=180; var x=c.getContext('2d'), i; x.fillStyle='#23282d'; x.fillRect(0,0,222,180);
  [[22,62],[138,62]].forEach(function(k){ x.fillStyle='#7a4a22'; x.fillRect(k[0],22,k[1],136); x.fillStyle='#d98a4a'; for(var i=0;i<6;i++) for(var j=0;j<13;j++){ x.beginPath(); x.arc(k[0]+6+i*10,28+j*10.4,4,0,7); x.fill(); } });
  x.fillStyle='#aeb8c0'; x.fillRect(92,0,38,180); x.fillStyle='#8a949c'; x.fillRect(96,70,30,110); x.strokeStyle='#4a5259'; x.lineWidth=2.5; x.beginPath(); for(i=0;i<8;i++){ x.lineTo(i%2?124:98,42+i*4); } x.stroke(); x.strokeRect(96,70,30,110);
  var t=new THREE.CanvasTexture(c); t.encoding=THREE.sRGBEncoding; t.anisotropy=4; return t; }
/* hvert billede: stemplet bevæger sig blødt, spolen lyser, og gassen løber kun, når ventilen er åben */
function opdCrii6(dt){ if(!anim.crii) return; Object.keys(anim.crii).forEach(function(b){ var c=anim.crii[b]; if(!c.pt) return; var a=!!(anim.bankAf&&anim.bankAf[b]), q=CR6;
    c.aab+=((a?1:0)-c.aab)*Math.min(1,dt*16); c.stp.position.y=q.loeft*c.aab; c.sf.emissiveIntensity=a?0.22:0; c.spm.emissiveIntensity=a?(cr6.paa?0.10:0.45):0;
    var vis=cr6.paa&&c.aab>0.5&&visGas; c.pt.visible=vis; if(!vis) return; c.t=(c.t||0)+(spiller?dt*0.55:0);
    var A=c.pt.geometry.attributes.position, C=c.pt.geometry.attributes.color, n=A.count, cB=new THREE.Color(komp.userData.geo.f.sug);
    for(var i=0;i<n;i++){ var u=(i/n+c.t)%1, r1=((i*7)%n)/n-.5, r2=((i*13)%n)/n-.5, x=r1*0.006, y, z, k;
      if(u<.45){ k=u/.45; z=-0.020+k*0.056; y=q.py+r2*0.006-(k<.25?(1-k*4)*0.012:0); }
      else if(u<.62){ k=(u-.45)/.17; z=0.036+k*0.013; y=q.py+0.0005*k+r2*0.004*(1-k); x*=1-k*.4; }
      else { k=(u-.62)/.38; z=q.z+r2*0.008*(1+k*2)-Math.max(0,k-.55)*0.030; y=q.py-k*0.026; x*=1+k*2; }
      A.setXYZ(i,x,y,z); C.setXYZ(i,cB.r,cB.g,cB.b); }      /* hele vejen har gassen kun sugetryk, så den er blå */
    A.needsUpdate=true; C.needsUpdate=true; }); cr6Tekst(); }

/* ── visningen: snit på tværs gennem spolen, numre på delene og en tekst, der følger ventilen ── */
var cr6={paa:false,nr:0,lbl:[],til:null,sidst:''};
var CRDELE=[['Magnetspole','Får strøm, når banken skal kobles fra.'],['Styrestempel','Uden strøm lukker det for hullet. Med strøm løftes det.'],['Trykkammer','Her kommer gassen op fra cylindrene med højt tryk.'],
  ['Kanal til sugesiden','Er stemplet løftet, løber gassen den lette vej tilbage. Så bliver den ikke presset ud i anlægget.'],['Sugekammer','Herfra suger cylindrene gassen ind igen. De kører altså rundt uden at levere.']];
function cr6Panel(paa){ var b=document.getElementById('criiVej');
  if(!b){ if(!paa) return; var k=document.getElementById('criiBtn'), k1=document.createElement('button'); k.textContent='Se CRII 2 (midten)'; k1.type='button'; k1.id='crii1Btn'; k1.textContent='Se CRII 1 (siden)'; k1.onclick=function(){ cr6Vis(1); }; k.parentNode.insertBefore(k1,k);
    b=document.createElement('ol'); b.id='criiVej'; b.className='nrliste'; b.setAttribute('aria-label','Delene i CRII'); CRDELE.forEach(function(q,i){ var li=document.createElement('li'); li.innerHTML='<i>'+(i+1)+'</i><span><b>'+q[0]+'</b>'+q[1]+'</span>'; b.appendChild(li); });
    var st=document.getElementById('criiStatus'); st.parentNode.insertBefore(b,st.nextSibling); var no=document.createElement('p'); no.id='criiNote'; no.className='kilde'; no.textContent='En kontraventil ved udløbet lukker samtidig, så højtrykket i anlægget ikke løber tilbage. Den ses ikke i dette snit. Målene inde i ventilen er skønnet, og en skruesøjle i trykkammeret er udeladt, så man kan se ind.'; b.parentNode.insertBefore(no,b.nextSibling);
    document.addEventListener('click',function(e){ var t=e.target.closest&&e.target.closest('button'); if(cr6.paa&&!cr6.selv&&t&&/^(nulstil|stempelBtn|rontBtn|termoBtn|olieBtn|pumpeBtn|motorBtn|koelBtn|klemBtn|folgBtn|pakkeBtn|manoBtn)$/.test(t.id)) cr6Slut(); },true);
    ['snit','spr'].forEach(function(id){ document.getElementById(id).addEventListener('input',function(){ cr6Slut(); },true); }); }
  b.hidden=!paa; document.getElementById('criiNote').hidden=!paa; }
/* mærkerne hører til en bank og sættes på, når modellen er bygget */
function cr6Byg(){ cr6Knap(0); if(cr6.boks) cr6.boks.remove(); cr6.boks=null; cr6.lbl.forEach(function(l){ l.el.remove(); }); cr6.lbl=[]; cr6.paa=false; cr6.til=null; var S=!!(anim.crii&&anim.crii[0]&&anim.crii[0].pt); cr6Panel(S); if(!S) return;
  Object.keys(anim.crii).forEach(function(b){ var c=anim.crii[b], q=CR6; [[q.fl+0.040,q.z,0.088,0.026],[0.0020,q.z+0.007,0.0100,0.084],[-0.0130,-0.0280,0.0180,-0.060],[q.py,0.0240,0.0360,0.010],[-0.0240,0.0460,-0.0230,0.084]].forEach(function(p,i){ var o=new THREE.Object3D(), o2=new THREE.Object3D(); o2.position.set(0,p[0],p[1]); o.position.set(0,p[2],p[3]); c.top.add(o); c.top.add(o2);
      var e=document.createElement('div'); e.className='lbl ol6 cr6'; e.innerHTML='<u></u><i>'+(i+1)+'</i><span>'+CRDELE[i][0]+'</span>'; e.hidden=true; host.appendChild(e); cr6.lbl.push({el:e,o:o,o2:o2,nr:c.nr}); }); });
  var e=document.createElement('div'); e.className='cr6til'; e.hidden=true; e.setAttribute('role','status'); host.appendChild(e); cr6.boks=e; }
/* mærkerne står uden for topstykket med en streg ind til delen */
function cr6Maerk(){ if(cr6.paa) maerk6(cr6.lbl); if(ms6.paa) maerk6(ms6.lbl); if(ko6.paa) maerk6(ko6.lbl); if(ga6.paa) maerk6(ga6.lbl); if(sk6.paa) sk6Maerk(); }
function maerk6(liste){ placerLabels(liste); var r=cv.getBoundingClientRect(), a=new THREE.Vector3(), b=new THREE.Vector3(); liste.forEach(function(l){ if(l.el.hidden) return; l.o.getWorldPosition(a).project(cam); l.o2.getWorldPosition(b).project(cam);
    var dx=(b.x-a.x)/2*r.width, dy=(a.y-b.y)/2*r.height, s=l.el.firstChild.style; l.el.classList.toggle('vend',dx>0); s.width=Math.hypot(dx,dy)+'px'; s.transform='rotate('+Math.atan2(dy,dx)+'rad)'; }); }
function cr6Tekst(){ if(!cr6.paa) return; host.classList.toggle('smal',host.clientWidth<560); host.classList.toggle('lavt',host.clientHeight<520); var b=Object.keys(anim.crii).filter(function(k){ return anim.crii[k].nr===cr6.nr; })[0], a=!!anim.bankAf[b], t=(a?'<b>Strøm på spolen: banken er koblet fra</b><span>Stemplet er løftet, og gassen løber tilbage til sugesiden.</span>':'<b>Ingen strøm på spolen: banken leverer</b><span>Stemplet lukker, så gassen presses ud i anlægget.</span>');
  if(t!==cr6.sidst){ cr6.sidst=t; cr6.boks.innerHTML=t; cr6.boks.classList.toggle('fra',a); } }
function cr6Soejle(v){ Object.keys(anim.crii||{}).forEach(function(b){ (anim.crii[b].soejle||[]).forEach(function(s){ s.visible=v; }); }); }
function cr6Knap(nr){ [['criiBtn',2],['crii1Btn',1]].forEach(function(q){ var k=document.getElementById(q[0]); if(k) k.setAttribute('aria-pressed',String(nr===q[1])); }); }
function cr6Slut(){ if(!cr6.paa) return; host.classList.remove('nrvis'); cr6Knap(0); cr6.paa=false; cr6Soejle(true); cr6.lbl.forEach(function(l){ l.el.hidden=true; }); cr6.boks.hidden=true; cr6.sidst=''; if(fokusBank===null&&!cr6.selv) saetSnit(); }
function cr6Vis(nr){ var b=anim.crii&&Object.keys(anim.crii).filter(function(k){ return anim.crii[k].nr===nr&&anim.crii[k].pt; })[0]; if(b===undefined) return false; b=+b;
  function tr(id){ var k=document.getElementById(id); return !!k&&k.getAttribute('aria-pressed')==='true'; }
  cr6.selv=true; ['rontBtn','termoBtn','koelBtn','klemBtn'].forEach(function(id){ if(tr(id)) document.getElementById(id).click(); }); document.getElementById('nulstil').click(); cr6.selv=false;
  var d=komp.userData.dim, xc=-0.159+XO6[b], a=[-60,0,60][b]*Math.PI/180, u=V(0,Math.cos(a),Math.sin(a)), t=V(0,-Math.sin(a),Math.cos(a)).multiplyScalar(FL6[b]), m=V(xc,d.ay+komp.position.y,0).addScaledVector(u,0.156+0.056).addScaledVector(t,0.020);
  clip.normal.set(1,0,0); clip.constant=-(xc-0.0003);
  host.classList.add('nrvis'); cr6.paa=true; cr6.nr=nr; cr6Soejle(false); cr6.lbl.forEach(function(l){ l.el.hidden=l.nr!==nr; }); cr6.boks.hidden=false; cr6.sidst=''; if(!visGas) document.getElementById('gasBtn').click();
  ctl.target.copy(m); var fh=Math.max(1,1.15*host.clientHeight/host.clientWidth); if(host.clientHeight<520){ fh*=1.12; m.y+=0.010; } if(nr===1) m.y+=0.012; cr6Knap(nr); cam.position.copy(m).add(V(-0.255*fh,0.030*fh,b===1?0.035*fh:0.020*fh)); ctl.update(); var k=document.getElementById('kap'); if(+k.value>=100){ k.value=55; kapacitet=55; } return true; }
