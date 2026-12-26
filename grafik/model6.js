/* ════════ 6CTEU-50LK efter BITZERs måltegning (KP-130-11 s. 14) ════════
   Alle mål i meter, aflæst på tegningen (1,727 px/mm; nøjagtighed ca. ±1 mm). X på tegningen = 0 ved boltehovederne i pumpeenden; her er x = X − 376 mm.
   Huset er en ottekant i hele længden. De tre topstykker er samme støbte del, forskudt 18 mm for hinanden, fordi de tre plejlstænger sidder side om side på hver excenterskive.
   Det indvendige (kamre, kanaler, vægtykkelser) står ikke på tegningen og er skønnet. */
var SG={x:0.33,y:0.55,z:0.925}, XO6=[-0.018,0.018,0], FL6=[-1,-1,1];   /* XO6: bankernes forskydning på langs. FL6: topstykkerne er vendt, så udvidelsen (sugesiden, skønnet) vender som på tegningen */
/* husets tværsnit: ottekant med afrundede hjørner. s = 1 er yderfladen (flader 137,5 mm fra akslen) */
var OKT6=(function(){ var A=[[0.1375,0.0545],[0.068,0.1375],[-0.068,0.1375],[-0.1375,0.0505]], C=A.concat(A.slice().reverse().map(function(q){ return [q[0],-q[1]]; })), P=[], r=0.009;
  C.forEach(function(c,i){ var a=C[(i+7)%8], b=C[(i+1)%8], u=[a[0]-c[0],a[1]-c[1]], v=[b[0]-c[0],b[1]-c[1]], lu=Math.hypot(u[0],u[1]), lv=Math.hypot(v[0],v[1]); u=[u[0]/lu,u[1]/lu]; v=[v[0]/lv,v[1]/lv];
    var h=Math.acos(u[0]*v[0]+u[1]*v[1])/2, m=[u[0]+v[0],u[1]+v[1]], lm=Math.hypot(m[0],m[1]), o=[c[0]+m[0]/lm*r/Math.sin(h),c[1]+m[1]/lm*r/Math.sin(h)];
    var n1=[u[1],-u[0]], n2=[v[1],-v[0]]; if(n1[0]*c[0]+n1[1]*c[1]<0) n1=[-n1[0],-n1[1]]; if(n2[0]*c[0]+n2[1]*c[1]<0) n2=[-n2[0],-n2[1]];
    for(var k=0;k<=4;k++){ var n=[n1[0]+(n2[0]-n1[0])*k/4,n1[1]+(n2[1]-n1[1])*k/4], ln=Math.hypot(n[0],n[1]); n=[n[0]/ln,n[1]/ln]; P.push({y:o[0]+n[0]*r,z:o[1]+n[1]*r,ny:n[0],nz:n[1]}); } });
  return P; })();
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
  return new THREE.Shape(P.map(function(q){ return new THREE.Vector2(q[0],-q[1]); })); }
/* 16 skruer som på tegningen: [x, z, 1 = sidder i en forsænkning (10 mm lavere)] */
var BOLT6=[[-0.084,-0.0325,1],[0.084,-0.0325,1],[-0.0535,-0.0475,1],[0.0535,-0.0475,1],[-0.0215,-0.0475,0],[0.0215,-0.0475,0],[-0.084,0,0],[0.084,0,0],[-0.084,0.032,0],[0.084,0.032,0],[-0.0535,0.0463,0],[0.0535,0.0463,0],[-0.0215,0.062,1],[0.0215,0.062,1],[0,0.023,1],[0,-0.015,0]];
function opad6(s,y0,y1,b){ var g=new THREE.ExtrudeGeometry(s,{depth:y1-y0-(b||0),bevelEnabled:!!b,bevelThickness:b||0,bevelSize:b||0,bevelOffset:-(b||0),bevelSegments:3,curveSegments:8}); g.rotateX(-Math.PI/2); g.translate(0,y0,0); return g; }
/* ekstrudering med facet kun foroven: bunden skal være plan mod ventilpladen */
function klods6(s,y0,y1,b){ var g=opad6(s,y0,y1,b), p=g.attributes.position; for(var i=0;i<p.count;i++) if(p.getY(i)<y0) p.setY(i,y0); g.computeVertexNormals(); return g; }
function hoved6(){ var F=[[-0.029,-0.058],[0.029,-0.058],[0.056,-0.0135],[0.096,-0.0135],[0.096,0.039],[0.077,0.058],[0.042,0.058],[0.042,0.030],[0.025,0.0015],[-0.025,0.0015],[-0.042,0.030],[-0.042,0.058],[-0.077,0.058],[-0.096,0.039],[-0.096,-0.0135],[-0.056,-0.0135]];
  return saml6([klods6(omr6(0),-0.030,0.0111,0.0025),klods6(new THREE.Shape(F.map(function(q){ return new THREE.Vector2(q[0],-q[1]); })),0.0111,0.0211,0.0025)]); }   /* origo 38,4 mm over ventilpladens underside; oversiden 59,5 mm */
function blok6(h){ return saml6([klods6(omr6(0.004),-h/2,h/2,0.0025)]); }
function sekskant6(r,h){ var a=new THREE.CylinderGeometry(r,r,h*0.8,6).toNonIndexed(), b=new THREE.CylinderGeometry(r*0.82,r,h*0.2,6).toNonIndexed(), c=new THREE.CylinderGeometry(r*1.04,r*1.04,0.0012,24).toNonIndexed(); a.translate(0,h*0.4,0); b.translate(0,h*0.9,0); c.translate(0,0.0003,0); return [a,b,c]; }
/* skrue på en flade: p = punkt på fladen, n = retning ud, r = omskreven radius, h = hovedets højde, inbus = cylinderhoved med unbrako */
function skrue6(par,p,n,r,h,del,inbus){ var q=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),n), g=new THREE.Group(); g.position.copy(p); g.quaternion.copy(q); par.add(g);
  (inbus?[new THREE.CylinderGeometry(r,r,h,24).translate(0,h/2,0)]:[new THREE.CylinderGeometry(r,r,h*0.8,6).translate(0,h*0.4,0),new THREE.CylinderGeometry(r*0.82,r,h*0.2,6).translate(0,h*0.9,0),new THREE.CylinderGeometry(Math.min(0.0104,r*1.05),Math.min(0.0104,r*1.05),0.0012,24).translate(0,0.0004,0)]).forEach(function(k){ add(g,k,M.staalK,del); });
  if(inbus) add(g,new THREE.CylinderGeometry(r*0.55,r*0.55,0.0006,6).translate(0,h+0.0001,0),M.sort,del); return g; }
function hovedbolte6(hg,p,a,ry){ var g=new THREE.Group(); g.position.copy(p); g.rotation.set(a,ry,0); hg.add(g);
  BOLT6.forEach(function(q){ skrue6(g,V(q[0],0.0595-(q[2]?0.010:0),q[1]),V(0,1,0),0.0100,0.0064,'topstykke'); }); }
/* søjler i kamrene om de to midterste skruer */
function soejler6(top){ [[0.023,'#c9ced2'],[-0.015,'#c0392b']].forEach(function(q){ var s=add(top,new THREE.CylinderGeometry(0.0085,0.0085,0.034,20),indMat6(q[1]),'topstykke',V(0,-0.013,q[0])); fast(s); }); }
function indMat6(c){ return mat(c,{r:.72,m:.04,klip:1}); }

/* ── huset ── */
function hus6(T,c){ komp.userData.kab6=[]; var x0=c.x0, xm=c.xm, ay=c.ay, Lc=c.Lc, vt=c.vt, spr=c.spr, HVI='#dcd8cd', ki=1-vt/0.1375, xs=0.252, xe=0.337;   /* xs: samlingen mellem hus og motordæksel (X 628), xe: motordækslets bagflade (X 713) */
  var GK=M.gron.clone(); GK.side=THREE.FrontSide;
  function P(X,y,z){ return V(X/1000-0.376,ay+(y||0)/1000,(z||0)/1000); }
  function stoeb(par,g,del,m){ g.translate(0,ay,0); g.userData.stoebt=1; return fast(add(par,g,m||M.gron,del)); }
  /* krumtaphus: 35 mm forvæg, åbent mod motorrummet */
  var kh=add(komp,okt6(1,1,Lc),M.gron,'kappe',V(x0+Lc/2,ay,0)); stencil(kh,okt6(1,1,Lc,1),'+');
  var kL=Lc-0.035, khI=hulrum(kh,okt6(ki,ki,kL),okt6(ki,ki,kL,1),HVI,V(0.0175,0,0));
  function vaeg(s,x,par,skub){ var sh=new THREE.Shape(OKT6.map(function(q){ return new THREE.Vector2(-q.z*s,q.y*s); })), g=new THREE.ShapeGeometry(sh); g.rotateY(Math.PI/2); if(skub<0) g.rotateY(Math.PI);
    var me=new THREE.Mesh(g,mat(HVI,{r:.8,m:.04,klip:1,side:THREE.DoubleSide})); me.position.x=x; me.receiveShadow=true; me.userData.indv=1; me.userData.del='kappe'; par.add(me); snitObj.push(me); return me; }
  vaeg(ki,-kL/2+0.0008,khI,1);
  /* motorhus og det koniske motordæksel (hult) */
  spr.motor=new THREE.Group(); komp.add(spr.motor); spr.ende=new THREE.Group(); spr.motor.add(spr.ende);
  var Lh=xs-xm, mh=add(spr.motor,okt6(1,1,Lh),M.gron,'motorhus',V(xm+Lh/2,ay,0)); stencil(mh,okt6(1,1,Lh,1),'+'); hulrum(mh,okt6(ki,ki,Lh),okt6(ki,ki,Lh,1),HVI,V(0,0,0));
  function ring(par,s1,s2,x,mod,m,del){ var sh=new THREE.Shape(OKT6.map(function(q){ return new THREE.Vector2(q.z*s2,q.y*s2); })); sh.holes.push(new THREE.Path(OKT6.map(function(q){ return new THREE.Vector2(q.z*s1,q.y*s1); })));
    var me=new THREE.Mesh(new THREE.ShapeGeometry(sh).rotateY(mod>0?Math.PI/2:-Math.PI/2),m); me.position.set(x,ay,0); me.receiveShadow=true; me.userData.del=del; par.add(me); parts.push(me); return me; }
  var kantM=mat(HVI,{r:.8,m:.04,klip:1,side:THREE.DoubleSide});
  [[komp,xm-0.0001,1,'kappe'],[spr.motor,xm+0.0002,-1,'motorhus'],[spr.motor,xs-0.0002,1,'motorhus'],[spr.ende,xs+0.0002,-1,'motorhus']].forEach(function(q){ snitObj.push(ring(q[0],ki,1,q[1],q[2],kantM,q[3])); });
  var Ld=xe-xs, md=add(spr.ende,okt6(1.002,0.98,Ld),M.gron,'motorhus',V(xs+Ld/2,ay,0)); stencil(md,okt6(1.002,0.98,Ld,1),'+');
  var LI=Ld-0.015, mi=hulrum(md,okt6(ki,ki*0.985,LI),okt6(ki,ki*0.985,LI,1),HVI,V(-0.0075,0,0)); vaeg(ki*0.985,LI/2-0.0006,mi,-1);
  ring(spr.ende,0.02,0.98,xe,1,M.gron,'motorhus');
  /* samlinger: smal fuge i pumpedækslet og ved motordækslet */
  [[komp,x0+0.0243],[spr.motor,xs-0.0004]].forEach(function(q){ add(q[0],okt6(1.0012,1.0012,0.0011),M.gronMork,q[0]===komp?'kappe':'motorhus',V(q[1],ay,0)); });

  /* pumpedækslet: 28 skruer i kreds Ø246,6, hævet midterparti Ø220, «TOP»-lomme med tilslutning 16, pumpedæksel Ø110 med 8 skruer */
  ring(komp,0.02,1,x0,-1,M.gron,'pumpedaeksel');
  function dr(pf,m,del){ return fast(add(komp,new THREE.LatheGeometry(pf.map(function(q){ return new THREE.Vector2(q[0],q[1]); }),64).rotateZ(Math.PI/2),m,del,V(x0,ay,0))); }
  dr([[0.0365,0],[0.110,0],[0.110,0.0046],[0.1082,0.0064],[0.0945,0.0064],[0.0925,0.0052],[0.0905,0.0030],[0.0655,0.0030],[0.063,0.0040],[0.060,0.0064],[0.0365,0.0064],[0.0365,0]],GK,'pumpedaeksel');
  dr([[0,0.0064],[0.055,0.0064],[0.055,0.0092],[0.0538,0.0105],[0,0.0105]].concat([[0,0.0064]]),GK,'pumpedaeksel');
  /* pumpens hus i dækslet */
  var hv=hulrum(kh,new THREE.CylinderGeometry(0.0355,0.0355,0.0275,40,1,true).rotateZ(Math.PI/2),new THREE.CylinderGeometry(0.0355,0.0355,0.0275,40).rotateZ(Math.PI/2),HVI,V(-Lc/2+0.01375,0,0));
  for(var b=0;b<28;b++){ if(b===14) continue; var v=b/28*Math.PI*2; skrue6(komp,V(x0,ay+Math.cos(v)*0.1233,Math.sin(v)*0.1233),V(-1,0,0),0.0100,0.0064,'pumpedaeksel'); }
  for(b=0;b<8;b++){ v=(b+0.5)/8*Math.PI*2; skrue6(komp,V(x0-0.0105,ay+Math.cos(v)*0.0462,Math.sin(v)*0.0462),V(-1,0,0),0.0076,0.0045,'pumpedaeksel'); }
  var top=new THREE.Shape([[-0.042,0.0975],[0.042,0.0975],[0.0235,0.052],[-0.0235,0.052]].map(function(q){ return new THREE.Vector2(q[0],q[1]); }));
  var lom=new THREE.Path([[-0.0185,0.0945],[0.0185,0.0945],[0.0165,0.0635],[-0.0165,0.0635]].map(function(q){ return new THREE.Vector2(q[0],q[1]); })); top.holes.push(lom);
  (function(){ var g=new THREE.ExtrudeGeometry(top,{depth:0.0036,bevelEnabled:false}); g.rotateY(-Math.PI/2); g.translate(x0-0.0030,0,0); g.translate(0,ay,0); add(komp,g,GK,'pumpedaeksel'); })();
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
  stoeb(komp,prX6([[0.130,-0.063],[0.1385,-0.063],[0.147,-0.053],[0.147,0.053],[0.1385,0.063],[0.130,0.063]],X(62),xm,0.003),'kappe');
  stoeb(spr.motor,prX6([[0.130,-0.063],[0.1385,-0.063],[0.147,-0.053],[0.147,0.053],[0.1385,0.063],[0.130,0.063]],xm,X(400),0),'motorhus');
  (function(){ var y=[[0.058,0.132],[0.058,0.1405],[0.092,0.1395],[0.130,0.108],[0.154,0.088]], pr=y.concat(y.slice().reverse().map(function(q){ return [q[0],-q[1]]; }));
    /* skulderen er hul som huset: kun godset uden for husets tværsnit tælles med i snittet */
    stoeb(spr.motor,prX6(pr,X(400),X(594),0.004),'motorhus',M.gron); })();
  /* skrå overgang fra huset op til skulderen */
  [-1,1].forEach(function(s){ var g=new THREE.BufferGeometry(), xa=s<0?345:394, a=[X(xa),0.137,s*0.053], b=[X(s<0?388:396),0.067,s*0.1365], c1=[X(401),0.150,s*0.086], d1=[X(401),0.130,s*0.1065], e=[X(401),0.092,s*0.1375], f=[X(401),0.060,s*0.1385]; 
    var F=[a,c1,d1, a,d1,b, b,d1,e, b,e,f]; if(s>0) for(var i=0;i<F.length;i+=3){ var t=F[i+1]; F[i+1]=F[i+2]; F[i+2]=t; }
    g.setAttribute('position',new THREE.Float32BufferAttribute([].concat.apply([],F),3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(F.map(function(q){ return [q[0]*4,q[1]*4]; }).reduce(function(m,q){ return m.concat(q); },[]),2)); g.computeVertexNormals(); g.translate(0,ay,0); add(spr.motor,g,M.gron,'motorhus'); });
  /* den lave forhøjning på motorhusets nederste halvdel */
  [-1,1].forEach(function(s){ var p=[[-0.021,0.134],[-0.026,0.1455],[-0.108,0.1455],[-0.131,0.120],[-0.133,0.052],[-0.068,0.133]].map(function(q){ return [q[0],s*q[1]]; }); stoeb(spr.motor,prX6(p,X(342),X(566),0.004),'motorhus'); });
  /* sokkel og pakflange under klemkassen, med åbning til motorledningerne */
  (function(){ stoeb(spr.motor,prX6([[0.152,-0.084],[0.152,0.084],[0.1685,0.084],[0.1685,-0.084]],X(412),X(577),0.003),'motorhus');
    stoeb(spr.motor,prX6([[0.168,-0.090],[0.168,0.090],[0.174,0.090],[0.174,-0.090]],X(410),X(579),0.0015),'motorhus');
    var g=new THREE.CylinderGeometry(0.040,0.040,0.0625,40,1,true), h=new THREE.Mesh(g,indMat(HVI)); h.position.set(0.119,ay+0.1445,0); h.userData.del='motorhus'; h.userData.indv=1; spr.motor.add(h); snitObj.push(h); stencil(h,new THREE.CylinderGeometry(0.040,0.040,0.0625,40),'h6'); })();
  /* løfteøje */
  add(komp,new THREE.TorusGeometry(0.0203,0.0052,16,48),M.staal,'loefteoeje',P(377.5,180.5)); 
  add(komp,new THREE.CylinderGeometry(0.0135,0.0165,0.011,6),M.staal,'loefteoeje',P(377.5,154.5)); add(komp,new THREE.CylinderGeometry(0.018,0.019,0.006,32),M.gron,'motorhus',P(377.5,149));

  /* pumpeendens støbte lomme om skueglas og varmer */
  stoeb(komp,prX6([[-0.057,0.132],[-0.057,0.1488],[-0.135,0.1488],[-0.135,0.053],[-0.068,0.133]],X(117.5),X(245.5),0.004),'kappe');

  /* fødder: støbt i ét med huset */
  [[101.5,58,0,75],[553,70,0,66]].forEach(function(f,i){ var par=i?spr.motor:komp; par=komp; [-1,1].forEach(function(s){
    function sp(p){ return p.map(function(q){ return [q[0]-0.145,s*q[1]]; }); }
    stoeb(par,prX6(sp([[0.0005,0.045],[0.0205,0.045],[0.0205,0.1612],[0.0005,0.1612]]),X(f[0]-f[3]/2),X(f[0]+f[3]/2),0.003),'fod');
    /* to ben på hver side af fodbolten */
    [-1,1].forEach(function(t){ var xc=X(f[0])+t*(f[3]/2-0.0055); stoeb(par,prX6(sp([[0.012,0.060],[0.012,0.1525],[0.030,0.1475],[f[1]/1000-0.006,0.1445],[f[1]/1000,0.130]]),xc-0.0055,xc+0.0055,0.002),'fod'); });
    stoeb(par,prX6(sp([[0.012,0.055],[0.012,0.118],[f[1]/1000-0.012,0.130],[f[1]/1000,0.130]]),X(f[0]-f[3]/2+4),X(f[0]+f[3]/2-4),0),'fod'); }); });

  /* motordækslets skruer og SL-flangen */
  for(b=0;b<28;b++){ v=b/28*Math.PI*2; skrue6(spr.ende,V(xe,ay+Math.cos(v)*0.1205,Math.sin(v)*0.1205),V(1,0,0),0.0100,0.0064,'motorhus'); }
  (function(){ var kl=mat('#c8d0d6',{m:.85,r:.22,klip:1}), r=T.SL/2000;
    function rr(pf,x){ return add(spr.ende,new THREE.LatheGeometry(pf.map(function(q){ return new THREE.Vector2(q[0],q[1]); }),56).rotateZ(-Math.PI/2),M.gron,'motorhus',V(x,ay+0.010,0)); }
    fast(rr([[r,0],[0.054,0],[0.0525,0.007],[0.049,0.0105],[r,0.0105],[r,0]],xe));
    var q=new THREE.Shape(), a=0.047, k=0.010; q.moveTo(-a+k,-a); q.lineTo(a-k,-a); q.absarc(a-k,-a+k,k,-Math.PI/2,0,false); q.lineTo(a,a-k); q.absarc(a-k,a-k,k,0,Math.PI/2,false); q.lineTo(-a+k,a); q.absarc(-a+k,a-k,k,Math.PI/2,Math.PI,false); q.lineTo(-a,-a+k); q.absarc(-a+k,-a+k,k,Math.PI,Math.PI*1.5,false);
    var hp=new THREE.Path(); hp.absarc(0,0,r,0,Math.PI*2,true); q.holes.push(hp);
    function fl(d,x,m,del){ var g=new THREE.ExtrudeGeometry(q,{depth:d-0.002,bevelEnabled:true,bevelThickness:0.001,bevelSize:0.001,bevelOffset:-0.001,bevelSegments:2,curveSegments:24}); g.rotateY(Math.PI/2); g.translate(x+0.001,ay+0.010,0); g.userData.stoebt=1; return fast(add(spr.ende,g,m,del)); }
    fl(0.0195,xe+0.0105,M.gron,'motorhus');                                              /* kompressorens flange: 94 × 94 mm, ydersiden er tegningens X 743 */
    add(spr.ende,new THREE.BoxGeometry(0.0012,0.092,0.092),mat('#4c545c',{r:.6,m:.2,klip:1}),'pakning',V(xe+0.0304,ay+0.010,0));
    fl(0.0115,xe+0.0308,M.gron,'SL');                                                    /* ventilens flange */
    [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(function(w){ skrue6(spr.ende,V(xe+0.0423,ay+0.010+w[0]*0.0345,w[1]*0.0345),V(1,0,0),0.0085,0.0095,'SL',1); });
    /* sugeåbningen gennem motordækslet */
    var g=new THREE.CylinderGeometry(r,r,0.0575,32,1,true).rotateZ(Math.PI/2), h=new THREE.Mesh(g,indMat('#aab4bc',1)); h.position.set(xe+0.0135,ay+0.010,0); h.userData.indv=1; h.userData.del='SL'; spr.ende.add(h); snitObj.push(h); stencil(h,new THREE.CylinderGeometry(r,r,0.0575,32).rotateZ(Math.PI/2),'h6'); })();

  /* typeskilt på motorhusets lodrette side (placeringen er skønnet; skiltet på E-111 er ikke fotograferet) */
  var ts=tekstPlan([{t:'BITZER',y:.17,s:.2,b:1},{t:'6CTEU-50LK',y:.42,s:.17,b:1},{t:'CO₂ · R744',y:.64,s:.12},{t:'400 V 3~ 50 Hz',y:.83,s:.1}],0.105,0.066,{bg:'#d9dee2',kant:'#6d7780',m:.5,r:.35,klip:1});
  ts.position.set(X(556),ay+0.0205,0.1375+0.0012); ts.userData.del='typeskilt'; spr.motor.add(ts); parts.push(ts);
  [-1,1].forEach(function(sx){ [-1,1].forEach(function(sy){ add(spr.motor,new THREE.SphereGeometry(0.002,6,4),M.staalK,'typeskilt',V(ts.position.x+sx*0.0485,ts.position.y+sy*0.029,ts.position.z+0.0006)); }); }); }

/* ── DL: trykstudsen på sin egen sokkel foran det øverste topstykke. Ventilen ligger ned på tværs, som på 360-billederne; ventilens egne mål er skønnet ── */
function dl6(xH,ay,dl){ var r=dl/2, D='DL', b=0.040;
  var s=new THREE.Shape(), k=0.011; s.moveTo(-b+k,-b); s.lineTo(b-k,-b); s.absarc(b-k,-b+k,k,-Math.PI/2,0,false); s.lineTo(b,b-k); s.absarc(b-k,b-k,k,0,Math.PI/2,false); s.lineTo(-b+k,b); s.absarc(-b+k,b-k,k,Math.PI/2,Math.PI,false); s.lineTo(-b,-b+k); s.absarc(-b+k,-b+k,k,Math.PI,Math.PI*1.5,false);
  function op(y0,y1,m,del){ var g=klods6(s,y0,y1,0.0015); g.userData.stoebt=1; g.translate(xH,ay,0); return fast(add(komp,g,m,del)); }
  op(0.1375,0.191,M.gron,'trykbro'); op(0.1916,0.2095,M.gron,D);
  add(komp,new THREE.BoxGeometry(0.076,0.0008,0.076),mat('#4c545c',{r:.6,m:.2,klip:1}),'pakning',V(xH,ay+0.1913,0));
  [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(function(w){ skrue6(komp,V(xH+w[0]*0.028,ay+0.2095,w[1]*0.028),V(0,1,0),0.0082,0.0095,D,1); });
  /* lodret boring op gennem sokkel og flange */
  var g=new THREE.CylinderGeometry(r*0.9,r*0.9,0.0935,28,1,true), h=new THREE.Mesh(g,indMat('#c0392b')); h.position.set(xH,ay+0.18375,0); h.userData.indv=1; h.userData.del='trykbro'; komp.add(h); snitObj.push(h); stencil(h,new THREE.CylinderGeometry(r*0.9,r*0.9,0.0935,28),'h5');
  var bu=new THREE.Mesh(new THREE.CircleGeometry(r*0.9,28).rotateX(-Math.PI/2),mat('#c0392b',{r:.72,klip:1})); bu.position.y=-0.0465; bu.userData.indv=1; h.add(bu); snitObj.push(bu);
  /* ventilhuset: vandret, massivt rundstål på tværs af akslen; udløbet mod z+ og spindlen mod z− */
  var yV=ay+0.2305, st=mat('#c8d0d6',{m:.85,r:.22,klip:1}), me=mat('#c9a43a',{m:.75,r:.3,klip:1});
  function tv(r1,r2,z0,z1,n,m){ return add(komp,new THREE.CylinderGeometry(r2,r1,z1-z0,n).rotateX(Math.PI/2),m,D,V(xH,yV,(z0+z1)/2)); }
  fast(tv(0.0225,0.0225,-0.046,0.050,40,M.gron));
  /* gennemløb og spindel inde i ventilen */
  (function(){ var L=0.092, g2=new THREE.CylinderGeometry(r*0.9,r*0.9,L,28,1,true).rotateX(Math.PI/2), b2=new THREE.Mesh(g2,indMat('#c0392b')); b2.position.set(xH,yV,0.026); b2.userData.indv=1; b2.userData.del=D; komp.add(b2); snitObj.push(b2); stencil(b2,new THREE.CylinderGeometry(r*0.9,r*0.9,L,28).rotateX(Math.PI/2),'h6');
    tv(0.0055,0.0055,-0.058,-0.016,20,st); tv(0.0120,0.0120,-0.019,-0.0155,28,st); })(); tv(0.0205,0.0225,-0.049,-0.046,40,M.gron); tv(0.0225,0.0195,0.050,0.053,40,M.gron); fast(tv(r+0.0045,r+0.0045,0.053,0.070,32,M.gron)); tv(r+0.0045,r+0.0030,0.070,0.072,32,M.gron);
  tv(0.0155,0.0155,-0.061,-0.049,6,st); tv(0.0125,0.0125,-0.092,-0.061,24,st); tv(0.0105,0.0125,-0.095,-0.092,24,st);
  /* serviceport (TX: én foroven) med messinghætte */
  add(komp,new THREE.CylinderGeometry(0.0045,0.0045,0.014,16),st,D,V(xH,yV+0.028,-0.030)); add(komp,new THREE.CylinderGeometry(0.0062,0.0062,0.009,6),me,D,V(xH,yV+0.038,-0.030));
  var o=new THREE.Object3D(); o.position.set(xH,yV+0.043,-0.030); komp.add(o); komp.userData.port=komp.userData.port||{}; komp.userData.port.DL={o:o,dir:V(0,1,0),kode:'TX'}; }
/* indstøbt trykkanal fra hvert topstykkes trykkammer til boringen under DL (forløbet er skønnet) */
function kanal6(bi,a,xH,ay,vpl,broer,broData,glasM6){ var u=V(0,Math.cos(a),Math.sin(a)), t=V(0,-Math.sin(a),Math.cos(a)).multiplyScalar(-FL6[bi]), xc=-0.159+XO6[bi], r=0.0085, sg=bi===0?-1:1, pk;
  function B(x,h,s){ return V(x,ay,0).addScaledVector(u,h).addScaledVector(t,s); }
  if(bi===1) pk=[B(xc-0.066,vpl+0.024,0.029),B(xc-0.070,vpl+0.006,0.031),B(xc-0.075,0.136,0.030),V(-0.238,ay+0.1215,0.024),V(-0.262,ay+0.1225,0.008),V(xH+0.0128,ay+0.150,0)];
  else { pk=[B(xc-0.066,vpl+0.024,0.029),B(xc-0.070,vpl+0.006,0.031),B(xc-0.075,0.136,0.032)]; var v0=Math.atan2(pk[2].z,pk[2].y-ay), x2=pk[2].x;
    for(var i=1;i<=5;i++){ var k=i/5, v=v0+(sg*0.29-v0)*k, R=0.1215; pk.push(V(x2+(xH-x2)*k,ay+Math.cos(v)*R,Math.sin(v)*R)); } pk.push(V(xH,ay+0.138,sg*0.022),V(xH,ay+0.150,sg*0.0128)); }
  var c=new THREE.CatmullRomCurve3(pk,false,'centripetal'), me=add(komp,new THREE.TubeGeometry(c,90,r,14,false),glasM6,'trykkanal'); kanalHul(me,c,r);
  /* kanalens støbte ribbe på indersiden af væggen */
  var rc=new THREE.CatmullRomCurve3((bi===1?pk.slice(3,5):pk.slice(3,pk.length-2)).map(function(q){ return q.clone(); }),false,'centripetal'), HV=mat('#e7e4dc',{r:.8,m:.04,klip:1}), rr=0.0135, rib=add(komp,new THREE.TubeGeometry(rc,40,rr,16,false),HV,'kappe'), lk=luk6(rib.geometry); stencil(rib,lk,'+');
  lk.computeVertexNormals(); rib.geometry=lk;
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
  roer([V(gx,gy,zv-0.020),V(gx,gy-0.002,zv-0.048),V(gx+0.006,gy-0.030,zv-0.078),V(gx+0.020,gy-0.085,zv-0.088),V(gx+0.030,gy-0.150,zv-0.090)],0.0130,sort,'kabel');
  var sn=ind(new THREE.CylinderGeometry(0.0133,0.0133,0.006,28),mat('#8d949a',{r:.5}),gx+0.0302,gy-0.151,zv-0.090,'kabel');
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

