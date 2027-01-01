/* ── 6CTEU-50LK: oliepumpen, si og oliekanaler ──
   Fra BITZER: pumpen sidder for enden af akslen under det runde dæksel, suger gennem en si i krumtaphuset, har en overtryksventil og virker i begge omløbsretninger
   (Service Manual USA; KT-170). Differenstrykvagten i tilslutning 16 er via kanaler forbundet med pumpens suge- og trykside (KT-170, AT-170-6).
   Skønnet: tandhjulenes form og antal tænder og kanalernes forløb i lejedækslet.
   Lokale mål: x fra x0 (dækslets yderside) og ind i huset, y og z fra akslen */
var OP6={c:0.0215,ro:0.0125,rr:0.0089,lom:0.0128,nt:12,xa:0.0050,xb:0.0190,xg:0.0195,xh:0.0273};
/* figur i pumpens plan (y op, z til siden) trukket langs x fra xa til xb */
function plade6(form,xa,xb){ var g=new THREE.ExtrudeGeometry(form,{depth:xb-xa,bevelEnabled:false,curveSegments:28}); g.rotateY(-Math.PI/2); g.translate(xb,0,0); return g; }   /* figurens (u,v) bliver (z,y) */
function tandhjul6(forskudt){ var q=OP6, s=new THREE.Shape(), n=q.nt, d=Math.PI*2/n, L=[[-.30,q.rr],[-.235,q.rr+0.0006],[-.115,q.ro-0.0003],[-.085,q.ro],[.085,q.ro],[.115,q.ro-0.0003],[.235,q.rr+0.0006],[.30,q.rr]], foerst=1;
  for(var i=0;i<n;i++) L.forEach(function(t){ var v=(i+t[0]+(forskudt?.5:0))*d, u=Math.sin(v)*t[1], w=Math.cos(v)*t[1]; if(foerst){ s.moveTo(u,w); foerst=0; } else s.lineTo(u,w); });
  var h=new THREE.Path(); h.absarc(0,0,forskudt?0.0048:0.0061,0,Math.PI*2,false); s.holes.push(h);   /* omridset løber med uret, så hullet skal løbe mod uret */ return plade6(s,q.xa,q.xb); }
/* pumpelommen: to cirkler om tandhjulene, sugelomme under indgrebet med rille ned til kanalen, tryklomme over indgrebet */
function lomme6(){ var q=OP6, r=q.lom, m=q.c/2, a=0.0052, v=Math.acos((m-a)/r), h=r*Math.sin(v), P=[], i, n=40;
  for(i=0;i<=n;i++){ var t=v+(Math.PI*2-2*v)*i/n; P.push([Math.cos(t)*r,Math.sin(t)*r]); }
  P.push([m-a,-0.0145],[-0.0045,-0.0145],[-0.0045,-0.0349],[0.0045,-0.0349],[0.0045,-0.0195],[m+a,-0.0195]);
  for(i=0;i<=n;i++){ t=Math.PI+v+(Math.PI*2-2*v)*i/n; P.push([q.c+Math.cos(t)*r,Math.sin(t)*r]); }
  P.push([m+a,0.0143],[m-a,0.0143]); return P.map(function(k){ return new THREE.Vector2(k[0],k[1]); }); }
function sinet6(){ var c=document.createElement('canvas'); c.width=c.height=32; var x=c.getContext('2d'); x.fillStyle='#4b545b'; x.fillRect(0,0,32,32); x.strokeStyle='#dfe5e9'; x.lineWidth=6; x.strokeRect(0,0,32,32); var t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(34,17); t.encoding=THREE.sRGBEncoding; return t; }
/* forvæggens plane yderside dækkede for pumpen: fladens trekanter deles i små stykker, og dem foran pumpehuset (radius 36,5 mm) tages væk. Kanten ligger skjult under dækslets ring */
/* o: samme hul i en anden plan flade – {C: midte, r: radius}. Fladen er vandret, eller lodret på tværs af akslen, når o.lodret er sat */
function aabn6(g,x0,o){ var P=g.attributes.position, N=g.attributes.normal, U=g.attributes.uv, L=g.attributes.lys, I=g.index.array, ny=[], p=[], n=[], u=[], l=[], cnt=P.count, C=o?o.C:new THREE.Vector3(x0,0,0), R=o?o.r:0.0365, c=new THREE.Vector3(), T=new THREE.Triangle();
  function afs(){ return o&&!o.lodret?Math.hypot(c.x-C.x,c.z-C.z):Math.hypot(c.y-C.y,c.z-C.z); } function flade(i){ return o?Math.abs(o.lodret?P.getX(i)-C.x:P.getY(i)-C.y)<0.0002:P.getX(i)<x0+0.00005; }
  function del(a,b,d){ T.set(a[0],b[0],d[0]); T.closestPointToPoint(C,c); if(afs()>R){ [a,b,d].forEach(function(q){ p.push(q[0].x,q[0].y,q[0].z); o&&!o.lodret?n.push(0,1,0):n.push(-1,0,0); u.push(q[1].x,q[1].y); l.push(q[2].x,q[2].y); ny.push(cnt++); }); return; }
    if(Math.max(a[0].distanceTo(b[0]),b[0].distanceTo(d[0]),d[0].distanceTo(a[0]))<0.003) return;
    function mid(k,l){ return [k[0].clone().lerp(l[0],.5),k[1].clone().lerp(l[1],.5),k[2].clone().lerp(l[2],.5)]; } var ab=mid(a,b), bd=mid(b,d), da=mid(d,a); del(a,ab,da); del(ab,b,bd); del(da,bd,d); del(ab,bd,da); }
  function v(i){ return [new THREE.Vector3().fromBufferAttribute(P,i),new THREE.Vector2().fromBufferAttribute(U,i),L?new THREE.Vector2(L.array[2*i],L.array[2*i+1]):new THREE.Vector2()]; }
  for(var i=0;i<I.length;i+=3){ if(flade(I[i])&&flade(I[i+1])&&flade(I[i+2])){ T.set(v(I[i])[0],v(I[i+1])[0],v(I[i+2])[0]); T.closestPointToPoint(C,c); if(afs()<=R){ del(v(I[i]),v(I[i+1]),v(I[i+2])); continue; } } ny.push(I[i],I[i+1],I[i+2]); }
  var q=new THREE.BufferGeometry(); function saml(A,b,k){ var F=new Float32Array(A.count*k+b.length); for(var i=0;i<A.count;i++){ F[i*k]=A.getX(i); F[i*k+1]=A.getY(i); if(k>2) F[i*k+2]=A.getZ(i); } F.set(b,A.count*k); return new THREE.BufferAttribute(F,k); }
  q.setAttribute('position',saml(P,p,3)); q.setAttribute('normal',saml(N,n,3)); q.setAttribute('uv',saml(U,u,2)); if(L){ var la=new Uint8Array(L.array.length+l.length); la.set(L.array); la.set(l,L.array.length); q.setAttribute('lys',new THREE.BufferAttribute(la,2,true)); } q.setIndex(new THREE.BufferAttribute(new Uint32Array(ny),1)); return q; }
/* sugevejen: fra sien ind i væggen og op gennem lejedækslet til pumpens sugelomme */
function sugevej6(x0,ay){ return new THREE.CatmullRomCurve3([[0.060,-0.1080],[0.040,-0.1080],[0.027,-0.1078],[0.0195,-0.1040],[0.0165,-0.0965],[0.0160,-0.080],[0.0160,-0.055],[0.0160,-0.0310]].map(function(k){ return V(x0+k[0],ay+k[1],0); }),false,'centripetal'); }
/* trykkanalen fra pumpens tryklomme op til differenstrykvagten i tilslutning 16 */
function vagtvej6(x0,ay){ return new THREE.CatmullRomCurve3([[0.012,0.0125,0.0070],[0.012,0.0165,0.0035],[0.012,0.0215,0.0002],[0.012,0.040,0],[0.012,0.066,0],[0.0105,0.0742,0],[0.004,0.0758,0],[0.0002,0.0758,0]].map(function(k){ return V(x0+k[0],ay+k[1],k[2]); }),false,'centripetal'); }
function pumpe6(g,x0,ay,tandhjul,boreM,krum){ var q=OP6, JERN=mat('#8f989f',{m:.15,r:.55,klip:1}), D='oliepumpe', a6=komp.userData.aks6;
  function ny(geo,m,del,p,par){ var o=new THREE.Mesh(geo,m); if(p) o.position.copy(p); o.userData.del=del; o.castShadow=o.receiveShadow=true; (par||g).add(o); parts.push(o); return o; }
  function hul(r){ var h=new THREE.Path(); h.absarc(0,0,r,0,Math.PI*2,true); return h; }
  /* pumpehuset: en plade med lommen og en bagplade med hul til akslen. Stål/støbejern får den grå krydsskraverede snitflade */
  var f=new THREE.Shape(); f.absarc(0,0,0.0353,0,Math.PI*2,false); f.holes.push(new THREE.Path(lomme6()));
  var b=new THREE.Shape(); b.absarc(0,0,0.0353,0,Math.PI*2,false); b.holes.push(hul(0.0064));
  [[f,0.0004,q.xg],[b,q.xg,q.xh]].forEach(function(k){ var G=plade6(k[0],k[1],k[2]), o=ny(G,JERN,D,V(x0,ay,0)); stencil(o,G,'h4'); });
  /* olien i lommen: en tynd, mørk film på lommens bund, så hjulene ses mod den */
  ol6.film=ny(plade6(new THREE.Shape(lomme6()),q.xg-0.0008,q.xg-0.0001),mat('#8a4f0a',{r:.25,klip:1}).clone(),D,V(x0,ay,0)); ol6.film.castShadow=false; ol6.film.material.clippingPlanes=[clip];
  var STAAL=mat('#eef2f5',{m:.35,r:.33}), STAAL2=mat('#eef2f5',{m:.35,r:.33,klip:1});
  tandhjul.push({m:ny(tandhjul6(false),STAAL,D,V(x0,ay,0)),s:1});                          /* sidder på akslens medbringertap */
  tandhjul.push({m:ny(tandhjul6(true),STAAL2,D,V(x0,ay,q.c)),s:-1});                       /* det drevne hjul på sin egen tap */
  ny(new THREE.CylinderGeometry(0.0046,0.0046,0.0205,24).rotateZ(Math.PI/2),STAAL2,D,V(x0+0.0143,ay,q.c));
  /* si på bunden af krumtaphuset: trådnet mellem to endestykker og en rørstuds ind i væggen */
  var ys=ay-0.1080, nm=mat('#ffffff',{m:.55,r:.42}); nm.map=sinet6(); ol6.siM=nm; 
  ny(new THREE.CylinderGeometry(0.0125,0.0125,0.034,32,1,true).rotateZ(Math.PI/2),nm,'oliesi',V(x0+0.0735,ys,0));
  [0.0555,0.0915].forEach(function(x){ ny(new THREE.CylinderGeometry(0.0133,0.0133,0.0028,32).rotateZ(Math.PI/2),mat('#b9c2c8',{m:.75,r:.32}),'oliesi',V(x0+x,ys,0)); });
  ny(new THREE.CylinderGeometry(0.0062,0.0062,0.021,20,1,true).rotateZ(Math.PI/2),mat('#b9c2c8',{m:.75,r:.32,klip:1,side:THREE.DoubleSide}),'oliekanal',V(x0+0.0445,ys,0));
  /* kanalerne i godset står åbne i snittet */
  [[sugevej6(x0,ay),0.0056],[vagtvej6(x0,ay),0.0026]].forEach(function(k){ var G=new THREE.TubeGeometry(k[0],60,k[1],16,false), o=new THREE.Mesh(G,indMat('#dcd8cd')); o.userData.del='oliekanal'; o.userData.indv=1; g.add(o); snitObj.push(o); stencil(o,luk6(G),'h5'); });
  var vo=ny(new THREE.TubeGeometry(vagtvej6(x0,ay),60,0.0019,10,false),mat('#e0a21f',{r:.25}),'oliekanal'); vo.castShadow=false;   /* kanalen til vagten står fuld af olie med pumpens tryk */
  /* smøreboringer på tværs af akslen: ud til endelejet og midterlejet (lejeboringerne drejer med akslen) */
  [[a6.xf,a6.rP],[a6.xm1,a6.rJ],[a6.xm2,a6.rJ]].forEach(function(k){ var o=new THREE.Mesh(new THREE.CylinderGeometry(0.0021,0.0021,k[1],10,1,true),boreM); o.position.set(k[0],k[1]/2,0); o.userData.del='oliekanal'; o.renderOrder=4; krum.add(o); parts.push(o); });
  /* oliedråber, som tandhjulene bærer med rundt i tandhullerne, og strømmen ind og ud af pumpen */
  var N=2*q.nt+26, geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(N*3),3));
  var pt=new THREE.Points(geo,new THREE.PointsMaterial({color:'#f0a81e',size:0.0062,map:gasSprite,transparent:true,opacity:1,depthWrite:false})); pt.frustumCulled=false; pt.renderOrder=5; g.add(pt);
  ol6.pumpe={pt:pt,x0:x0,ay:ay,t:0}; }
/* dråberne i pumpen: op ad rillen til sugelommen, rundt om ydersiden af begge hjul, og fra tryklommen ind i enden af akslen */
function opdPumpe6(dt,flow,ff){ var P=ol6.pumpe; if(!P||!olie||!olie.pumpe) return; var A=P.pt.geometry.attributes.position.array, q=OP6, n=q.nt, i=0, d=Math.PI*2/n, ra=(q.ro+q.rr)/2+0.0003, xf=P.x0+q.xa-0.0012;
  P.pt.visible=flow>0.02&&!pakke.aktiv; if(!P.pt.visible) return; P.t+=dt*flow*ff*0.55;
  function s(x,y,z){ A[i*3]=x; A[i*3+1]=P.ay+y; A[i*3+2]=z; i++; } function vaek(){ s(0,-50,0); }
  for(var k=0;k<n;k++){ var v=theta+(k+.5)*d, z=Math.sin(v); if(z>0.62) vaek(); else s(xf,Math.cos(v)*ra,z*ra); }
  for(k=0;k<n;k++){ v=-theta+k*d; z=Math.sin(v); if(z<-0.62) vaek(); else s(xf,Math.cos(v)*ra,q.c+z*ra); }
  for(k=0;k<14;k++){ var u=(k/14+P.t)%1, w=((k*7)%14/14-.5); if(u<.62){ var e=u/.62; s(xf,-0.0345+e*0.0185,w*0.0062); } else { e=(u-.62)/.38; s(xf,-0.0165+e*0.0040+w*0.0015,w*0.0062*(1-e)+(q.c/2+w*0.007)*e); } }
  for(k=0;k<12;k++){ u=(k/12+P.t*1.2)%1; w=((k*5)%12/12-.5); s(xf-0.0010*Math.min(1,u*3),0.0128*(1-u),(q.c/2+w*0.008)*(1-u)); }
  P.pt.geometry.attributes.position.needsUpdate=true; }
/* ── oliens vej: snit midt gennem pumpen, gennemsigtig aksel og nummererede trin ── */
/* hvert mærke vises kun, mens «Snit» står, så delen kan ses (aflæst på billeder for hver anden procent): de syv trin og så de fire i «Se pumpen» */
var OLSNIT=[[88,100],[91,100],[79,100],[44,100],[44,100],[44,100],[0,98],[0,90],[0,94],[0,96],[0,83]];
function ol6Maerk(){ var s=+document.getElementById('snit').value; ol6.lbl.forEach(function(l,i){ l.el.hidden=!ol6.paa||l.pv!==ol6.pv||s<OLSNIT[i][0]||s>OLSNIT[i][1]; }); }
var ol6={paa:false,pv:false,lbl:[],gem:[],pumpe:null,laag:null,glas:null};
var OLTRIN=[
 ['Si','Olien suges op fra bunden gennem et net, der holder snavs tilbage.'],
 ['Sugekanal','En kanal i dækslet fører olien op til pumpen.'],
 ['Oliepumpe','Akslen trækker to tandhjul, som trykker olien videre.'],
 ['Boring i akslen','Olien trykkes ind i enden af akslen og løber hen gennem den.'],
 ['Lejer','Små boringer på tværs fører olien ud til lejerne og plejlstængerne.'],
 ['Retur','Olien slynges ud, løber ned ad væggene og samler sig i bunden igen.'],
 ['Olievagt','Måler forskellen på trykket før og efter pumpen. Er den for lille, stopper kompressoren.']];
function ol6Knap(id,v){ document.getElementById(id).setAttribute('aria-pressed',String(v)); }
/* panelets liste over trinene. Et tryk på et trin zoomer ind på stedet */
function ol6Panel(paa){ var b=document.getElementById('olieVej');
  if(!b){ if(!paa) return; var st=document.createElement('style');
    st.textContent='.lbl.ol6{background:#14202B;color:#fff;font-weight:600;border-radius:13px;padding:2px 10px 2px 3px;display:flex;align-items:center;gap:6px;transform:translate(-13px,-50%);line-height:1.2}.lbl.ol6[hidden]{display:none}.lbl.ol6 i{flex:none;width:21px;height:21px;border-radius:50%;background:#F2B233;color:#14202B;font-style:normal;font-weight:700;display:grid;place-items:center}'+
      '.lbl.ol6.uden{padding-left:10px;transform:translate(-50%,-50%)}.smal .lbl.ol6:not(.uden){padding:2px;gap:0}.smal .lbl.ol6:not(.uden) span{display:none}'+
      '.nrliste{list-style:none;margin:12px 0 0;padding:0}.nrliste li,.nrliste button{font-size:13.5px;line-height:1.4;color:var(--ui-ink,#14202B)}.nrliste button,#criiVej li,#motorVej li,#koelVej li,#gasVej li{display:flex;gap:10px;width:100%;padding:7px 6px;border-radius:8px;box-sizing:border-box}.nrliste button{all:unset;box-sizing:border-box;cursor:pointer;display:flex;gap:10px;width:100%;min-height:44px;padding:7px 6px;border-radius:8px;font-size:13.5px;line-height:1.4}.nrliste button:hover{background:#eef3f8}.nrliste button:focus-visible{outline:2px solid var(--ui-accent,#215E99)}.nrliste button[aria-pressed=true]{background:#e2ebf5}'+
      '.nrliste i{flex:none;width:24px;height:24px;border-radius:50%;background:#F2B233;color:#14202B;font-style:normal;font-weight:700;display:grid;place-items:center}.nrliste b{display:block}[hidden].nrliste{display:none}'+
      '.lbl.cr6{transform:translate(-13px,-50%)}.lbl.cr6.vend{flex-direction:row-reverse;padding:2px 3px 2px 10px;transform:translate(calc(-100% + 13px),-50%)}.lbl.cr6 u{position:absolute;left:13px;top:50%;height:2px;margin-top:-1px;background:#14202B;box-shadow:0 0 0 1px #fffc;transform-origin:0 50%;z-index:-1}.lbl.cr6.vend u{left:auto;left:calc(100% - 13px)}.lbl.cr6 u::after{content:"";position:absolute;right:-4px;top:-3px;width:8px;height:8px;border-radius:50%;background:#F2B233;box-shadow:0 0 0 1.5px #14202B}'+
      '.nrvis .hint{display:none}'+
      '.cr6til{position:absolute;left:12px;top:12px;max-width:min(320px,calc(100% - 24px));background:#fff;color:#14202B;border-left:5px solid #2E8B57;border-radius:6px;padding:8px 12px;font-size:13.5px;line-height:1.4;box-shadow:0 2px 10px #0003;pointer-events:none}.cr6til.fra{border-left-color:#E58A00}.cr6til b{display:block}:is(.smal,.lavt) .cr6til{padding:4px 10px;font-size:12.5px;top:8px;left:8px}:is(.smal,.lavt) .cr6til span{display:none}.cr6til[hidden]{display:none}.nrliste li.til{background:#FFF1CC;border-radius:6px;box-shadow:0 0 0 4px #FFF1CC}.lbl.cr6.til{box-shadow:0 0 0 2px #F2B233}';
    document.head.appendChild(st);
    var rk=document.querySelector('#oliePanel .rk'), pb=document.createElement('button'); pb.type='button'; pb.id='pumpeBtn'; pb.textContent='Se pumpen'; pb.onclick=function(){ ol6Vis(3); }; rk.insertBefore(pb,document.getElementById('olieBtn').nextSibling);
    b=document.createElement('ol'); b.id='olieVej'; b.className='nrliste'; b.setAttribute('aria-label','Oliens vej gennem kompressoren');
    OLTRIN.forEach(function(q,i){ var li=document.createElement('li'), k=document.createElement('button'); k.type='button'; k.dataset.trin=i+1; k.setAttribute('aria-pressed','false'); k.innerHTML='<i>'+(i+1)+'</i><span><b>'+q[0]+'</b>'+q[1]+'</span>'; k.onclick=function(){ ol6Vis(i+1); }; li.appendChild(k); b.appendChild(li); });
    rk.parentNode.insertBefore(b,rk.nextSibling);
    /* en anden visning tager over: akslen bliver til stål igen, og pumpens dæksel sættes på */
    document.addEventListener('click',function(e){ var k=e.target.closest&&e.target.closest('button'); if(ol6.paa&&!ol6.selv&&k&&/^(nulstil|stempelBtn|rontBtn|termoBtn|criiBtn|motorBtn|koelBtn|klemBtn|folgBtn|pakkeBtn|manoBtn)$/.test(k.id)) ol6Slut(); },true);
    document.getElementById('snit').addEventListener('input',ol6Maerk); document.getElementById('spr').addEventListener('input',function(){ if(+this.value>0) ol6Slut(); }); }
  b.hidden=!paa; document.getElementById('pumpeBtn').hidden=!paa; }
/* efter hvert nyt byg: mærkerne sættes på den nye model */
function ol6Byg(x0,ay){ ol6.lbl.forEach(function(l){ l.el.remove(); }); ol6.lbl=[]; ol6.gem=[]; ol6.paa=ol6.pv=false; var S=!!(olie&&olie.pumpe); ol6Panel(S); ot6Panel(S); if(!S){ ol6.pumpe=null; return; }
  var a6=komp.userData.aks6;
  function m(nr,tekst,x,y,z,pv){ var o=new THREE.Object3D(); o.position.set(x,ay+y,z); komp.add(o); var e=document.createElement('div'); e.className='lbl ol6'+(nr?'':' uden'); e.innerHTML=(nr?'<i>'+nr+'</i>':'')+'<span>'+tekst+'</span>'; e.hidden=true; host.appendChild(e); ol6.lbl.push({el:e,o:o,pv:!!pv}); }
  [[x0+0.0735,-0.1080,0.013],[x0+0.0160,-0.066,0.006],[x0+0.0120,-0.0165,0.013],[x0+0.0985,0,a6.rP],[a6.xm1,0.005,a6.rJ],[a6.xm1-0.048,-0.078,0.004],[x0-0.030,0.0758,0.015]].forEach(function(p,i){ m(i+1,OLTRIN[i][0],p[0],p[1],p[2]); });
  m(0,'Trykside: ud i akslen',x0,0.0245,0.011,1); m(0,'Sugeside: op fra sien',x0,-0.0385,0,1); m(0,'Sidder på akslen',x0,0.001,-0.0265,1); m(0,'Trækkes med rundt',x0,0.001,0.0505,1); }
function ol6Gas(v){ if(gas){ gas.pts.visible=v; if(gas.baand) gas.baand.visible=v; if(gas.vols) gas.vols.forEach(function(q){ q.m.visible=v; }); } if(cylGas) cylGas.pts.visible=v; }
function ol6Slut(){ if(!ol6.paa) return; host.classList.remove('nrvis'); ol6.paa=ol6.pv=false; ol6.gem.forEach(function(q){ q[0].material=q[1]; q[0].castShadow=q[2]; }); ol6.gem=[]; ol6.lbl.forEach(function(l){ l.el.hidden=true; }); if(ol6.laag) ol6.laag.position.set(-skil6.e*SKIL6.pumpe,0,0); if(OT.boks) OT.boks.hidden=true; ol6Gas(visGas&&!pakke.aktiv);
  [].forEach.call(document.querySelectorAll('#olieVej button'),function(b){ b.setAttribute('aria-pressed','false'); }); }
/* trin: 1-7 zoomer ind på trinet, 0 viser hele vejen */
function ol6Vis(trin){ if(!olie||!olie.pumpe) return false; var d=komp.userData.dim, x0=d.x0, y=d.ay+komp.position.y, pv=trin===3;
  function tr(id){ var b=document.getElementById(id); return !!b&&b.getAttribute('aria-pressed')==='true'; }
  ol6.selv=true; ['rontBtn','termoBtn','koelBtn','klemBtn'].forEach(function(id){ if(tr(id)) document.getElementById(id).click(); }); document.getElementById('nulstil').click(); ol6.selv=false;
  document.getElementById('snit').value=pv?0:92; saetSnit(); 
  if(!ol6.glas) ol6.glas=new THREE.MeshPhysicalMaterial({color:'#cfdde6',roughness:.12,metalness:0,clearcoat:1,clearcoatRoughness:.05,transparent:true,opacity:.22,depthWrite:false,envMapIntensity:1.2});
  if(!ol6.gem.length&&!pv) anim.krum.traverse(function(o){ if(o.isMesh&&o.userData.del==='krumtap'&&o.material===M.staal){ ol6.gem.push([o,o.material,o.castShadow]); o.material=ol6.glas; o.castShadow=false; o.renderOrder=3; } });
  ol6.paa=true; host.classList.add('nrvis'); ol6.pv=pv; ol6Maerk(); if(ol6.laag) ol6.laag.position.set(pv?-0.020:0,pv?-0.030:0,pv?-0.108:0);
  [].forEach.call(document.querySelectorAll('#olieVej button'),function(b){ b.setAttribute('aria-pressed',String(+b.dataset.trin===trin)); });
  var a6=komp.userData.aks6, K=[[x0+0.160,-0.012,0, -0.02,0.075,0.50],[x0+0.073,-0.085,0, -0.03,0.050,0.22],[x0+0.030,-0.060,0, -0.05,0.040,0.24],[x0,0.001,-0.004, -0.170,0.030,0.030],[x0+0.095,0,0, -0.05,0.060,0.25],[a6.xm1-0.05,0.004,0, 0.02,0.060,0.27],[x0+0.200,-0.050,0, 0,0.110,0.36],[x0+0.010,0.045,0, -0.12,0.040,0.24]][trin||0];
  ctl.target.set(K[0],y+K[1],K[2]); cam.position.set(K[0]+K[3],y+K[1]+K[4],K[2]+K[5]); ctl.update(); return true; }
/* hvert billede: gassen holdes skjult, så man kun ser olien */
function ol6Frame(){ if(!ol6.paa) return; if(ol6.pv||!pakke.aktiv) ol6Gas(false); host.classList.toggle('smal',host.clientWidth<560); }
