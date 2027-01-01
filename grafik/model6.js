/* ════════ 6CTEU-50LK efter BITZERs måltegning (KP-130-11 s. 14) ════════
   Alle mål i meter, aflæst på tegningen (1,727 px/mm; nøjagtighed ca. ±1 mm). X på tegningen = 0 ved boltehovederne i pumpeenden; her er x = X − 376 mm.
   Huset er en ottekant i hele længden. De tre topstykker er samme støbte del, forskudt 18 mm for hinanden, fordi de tre plejlstænger sidder side om side på hver excenterskive.
   Det indvendige (kamre, kanaler, vægtykkelser) står ikke på tegningen og er skønnet. */
var SG={x:0.33,y:0.55,z:0.925}, XO6=[-0.018,0.018,0], FL6=[-1,-1,1];   /* XO6: bankernes forskydning på langs. FL6: topstykkerne er vendt, så udvidelsen (sugesiden, skønnet) vender som på tegningen */
/* husets tværsnit: ottekant med afrundede hjørner. s = 1 er yderfladen (flader 137,5 mm fra akslen) */
var OKT6=(function(){ var A=[[0.1375,0.0545],[0.068,0.1375],[-0.068,0.1375],[-0.1375,0.0505]], C=A.concat(A.slice().reverse().map(function(q){ return [q[0],-q[1]]; })), P=[], r=0.019;
  C.forEach(function(c,i){ var a=C[(i+7)%8], b=C[(i+1)%8], u=[a[0]-c[0],a[1]-c[1]], v=[b[0]-c[0],b[1]-c[1]], lu=Math.hypot(u[0],u[1]), lv=Math.hypot(v[0],v[1]); u=[u[0]/lu,u[1]/lu]; v=[v[0]/lv,v[1]/lv];
    var h=Math.acos(u[0]*v[0]+u[1]*v[1])/2, m=[u[0]+v[0],u[1]+v[1]], lm=Math.hypot(m[0],m[1]), o=[c[0]+m[0]/lm*r/Math.sin(h),c[1]+m[1]/lm*r/Math.sin(h)];
    var n1=[u[1],-u[0]], n2=[v[1],-v[0]]; if(n1[0]*c[0]+n1[1]*c[1]<0) n1=[-n1[0],-n1[1]]; if(n2[0]*c[0]+n2[1]*c[1]<0) n2=[-n2[0],-n2[1]];
    for(var k=0;k<=4;k++){ var n=[n1[0]+(n2[0]-n1[0])*k/4,n1[1]+(n2[1]-n1[1])*k/4], ln=Math.hypot(n[0],n[1]); n=[n[0]/ln,n[1]/ln]; P.push({y:o[0]+n[0]*r,z:o[1]+n[1]*r,ny:n[0],nz:n[1]}); } });
  return P; })();
/* støbegodset kommer færdigt fra lib/gods6.js (bygget af grafik/gods6.py): alle = hele den lukkede form (til snittet), vis = de synlige flader, delt efter delens navn */
var gods6C={};
function gods6(navn){ if(gods6C[navn]) return gods6C[navn]; var D=GODS6[navn], n=D.n;
  function b(t,T){ var q=atob(t), u=new Uint8Array(q.length); for(var i=0;i<q.length;i++) u[i]=q.charCodeAt(i); return new T(u.buffer); }
  var p=b(D.p,Int16Array), P=new Float32Array(n*3), U=new Float32Array(n*2), ix=b(D.i,D.b===4?Uint32Array:Uint16Array), i;
  for(i=0;i<n;i++){ P[i*3]=p[i*3]*D.s+D.o[0]-0.376*(/^(hoved|plejl|stempel)$/.test(navn)?0:1); P[i*3+1]=p[i*3+1]*D.s+D.o[1]; P[i*3+2]=p[i*3+2]*D.s+D.o[2]; U[i*2]=(P[i*3]+P[i*3+1]*0.7)*4; U[i*2+1]=(P[i*3+2]+P[i*3+1]*0.7)*4; }
  var A={position:new THREE.BufferAttribute(P,3),normal:new THREE.BufferAttribute(b(D.d,Int8Array),3,true),uv:new THREE.BufferAttribute(U,2)}, l=window.LYS6&&LYS6[navn]?b(LYS6[navn],Uint8Array):null; if(l&&l.length===2*n) A.lys=new THREE.BufferAttribute(l,2,true);      /* bagt lys fra lib/lys6.js (grafik/lys6.py) */
  function g(I){ var q=new THREE.BufferGeometry(); Object.keys(A).forEach(function(k){ q.setAttribute(k,A[k]); }); q.setIndex(new THREE.BufferAttribute(I,1)); return q; }
  var o=0, L=D.g.map(function(m){ var q=g(ix.slice(o,o+m)); o+=m; return q; });
  return gods6C[navn]={alle:g(ix),vis:L}; }
/* rør med husets tværsnit fra -len/2 til len/2; s1/s2 = størrelse i de to ender (støbeslip); lukket = med endeflader */
function okt6(s1,s2,len,lukket){ var n=OKT6.length, p=[], nn=[], uv=[], ix=[];
  OKT6.concat([OKT6[0]]).forEach(function(q,i){ [[-len/2,s1],[len/2,s2]].forEach(function(e){ p.push(e[0],q.y*e[1],q.z*e[1]); nn.push(0,q.ny,q.nz); uv.push(i/n*4,(e[0]+len/2)*4); }); });
  for(var i=0;i<n;i++){ var a=i*2; ix.push(a,a+2,a+1,a+1,a+2,a+3); }
  if(lukket) [[-len/2,s1,-1],[len/2,s2,1]].forEach(function(e){ var c=p.length/3; p.push(e[0],0,0); nn.push(e[2],0,0); uv.push(0,0);
    OKT6.concat([OKT6[0]]).forEach(function(q){ p.push(e[0],q.y*e[1],q.z*e[1]); nn.push(e[2],0,0); uv.push(q.y*4,q.z*4); });
    for(var i=0;i<n;i++) e[2]>0?ix.push(c,c+1+i,c+2+i):ix.push(c,c+2+i,c+1+i); });
  var g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(p,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(nn,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(ix); return g; }
/* støbt klods: tværsnit i (y, z) trukket langs x fra xa til xb, med afrundet kant b */
function prX6(pts,xa,xb,b){ var s=new THREE.Shape(pts.map(function(q){ return new THREE.Vector2(-q[1],q[0]); }));
  var g=new THREE.ExtrudeGeometry(s,{depth:xb-xa-2*b,bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelOffset:-b,bevelSegments:3,curveSegments:8}); g.translate(0,0,xa+b); g.rotateY(Math.PI/2); return g; }
/* rør med endeflader af rørets egne hjørner, så formen er helt tæt i snittet */
function luk6(g){ var p=g.parameters, m=p.radialSegments, n=p.tubularSegments, P=g.attributes.position, A=[].slice.call(P.array), I=[].slice.call(g.index.array), c=P.count, u=new THREE.Vector3(), w=new THREE.Vector3(), q=new THREE.Vector3();
  function v(i,t){ return t.fromBufferAttribute(P,i); }
  [[0,1],[n,-1]].forEach(function(e){ var b=e[0]*(m+1), mid=new THREE.Vector3(), nx=new THREE.Vector3(); for(var j=0;j<m;j++){ mid.add(v(b+j,u)); nx.add(v((e[0]+e[1])*(m+1)+j,w)); } mid.divideScalar(m); nx.divideScalar(m).sub(mid); A.push(mid.x,mid.y,mid.z);
    var ud=v(b,u).clone().sub(mid).cross(v(b+1,q).clone().sub(mid)).dot(nx)<0; for(j=0;j<m;j++) ud?I.push(c,b+j,b+j+1):I.push(c,b+j+1,b+j); c++; });
  var h=new THREE.BufferGeometry(); h.setAttribute('position',new THREE.Float32BufferAttribute(A,3)); h.setIndex(I); return h; }
function saml6(L){ var g=new THREE.BufferGeometry(); ['position','normal','uv'].forEach(function(k){ var n=k==='uv'?2:3, t=0; L.forEach(function(q){ t+=q.attributes[k].count*n; }); var A=new Float32Array(t), o=0; L.forEach(function(q){ A.set(q.attributes[k].array,o); o+=q.attributes[k].count*n; }); g.setAttribute(k,new THREE.BufferAttribute(A,n)); }); g.userData.stoebt=1; return g; }
/* topstykkets omrids i topstykkets egen ramme (x langs akslen, z på tværs; udvidelsen ligger ved z > 0). ud = større hele vejen rundt */
function omr6(ud){ var P=[[-0.077,-0.058],[0.077,-0.058],[0.096,-0.039],[0.096,0.039],[0.077,0.058],[0.0376,0.058],[0.0376,0.068],[0.030,0.0765],[-0.030,0.0765],[-0.0376,0.068],[-0.0376,0.058],[-0.077,0.058],[-0.096,0.039],[-0.096,-0.039]];
  if(ud) P=P.map(function(p,i){ var a=P[(i+13)%14], b=P[(i+1)%14], e=[p[0]-a[0],p[1]-a[1]], f=[b[0]-p[0],b[1]-p[1]], le=Math.hypot(e[0],e[1]), lf=Math.hypot(f[0],f[1]), n1=[e[1]/le,-e[0]/le], n2=[f[1]/lf,-f[0]/lf], k=1+n1[0]*n2[0]+n1[1]*n2[1]; return [p[0]+(n1[0]+n2[0])*ud/k,p[1]+(n1[1]+n2[1])*ud/k]; });
  return new THREE.Shape(P.map(function(q){ return new THREE.Vector2(q[0],-q[1]); }).reverse()); }   /* mod uret, så ExtrudeGeometry vender hullernes vægge rigtigt */
/* 16 skruer som på tegningen: [x, z, 1 = sidder i en forsænkning (10 mm lavere)] */
var BOLT6=[[-0.084,-0.0325,1],[0.084,-0.0325,1],[-0.0535,-0.0475,1],[0.0535,-0.0475,1],[-0.0215,-0.0475,0],[0.0215,-0.0475,0],[-0.084,0,0],[0.084,0,0],[-0.084,0.032,0],[0.084,0.032,0],[-0.0535,0.0463,0],[0.0535,0.0463,0],[-0.0215,0.062,1],[0.0215,0.062,1],[0,0.023,1],[0,-0.015,0]];
function opad6(s,y0,y1,b){ var g=new THREE.ExtrudeGeometry(s,{depth:y1-y0-(b||0),bevelEnabled:!!b,bevelThickness:b||0,bevelSize:b||0,bevelOffset:-(b||0),bevelSegments:3,curveSegments:8}); g.rotateX(-Math.PI/2); g.translate(0,y0,0); return g; }
/* ekstrudering med facet kun foroven: bunden skal være plan mod ventilpladen */
function klods6(s,y0,y1,b){ var g=opad6(s,y0,y1,b), p=g.attributes.position; for(var i=0;i<p.count;i++) if(p.getY(i)<y0) p.setY(i,y0); g.computeVertexNormals(); return g; }
/* topstykkets underside er drejet plan og åben ind til de to kamre: støbegodset tegnes uden bund, og bunden lægges på som en plan flade med to huller */
function hovedSyn6(){ var G=hoved6(); if(G.userData.syn) return G.userData.syn; var P=G.attributes.position, I=G.index, n=I?I.count:P.count, ny=[], K={}, S=[], i, j;
  function id(k){ return I?I.getX(k):k; } function nk(k){ return Math.round(P.getX(k)*2e5)+','+Math.round(P.getZ(k)*2e5); }
  for(i=0;i<n;i+=3){ var a=id(i), b=id(i+1), c=id(i+2), y=Math.max(P.getY(a),P.getY(b),P.getY(c)); if(y>-0.02985){ ny.push(a,b,c); continue; } [[a,b],[b,c],[c,a]].forEach(function(e){ var p=nk(e[0]), q=nk(e[1]); if(p===q) return; if(K[q+'|'+p]) delete K[q+'|'+p]; else K[p+'|'+q]=[p,q,P.getX(e[0]),P.getZ(e[0])]; }); }
  var N={}; Object.keys(K).forEach(function(k){ N[K[k][0]]=K[k]; }); var st=Object.keys(N)[0], q=st; for(j=0;j<9999&&N[q];j++){ S.push(new THREE.Vector2(N[q][2],-N[q][3])); q=N[q][1]; if(q===st) break; }
  var g=new THREE.BufferGeometry(); Object.keys(G.attributes).forEach(function(k){ g.setAttribute(k,G.attributes[k]); }); g.setIndex(ny); return G.userData.syn={g:g,rand:q===st&&S.length>8?S:null}; }
function hovedBund6(top,c6){ var s=hovedSyn6(), f=s.rand?new THREE.Shape(s.rand):omr6(0); [[[-0.076,-0.004],[0.076,-0.004],[0.076,-0.040],[-0.076,-0.040]],c6?[[-0.076,0.004],[0.076,0.004],[0.076,0.040],[0.023,0.040],[0.023,0.066],[-0.023,0.066],[-0.023,0.040],[-0.076,0.040]]:[[-0.076,0.004],[0.076,0.004],[0.076,0.040],[-0.076,0.040]]].forEach(function(H){ f.holes.push(new THREE.Path(H.map(function(q){ return new THREE.Vector2(q[0],-q[1]); }))); });
  var g=new THREE.ShapeGeometry(f,4); g.rotateX(-Math.PI/2); g.translate(0,-0.030,0); var x=g.index, i, t; for(i=0;i<x.count;i+=3){ t=x.getX(i+1); x.setX(i+1,x.getX(i+2)); x.setX(i+2,t); } var N=g.attributes.normal; for(i=0;i<N.count;i++) N.setXYZ(i,0,-1,0); add(top,g,M.bund6||(M.bund6=mat('#aeb6bc',{m:.7,r:.42,klip:1})),'topstykke'); }
function hoved6(){ return gods6('hoved').alle; }   /* origo 38,4 mm over ventilpladens underside; oversiden 59,5 mm */
function blok6(h){ return saml6([klods6(omr6(0.001),-h/2,h/2,0.0025)]); }
/* det, man ser af blokken: over- og underside har hul til de to boringer (snittet bruger den lukkede form ovenfor) */
function blok6vis(h,dx,r){ var g=blok6(h), P=g.attributes.position.array, N=g.attributes.normal.array, U=g.attributes.uv.array, p=[], n=[], u=[];
  for(var i=0;i<P.length;i+=9){ var y=P[i+1]; if(Math.abs(Math.abs(y)-h/2)<1e-6&&Math.abs(P[i+4]-y)<1e-6&&Math.abs(P[i+7]-y)<1e-6) continue; for(var k=0;k<9;k++){ p.push(P[i+k]); n.push(N[i+k]); if(k<6) u.push(U[i/3*2+k]); } }
  var v=new THREE.BufferGeometry(); v.setAttribute('position',new THREE.Float32BufferAttribute(p,3)); v.setAttribute('normal',new THREE.Float32BufferAttribute(n,3)); v.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));
  function flade(ud,op){ var s=omr6(ud); [-1,1].forEach(function(q){ var c=new THREE.Path(); c.absarc(q*dx/2,0,r,0,Math.PI*2,true); s.holes.push(c); }); var f=new THREE.ShapeGeometry(s,24).toNonIndexed(), a=f.attributes.position, m=f.attributes.normal; f.rotateX(-Math.PI/2); f.translate(0,op?h/2:-h/2,0);
    if(!op) for(var j=0;j<a.count;j++){ m.setXYZ(j,0,-1,0); if(j%3===1){ var x=a.getX(j), z=a.getZ(j); a.setXYZ(j,a.getX(j+1),a.getY(j),a.getZ(j+1)); a.setXYZ(j+1,x,a.getY(j),z); } } return f; }
  return saml6([v,flade(-0.0015,1),flade(0.001,0)]); }
function sekskant6(r,h){ var a=new THREE.CylinderGeometry(r,r,h*0.8,6).toNonIndexed(), b=new THREE.CylinderGeometry(r*0.82,r,h*0.2,6).toNonIndexed(), c=new THREE.CylinderGeometry(r*1.04,r*1.04,0.0012,24).toNonIndexed(); a.translate(0,h*0.4,0); b.translate(0,h*0.9,0); c.translate(0,0.0003,0); return [a,b,c]; }
/* skrue på en flade: p = punkt på fladen, n = retning ud, r = omskreven radius, h = hovedets højde, inbus = cylinderhoved med unbrako */
function skrue6(par,p,n,r,h,del,inbus){ var q=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),n), g=new THREE.Group(); g.position.copy(p); g.quaternion.copy(q); par.add(g);
  (inbus?[new THREE.CylinderGeometry(r,r,h,24).translate(0,h/2,0)]:[new THREE.CylinderGeometry(r,r,h*0.8,6).translate(0,h*0.4,0),new THREE.CylinderGeometry(r*0.82,r,h*0.2,6).translate(0,h*0.9,0),new THREE.CylinderGeometry(Math.min(0.0104,r*1.05),Math.min(0.0104,r*1.05),0.0012,24).translate(0,0.0004,0)]).forEach(function(k){ add(g,k,M.staalK,del); });
  if(inbus) add(g,new THREE.CylinderGeometry(r*0.55,r*0.55,0.0006,6).translate(0,h+0.0001,0),M.sort6||(M.sort6=mat('#14181b',{r:.7,klip:1})),del); return g; }
function hovedbolte6(hg,p,a,ry,crii){ var g=new THREE.Group(); g.userData.bolte6=1; g.position.copy(p); g.rotation.set(a,ry,0); hg.add(g);
  BOLT6.forEach(function(q){ if(crii&&q[1]>0.02&&Math.abs(q[0])<0.03) return; skrue6(g,V(q[0],0.0595-(q[2]?0.010:0),q[1]),V(0,1,0),0.0100,0.0064,'topstykke'); }); }
/* søjler i kamrene om de to midterste skruer */
function soejler6(top,crii){ var L=[]; [[0.023,'#c9ced2'],[-0.015,'#c0392b']].slice(crii?1:0).forEach(function(q){ var s=add(top,new THREE.CylinderGeometry(0.0085,0.0085,0.034,20),indMat6(q[1]),'topstykke',V(0,-0.013,q[0])); fast(s); L.push(s); }); return L; }
function indMat6(c){ return mat(c,{r:.72,m:.04,klip:1}); }

/* ── huset ── */
function hus6(T,c){ komp.userData.ay6=c.ay; komp.userData.kab6=[]; komp.userData.kant6=[]; var x0=c.x0, xm=c.xm, ay=c.ay, Lc=c.Lc, vt=c.vt, spr=c.spr, HVI='#dcd8cd', ki=1-vt/0.1375, xs=0.252, xe=0.337;   /* xs: samlingen mellem hus og motordæksel (X 628), xe: motordækslets bagflade (X 713) */
  var GK=M.gron.clone(); GK.side=THREE.FrontSide; GK.clippingPlanes=[clip]; GK.userData.gods=1;   /* clone() kopierer også snitplanet; kopien stod stille, så dækslet blev aldrig skåret over */
  function P(X,y,z){ return V(X/1000-0.376,ay+(y||0)/1000,(z||0)/1000); }
  function stoeb(par,g,del,m,hul){ g.translate(0,ay,0); g.userData.stoebt=1; var o=fast(add(par,g,m||M.gron,del)); if(hul) o.geometry=aaben6(g,hul); return o; }
  function kabelhul(x,y,z){ return (x-0.119)*(x-0.119)+z*z<0.0403*0.0403; }
  /* en støbt del: synlige flader (delt efter navn) og hele formen til snittet. Alle dele har samme nulpunkt, så samlingerne slutter helt tæt. Svaret er et ankerpunkt i x til hulrummene */
  function gods(par,navn,x,dele){ var G=gods6(navn), an=new THREE.Group(); if(navn==='kappe'&&!G.aabn){ G.vis[0]=aabn6(G.vis[0],x0); G.aabn=1; }
    if(navn==='motor'&&!G.aabn){ G.vis[0]=aabn6(G.vis[0],0,{C:new THREE.Vector3(0.119,0.1581,0),r:0.0403}); G.aabn=1; }   /* motorledningernes åbning op til klemkassen */ dele.forEach(function(d,i){ add(par,G.vis[i],M.gron,d,V(0,ay,0)); }); an.position.set(0,ay,0); par.add(an); stencil(an,G.alle,'+'); if(navn!=='kappe'){ var kg=new THREE.Group(), kv=gods6(navn+'K').vis[0]; kg.visible=false; par.add(kg); komp.userData.kant6.push(kg); snitObj.push(add(kg,navn==='motor'?kant6(kv):kv,kantM,dele[0],V(0,ay,0))); }   /* støbekanten vises kun, når motordækslet er taget af. Krumtaphus og motorhus er ét støbegods og har ingen */
    if(navn==='kappe') add(par,gods6('kappeL').vis[0],M.gron,'kappe',V(0,ay,0));
    an=new THREE.Group(); an.position.set(x,ay,0); an.userData.del=dele[0]; par.add(an); return an; }
  var kantM=mat(HVI,{r:.8,m:.04,klip:1,side:THREE.DoubleSide});
  /* krumtaphus: 35 mm forvæg, åbent mod motorrummet */
  var kh=gods(komp,'kappe',x0+Lc/2,['kappe','fod','trykbro']);
  /* hulrummet er også ét støbt net (gods6.py): afrundede hjørner, cylinderforinger, lejevæg, lejehus og kanalribber. Formen er skønnet. Fladerne vender ind mod luften, så '+' på dem tæller som et hulrum */
  function indre(par,navn,dele){ var G=gods6(navn+'I'); if(navn==='ende'&&!G.aabn){ G.vis[0]=aabn6(G.vis[0],0,{C:new THREE.Vector3(0.322,0.010,0),r:T.SL/2000-0.0002,lodret:1}); G.aabn=1; }   /* sugegassens åbning ind i motordækslet, med en ren kant om hullet */
    if(navn==='ende') add(par,new THREE.RingGeometry(T.SL/2000-0.0001,T.SL/2000+0.0042,64).rotateY(-Math.PI/2),mat(HVI,{r:.8,m:.04,klip:1}),'motorhus',V(0.3218,ay+0.010,0)); dele.forEach(function(d,i){ var me=add(par,G.vis[i],mat(HVI,{r:.8,m:.04,klip:1}),d,V(0,ay,0)); if(!i){ me.userData.indv=1; snitObj.push(me); } });
    var an=new THREE.Group(); an.position.set(0,ay,0); par.add(an); stencil(an,G.alle,'+'); }
  indre(komp,'kappe',['kappe','cylinderblok','lejevaeg','pumpedaeksel']);
  /* motorhus og det koniske motordæksel (hult) */
  spr.motor=new THREE.Group(); komp.add(spr.motor); spr.ende=new THREE.Group(); spr.motor.add(spr.ende);
  var Lh=xs-xm, mh=gods(spr.motor,'motor',xm+Lh/2,['motorhus','fod']); indre(spr.motor,'motor',['motorhus']);
  function ring(par,s1,s2,x,mod,m,del){ var sh=new THREE.Shape(OKT6.map(function(q){ return new THREE.Vector2(q.z*s2,q.y*s2); })); sh.holes.push(new THREE.Path(OKT6.map(function(q){ return new THREE.Vector2(q.z*s1,q.y*s1); })));
    var me=new THREE.Mesh(new THREE.ShapeGeometry(sh).rotateY(mod>0?Math.PI/2:-Math.PI/2),m); me.position.set(x,ay,0); me.receiveShadow=true; me.userData.del=del; par.add(me); parts.push(me); return me; }
  var Ld=xe-xs, md=gods(spr.ende,'ende',xs+Ld/2,['motorhus']);
  indre(spr.ende,'ende',['motorhus']);
  /* samlinger: smal fuge i pumpedækslet og ved motordækslet */
  [[komp,x0+0.0243],[spr.motor,xs-0.0004]].forEach(function(q){ add(q[0],okt6(1.0012,1.0012,0.0011),M.gronMork,q[0]===komp?'kappe':'motorhus',V(q[1],ay,0)); });

  /* pumpedækslet: 28 skruer i kreds Ø246,6, hævet midterparti Ø220, «TOP»-lomme med tilslutning 16, pumpedæksel Ø110 med 8 skruer */
  ring(komp,0.285,0.974,x0-0.0002,-1,M.gron,'pumpedaeksel');   /* åben ind til oliepumpen (olie6.js) */
  var laag=ol6.laag=new THREE.Group(); komp.add(laag);             /* pumpens runde dæksel med sine otte skruer kan tages af */
  function dr(pf,m,del,par){ return fast(add(par||komp,new THREE.LatheGeometry(pf.map(function(q){ return new THREE.Vector2(q[0],q[1]); }),64).rotateZ(Math.PI/2),m,del,V(x0,ay,0))); }
  dr([[0.0365,-0.0003],[0.110,-0.0003],[0.110,0.0046],[0.1082,0.0064],[0.0945,0.0064],[0.0925,0.0052],[0.0905,0.0030],[0.0655,0.0030],[0.063,0.0040],[0.060,0.0064],[0.0365,0.0064],[0.0365,-0.0003]],GK,'pumpedaeksel');
  dr([[0,0.0064],[0.055,0.0064],[0.055,0.0092],[0.0538,0.0105],[0,0.0105]].concat([[0,0.0064]]),GK,'pumpedaeksel',laag);
  /* pumpens hus i dækslet */
  var hv=hulrum(kh,new THREE.CylinderGeometry(0.0355,0.0355,0.0275,40,1,true).rotateZ(Math.PI/2),new THREE.CylinderGeometry(0.0355,0.0355,0.0275,40).rotateZ(Math.PI/2),HVI,V(-Lc/2+0.01375,0,0));
  for(var b=0;b<28;b++){ if(b===14) continue; var v=b/28*Math.PI*2; skrue6(komp,V(x0,ay+Math.cos(v)*0.1233,Math.sin(v)*0.1233),V(-1,0,0),0.0100,0.0064,'pumpedaeksel'); }
  for(b=0;b<8;b++){ v=(b+0.5)/8*Math.PI*2; skrue6(laag,V(x0-0.0105,ay+Math.cos(v)*0.0462,Math.sin(v)*0.0462),V(-1,0,0),0.0076,0.0045,'pumpedaeksel'); }
  var top=new THREE.Shape([[-0.042,0.0975],[0.042,0.0975],[0.0235,0.052],[-0.0235,0.052]].map(function(q){ return new THREE.Vector2(q[0],q[1]); }));
  var lom=new THREE.Path([[-0.0165,0.0635],[0.0165,0.0635],[0.0185,0.0945],[-0.0185,0.0945]].map(function(q){ return new THREE.Vector2(q[0],q[1]); })); top.holes.push(lom);   /* hullet skal løbe modsat omridset, ellers vender lommens vægge forkert og snittet ser gods i lommen */
  (function(){ var g=new THREE.ExtrudeGeometry(top,{depth:0.0039,bevelEnabled:false}); g.rotateY(-Math.PI/2); g.translate(x0-0.0027,0,0); g.translate(0,ay,0); add(komp,g,GK,'pumpedaeksel'); })();
  [[[{t:'TOP',y:.5,s:.62,b:1}],0.026,0.0105,0.0905,-0.0032],[[{t:'Oil Drain',y:.5,s:.55,b:1}],0.027,0.010,-0.1015,-0.0066]].forEach(function(s){ var tp=tekstPlan(s[0],s[1],s[2],{f:'#12362f',praeg:1,klip:1}); tp.rotation.y=-Math.PI/2; tp.position.set(x0+s[4],ay+s[3],0); tp.userData.del='pumpedaeksel'; komp.add(tp); parts.push(tp); });
  [['+',-0.075,-0.013],['−',0.0205,0.061]].forEach(function(s){ var tp=tekstPlan([{t:s[0],y:.5,s:.95,b:1}],0.012,0.012,{f:'#12362f',klip:1}); tp.rotation.y=-Math.PI/2; tp.position.set(x0-0.0033,ay+s[1],s[2]); tp.userData.del='pumpedaeksel'; komp.add(tp); parts.push(tp); });
  /* olieovervågning i tilslutning 16: sort føler med kabel (ses på 360-billederne; typen er ikke aflæst) */
  (function(){ var so=mat('#1b1e21',{r:.5,klip:1}), y=ay+0.0758, D='olievagt16';
    function k(r1,r2,l,x,n,m){ add(komp,new THREE.CylinderGeometry(r1,r2,l,n).rotateZ(Math.PI/2),m,D,V(x0-x,y,0)); }
    k(0.0125,0.0125,0.008,0.0068,6,mat('#a9b3bb',{m:.8,r:.32,klip:1})); k(0.0105,0.0105,0.006,0.0135,24,so); k(0.0145,0.0145,0.034,0.033,28,so); k(0.0118,0.0145,0.004,0.052,28,so); k(0.0055,0.0065,0.010,0.058,16,so);
    var kb=new THREE.CatmullRomCurve3([V(x0-0.060,y,0),V(x0-0.078,y+0.002,-0.012),V(x0-0.072,y+0.018,-0.060),V(x0-0.030,y+0.045,-0.106),V(x0+0.050,ay+0.150,-0.112),V(x0+0.13,ay+0.172,-0.103),V(x0+0.27,ay+0.180,-0.104),V(-0.030,ay+0.192,-0.082),V(0.000,ay+0.205,-0.0640),V(0.020,ay+0.207,-0.0625)]);
    komp.userData.kab6.push(add(komp,new THREE.TubeGeometry(kb,90,0.0031,8,false),so,D)); })();

  /* støbte forhøjninger på huset: dæk under topstykkerne, skuldrene om motoren, sokkel til klemkassen */
  function X(v){ return v/1000-0.376; }
  /* sokkel og pakflange under klemkassen, med åbning til motorledningerne */
  (function(){ stoeb(spr.motor,prX6([[0.152,-0.084],[0.152,0.084],[0.1685,0.084],[0.1685,-0.084]],X(412),X(577),0.003),'motorhus',0,kabelhul);
    stoeb(spr.motor,prX6([[0.168,-0.090],[0.168,0.090],[0.174,0.090],[0.174,-0.090]],X(410),X(579),0.0015),'motorhus',0,kabelhul);
    /* pakning mellem flange og klemkasse (de 3 mm stod åbne, så man så klemmerne nedefra) */
    var ps=new THREE.Shape(), px=0.0825, pz=0.088, pk=0.005, ph=new THREE.Path(); ps.moveTo(-px+pk,-pz); ps.lineTo(px-pk,-pz); ps.absarc(px-pk,-pz+pk,pk,-Math.PI/2,0,false); ps.lineTo(px,pz-pk); ps.absarc(px-pk,pz-pk,pk,0,Math.PI/2,false); ps.lineTo(-px+pk,pz); ps.absarc(-px+pk,pz-pk,pk,Math.PI/2,Math.PI,false); ps.lineTo(-px,-pz+pk); ps.absarc(-px+pk,-pz+pk,pk,Math.PI,Math.PI*1.5,false);
    ph.absarc(0,0,0.040,0,Math.PI*2,true); ps.holes.push(ph); add(spr.motor,new THREE.ExtrudeGeometry(ps,{depth:0.0029,bevelEnabled:false,curveSegments:20}).rotateX(-Math.PI/2),mat('#1b1e21',{r:.8,klip:1}),'klemkasse',V(X(494.5),ay+0.17405,0)).userData.pakning=1;
    var g=new THREE.CylinderGeometry(0.040,0.040,0.0625,40,1,true), h=new THREE.Mesh(g,indMat(HVI)); h.position.set(0.119,ay+0.1445,0); h.userData.del='motorhus'; h.userData.indv=1; spr.motor.add(h); snitObj.push(h); stencil(h,new THREE.CylinderGeometry(0.040,0.040,0.0625,40),'h6'); })();
  /* løfteøje */
  add(spr.motor,new THREE.TorusGeometry(0.0203,0.0052,16,48),M.staal,'loefteoeje',P(377.5,180.5)); 
  add(spr.motor,new THREE.CylinderGeometry(0.0135,0.0165,0.011,6),M.staal,'loefteoeje',P(377.5,154.5)); add(spr.motor,new THREE.CylinderGeometry(0.018,0.019,0.006,32),M.gron,'motorhus',P(377.5,149));

  /* motordækslets skruer og SL-flangen */
  for(b=0;b<28;b++){ v=b/28*Math.PI*2; skrue6(spr.ende,V(xe,ay+Math.cos(v)*0.1205,Math.sin(v)*0.1205),V(1,0,0),0.0100,0.0064,'motorhus'); }
  (function(){ var kl=mat('#c8d0d6',{m:.85,r:.22,klip:1}), r=T.SL/2000;
    var q=new THREE.Shape(), a=0.047, k=0.010; q.moveTo(-a+k,-a); q.lineTo(a-k,-a); q.absarc(a-k,-a+k,k,-Math.PI/2,0,false); q.lineTo(a,a-k); q.absarc(a-k,a-k,k,0,Math.PI/2,false); q.lineTo(-a+k,a); q.absarc(-a+k,a-k,k,Math.PI/2,Math.PI,false); q.lineTo(-a,-a+k); q.absarc(-a+k,-a+k,k,Math.PI,Math.PI*1.5,false);
    var hp=new THREE.Path(); hp.absarc(0,0,r,0,Math.PI*2,true); q.holes.push(hp);
    function fl(d,x,m,del){ var g=new THREE.ExtrudeGeometry(q,{depth:d-0.002,bevelEnabled:true,bevelThickness:0.001,bevelSize:0.001,bevelOffset:-0.001,bevelSegments:2,curveSegments:24}); g.rotateY(Math.PI/2); g.translate(x+0.001,ay+0.010,0); g.userData.stoebt=1; return fast(add(spr.ende,g,m,del)); }
    fl(0.0195,xe+0.0105,M.gron,'motorhus');                                              /* kompressorens flange: 94 × 94 mm, ydersiden er tegningens X 743 */
    add(spr.ende,new THREE.ExtrudeGeometry(q,{depth:0.0012,bevelEnabled:false,curveSegments:24}).translate(0,0,-0.0006).rotateY(Math.PI/2).scale(1,0.985,0.985),mat('#4c545c',{r:.6,m:.2,klip:1}),'SL',V(xe+0.0304,ay+0.010,0)).userData.pakning=1;
    fl(0.0115,xe+0.0308,M.gron,'SL');                                                    /* ventilens flange */
    [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(function(w){ skrue6(spr.ende,V(xe+0.0423,ay+0.010+w[0]*0.0345,w[1]*0.0345),V(1,0,0),0.0085,0.0095,'SL',1); });
    /* sugeåbningen gennem motordækslet */
    var g=new THREE.CylinderGeometry(r-0.0004,r-0.0004,0.0575,64,1,true).rotateZ(Math.PI/2), h=new THREE.Mesh(g,indMat('#aab4bc',1)); h.position.set(xe+0.0135,ay+0.010,0); h.userData.indv=1; h.userData.del='SL'; spr.ende.add(h); snitObj.push(h); stencil(h,new THREE.CylinderGeometry(r,r,0.0755,32).rotateZ(Math.PI/2).translate(-0.009,0,0),'h6'); })();   /* støbegodsets egen boring går 18 mm længere ind end væggen; uden forlængelsen blev det stykke gult */

  /* typeskiltet er en hvid mærkat til højre for olieproppen (tilslutning 5), som på fotoene af rackets BITZER-kompressorer. Teksten på E-111's eget skilt er ikke aflæst */
  var ts=tekstPlan([{t:'BITZER',y:.17,s:.2,b:1},{t:'6CTEU-50LK',y:.42,s:.17,b:1},{t:'CO₂ · R744',y:.64,s:.12},{t:'400 V 3~ 50 Hz',y:.83,s:.1}],0.080,0.036,{bg:'#eef1f2',kant:'#b9c1c6',m:.02,r:.4,klip:1});
  ts.position.set(X(277),ay-0.0325,0.1375+0.0004); ts.userData.del='typeskilt'; komp.add(ts); parts.push(ts); }

/* ── DL: trykstudsen på sin egen sokkel foran det øverste topstykke. Ventilen ligger ned på tværs, som på 360-billederne; ventilens egne mål er skønnet ── */
function dl6(xH,ay,dl){ var r=dl/2, D='DL', b=0.040, R6=r*0.93;
  var s=new THREE.Shape(), k=0.011; s.moveTo(-b+k,-b); s.lineTo(b-k,-b); s.absarc(b-k,-b+k,k,-Math.PI/2,0,false); s.lineTo(b,b-k); s.absarc(b-k,b-k,k,0,Math.PI/2,false); s.lineTo(-b+k,b); s.absarc(-b+k,b-k,k,Math.PI/2,Math.PI,false); s.lineTo(-b,-b+k); s.absarc(-b+k,-b+k,k,Math.PI,Math.PI*1.5,false);
  function op(y0,y1,m,del){ var g=klods6(s,y0,y1,0.0015); g.userData.stoebt=1; g.translate(xH,ay,0); var o=fast(add(komp,g,m,del)); o.geometry=aaben6(g,boring); return o; }
  function boring(x,y,z){ return (x-xH)*(x-xH)+z*z<R6*R6||(y<ay+0.1385&&((x-xH)*(x-xH)+(Math.abs(z)-0.0225)*(Math.abs(z)-0.0225)<0.0115*0.0115||(x-xH-0.0205)*(x-xH-0.0205)+(z-0.002)*(z-0.002)<0.0125*0.0125)); }   /* boringen, og nederst de tre trykkanaler, der kommer op i soklen */
  op(0.1375,0.191,M.gron,'trykbro'); op(0.1916,0.2095,M.gron,D);
  var pk=s.clone(); pk.holes.push(new THREE.Path().absarc(0,0,R6/0.975,0,Math.PI*2,true));
  add(komp,new THREE.ExtrudeGeometry(pk,{depth:0.0008,bevelEnabled:false,curveSegments:16}).translate(0,0,-0.0004).rotateX(-Math.PI/2).scale(0.975,1,0.975),mat('#4c545c',{r:.6,m:.2,klip:1}),D,V(xH,ay+0.1913,0)).userData.pakning=1;   /* hører til ventilen: samme forklaring og temperatur */
  [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(function(w){ skrue6(komp,V(xH+w[0]*0.028,ay+0.2095,w[1]*0.028),V(0,1,0),0.0082,0.0095,D,1); });
  /* ventilhuset: vandret, massivt rundstål på tværs af akslen; udløbet mod z+ og spindlen mod z− */
  var yV=ay+0.2305, st=mat('#c8d0d6',{m:.85,r:.22,klip:1}), me=mat('#c9a43a',{m:.75,r:.3,klip:1});
  function tv(r1,r2,z0,z1,n,m){ return add(komp,new THREE.CylinderGeometry(r2,r1,z1-z0,n).rotateX(Math.PI/2),m,D,V(xH,yV,(z0+z1)/2)); }
  (function(){ var hu=fast(tv(0.0225,0.0225,-0.046,0.050,72,M.gron)); hu.geometry=aaben6(hu.geometry,function(x,y,z){ return y<0&&x*x+(z+0.002)*(z+0.002)<R6*R6; }); })();   /* åben forneden, hvor boringen kommer op */
  fast(add(komp,new THREE.LatheGeometry([[R6,0.2085],[0.0172,0.2085],[0.0172,0.2100],[0.0162,0.2112],[0.0162,0.2165],[R6,0.2165],[R6,0.2085]].map(function(q){ return new THREE.Vector2(q[0],q[1]); }),48),M.gron,D,V(xH,ay,0)));   /* kort hals mellem flange og ventilhus, så boringen er omsluttet af gods hele vejen */
  /* gennemløb: lodret boring op gennem sokkel og flange, vandret ud gennem ventilen. Den vandrette går bag det dybeste snit (z −20 mm), så bunden ikke flimrer */
  (function(){ var R=r*0.9, z0=-0.024, z1=0.072, ned=0.0935, ka=[0,1,2].map(function(bi){ var p=mund6(bi,xH,yV), d=p[1].clone().sub(p[0]).normalize(); return {p:p[1].setY(p[1].y-0.2305),d:d}; }), pt=new THREE.Vector3(),
      b2=new THREE.Mesh(aabenD6(vinkel6(R,-z1,-z0,ned),function(x,y,z){ var n=1; ka.forEach(function(k){ pt.set(-z+xH,yV-y,-x).sub(k.p); var t=pt.dot(k.d); n=Math.min(n,t>0?pt.length()-0.0085:Math.sqrt(Math.max(0,pt.lengthSq()-t*t))-0.0085); }); return n; },0.0011),indMat('#c0392b'));   /* boringens væg er åben, hvor de tre trykkanaler munder ud */
     b2.applyMatrix4(new THREE.Matrix4().makeBasis(V(0,0,-1),V(0,-1,0),V(-1,0,0)).setPosition(xH,yV,0)); b2.userData.indv=1; b2.userData.del=D; komp.add(b2); snitObj.push(b2);
    stencil(b2,vinkel6(R,-z1,-z0,ned,1),'h6');   /* én lukket form på sin egen bit: trykkanalerne tæller på en anden, så de ikke ophæver hinanden, hvor de mødes */
    var bu=new THREE.Mesh(new THREE.CircleGeometry(R,28).rotateX(Math.PI/2).translate(0,ned,0),mat('#c0392b',{r:.72,klip:1})); bu.userData.indv=1; b2.add(bu); snitObj.push(bu);
    staal6(tv(0.0055,0.0055,-0.058,-0.019,20,st)); staal6(tv(0.0120,0.0120,-0.019,-0.0155,28,st)); })(); tv(0.0205,0.0225,-0.049,-0.046,40,M.gron); tv(0.0225,0.0195,0.050,0.053,40,M.gron); fast(tv(r+0.0045,r+0.0045,0.053,0.070,32,M.gron)); tv(r+0.0045,r+0.0030,0.070,0.072,32,M.gron);
  tv(0.0155,0.0155,-0.061,-0.049,6,st); tv(0.0125,0.0125,-0.092,-0.061,24,st); tv(0.0105,0.0125,-0.095,-0.092,24,st);
  /* serviceport (TX: én foroven) med messinghætte */
  add(komp,new THREE.CylinderGeometry(0.0045,0.0045,0.014,16),st,D,V(xH,yV+0.028,-0.030)); add(komp,new THREE.CylinderGeometry(0.0062,0.0062,0.009,6),me,D,V(xH,yV+0.038,-0.030));
  var o=new THREE.Object3D(); o.position.set(xH,yV+0.043,-0.030); komp.add(o); komp.userData.port=komp.userData.port||{}; komp.userData.port.DL={o:o,dir:V(0,1,0),kode:'TX'}; }
/* indstøbt trykkanal fra hvert topstykkes trykkammer til boringen under DL (forløbet er skønnet) */
/* stålgrå snitflade på en ståldel, også inde i en boring (tegnes efter at boringerne er renset) */
function staal6(me,g){ stencil(me,g||me.geometry,'h4').forEach(function(q){ q.renderOrder=1.92; }); return me; }
/* rør med endeflader: som en cylinder, men åben i midten (ri) */
function ring6(r1,r2,ri,h){ var A=[], Q=[], U=[], I=[]; [new THREE.CylinderGeometry(r1,r2,h,72,1,true),new THREE.RingGeometry(ri,r1,72).rotateX(-Math.PI/2).translate(0,h/2,0),new THREE.RingGeometry(ri,r2,72).rotateX(Math.PI/2).translate(0,-h/2,0)].forEach(function(g){ var n=A.length/3, t=g.attributes; [[A,t.position],[Q,t.normal],[U,t.uv]].forEach(function(k){ for(var i=0;i<k[1].array.length;i++) k[0].push(k[1].array[i]); }); for(var i=0;i<g.index.count;i++) I.push(n+g.index.array[i]); });
  var g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(A,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(Q,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2)); g.setIndex(I); return g; }
/* samme form uden de stykker, hvor inde(x,y,z) er sand: fladerne deles i små trekanter (højst 4 mm), og dem i hullet udelades */
function aaben6(hel,inde){ var g=hel.index?hel.toNonIndexed():hel, P=g.attributes.position.array, Q=g.attributes.normal.array, U=g.attributes.uv.array, A=[], B=[], C=[];
  function hj(i){ return [P[3*i],P[3*i+1],P[3*i+2],Q[3*i],Q[3*i+1],Q[3*i+2],U[2*i],U[2*i+1]]; } function mi(a,b){ return a.map(function(v,k){ return (v+b[k])/2; }); } function la(a,b){ return Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]); }
  function del(a,b,c){ var x=la(a,b), y=la(b,c), z=la(c,a), m=Math.max(x,y,z); if(m>0.004){ if(m===x){ m=mi(a,b); del(a,m,c); del(m,b,c); } else if(m===y){ m=mi(b,c); del(a,b,m); del(a,m,c); } else { m=mi(c,a); del(a,b,m); del(m,b,c); } return; }
    if([a,b,c].some(function(q){ return inde(q[0],q[1],q[2]); })) return; [a,b,c].forEach(function(q){ A.push(q[0],q[1],q[2]); B.push(q[3],q[4],q[5]); C.push(q[6],q[7]); }); }
  for(var i=0;i<P.length/3;i+=3) del(hj(i),hj(i+1),hj(i+2));
  var h=new THREE.BufferGeometry(); h.setAttribute('position',new THREE.Float32BufferAttribute(A,3)); h.setAttribute('normal',new THREE.Float32BufferAttribute(B,3)); h.setAttribute('uv',new THREE.Float32BufferAttribute(C,2)); h.userData.hel=function(udglat){ udglat(hel); return aaben6(hel,inde); }; return h; }   /* den nye grafik udglatter kanterne på den hele form og skærer hullerne bagefter */
/* indersiden af to lige store boringer, der mødes i en vinkel: en vandret fra x0 til bunden x1 og en lodret fra midten op til top */
function vinkel6(r,x0,x1,top,lukket){ var N=48, A=[], Q=[], I=[], i;
  /* to lige store boringer, der mødes på gering. Hver væg stopper, hvor den anden boring er åben */
  function felt(a,b,c,d,na,nb){ var n=A.length/3; [a,b,c,d].forEach(function(q){ A.push(q[0],q[1],q[2]); }); [na,nb,nb,na].forEach(function(q){ Q.push(q[0],q[1],q[2]); }); I.push(n,n+1,n+2,n,n+2,n+3); }
  for(i=0;i<N;i++){ var v=i/N*2*Math.PI, w=(i+1)/N*2*Math.PI, c1=Math.cos(v), s1=Math.sin(v), c2=Math.cos(w), s2=Math.sin(w), n1=[0,c1,s1], n2=[0,c2,s2], m1=[s1,0,c1], m2=[s2,0,c2];
    function va(x,c,s){ return [x,r*c,r*s]; } function lo(y,s,c){ return [r*s,y,r*c]; }
    if(c1>1e-6||c2>1e-6){ var e1=Math.max(0,c1)*r, e2=Math.max(0,c2)*r; felt(va(x0,c1,s1),va(x0,c2,s2),va(-e2,c2,s2),va(-e1,c1,s1),n1,n2); felt(va(e1,c1,s1),va(e2,c2,s2),va(x1,c2,s2),va(x1,c1,s1),n1,n2); }
    else felt(va(x0,c1,s1),va(x0,c2,s2),va(x1,c2,s2),va(x1,c1,s1),n1,n2);
    felt(lo(Math.abs(r*s1),s1,c1),lo(Math.abs(r*s2),s2,c2),lo(top,s2,c2),lo(top,s1,c1),m1,m2);
    var k=A.length/3; A.push(x1,0,0, x1,r*c1,r*s1, x1,r*c2,r*s2); Q.push(1,0,0,1,0,0,1,0,0); I.push(k,k+1,k+2);
    if(lukket){ A.push(x0,0,0, x0,r*c1,r*s1, x0,r*c2,r*s2, 0,top,0, r*s1,top,r*c1, r*s2,top,r*c2); Q.push(-1,0,0,-1,0,0,-1,0,0,0,1,0,0,1,0,0,1,0); I.push(k+3,k+4,k+5,k+6,k+7,k+8); } }
  var g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(A,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(Q,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(A.length/3*2),2)); g.setIndex(I);
  /* alle flader skal vende udad (materialet viser bagsiden) */
  for(i=0;i<I.length;i+=3){ var a=I[i]*3, b=I[i+1]*3, c=I[i+2]*3, ab=[A[b]-A[a],A[b+1]-A[a+1],A[b+2]-A[a+2]], ac=[A[c]-A[a],A[c+1]-A[a+1],A[c+2]-A[a+2]];
    if((ab[1]*ac[2]-ab[2]*ac[1])*Q[a]+(ab[2]*ac[0]-ab[0]*ac[2])*Q[a+1]+(ab[0]*ac[1]-ab[1]*ac[0])*Q[a+2]<0){ var t=I[i+1]; I[i+1]=I[i+2]; I[i+2]=t; } } g.setIndex(I); return g; }
/* SL-ventilen i snit: gult gods, gennemløb i en vinkel fra røret og ind i motordækslet, og spindel med ventiltallerken trukket helt tilbage (åben).
   Det indvendige er skønnet; udvendigt er alt som før */
function slSnit6(par,P,dele,sl){ var r=sl/2-0.002, bw=0.044+sl*0.35, B=bw/2, x0=-B-0.0085, x1=0.0168, top=B+0.0176, N=48, st=mat('#c8d0d6',{m:.85,r:.22,klip:1});
  dele.forEach(function(d){ var g=d.geometry, p=g.parameters, q=d.position, u, re, vandret; if(g.type==='ExtrudeGeometry'){ fast(d); d.geometry=aaben6(g,function(x,y,z){ return (x<0&&y*y+z*z<(r+0.0003)*(r+0.0003))||(y>0&&x*x+z*z<(r+0.0003)*(r+0.0003)); }); return; }
    if(d.material===M.gron){ vandret=q.x<P.x-B; if(!vandret&&q.x>P.x+B){ fast(d); return; }      /* nakke mod flangen og muffe til røret: åbne ringe */
      re=function(h){ return vandret?h.rotateZ(Math.PI/2):h; }; stencil(d,re(new THREE.CylinderGeometry(p.radiusTop,p.radiusBottom,p.height,72)),'+'); d.geometry=re(ring6(p.radiusTop,p.radiusBottom,r,p.height)); return; }
    if(p.height<0.002) return;      /* gevindgangene ligger uden på spindelhalsen */
    u=p.height===0.016?[15.5/16,0.00025]:p.height===0.012?[11/12,-0.0005]:null; staal6(d,u?new THREE.BufferGeometry().copy(g).scale(u[0],1,1).translate(u[1],0,0):null); });      /* delene overlapper lidt; i snittet må de kun røre hinanden */
  var g=vinkel6(r,x0,x1,top);
  var h=new THREE.Mesh(g,indMat('#aab4bc',1)); h.position.copy(P); h.userData.indv=1; h.userData.del='SL'; par.add(h); snitObj.push(h);
  stencil(h,new THREE.CylinderGeometry(r,r,x1-x0,N).rotateZ(Math.PI/2).translate((x0+x1)/2,0,0),'h6'); stencil(h,new THREE.CylinderGeometry(r,r,top,N).translate(0,top/2,0),'h5');
  function rd(r1,r2,a,b){ return staal6(add(par,new THREE.CylinderGeometry(r1,r2,b-a,36).rotateZ(-Math.PI/2),st,'SL',P.clone().add(V((a+b)/2,0,0)))); }
  rd(0.0128,0.0108,0.0115,0.0148); rd(0.0055,0.0055,0.0148,B+0.0075); }
/* mærkning på SL- og DL-røret: ét stykke tape om røret med to bånd i trykfarven og tre pile, der viser strømmens retning */
function tape6(farve,r,h,ned){ var c=document.createElement('canvas'), x=c.getContext('2d'), k; c.width=768; c.height=256; x.fillStyle=farve; x.strokeStyle=farve; x.fillRect(0,0,768,44); x.fillRect(0,212,768,44);
  for(k=0;k<3;k++){ x.save(); x.translate(128+k*256,128); if(ned) x.scale(1,-1); x.beginPath(); x.moveTo(0,-72); x.lineTo(62,4); x.lineTo(24,4); x.lineTo(24,72); x.lineTo(-24,72); x.lineTo(-24,4); x.lineTo(-62,4); x.closePath(); x.fill(); x.restore(); }
  var t=new THREE.CanvasTexture(c); t.encoding=THREE.sRGBEncoding; t.anisotropy=4; return new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,72,1,true),new THREE.MeshStandardMaterial({map:t,roughness:.5,alphaTest:.5})); }
/* de to sidste punkter på hver trykkanal: den løber skråt op i boringen under DL */
function mund6(bi,xH,ay){ var s=bi===0?-1:1; return bi===1?[V(xH+0.0165,ay+0.1425,0.0015),V(xH+0.0045,ay+0.1565,0)]:[V(xH,ay+0.1390,s*0.0211),V(xH,ay+0.1565,s*0.0045)]; }
/* som aaben6, men med afstanden til hullets kant: fine trekanter kun langs kanten */
function aabenD6(g,f,fin){ var h=g.toNonIndexed(), P=h.attributes.position.array, Q=h.attributes.normal.array, A=[], B=[];
  function hj(i){ var q=[P[3*i],P[3*i+1],P[3*i+2],Q[3*i],Q[3*i+1],Q[3*i+2]]; q.d=f(q[0],q[1],q[2]); return q; } function mi(a,b){ var q=a.map(function(v,k){ return (v+b[k])/2; }); q.d=f(q[0],q[1],q[2]); return q; } function la(a,b){ return Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]); }
  function del(a,b,c){ var x=la(a,b), y=la(b,c), z=la(c,a), m=Math.max(x,y,z), n=Math.min(a.d,b.d,c.d); if(Math.max(a.d,b.d,c.d)<0&&-Math.max(a.d,b.d,c.d)>m) return;
    if(m>fin&&n<m){ if(m===x){ m=mi(a,b); del(a,m,c); del(m,b,c); } else if(m===y){ m=mi(b,c); del(a,b,m); del(a,m,c); } else { m=mi(c,a); del(a,b,m); del(m,b,c); } return; }
    if((a.d+b.d+c.d)/3<0) return; [a,b,c].forEach(function(q){ A.push(q[0],q[1],q[2]); B.push(q[3],q[4],q[5]); }); }
  for(var i=0;i<P.length/3;i+=3) del(hj(i),hj(i+1),hj(i+2));
  h=new THREE.BufferGeometry(); h.setAttribute('position',new THREE.Float32BufferAttribute(A,3)); h.setAttribute('normal',new THREE.Float32BufferAttribute(B,3)); h.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(A.length/3*2),2)); return h; }
function kanal6(bi,a,xH,ay,vpl,broer,broData,glasM6){ var u=V(0,Math.cos(a),Math.sin(a)), t=V(0,-Math.sin(a),Math.cos(a)).multiplyScalar(-FL6[bi]), xc=-0.159+XO6[bi], r=0.0085, sg=bi===0?-1:1, pk;
  function B(x,h,s){ return V(x,ay,0).addScaledVector(u,h).addScaledVector(t,s); }
  if(bi===1) pk=[B(xc-0.066,vpl+0.024,0.029),B(xc-0.070,vpl+0.006,0.031),B(xc-0.075,0.136,0.030),V(-0.238,ay+0.1215,0.024),V(-0.262,ay+0.1225,0.008)].concat(mund6(1,xH,ay));
  else { pk=[B(xc-0.066,vpl+0.024,0.029),B(xc-0.070,vpl+0.006,0.031),B(xc-0.075,0.136,0.032)]; var v0=Math.atan2(pk[2].z,pk[2].y-ay), x2=pk[2].x;
    for(var i=1;i<=5;i++){ var k=i/5, v=v0+(sg*0.29-v0)*k, R=0.1215; pk.push(V(x2+(xH-x2)*k,ay+Math.cos(v)*R,Math.sin(v)*R)); } pk=pk.concat(mund6(bi,xH,ay)); }
  var c=new THREE.CatmullRomCurve3(pk,false,'centripetal'), me=add(komp,new THREE.TubeGeometry(c,90,r,14,false),glasM6,'trykkanal'); glasM6.clippingPlanes=[clip,bi===1?new THREE.Plane(V(1,0,0),-xH-0.0118):new THREE.Plane(V(0,0,sg),-0.0112)]; kanalHul(me,c,r);   /* røret går lidt ind i boringen, så det ender på skrå mod boringens væg; stykket derinde vises ikke */
  broData.push({bi:bi,pts:pk.map(function(q){ return q.clone(); }),own:pk.map(function(q,i){ return i===0?'B':'S'; }),mesh:me,r:r,seg:90}); broer[bi]=c; }
/* tilslutningerne: [X, y over akslen, z, retning] i mm */
var TIL6={'1':[46.5,152,0,[-1,0,0]],'2':[86.8,167,-40,[0,0,-1]],'3':[388,119,76,[0,.77,.64]],'22':[127.9,191,69,[0,1,0]],'23':[451.5,125.6,116,[0,0,1]],'5':[166.7,-30,137.5,[0,0,1]],'26':[166.7,-89.7,148.8,[0,0,1]],'10':[224.6,-118,148.8,[0,0,1]],
  '9':[166.7,-81,-137.5,[0,0,-1]],'6':[14.5,-123.3,0,[-1,0,0]],'11':[11.5,-75,4.6,[-1,0,0]],'12':[11.5,20,78,[-1,0,0]],'16':[0,75.8,0,[-1,0,0]]};
function til6(nr,ay){ var q=TIL6[nr]; return [V(q[0]/1000-0.376,ay+q[1]/1000,q[2]/1000),V(q[3][0],q[3][1],q[3][2]).normalize()]; }
/* klemkassen på 6CTEU, målt på KP-130-11 side 14: én høj, let konisk kasse med krave, seks skrueknaster og fladt låg. Højder regnes fra kassens bund (akslen + 177 mm) */
var KAS6={y0:0.177,w:0.160,h:0.0825,d:0.299};
function kasRand6(w,d,r){ var s=new THREE.Shape(), a=w/2, b=d/2; s.moveTo(-a+r,-b); s.lineTo(a-r,-b); s.absarc(a-r,-b+r,r,-Math.PI/2,0,false); s.lineTo(a,b-r); s.absarc(a-r,b-r,r,0,Math.PI/2,false); s.lineTo(-a+r,b); s.absarc(-a+r,b-r,r,Math.PI/2,Math.PI,false); s.lineTo(-a,-b+r); s.absarc(-a+r,-b+r,r,Math.PI,Math.PI*1.5,false); return s; }
function kasRoer6(w,d,r,t,y0,y1,b){ var s=kasRand6(w,d,r), h=new THREE.Path(kasRand6(w-2*t,d-2*t,Math.max(0.001,r-t)).getPoints(6).reverse()); s.holes.push(h); return opad6(s,y0,y1,b); }
/* afstand fra midten til kassens yderside i højden y (siderne skråner lidt udad) */
function kasUd6(y,led){ var q=y/0.071; return led==='x'?0.0798+0.0034*q:0.1495+0.0030*q; }
function kasse6(g,hinge,cx,y0,hv){
  var K=KAS6, sort=mat('#15181b',{r:.75}), st=mat('#a9b3bb',{m:.8,r:.32});
  function ind(geo,m,x,y,z,del,par){ var o=new THREE.Mesh(geo,m); o.position.set(x,y,z); o.userData.del=del; o.castShadow=true; o.receiveShadow=true; (par||g).add(o); parts.push(o); return o; }
  /* kassen: siderne skråner, bunden er tyk */
  var gs=kasRoer6(K.w,K.d,0.012,0.004,0,0.0790,0); (function(){ var p=gs.attributes.position; for(var i=0;i<p.count;i++){ var q=p.getY(i)/0.071; p.setX(i,p.getX(i)*(1+0.0425*q)); p.setZ(i,p.getZ(i)*(1+0.0201*q)); } gs.computeVertexNormals(); })();
  ind(gs,hv,cx,y0,0,'klemkasse'); ind(opad6(kasRand6(K.w-0.004,K.d-0.004,0.010),0,0.005,0),hv,cx,y0,0,'klemkasse');
  /* krave og pakning mod låget */
  ind(kasRoer6(0.1758,0.3137,0.010,0.0090,0.0780,0.0815,0.0008),hv,cx,y0,0,'klemkasse'); ind(kasRoer6(0.1725,0.3104,0.009,0.0070,0.0812,0.0838,0),mat('#5a6168',{r:.7}),cx,y0,0,'klemkasse');
  /* skrueknaster under kraven og lågets skruer: fire hjørner og midt på de to lange kanter */
  [-1,1].forEach(function(sx){ [-1,0,1].forEach(function(sz){ var x=sx*0.0822, z=sz*0.1510;
    ind(rboks(0.0110,0.0085,sz?0.0110:0.0200,0.002),hv,cx+sx*0.0822,y0+0.0745,z,'klemkasse');
    ind(new THREE.CylinderGeometry(0.0043,0.0043,0.0025,6),sort,cx+x-sx*0.0005,y0+0.0695,z,'klemkasse');
    ind(new THREE.CylinderGeometry(0.0040,0.0040,0.0009,24),st,x-sx*0.0005,0.0108,z+K.d/2,'laag',hinge); ind(new THREE.CylinderGeometry(0.0021,0.0021,0.0003,6),sort,x-sx*0.0005,0.0114,z+K.d/2,'laag',hinge); }); });
  /* kabelhuller: fire M16 i siden og en M25 og syv M16 i pumpeenden; de ubrugte er lukket med en blindprop */
  function hul(x,y,z,r,n){ var grp=new THREE.Group(); grp.position.set(cx+x,y0+y,z); grp.quaternion.setFromUnitVectors(V(0,1,0),n); g.add(grp);
    [[new THREE.TorusGeometry(r-0.0012,0.0012,8,36).rotateX(Math.PI/2),hv,0.0004],[new THREE.CylinderGeometry(r-0.0014,r-0.0014,0.0010,32),sort,0]].forEach(function(q){ var o=new THREE.Mesh(q[0],q[1]); o.position.y=q[2]; o.userData.del='klemkasse'; o.receiveShadow=true; grp.add(o); parts.push(o); }); }
  [[-0.0576,0.0632],[-0.0297,0.0632],[-0.0436,0.0431],[-0.0157,0.0431]].forEach(function(q){ hul(q[0],q[1],kasUd6(q[1],'z'),0.0090,V(0,0,1)); });
  [[-0.1106,0.0569,0.0133],[-0.0625,0.0569,0.0089],[0.0515,0.0569,0.0089],[0.0996,0.0569,0.0089],[-0.1106,0.0300,0.0089],[-0.0625,0.0300,0.0089],[0.0515,0.0300,0.0089],[0.0996,0.0300,0.0089]].forEach(function(q){ hul(-kasUd6(q[1],'x'),q[1],q[0],q[2],V(-1,0,0)); });
  var pt=tekstPlan([{t:'M16x1,5',y:.5,s:.8,b:1}],0.027,0.0055,{f:'#4b5258',r:.6}); pt.position.set(cx-0.034,y0+0.0065,kasUd6(0.0065,'z')+0.0006); pt.userData.del='klemkasse'; g.add(pt); parts.push(pt);
  /* IQ-modulet inde i kassen, på små stolper i den ende, der vender væk fra kraftkablerne: sort printplade med grønne klemrækker (Bitzers foto, KP-130-11 side 6). Pladsen er skønnet efter et foto af en anden BITZER-klemkasse */
  var mg=new THREE.Group(), mz=0; mg.position.set(cx,y0+0.010,0.076); mg.rotation.z=Math.PI; g.add(mg);
  [-1,1].forEach(function(a){ [-1,1].forEach(function(b){ ind(new THREE.CylinderGeometry(0.0030,0.0036,0.007,14),hv,cx+a*0.052,y0+0.0080,0.076+b*0.056,'modul6'); }); });  ind(rboks(0.118,0.012,0.128,0.002),mat('#1b1e22',{r:.55}),0,-0.007,mz,'modul6',mg);
  var gron=mat('#3f9b3a',{r:.55}), et=tekstPlan([{t:'BITZER',y:.3,s:.3,b:1,f:'#ffffff'},{t:'IQ MODULE  CM-RC-01',y:.7,s:.17,f:'#d5dadd'}],0.060,0.030,{bg:'#2b3035',r:.5});
  et.rotation.set(Math.PI/2,0,Math.PI); et.position.set(0.012,-0.0134,mz-0.010); et.userData.del='modul6'; mg.add(et); parts.push(et);
  [[-0.048,-0.032,0.044],[-0.048,0.018,0.040]].forEach(function(q){ ind(new THREE.BoxGeometry(0.010,0.008,q[2]),gron,q[0],-0.0165,mz+q[1],'modul6',mg); for(var i=0;i<8;i++) ind(new THREE.CylinderGeometry(0.0014,0.0014,0.0006,10),st,q[0],-0.0207,mz+q[1]+(i-3.5)*q[2]/8.6,'modul6',mg); });
  ind(new THREE.BoxGeometry(0.080,0.008,0.010),gron,0.006,-0.0165,mz+0.054,'modul6',mg); for(var i=0;i<14;i++) ind(new THREE.CylinderGeometry(0.0014,0.0014,0.0006,10),st,0.006+(i-6.5)*0.0056,-0.0207,mz+0.054,'modul6',mg);
  ind(new THREE.CylinderGeometry(0.0022,0.0022,0.0012,12),new THREE.MeshStandardMaterial({color:'#2ecc71',emissive:'#2ecc71',emissiveIntensity:.9}),0.046,-0.0135,mz-0.052,'modul6',mg);
  /* logo på låget */
  var lo=tekstPlan([{t:'BITZER',y:.5,s:.72,b:1}],0.075,0.022,{f:'#4d545a',r:.55}); lo.rotation.x=-Math.PI/2; lo.position.set(0,0.01065,K.d/2); lo.userData.del='laag'; hinge.add(lo); parts.push(lo);
  /* fladt låg med en smal fals rundt i kanten; nulpunktet passer med hængslets placering */
  var lg=opad6(kasRand6(0.1758,0.3137,0.010),-0.0047,0.0044,0.0012); return new THREE.Mesh(lg,hv); }
/* forskruning i et af kassens huller; returnerer kablets sidste punkter */
function ind6(par,h,ay,n){ var x=n==='z'?h[0]:0.119-kasUd6(h[1],'x'), z=n==='z'?kasUd6(h[1],'z'):h[0], y=ay+KAS6.y0+h[1], u=n==='z'?V(0,0,1):V(-1,0,0), gl=mat('#3b4248',{r:.55});
  [[0.0092,0.0092,0.005,6,0.0025],[0.0066,0.0080,0.008,24,0.0090],[0.0044,0.0062,0.004,24,0.0148]].forEach(function(q){ var m=add(par,new THREE.CylinderGeometry(q[0],q[1],q[2],q[3]),gl,'klemkasse',V(x,y,z).addScaledVector(u,q[4])); m.quaternion.setFromUnitVectors(V(0,1,0),u); });
  return n==='z'?[V(x,ay+0.170,z+0.024),V(x,y-0.010,z+0.030),V(x,y,z+0.015)]:[]; }
/* serviceventil 11 og 12: ventilen sidder forsænket i en rund studs og flugter med studsens kant (752 mm, KP-130-11) */
function port6(del3,messing,st){ var L=0.0115, pf=[[0,-0.002],[0.0124,-0.002],[0.0118,L-0.0018],[0.0100,L],[0.0082,L],[0.0080,L-0.0070],[0,L-0.0070]].map(function(q){ return new THREE.Vector2(q[0],q[1]); });
  var lp=new THREE.LatheGeometry(pf,40); del3(lp,M.gron,0);
  var np=[[0,L-0.0070],[0.0054,L-0.0070]]; for(var i=0;i<5;i++){ np.push([0.0049,L-0.0062+i*0.0012],[0.0055,L-0.0056+i*0.0012]); } np.push([0.0046,L-0.0001],[0.0024,L-0.0001],[0.0022,L-0.0030],[0,L-0.0030]);
  del3(new THREE.LatheGeometry(np.map(function(q){ return new THREE.Vector2(q[0],q[1]); }),28),st,0); del3(new THREE.CylinderGeometry(0.0007,0.0007,0.0022,10),messing,L-0.0020); }
/* indmaden i klemkassen: isolerskærme om klemmerne, kabelsko med krympeflex, jordklemmer og kabelindgang gennem en metalplade i den korte ende.
   Opbygningen følger et foto af en BITZER-klemkasse fra et andet anlæg; koblingen (én stjernelask) og ledertallet er E-111's egne */
function gulgroen6(){ var c=document.createElement('canvas'); c.width=4; c.height=64; var x=c.getContext('2d'); x.fillStyle='#e9cf1c'; x.fillRect(0,0,4,64); x.fillStyle='#2f9a3a'; x.fillRect(0,0,4,30); var t=new THREE.CanvasTexture(c); t.encoding=THREE.sRGBEncoding; t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(1,2); t.offset.set(0,0.12); return new THREE.MeshStandardMaterial({map:t,roughness:.5}); }
function indmad6(g,cx,y0,by,pos,messing,ptc){
  var K=KAS6, sort=mat('#17191c',{r:.6}), krymp=mat('#1c1e21',{r:.8}), tin=mat('#c9ccc8',{m:.75,r:.38}), nikkel=mat('#b9bdc0',{m:.9,r:.22}), hvid=mat('#e4e6df',{r:.45}), plade=mat('#aeb3b6',{m:.8,r:.4}), gg=gulgroen6(), zv=-kasUd6(0.040,'z');
  function ind(geo,m,x,y,z,del,par){ var o=new THREE.Mesh(geo,m); o.position.set(x,y,z); o.userData.del=del; o.castShadow=true; o.receiveShadow=true; (par||g).add(o); parts.push(o); return o; }
  function roer(q,r,m,del){ return ind(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(q),40,r,12,false),m,0,0,0,del); }
  /* isolerskærm: en væg med spids bag klemmen og åben mod kablet (s = kablets retning langs z) */
  function skaerm(x,z,s){ var a=0.0128,t=0.0014,f=0.024,b=0.010,sh=new THREE.Shape(); [[-a,f],[-a,-b],[-0.005,-b-0.009],[0.005,-b-0.009],[a,-b],[a,f],[a-t,f],[a-t,-b+0.0006],[0.0044,-b-0.009+t],[-0.0044,-b-0.009+t],[-a+t,-b+0.0006],[-a+t,f]].forEach(function(q,i){ sh[i?'lineTo':'moveTo'](q[0],-s*q[1]); }); sh.closePath();
    ind(opad6(sh,0,0.018,0),sort,x,by+0.004,z,'klemme'); }
  /* kabelsko: flad ring om bolten, presset hals og krympeflex; returnerer hvor lederen begynder */
  function sko(x,y,z,s,del){ ind(new THREE.CylinderGeometry(0.0092,0.0092,0.0022,28),tin,x,y,z,del); ind(new THREE.BoxGeometry(0.0110,0.0022,0.012),tin,x,y,z+s*0.010,del); ind(new THREE.CylinderGeometry(0.0053,0.0060,0.018,18).rotateX(Math.PI/2),krymp,x,y+0.0022,z+s*0.0225,del); return V(x,y+0.0022,z+s*0.029); }
  function bolt(x,y,z,del){ ind(new THREE.CylinderGeometry(0.0036,0.0036,0.008,16),tin,x,y,z,del); ind(new THREE.BoxGeometry(0.0062,0.0004,0.0010),sort,x,y+0.0040,z,del); }
  Object.keys(pos).forEach(function(n){ var p=pos[n], u=/[UVW]/.test(n)?-1:1; skaerm(p.x,p.z,u); bolt(p.x,by+0.0275,p.z,'klemme'); });
  /* kabelindgang: metalplade i den korte ende, én stor forskruning i brug og hvide blindpropper i resten */
  var gx=cx-0.012, gy=y0+0.040, ku=V(gx,gy,zv);
  [[zv+0.0050,0],[zv-0.0006,1]].forEach(function(q){ ind(rboks(0.126,0.058,0.0014,0.0006),plade,cx,y0+0.0395,q[0],'kabelindgang'); });
  [[gx,gy,0.0185]].forEach(function(q){ ind(new THREE.CylinderGeometry(0.0225,0.0225,0.006,6).rotateX(Math.PI/2),nikkel,q[0],q[1],zv-0.0042,'kabelindgang'); ind(new THREE.CylinderGeometry(0.0195,0.0170,0.016,32).rotateX(Math.PI/2),nikkel,q[0],q[1],zv-0.0152,'kabelindgang'); ind(new THREE.CylinderGeometry(0.0215,0.0215,0.005,6).rotateX(Math.PI/2),nikkel,q[0],q[1],zv+0.0082,'kabelindgang'); ind(new THREE.CylinderGeometry(0.0150,0.0150,0.0008,28).rotateX(Math.PI/2),sort,q[0],q[1],zv+0.0110,'kabelindgang'); });
  [[cx+0.036,y0+0.040,0.0165],[cx-0.050,y0+0.055,0.0080],[cx-0.050,y0+0.027,0.0080]].forEach(function(q){ [[zv+0.0070,1],[zv-0.0026,-1]].forEach(function(e){ ind(new THREE.CylinderGeometry(q[2],q[2],0.003,q[2]>0.01?8:28).rotateX(Math.PI/2),hvid,q[0],q[1],e[0],'kabelindgang'); ind(new THREE.TorusGeometry(q[2]*0.72,0.0009,8,32),hvid,q[0],q[1],e[0]+e[1]*0.0016,'kabelindgang'); }); });
  /* forsyningskablet udvendigt: kappe ned ad kassens ende, vist afbrudt */
  var forsyn=roer([V(gx,gy,zv-0.020),V(gx,gy-0.002,zv-0.048),V(gx+0.006,gy-0.030,zv-0.078),V(gx+0.020,gy-0.085,zv-0.088),V(gx+0.030,gy-0.150,zv-0.090)],0.0130,sort,'kabel');
  var sn=ind(new THREE.CylinderGeometry(0.0133,0.0133,0.006,28),mat('#8d949a',{r:.5}),gx+0.0302,gy-0.151,zv-0.090,'kabel'); komp.userData.kab6.push(sn,forsyn);
  /* lederne: brun, sort og grå til U, V og W, gul/grøn til jordklemmen */
  [['U','#8a4f2b',-0.0055,0.0045],['V','#202224',0.0050,0.0050],['W','#8e979e',0.0060,-0.0050]].forEach(function(c){ var p=pos[c[0]], a=sko(p.x,by+0.0205,p.z,-1,'kabel'), e=V(gx+c[2],gy+c[3],zv+0.0100);
    roer([a,V(a.x,a.y+0.001,a.z-0.006),a.clone().lerp(e,0.62).add(V(0,0.003,0)),V(e.x,e.y,e.z+0.007),e],0.0043,mat(c[1],{r:.45}),'kabel'); });
  [[cx+0.058,-0.082,1],[cx+0.058,-0.030,0]].forEach(function(q){ ind(new THREE.CylinderGeometry(0.0115,0.0130,0.011,24),sort,q[0],y0+0.0105,q[1],'pe'); ind(new THREE.CylinderGeometry(0.0072,0.0072,0.005,6),messing,q[0],y0+0.0215,q[1],'pe'); bolt(q[0],y0+0.0255,q[1],'pe');
    if(q[2]){ var a=sko(q[0],y0+0.0178,q[1],-1,'pe'), e=V(gx-0.0050,gy-0.0055,zv+0.0100); roer([a,V(a.x-0.001,a.y+0.002,a.z-0.007),V(a.x-0.020,a.y+0.006,zv+0.024),V(e.x+0.010,e.y,zv+0.020),e],0.0043,gg,'pe'); } });
  /* PTC-kablet og de tynde kabler fra kassens små forskruninger føres til modulets klemrække */
  roer([ptc[0],V(ptc[0].x,ptc[0].y+0.010,ptc[0].z+0.008),V(cx+0.043,y0+0.036,-0.012),V(cx+0.048,y0+0.036,0.016),V(cx+0.048,y0+0.0290,0.044)],0.0018,mat('#e8792a',{r:.6}),'ptc');
  [[-0.0436,0.0431,-0.030],[-0.0157,0.0431,-0.008],[-0.0297,0.0632,-0.019]].forEach(function(q){ roer([V(cx+q[0],y0+q[1],0.1470),V(cx+q[0],y0+q[1],0.1430),V(cx+(q[0]+q[2])/2,y0+0.037,0.1370),V(cx+q[2],y0+0.0290,0.1310)],0.0022,sort,'modul6'); });
  [[-0.0625,0.008],[-0.1106,0.020]].forEach(function(q,i){ var w=i*0.005; roer([V(cx-0.077,y0+0.0300,q[0]),V(cx-0.071,y0+0.0300,q[0]+0.003),V(cx-0.0685+w*0.4,y0+0.030+w,q[0]+0.030),V(cx-0.0680,y0+0.030+w,0.060),V(cx-0.0640,y0+0.032+w,0.112),V(cx-0.0420+w,y0+0.0330,0.1290),V(cx-0.0365+w,y0+0.0285,0.1310)],0.0022,sort,'modul6'); });
}

