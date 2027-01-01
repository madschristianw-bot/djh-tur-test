/* DJH 360 · grafik-tillæg til kompressor-3d.html
   Forbedrer billedet af én type: 6CTEU-50LK (MT, E-111). De andre typer røres ikke.
   Tillægget bruger kun window.DJH3D og retter ikke i modellens egen kode. byg_test.py sætter det ind igen ved hver bygning.

   Indhold: 1) studielys og skygger  2) materialer med mikrostruktur  3) geometri og mærkater
            4) kontaktskygger (ambient occlusion) som efterbehandling  5) knap: ny/oprindelig grafik
   Adressen kan få  &grafik=0 (start med den oprindelige)  eller  &grafik=fuld (ingen automatisk nedskalering). */
(function(){
"use strict";
var D=window.DJH3D, TYPE='6CTEU-50LK'; if(!D||!window.THREE) return;
var R=D.R, S=D.S, cam=D.cam, gl=R.getContext(), GL2=R.capabilities.isWebGL2;
var valg=(/[#&?]grafik=(\w+)/.exec(location.search+location.hash)||[])[1];
var mobil=window.matchMedia&&matchMedia('(pointer:coarse)').matches;
var oensket=valg!=='0', aktiv=false, tid={value:0}, nuKomp=null, nedskaler=0;

/* ───────── 1) studielys ───────── */
function studie(){ var es=new THREE.Scene();
  function graduer(c0,c1){ return new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{a:{value:new THREE.Color(c0)},b:{value:new THREE.Color(c1)}},
    vertexShader:'varying float h; void main(){ h=clamp((position.y+3.5)/7.0,0.0,1.0); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader:'uniform vec3 a; uniform vec3 b; varying float h; void main(){ gl_FragColor=vec4(mix(a,b,h),1.0); }'}); }
  var rum=new THREE.Mesh(new THREE.BoxGeometry(12,7,12),graduer('#6f6c67','#252c33')); rum.position.y=3; es.add(rum);
  function boks(w,h,x,y,z,styrke,farve){ var m=new THREE.MeshBasicMaterial({color:new THREE.Color(farve||'#ffffff').multiplyScalar(styrke),side:THREE.DoubleSide}), me=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m); me.position.set(x,y,z); me.lookAt(0,0.4,0); es.add(me); }
  boks(6.5,1.1,0,5.8,1.5,6.0);                    /* to lange lysstofbånd i loftet: giver rolige striber i lak og metal */
  boks(6.5,0.8,0,5.8,-1.7,4.2);
  boks(2.2,3.6,5.7,2.4,2.6,3.2,'#fff1de');        /* varmt hovedlys */
  boks(1.6,3.6,-5.7,2.3,1.2,1.7,'#dceaff');       /* køligt fyldlys */
  boks(4.5,1.6,1,2.2,-5.7,2.6,'#e8f1ff');         /* kantlys bagfra */
  boks(3.2,1.2,-1.5,1.5,5.7,1.1);                 /* svagt frontlys, så snittet ikke bliver mørkt */
  var pm=new THREE.PMREMGenerator(R), t=pm.fromScene(es,0.018).texture; pm.dispose();
  es.traverse(function(o){ if(o.geometry){ o.geometry.dispose(); o.material.dispose(); } }); return t; }
var env=null, envOrg=S.environment, lys=[], gulv=null, grid=null, blob=null;
S.children.forEach(function(o){ if(o.isLight) lys.push(o); if(o.isMesh&&o.geometry.type==='PlaneGeometry'){ var w=o.geometry.parameters.width; if(w===30) gulv=o; else if(w===1) blob=o; else if(w===4&&o.renderOrder===-1) grid=o; } });
var sol=lys.filter(function(l){ return l.castShadow; })[0], hemi=lys.filter(function(l){ return l.isHemisphereLight; })[0], kant=lys.filter(function(l){ return l.isDirectionalLight&&!l.castShadow; })[0];
var gemt=[]; function saet(o,k,v){ gemt.push([o,k,o[k]]); o[k]=v; }
function skyggekort(n,ud){ sol.shadow.mapSize.set(n,n); if(sol.shadow.map){ sol.shadow.map.dispose(); sol.shadow.map=null; } var c=sol.shadow.camera; c.left=c.bottom=-ud; c.right=c.top=ud; c.updateProjectionMatrix(); }

/* ───────── 2) materialer ─────────
   Fælles støjtekstur (kan gentages): r,g = hældning, b = højde. Lægges på triplanart i delens egne koordinater,
   så strukturen er lige fin overalt, uanset delens teksturkoordinater. */
var stoej=(function(){ var N=256, H=new Float32Array(N*N), fr=1234567; function rnd(){ fr=(fr*1103515245+12345)&0x7fffffff; return fr/0x7fffffff; }
  [[8,1],[16,.6],[32,.42],[64,.3],[128,.16]].forEach(function(o){ var n=o[0], g=new Float32Array(n*n), i; for(i=0;i<g.length;i++) g[i]=rnd()*2-1;
    for(var y=0;y<N;y++) for(var x=0;x<N;x++){ var u=x/N*n, v=y/N*n, a=Math.floor(u), b=Math.floor(v), p=u-a, q=v-b; p=p*p*p*(p*(p*6-15)+10); q=q*q*q*(q*(q*6-15)+10); var a1=(a+1)%n, b1=(b+1)%n;
      H[y*N+x]+=o[1]*((g[b*n+a]*(1-p)+g[b*n+a1]*p)*(1-q)+(g[b1*n+a]*(1-p)+g[b1*n+a1]*p)*q); } });
  var d=new Uint8Array(N*N*4); function h(x,y){ return H[((y+N)%N)*N+(x+N)%N]; } function k(v){ return Math.max(0,Math.min(255,Math.round(127.5+127.5*v))); }
  for(var y=0;y<N;y++) for(var x=0;x<N;x++){ var i=(y*N+x)*4; d[i]=k((h(x+1,y)-h(x-1,y))*1.1); d[i+1]=k((h(x,y+1)-h(x,y-1))*1.1); d[i+2]=k(h(x,y)*0.5); d[i+3]=255; }
  var t=new THREE.DataTexture(d,N,N,THREE.RGBAFormat); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.magFilter=THREE.LinearFilter; t.minFilter=THREE.LinearMipmapLinearFilter; t.generateMipmaps=true; t.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy()); t.needsUpdate=true; return t; })();

/* bagt lys (lib/lys6.js): x = skygge fra delen selv, y = skygge fra nabodelene. y slås fra, når delene er flyttet. Dele uden bagt lys får 0 */
var lysU={value:new THREE.Vector2(1,1)};
var FAELLES='varying vec2 vLys; uniform vec2 gLys; uniform sampler2D gStoej; uniform float gTid; uniform mat3 normalMatrix; varying vec3 vGP; varying vec3 vGN; varying float vGX;\n'+
 'vec4 gTri(float s,vec3 w){ vec3 p=vGP*s; vec3 a=texture2D(gStoej,p.zy).xyz*2.0-1.0, b=texture2D(gStoej,p.xz+0.37).xyz*2.0-1.0, c=texture2D(gStoej,p.xy+0.71).xyz*2.0-1.0;\n'+
 '  return vec4(vec3(0.0,a.y,a.x)*w.x+vec3(b.x,0.0,b.y)*w.y+vec3(c.x,c.y,0.0)*w.z, a.z*w.x+b.z*w.y+c.z*w.z); }\n'+
 'float gLysF(float x,float a){ return max(x,((x*(2.0404*a-0.3324)+(0.6417-4.7951*a))*x+(2.7552*a+0.6903))*x); }\n'+
 'float gLinje(float x){ return texture2D(gStoej,vec2(x,0.137)).x*2.0-1.0; }\n'+
 'vec3 gBuk(vec3 n,vec3 g){ vec3 v=normalMatrix*g; return normalize(n-(v-dot(v,n)*n)); }\n';
/* g = hældning (delens koordinater), rA = tillæg til ruhed, cG = hældning i klarlakken, fF = farvefaktor */
var SLAGS={
  lak:   'vec4 s1=gTri(9.0,gW), s2=gTri(42.0,gW); g=s1.xyz*0.05+s2.xyz*0.11; cG=s1.xyz*0.04+s2.xyz*0.034; rA=s2.w*0.10; fF=1.0+s1.w*0.05;',
  pulver:'vec4 s1=gTri(70.0,gW); g=s1.xyz*0.10; rA=s1.w*0.08; fF=1.0+gTri(4.0,gW).w*0.05;',
  grov:  'vec4 s1=gTri(14.0,gW), s2=gTri(60.0,gW); g=s1.xyz*0.10+s2.xyz*0.16; rA=s2.w*0.12; fF=1.0+s1.w*0.07;',
  /* indvendigt malet gods, der stikker ud gennem forenden, lakeres grønt uden for huset (x < krumtaphusets forvæg) */
  godsUd:'vec4 s1=gTri(14.0,gW), s2=gTri(60.0,gW); float ud=step(vGX,-0.3405); g=(s1.xyz*0.10+s2.xyz*0.16)*(1.0-0.6*ud); rA=s2.w*0.12-0.3*ud; fF=1.0+s1.w*0.07; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.0382,0.1746,0.1683),ud);',
  staal: 'vec4 s1=gTri(26.0,gW), s2=gTri(95.0,gW); g=s2.xyz*0.05; rA=s1.w*0.06+s2.w*0.03; fF=1.0+s1.w*0.03;',
  /* drejet stål: fine drejeriller rundt om aksen (x) og koncentriske riller på endefladerne */
  drej:  'float ex=smoothstep(0.6,0.9,abs(vGN.x)); vec3 rd=vec3(0.0,vGP.yz); float rl=length(rd); rd/=max(rl,1e-5); vec4 s1=gTri(24.0,gW);'+
         ' g=vec3(gLinje(vGP.x*24.0)*0.10,0.0,0.0)*(1.0-ex)+rd*gLinje(rl*30.0)*0.16*ex; rA=s1.w*0.05; fF=1.0+s1.w*0.02;',
  /* statorens blikpakke: lameller (tegnet 2 mm, så de kan ses; de rigtige er tyndere) på tværs af akslen; toner ud, når de bliver mindre end en pixel */
  lamel: 'float q=vGP.x/0.0020, fw=fwidth(q), t=1.0-smoothstep(0.35,0.9,fw); float c=abs(fract(q)-0.5)*2.0; vec4 s1=gTri(20.0,gW);'+
         ' g=vec3(sign(fract(q)-0.5)*smoothstep(0.55,1.0,c)*0.9*t,0.0,0.0)+s1.xyz*0.03; rA=s1.w*0.1; fF=(1.0-0.45*smoothstep(0.7,1.0,c)*t)*(1.0-0.10*(1.0-t))*(1.0+s1.w*0.08);',
  /* oliens overflade: langsomme krusninger, der følger krumtappens gang */
  olie:  'float o=smoothstep(0.6,0.95,vGN.y); vec2 p=vGP.xz; float T=gTid; vec2 d=vec2(0.0);'+
         ' d+=vec2(0.92,0.39)*cos(dot(p,vec2(0.92,0.39))*95.0+T*1.0)*0.5; d+=vec2(-0.55,0.83)*cos(dot(p,vec2(-0.55,0.83))*140.0+T*1.37)*0.4; d+=vec2(0.2,-0.98)*cos(dot(p,vec2(0.2,-0.98))*60.0+T*0.71)*0.6;'+
         ' for(int i=0;i<10;i++){ vec2 e=p-gDryp[i].xy; float a=gDTid-gDryp[i].z, q=length(e)+1e-5, w=q-a*0.055; if(a<1.5) d+=e/q*sin(w*620.0)*exp(-w*w*2.2e4-a*2.4)*6.5; }'+
         ' g=vec3(d.x,0.0,d.y)*0.026*o; cG=g;'
};
var drypU={value:[]}, drypT={value:0}, drypNr=0; for(var dr=0;dr<10;dr++) drypU.value.push(new THREE.Vector3(0,0,-9));   /* dråber, der rammer olien: x, z og tid */
function tilfoej(m,slags){ var kode=SLAGS[slags];
  m.onBeforeCompile=function(sh){ sh.uniforms.gStoej={value:stoej}; sh.uniforms.gTid=tid; if(slags==='olie'){ sh.uniforms.gDryp=drypU; sh.uniforms.gDTid=drypT; } sh.uniforms.gLys=lysU;
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vGP; varying vec3 vGN; varying float vGX; attribute vec2 lys; varying vec2 vLys;').replace('#include <begin_vertex>','#include <begin_vertex>\nvLys=lys; vGP=position; vGN=normal; vGX=(modelMatrix*vec4(position,1.0)).x;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\n'+(slags==='olie'?'uniform vec3 gDryp[10]; uniform float gDTid;\n':'')+FAELLES)
      .replace('#include <map_fragment>','#include <map_fragment>\nvec3 g=vec3(0.0), cG=vec3(0.0); float rA=0.0, fF=1.0; { vec3 gW=pow(abs(vGN),vec3(4.0)); gW/=max(gW.x+gW.y+gW.z,1e-4); '+kode+' }\ndiffuseColor.rgb*=fF;')
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+rA,0.04,1.0);')
      .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=gBuk(normal,g);')
      .replace('#include <aomap_fragment>','#include <aomap_fragment>\n{ float lo=1.0-clamp(dot(vLys,gLys),0.0,0.94), li=mix(1.0,lo,0.6); vec3 dc=material.diffuseColor; reflectedLight.indirectDiffuse*=vec3(gLysF(lo,dc.r),gLysF(lo,dc.g),gLysF(lo,dc.b)); reflectedLight.indirectSpecular*=lo; reflectedLight.directDiffuse*=li; reflectedLight.directSpecular*=li;\n#ifdef USE_CLEARCOAT\nclearcoatSpecular*=lo;\n#endif\n}')
      .replace('#include <clearcoat_normal_fragment_maps>','#include <clearcoat_normal_fragment_maps>\n#ifdef USE_CLEARCOAT\nclearcoatNormal=gBuk(clearcoatNormal,cG);\n#endif'); };
  m.customProgramCacheKey=function(){ return 'djh-'+slags; }; }

/* opskrifter efter materialets oprindelige farve: [slags, nye egenskaber] */
var OP={
  '3f8f7d':['lak',{color:'#377472',roughness:.5,clearcoat:.8,clearcoatRoughness:.14,envMapIntensity:.72}],     /* farven er afstemt efter fotos af rackets BITZER-kompressorer (IMG_1019/1020) */
  '2f6f61':['lak',{color:'#2b5f5e',roughness:.48,clearcoat:.8,clearcoatRoughness:.14,envMapIntensity:.72}],
  '3a6f62':['lak',{color:'#33706a'}],
  'c3b38d':['pulver',{color:'#b9ab88',roughness:.5,envMapIntensity:.6}],
  'dcd8cd':['grov',{envMapIntensity:.75}], 'e7e4dc':['godsUd',{envMapIntensity:.75}], 'c9ced2':['grov',{}],
  'c3ccd3':['drej',{color:'#ccd2d6',metalness:1,roughness:.24,envMapIntensity:1.1}],
  '9aa6b0':['drej',{color:'#b3bbc1',metalness:.95,roughness:.28,envMapIntensity:1.1}],
  'a9b3bb':['staal',{color:'#c2c7ca',metalness:1,roughness:.3,envMapIntensity:1.1}],                              /* elforzinkede skruer */
  'b9c2c9':['staal',{color:'#c6cbce',metalness:1,roughness:.3,envMapIntensity:1.1}],
  'c8d0d6':['staal',{metalness:1,roughness:.22,envMapIntensity:1.1}], '8b96a0':['staal',{color:'#a3abb1',metalness:1,roughness:.3,envMapIntensity:1.1}],
  'a9b2ba':['staal',{color:'#b8bfc5',metalness:1,roughness:.3,envMapIntensity:1.1}], '5d6670':['staal',{color:'#7b848c',metalness:1,roughness:.34,envMapIntensity:1.1}],
  '4f6f8f':['staal',{color:'#5d7fa3',metalness:1,roughness:.24,envMapIntensity:1.2}], 'aab4bc':['staal',{metalness:1,envMapIntensity:1.1}],
  'c4cad0':['staal',{color:'#d0d4d7',metalness:.95,roughness:.34,envMapIntensity:1.1}], 'cfd3d7':['staal',{color:'#d8dbdd',metalness:.95,roughness:.38,envMapIntensity:1.1}],
  'b4bac0':['grov',{metalness:.85,roughness:.5,envMapIntensity:1}], '8f979e':['grov',{metalness:.7,roughness:.6,envMapIntensity:1}],
  'b58a45':['drej',{color:'#c89a54',metalness:1,roughness:.3,envMapIntensity:1.1}], '9c7a3c':['staal',{color:'#b08a48',metalness:1,envMapIntensity:1.1}],
  'c9a43a':['staal',{color:'#d3ad4c',metalness:1,roughness:.24,envMapIntensity:1.1}], 'cbb878':['staal',{metalness:1,envMapIntensity:1.1}],
  'c07d52':['staal',{color:'#c98a62',metalness:1,envMapIntensity:1.05}], 'b87333':['staal',{color:'#c67d42',metalness:.9,roughness:.36,envMapIntensity:1}],
  '4a5259':['grov',{envMapIntensity:1}],
  '5b656e':['lamel',{color:'#939ca3',metalness:.9,roughness:.42,envMapIntensity:1}],
  '77818a':['lamel',{color:'#9aa2a8',metalness:.9,roughness:.4,envMapIntensity:1}],
  '25292d':['pulver',{color:'#1f2225',envMapIntensity:.9}], '1c1e21':['grov',{}], '2a2d31':['grov',{}], '1b1f23':['grov',{}],
  '1b1e21':['pulver',{roughness:.42,envMapIntensity:.9}],
  'c07a12':['olie',{roughness:.05,envMapIntensity:.38}]
};
/* viklingshovedernes kobbertråd: tekstur med snoede tråde (u langs spolen, v rundt om bundtet) */
var traad=(function(){ function lav(fn,srgb){ var W=256,H=256,c=document.createElement('canvas'); c.width=W; c.height=H; var x=c.getContext('2d'), d=x.createImageData(W,H);
    for(var y=0;y<H;y++) for(var i=0;i<W;i++){ var f=((y+i*0.25)/256*16)%1, h=Math.sqrt(Math.max(0,1-Math.pow(f*2-1,2))), nr=Math.floor((y+i*0.25)/256*16)%16, k=(y*W+i)*4, v=fn(h,nr); d.data[k]=d.data[k+1]=d.data[k+2]=v; d.data[k+3]=255; }
    x.putImageData(d,0,0); var t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(2,2); t.anisotropy=8; if(srgb) t.encoding=THREE.sRGBEncoding; return t; }
  return {bump:lav(function(h){ return 255*h; }), map:lav(function(h,nr){ return 255*Math.min(1,(0.32+0.68*Math.pow(h,.6))*(0.86+0.14*((nr*7)%16)/15)); },true)}; })();
var SPOLE={'c8642c':'#d9793f','d9a441':'#e0ae52','8e4b26':'#a65a30'};

var behandlet=[];
function gemMat(m,n){ var g={m:m,p:{}}; Object.keys(n).concat(['bumpMap','map','bumpScale']).forEach(function(k){ if(k in m) g.p[k]=m[k]&&m[k].isColor?m[k].clone():m[k]; }); behandlet.push(g); return g; }
function anvendMat(m){ if(!m||m.userData.djhG||!m.isMeshStandardMaterial) return;
  var hex=m.color.getHexString(), o=OP[hex], ny;
  if(SPOLE[hex]){ ny={color:SPOLE[hex],metalness:.85,roughness:.34,envMapIntensity:1.1}; gemMat(m,ny); m.bumpMap=traad.bump; m.map=traad.map; m.bumpScale=0.0016; }
  else if(o){ if(m.transparent&&hex!=='c07a12') return; if(hex==='c07a12'&&!m.clearcoat) return;
    ny=o[1]; gemMat(m,ny); if(m.bumpMap) m.bumpMap=null; tilfoej(m,o[0]); }
  else return;
  m.userData.djhG=1;
  Object.keys(ny).forEach(function(k){ if(!(k in m)) return; if(k==='color') m.color.set(ny[k]); else m[k]=ny[k]; }); m.needsUpdate=true; }
function tilbageMat(){ behandlet.forEach(function(g){ var m=g.m; Object.keys(g.p).forEach(function(k){ if(m[k]&&m[k].isColor) m[k].copy(g.p[k]); else m[k]=g.p[k]; });
  delete m.onBeforeCompile; delete m.customProgramCacheKey; delete m.userData.djhG; m.needsUpdate=true; }); behandlet=[]; }

/* snitfladerne: finere skravering i høj opløsning (gul = støbegods, grå = stål; betydningen er uændret) */
function skrav(N,bund,streg,bredde,kryds){ var c=document.createElement('canvas'); c.width=c.height=N; var x=c.getContext('2d'); x.fillStyle=bund; x.fillRect(0,0,N,N); x.strokeStyle=streg; x.lineWidth=bredde;
  [-N,0,N].forEach(function(o){ x.beginPath(); x.moveTo(o,N); x.lineTo(o+N,0); x.stroke(); if(kryds){ x.beginPath(); x.moveTo(o,0); x.lineTo(o+N,N); x.stroke(); } });
  var t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.anisotropy=R.capabilities.getMaxAnisotropy(); t.encoding=THREE.sRGBEncoding; return t; }
var snitTx=null;
function snitflader(){ if(!snitTx){ snitTx={gul:skrav(256,'#ffffff','rgba(140,98,0,.62)',9),staal:skrav(256,'#ffffff','rgba(40,55,70,.42)',9,true),lam:(function(){ var c=document.createElement('canvas'); c.width=64; c.height=4; var x=c.getContext('2d'); x.fillStyle='#c0c6cb'; x.fillRect(0,0,64,4); x.fillStyle='#89939b'; x.fillRect(0,0,10,4); x.fillStyle='#d3d8db'; x.fillRect(12,0,14,4); var t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.anisotropy=R.capabilities.getMaxAnisotropy(); t.encoding=THREE.sRGBEncoding; return t; })()};
    snitTx.gul.repeat.set(4/0.011,4/0.011); snitTx.staal.repeat.set(4/0.0045,4/0.0045); snitTx.lam.repeat.set(4/0.0020,1); }
  S.children.forEach(function(o){ if(!o.isMesh||!o.material.stencilWrite||!o.material.isMeshStandardMaterial) return; var m=o.material, r=o.renderOrder;
    var t=r===2?snitTx.gul:(r===1.95?snitTx.lam:(r===1.96?snitTx.staal:null)); if(!t) return;
    saet(m,'map',t); saet(m,'envMapIntensity',r===2?.6:1); saet(m,'roughness',r===2?.55:.4); saet(o,'receiveShadow',false); }); }

/* ───────── 3) geometri ───────── */
var geoSkift=[], ekstra=[], fortryd=[], snit=null, oliesnit=null, foring=null;
/* byt en form både på delen og på dens stencil-kopier (de tæller, hvor snittet er massivt, og skal have præcis samme form) */
function skiftFast(o,g){ var gl=o.geometry; skiftGeo(o,g); o.children.forEach(function(c){ if(c.geometry===gl){ c.geometry=g; fortryd.push(function(){ c.geometry=gl; }); } }); }
/* plejlstang: I-profilens hul krydsede før stangens yderkant, så snittet blev til grå skår. Her deler krop og kantramme ét omrids */
function stangFormer(G){ var ro=G.Re+0.0062, so=G.hulD*0.145+0.0042, lr=G.lr, zb=Math.min(ro*0.62,0.022), zt=so*0.8;
  function om(b,t,rb,rt){ var P=[], n=24, q, z; for(q=0;q<=n;q++){ z=-b+2*b*q/n; P.push(new THREE.Vector2(z,Math.sqrt(rb*rb-z*z))); } for(q=0;q<=n;q++){ z=t-2*t*q/n; P.push(new THREE.Vector2(z,lr-Math.sqrt(rt*rt-z*z))); } return P; }
  function pl(sh,t){ return new THREE.ExtrudeGeometry(sh,{depth:t,bevelEnabled:false,curveSegments:8}).translate(0,0,-t/2).rotateY(Math.PI/2); }
  var i=om(zb-0.0036,zt-0.0034,ro+0.005,so+0.004), k=new THREE.Shape(om(zb,zt,ro,so)); k.holes.push(new THREE.Path(i)); return {krop:pl(new THREE.Shape(i),0.0055),ramme:pl(k,0.0129)}; }
/* i røntgen ligger delens rigtige materiale i userData.orgM */
function aegte(o){ return o.userData.orgM||o.material; }
function bytMat(o,m){ var gl=aegte(o); function s(x){ if(o.userData.orgM) o.userData.orgM=x; else o.material=x; } s(m); fortryd.push(function(){ s(gl); }); }
var olieFlade=null, olieOv=null;
function olieTx(){ var c=document.createElement('canvas'), x, g; c.width=4; c.height=128; x=c.getContext('2d'); g=x.createLinearGradient(0,0,0,128); [[0,'#f2c869'],[.03,'#e2a139'],[.25,'#d18d25'],[1,'#8a540d']].forEach(function(k){ g.addColorStop(k[0],k[1]); }); x.fillStyle=g; x.fillRect(0,0,4,128); var t=new THREE.CanvasTexture(c); t.encoding=THREE.sRGBEncoding; fortryd.push(function(){ t.dispose(); }); return t; }
function olieSnit(K,d){ var sump=null, ov=null; K.traverse(function(o){ if(o.isMesh&&o.userData.del==='olie'){ if(o.geometry.type==='BoxGeometry') sump=o; else if(o.geometry.type==='PlaneGeometry') ov=o; } }); olieOv=ov; if(!sump||!ov||!snit) return;
  /* sumpens overside lå i samme plan som bølgenettet og gav pletter: fladen udelades */
  var g=sump.geometry.clone(), ix=[].slice.call(g.index.array); ix.splice(12,6); g.setIndex(ix); g.clearGroups(); skiftGeo(sump,g);
  var w=sump.geometry.parameters.width, dyb=sump.geometry.parameters.depth, h=sump.geometry.parameters.height, xa=d.x0+0.0358, xb=sump.position.x+w/2;
  [sump,ov].forEach(function(o){ saet(o.scale,'x',(xb-xa)/w); saet(o.position,'x',(xa+xb)/2); saet(o.material,'clippingPlanes',[snit]); o.material.needsUpdate=true; });
  var c=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshStandardMaterial({map:olieTx(),emissive:'#f3e2b0',emissiveIntensity:0,roughness:.25,transparent:true,opacity:.93,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}));
  c.userData.del='olie'; c.userData.djhSnit=1; sump.parent.add(c); ekstra.push(c); olieFlade=c; fortryd.push(function(){ olieFlade=null; });
  oliesnit=function(){ var z=snit.constant, H=h*sump.scale.y, hv=sump.userData.halv||[dyb/2,dyb/2], y0=H*Math.max(0,(Math.abs(z)-hv[0])/(hv[1]-hv[0]||1)); c.visible=sump.visible&&snit.normal.z<-0.999&&Math.abs(z)<hv[1]&&y0<H; if(c.visible){ c.position.set((xa+xb)/2,sump.position.y+(y0+H)/2,z-0.0002); c.scale.set(xb-xa,H-y0,1); } }; }
/* bløde normaler: støbte kasser har afrundede kanter i få flader. Flader, der mødes i en flad vinkel (under ca. 40°), får fælles normal,
   så rundingen ser glat ud, mens skarpe kanter bliver ved med at være skarpe. Selve formen (og dermed snittet) ændres ikke */
function bloed(g){ if(g.index||g.userData.djhB) return; g.userData.djhB=1; var p=g.attributes.position, n=p.count, F=new Float32Array(n), a=new THREE.Vector3(), b=new THREE.Vector3(), c=new THREE.Vector3(), fn=[], kort={}, i, k;
  for(i=0;i<n;i+=3){ a.fromBufferAttribute(p,i); b.fromBufferAttribute(p,i+1).sub(a); c.fromBufferAttribute(p,i+2).sub(a); var f=b.clone().cross(c); fn.push(f); }
  var enh=fn.map(function(f){ return f.clone().normalize(); });
  function noegle(i){ return Math.round(p.getX(i)*2e5)+','+Math.round(p.getY(i)*2e5)+','+Math.round(p.getZ(i)*2e5); }
  for(i=0;i<n;i++){ k=noegle(i); (kort[k]=kort[k]||[]).push((i/3)|0); }
  var N=new Float32Array(n*3); for(i=0;i<n;i++){ var t=(i/3)|0; a.set(0,0,0); kort[noegle(i)].forEach(function(u){ if(enh[u].dot(enh[t])>0.76) a.add(fn[u]); }); a.normalize(); if(!(a.lengthSq()>0.5)) a.copy(enh[t]); N[i*3]=a.x; N[i*3+1]=a.y; N[i*3+2]=a.z; }
  var org=g.attributes.normal; g.setAttribute('normal',new THREE.BufferAttribute(N,3)); fortryd.push(function(){ g.setAttribute('normal',org); delete g.userData.djhB; }); }
function skiftGeo(me,g){ geoSkift.push([me,me.geometry,g]); me.geometry=g; }
function maerkat(tegn,b){ var c=document.createElement('canvas'); c.width=c.height=256; var x=c.getContext('2d'); tegn(x);
  var t=new THREE.CanvasTexture(c); t.encoding=THREE.sRGBEncoding; t.anisotropy=8;
  var forlaeg=null; nuKomp.traverse(function(o){ if(!forlaeg&&o.userData.del==='typeskilt'&&o.material.map) forlaeg=o; });
  var me=new THREE.Mesh(new THREE.PlaneGeometry(b,b),new THREE.MeshStandardMaterial({map:t,alphaTest:.5,roughness:.4,clippingPlanes:forlaeg?forlaeg.material.clippingPlanes:[]}));
  me.receiveShadow=true; me.userData.termoSkip=1; me.raycast=function(){}; ekstra.push(me); return me; }
/* advarslerne, som sidder på rackets BITZER-kompressorer (foto IMG_1019/1020): magnetfelt og forbud for personer med pacemaker – motoren har permanente magneter */
function magnetSkilt(x){ x.lineJoin='round'; x.beginPath(); x.moveTo(128,22); x.lineTo(240,222); x.lineTo(16,222); x.closePath(); x.fillStyle='#f7d21a'; x.strokeStyle='#15171a'; x.lineWidth=16; x.stroke(); x.fill();
  x.lineCap='butt'; x.lineWidth=20; x.beginPath(); x.moveTo(102,196); x.lineTo(102,140); x.arc(128,140,26,Math.PI,0); x.lineTo(154,196); x.stroke();
  x.fillStyle='#f7d21a'; x.fillRect(88,176,80,5); }
function hjerteSkilt(x){ x.beginPath(); x.arc(128,128,116,0,7); x.fillStyle='#fff'; x.fill();
  x.fillStyle='#15171a'; x.beginPath(); x.moveTo(128,196); x.bezierCurveTo(40,136,66,66,108,72); x.quadraticCurveTo(122,76,128,92); x.quadraticCurveTo(134,76,148,72); x.bezierCurveTo(190,66,216,136,128,196); x.fill();
  x.strokeStyle='#fff'; x.lineWidth=6; x.strokeRect(140,104,26,18); x.beginPath(); x.moveTo(152,122); x.lineTo(150,146); x.lineTo(130,160); x.stroke();
  x.strokeStyle='#c8102e'; x.lineWidth=22; x.beginPath(); x.arc(128,128,104,0,7); x.stroke(); x.beginPath(); x.moveTo(56,56); x.lineTo(200,200); x.stroke(); }
function geometri(){ var K=nuKomp, ud=K.userData, d=ud.dim, Lc=d.Lc, x0=d.x0, vaeg=x0+0.035;
  var spr=ud.spr, G=ud.geo, former=stangFormer(G), lak0=null, lakM=null; oliesnit=null; snit=null; foring=null;
  K.traverse(function(o){ if(snit||!o.isMesh||o.userData.del!=='kappe'||o.userData.indv) return; var m=aegte(o); if(m.clippingPlanes&&m.clippingPlanes.length){ snit=m.clippingPlanes[0]; lak0=m; } });
  K.traverse(function(o){ if(!o.isMesh) return; var g=o.geometry, p=g.parameters||{}, del=o.userData.del;
    if(o.material.colorWrite===false) return;                    /* stencil-kopier følger deres del */
    if(g.type==='ExtrudeGeometry'&&del==='plejlstang') return skiftFast(o,p.shapes.holes.length?former.ramme:former.krop);
    if((del==='pakning'||o.userData.pakning)&&o.material.isMeshStandardMaterial) saet(o.material,'side',THREE.DoubleSide);      /* overskåret pakning: en mørk streg i stedet for en åben sprække */
    /* kravens huller i blokken faldt sammen med boringens væg og gav hvide streger: 1 mm større */
    if(g.type==='ExtrudeGeometry'&&del==='cylinderblok'&&o.userData.indv&&p.shapes&&p.shapes.holes&&p.shapes.holes.length){ var f=new THREE.Shape(p.shapes.getPoints()); p.shapes.holes.forEach(function(q){ var m=new THREE.Box2().setFromPoints(q.getPoints()).getCenter(new THREE.Vector2()), n=new THREE.Path(); n.absarc(m.x,m.y,G.hulD/2+0.0022,0,Math.PI*2,true); f.holes.push(n); });
      return skiftGeo(o,new THREE.ExtrudeGeometry(f,{depth:p.options.depth,bevelEnabled:false,curveSegments:48}).rotateX(-Math.PI/2)); }
    /* skruerne på dæksler og topstykker er malet med over på de rigtige kompressorer; fodboltene er blanke */
    if(lak0&&/^(topstykke|motorhus|pumpedaeksel)$/.test(del)&&g.type==='CylinderGeometry'&&p.radialSegments<=24&&p.radiusTop<0.0105&&aegte(o).color&&aegte(o).color.getHexString()==='a9b3bb') return bytMat(o,lak0);
    /* trykgasfølerens kabel skæres af snittet, så det ikke hænger hen over billedet */
    if(del==='trykgasfoeler'&&snit&&!(o.material.clippingPlanes||[]).length){ saet(o.material,'clippingPlanes',[snit]); saet(o.material,'side',THREE.DoubleSide); o.material.needsUpdate=true; }
    if(del==='cylinder'&&o.material.transparent) foring=o.material;
    /* magneterne ligger på langs af rotorens omkreds (N og S skiftevis udad) og går ikke længere ind i akslen; placeringen er skønnet */
    if(del==='magnet'&&!o.userData.snit6) return saet(o.rotation,'x',o.rotation.x-Math.PI/2);
    /* kontravægtene skal vende modsat krumtappenes vippemoment: 180° ved krumtapenden og 0° ved motorenden */
    if(del==='balancevaegt') return saet(o.rotation,'x',(o.position.x<ud.motor.mx?Math.PI:0)-Math.PI*0.1);
    if(g.userData.hel) return skiftGeo(o,g.userData.hel(bloed));
    if((g.userData.stoebt||(g.type==='ExtrudeGeometry'&&p.options&&p.options.bevelEnabled))&&aegte(o).isMeshStandardMaterial) bloed(g);
    if(g.userData.fin) return skiftFast(o,g.userData.fin(24,36));
    if(del==='vikling'&&g.type==='TorusGeometry'&&p.tubularSegments===12&&!o.isInstancedMesh) skiftGeo(o,new THREE.TorusGeometry(p.radius,p.tube,24,36,p.arc).rotateY(Math.PI/2));
    else if(del==='statorkerne'&&g.type==='TorusGeometry'){ saet(o,'visible',false); } });
  /* mærkaterne (magnetfelt, pacemaker) på motordækslets lodrette side til højre for typeskiltet; placeringen er skønnet efter fotoene */
  [magnetSkilt,hjerteSkilt].forEach(function(q,i){ var m=maerkat(q,0.030); m.position.set(0.276+0.036*i,d.ay+0.0205,0.1370-0.0012*i); m.rotation.y=0.032; spr.ende.add(m); });
  olieSnit(K,d); }
/* runde dele (rør, halse, bøsninger, kabler, skiver) er i modellen tegnet med få kanter. Her tegnes de samme former med flere.
   En form kan være drejet eller flyttet, efter den blev lavet. Derfor findes drejningen ved at sammenligne med en frisk form, og passer den ikke helt, røres delen ikke */
var RUND={ CylinderGeometry:['radialSegments',function(p,n){ return new THREE.CylinderGeometry(p.radiusTop,p.radiusBottom,p.height,n,p.heightSegments,p.openEnded,p.thetaStart,p.thetaLength); },function(p){ return Math.max(p.radiusTop,p.radiusBottom); }],
  ConeGeometry:['radialSegments',function(p,n){ return new THREE.ConeGeometry(p.radius,p.height,n,p.heightSegments,p.openEnded,p.thetaStart,p.thetaLength); },function(p){ return p.radius; }],
  LatheGeometry:['segments',function(p,n){ return new THREE.LatheGeometry(p.points,n,p.phiStart,p.phiLength); },function(p){ return Math.max.apply(null,p.points.map(function(q){ return q.x; })); }],
  RingGeometry:['thetaSegments',function(p,n){ return new THREE.RingGeometry(p.innerRadius,p.outerRadius,n,p.phiSegments,p.thetaStart,p.thetaLength); },function(p){ return p.outerRadius; }],
  CircleGeometry:['segments',function(p,n){ return new THREE.CircleGeometry(p.radius,n,p.thetaStart,p.thetaLength); },function(p){ return p.radius; }],
  TubeGeometry:['radialSegments',function(p,n){ return new THREE.TubeGeometry(p.path,p.tubularSegments,p.radius,n,p.closed); },function(p){ return p.radius*.6; }],
  TorusGeometry:['tubularSegments',function(p,n,fin){ return new THREE.TorusGeometry(p.radius,p.tube,fin&&p.tube>.0018?Math.max(p.radialSegments,14):p.radialSegments,n,p.arc); },function(p){ return p.radius; }] };
function drejning(fra,til){ var P=fra.attributes.position, Q=til.attributes.position, n=P.count, a=new THREE.Vector3(), i, j=1, k=2, m=0, u, v; if(Q.count!==n||n<3) return null;
  function d(A,q){ return new THREE.Vector3().fromBufferAttribute(A,q); } var p0=d(P,0), q0=d(Q,0);
  for(i=1;i<n;i++){ u=a.fromBufferAttribute(P,i).distanceToSquared(p0); if(u>m){ m=u; j=i; } } var p1=d(P,j).sub(p0), q1=d(Q,j).sub(q0); m=0;
  for(i=1;i<n;i++){ u=a.fromBufferAttribute(P,i).sub(p0).cross(p1).lengthSq(); if(u>m){ m=u; k=i; } } if(m<1e-16) return null;
  function akser(A,o,e){ var x=e.clone().normalize(), z=e.clone().cross(d(A,k).sub(o)).normalize(); return new THREE.Matrix4().makeBasis(x,z.clone().cross(x),z).setPosition(o); }
  var M=akser(Q,q0,q1).multiply(akser(P,p0,p1).invert()); for(i=0;i<n;i++) if(a.fromBufferAttribute(P,i).applyMatrix4(M).distanceTo(d(Q,i))>2e-5) return null; return M; }
function rund(){ var set=new Map(); nuKomp.traverse(function(o){ if(!o.isMesh||o.isInstancedMesh||o.userData.indv||o.material.colorWrite===false) return; var g=o.geometry, p=g.parameters, R=p&&RUND[g.type]; if(!R||/^(cylinder|kompressionsrum|cylinderblok|gasvolumen|stempelring|vikling|statorkerne|krumtap|rotor|kortslutningsring|foring|trykkanal|oliekanal|stempelbolt)$/.test(o.userData.del)) return;
    var s=p[R[0]], r=R[2](p), til=Math.min(72,Math.max(16,2*Math.ceil(Math.PI/2/Math.acos(1-.00006/Math.max(r,.0009))))) /* højst 0,06 mm fra en rigtig cirkel */, ny=set.get(g); if(s<(g.type==='TubeGeometry'?5:10)||s>=til||r<.0009) return;
    if(ny===undefined){ var f=R[1](p,s), M=drejning(f,g); f.dispose(); ny=null; if(M){ ny=R[1](p,til,1); ny.applyMatrix4(M); } set.set(g,ny); }
    if(ny){ skiftFast(o,ny); var L=o.userData.luk6; if(L) L.st.forEach(function(q,i){ var gl=q.geometry; q.geometry=i?L.st[0].geometry:L.f(ny); fortryd.push(function(){ if(!i) q.geometry.dispose(); q.geometry=gl; }); }); } }); }
function geometriTilbage(doed){ geoSkift.forEach(function(g){ g[0].geometry=g[1]; g[2].dispose(); if(doed) g[1].dispose(); }); geoSkift=[]; fortryd.reverse().forEach(function(f){ f(); }); fortryd=[];
  ekstra.forEach(function(m){ if(m.parent) m.parent.remove(m); if(m.material.map) m.material.map.dispose(); m.material.dispose(); m.geometry.dispose(); }); ekstra=[]; }

/* gasmolekyler: blanke kugler med glat kant (farven – tryk/sug – kommer stadig fra modellen) */
var kugle=(function(){ var N=128,c=document.createElement('canvas'); c.width=c.height=N; var x=c.getContext('2d'), d=x.createImageData(N,N);
  for(var j=0;j<N;j++) for(var i=0;i<N;i++){ var u=(i+.5)/N*2-1, v=(j+.5)/N*2-1, r2=(u*u+v*v)/0.86, k=(j*N+i)*4, z=Math.sqrt(Math.max(0,1-r2));
    var l=Math.max(0,-u*0.45-v*0.62+z*0.64), sp=Math.pow(Math.max(0,-u*0.27-v*0.37+z*0.89),42), f=0.42+0.72*l+0.10*Math.pow(1-z,3)+sp*0.9;
    d.data[k]=d.data[k+1]=d.data[k+2]=Math.min(255,185*f); d.data[k+3]=Math.max(0,Math.min(255,(1-Math.sqrt(r2))*N*0.43*255+128)); }
  x.putImageData(d,0,0); return new THREE.CanvasTexture(c); })();
/* gas, hvis kanal eller topstykke er skåret væk, skal ikke svæve i luften: skjules mere end 8 mm foran snittet */
var gasPlan=new THREE.Plane(new THREE.Vector3(0,0,-1),9), gasLoft=new THREE.Plane(new THREE.Vector3(0,-1,0),9);   /* gasLoft: når topstykket er løftet, vises gas kun op til midt i ventilpladen */
/* den korte forklaring i panelet, lige under farverne: hvad stregerne, tågen og de gule kugler betyder */
var sForkl=document.createElement('div'); sForkl.id='stregForkl'; sForkl.className='gas'; sForkl.style.marginTop='6px';
sForkl.innerHTML='<span><svg width="24" height="8" viewBox="0 0 24 8" aria-hidden="true" style="flex:none;margin:0"><path d="M0 4L20.5 1A3 3 0 0 1 20.5 7Z" style="fill:#1F5FA8;stroke:none"/></svg>Gassens vej. Lang streg = hurtig gas</span><span><i style="background:linear-gradient(90deg,#D6282822,#D62828)"></i>Tæt tåge = højt tryk</span><span><i style="background:#D99A1C;border-radius:50%;width:9px;height:9px"></i>Olie</span>';
function visForkl(){ var f=document.getElementById('gasForkl'); if(f&&f.nextSibling!==sForkl) f.parentNode.insertBefore(sForkl,f.nextSibling); sForkl.hidden=!aktiv; sForkl.style.display=aktiv?'':'none'; }
function gasPynt(){ nuKomp.traverse(function(o){ if(!o.isPoints||!o.material.isPointsMaterial||o.material.map===kugle) return;
  if(o.userData.gas6&&o.userData.gas6.boble){ luft(o); return; } if(o.material.vertexColors||o.userData.gas6){ stroem(o); return; }
  saet(o.material,'map',kugle); saet(o.material,'alphaToCoverage',GL2); saet(o.material,'toneMapped',false); saet(o.material,'clippingPlanes',[gasPlan,gasLoft]); saet(o.material,'size',o.material.size*1.12); o.material.needsUpdate=true; }); }

/* ───────── gas ─────────
   Væskedråber er kugler, og olien er blanke, gyldne dråber. Gassen er strømstreger i en tåge: stregen peger dér, hvor gassen løber hen, og er længst, hvor den løber hurtigst.
   Tågen er tættest, hvor gassen er tættest. Modellen regner stadig pladsen ud; her måles kun, hvor langt hver prik har flyttet sig siden sidste billede */
/* gas og olie må ikke blive mørke af kontaktskyggerne: dækningen skrives i billedets alfakanal, og dér dæmpes skyggen, når billedet samles */
function udenSkygge(m){ m.blending=THREE.CustomBlending; m.blendEquation=THREE.AddEquation; m.blendSrc=THREE.SrcAlphaFactor; m.blendDst=THREE.OneMinusSrcAlphaFactor; m.blendSrcAlpha=THREE.ZeroFactor; m.blendDstAlpha=THREE.OneMinusSrcAlphaFactor; return m; }
var gasser=[], gasTid=0, gasU={loft:{value:9},skala:{value:1},skaerm:{value:new THREE.Vector2(1,1)},tau:{value:.25},snitV:{value:new THREE.Vector4(0,0,0,9)}};
var GASV='attribute vec3 fart; attribute float liv, plads; uniform vec4 snitV; uniform vec2 skaerm; uniform float skala, tau, bred, lang, loft; varying vec3 vC; varying vec2 vD; varying float vR, vA;\n#include <clipping_planes_pars_vertex>\n'+
  '#ifndef USE_COLOR\nuniform vec3 farve;\n#endif\n'+
  'void main(){ vec3 h=fart*tau; float l=length(h); float lm=plads>0.0?min(lang,plads):lang; if(l>lm) h*=lm/l; float da=dot(snitV.xyz,(modelMatrix*vec4(position,1.0)).xyz)+snitV.w, db=da-dot(snitV.xyz,(modelMatrix*vec4(h,0.0)).xyz), gr=min(da,0.0)-0.001; if(db<gr) h*=(da-gr)/(da-db);      /* halen må ikke stikke ud foran snittet */ float ya=(modelMatrix*vec4(position,1.0)).y, yb=ya-(modelMatrix*vec4(h,0.0)).y; if(yb>loft) h*=max(0.0,loft-ya)/(yb-ya);      /* og ikke op over ventilpladen, når topstykket er løftet */\n vec4 a=modelViewMatrix*vec4(position,1.0), b=modelViewMatrix*vec4(position-h,1.0), mvPosition=(a+b)*0.5;\n'+
  ' vec4 pa=projectionMatrix*a, pb=projectionMatrix*b; vec2 d=(pa.xy/pa.w-pb.xy/pb.w)*0.5*skaerm; float w=max(3.2,bred*skala/-mvPosition.z), n=length(d); gl_Position=projectionMatrix*mvPosition; gl_PointSize=n+w; vD=n>0.01?d/n:vec2(1.0,0.0); vR=w/(n+w); vA=liv;\n'+
  '#ifdef USE_COLOR\n vC=color;\n#else\n vC=farve;\n#endif\n#include <clipping_planes_vertex>\n}';
var GASF='uniform float styrke; varying vec3 vC; varying vec2 vD; varying float vR, vA;\n#include <clipping_planes_pars_fragment>\n'+
  'void main(){\n#include <clipping_planes_fragment>\n vec2 p=vec2(gl_PointCoord.x-0.5,0.5-gl_PointCoord.y)*2.0; float s=dot(p,vD), t=dot(p,vec2(-vD.y,vD.x)), h=1.0-vR, u=h>0.001?clamp((s+h)/(2.0*h),0.0,1.0):1.0;\n'+
  ' float r=length(vec2(s-clamp(s,-h,h),t))/(vR*mix(0.40,1.0,u)), a=smoothstep(1.0,0.30,r)*mix(0.10,1.0,u*u)*styrke*vA; if(a<0.004) discard;\n'+
  ' gl_FragColor=vec4(mix(linearToOutputTexel(vec4(vC,1.0)).rgb,vec3(1.0),smoothstep(0.62,0.0,r)*u*0.60),a); }';
var DISF='uniform float styrke; varying vec3 vC; varying float vA;\n#include <clipping_planes_pars_fragment>\nvoid main(){\n#include <clipping_planes_fragment>\n vec2 p=gl_PointCoord*2.0-1.0; float q=max(0.0,1.0-dot(p,p)); gl_FragColor=vec4(linearToOutputTexel(vec4(vC,1.0)).rgb,q*q*styrke*vA); }';
/* DISV: gløden om stregerne. Den ligger lidt længere væk end stregen selv, så den ikke dækker snitfladerne og ventilpladen */
var DISV='attribute float liv; uniform float skala, bred; varying vec3 vC; varying float vA;\n#include <clipping_planes_pars_vertex>\n#ifndef USE_COLOR\nuniform vec3 farve;\n#endif\n'+
  'void main(){ vec4 mvPosition=modelViewMatrix*vec4(position,1.0); gl_Position=projectionMatrix*mvPosition; vec4 bag=projectionMatrix*vec4(mvPosition.xyz*(1.0+bred*0.45/length(mvPosition.xyz)),1.0); gl_Position.z=bag.z/bag.w*gl_Position.w; gl_PointSize=bred*skala/-mvPosition.z; vA=liv;\n#ifdef USE_COLOR\n vC=color;\n#else\n vC=farve;\n#endif\n#include <clipping_planes_vertex>\n}';
function gasMat(o,vs,fs,un){ return udenSkygge(new THREE.ShaderMaterial({vertexShader:vs,fragmentShader:fs,uniforms:Object.assign({skala:gasU.skala,skaerm:gasU.skaerm,snitV:gasU.snitV,loft:gasU.loft,tau:gasU.tau,farve:{value:o.material.color}},un),vertexColors:!!o.material.vertexColors,transparent:true,depthWrite:false,toneMapped:false,clipping:true,clippingPlanes:[gasPlan,gasLoft]})); }
/* olien: en blank dråbe, som bliver trukket ud, når den løber hurtigt */
var OLIEF='uniform float styrke; varying vec3 vC; varying vec2 vD; varying float vR, vA;\n#include <clipping_planes_pars_fragment>\n'+
  'void main(){\n#include <clipping_planes_fragment>\n vec2 p=vec2(gl_PointCoord.x-0.5,0.5-gl_PointCoord.y)*2.0, q=vec2(-vD.y,vD.x); float s=dot(p,vD), t=dot(p,q), h=1.0-vR, u=h>0.001?clamp((s+h)/(2.0*h),0.0,1.0):1.0;\n'+
  ' vec2 e=vec2(s-clamp(s,-h,h),t)/(vR*mix(0.30,1.0,u)); float r=length(e); if(r>1.0) discard; vec3 n=vec3(vD*e.x+q*e.y,sqrt(1.0-r*r)); float l=max(0.0,dot(n,vec3(-0.45,0.62,0.64))), sp=pow(max(0.0,dot(n,vec3(-0.27,0.37,0.89))),36.0);\n'+
  ' vec3 f=linearToOutputTexel(vec4(vC,1.0)).rgb; gl_FragColor=vec4(f*(0.50+0.68*l)+vec3(0.30,0.17,0.02)*(1.0-l)*n.z+sp*0.85,smoothstep(1.0,0.78,r)*mix(0.20,1.0,smoothstep(0.0,0.55,u))*styrke*vA); }';
/* bobler: tynd, lys kant og en lille refleks. LUFT: gas, som pumpen suger med op. SKUM: skummet oven på kold olie. STIG: CO₂, der koger ud og stiger op */
var BOBV='uniform float skala; varying float vA;\n#include <clipping_planes_pars_vertex>\n#ifdef LUFT\nattribute float liv; uniform float bred;\n#else\nattribute vec4 r; uniform vec4 kasse; uniform vec2 dyb; uniform float skum, ur, plan;\n#endif\n'+
  'void main(){ vec3 p=position; float b;\n#ifdef LUFT\n b=bred; vA=liv;\n#else\n float x=mix(kasse.x,kasse.y,r.x), z=mix(-dyb.x,dyb.x,r.y);\n'+
  '#ifdef STIG\n float f=fract(ur*(0.22+0.30*r.z)+r.w); b=(0.0016+0.0030*r.z*r.z)*(0.45+0.55*f); p=vec3(x+sin(ur*3.0+r.w*40.0)*0.0015,mix(kasse.z+0.003,kasse.w-0.001,f),plan<0.06?plan+0.0010-0.012*step(0.72,r.y)*r.y:z); vA=skum*smoothstep(0.0,0.12,f)*step(r.w,0.25+skum);\n'+
  '#else\n if(z>plan) z=plan-(z-plan)*0.22; float f=fract(ur*(0.05+0.10*r.z)+r.w), h=fract(r.w*7.3+r.x*3.1); b=(0.0030+0.0062*r.z*r.z)*smoothstep(0.0,0.10,f)*(1.0-smoothstep(0.95,1.0,f))*mix(0.55,1.0,skum); p=vec3(x,kasse.w+dyb.y*skum*h*(0.75+0.25*sin(x*70.0+ur))-0.0008,z); vA=smoothstep(0.03,0.30,skum)*step(h*0.75,skum+0.1);\n#endif\n#endif\n'+
  ' vec4 mvPosition=modelViewMatrix*vec4(p,1.0); gl_Position=projectionMatrix*mvPosition; gl_PointSize=max(2.0,b*skala/-mvPosition.z);\n#include <clipping_planes_vertex>\n}';
var BOBF='uniform vec3 farve; uniform float fyld; varying float vA;\n#include <clipping_planes_pars_fragment>\n'+
  'void main(){\n#include <clipping_planes_fragment>\n vec2 p=vec2(gl_PointCoord.x-0.5,0.5-gl_PointCoord.y)*2.0; float r=length(p); if(r>1.0||vA<0.01) discard; float k=smoothstep(0.55,0.88,r)*smoothstep(1.0,0.93,r), g=smoothstep(0.34,0.10,length(p-vec2(-0.36,0.40))), s=0.86+0.16*p.y-0.10*k;\n'+
  ' gl_FragColor=vec4(mix(farve*s,vec3(1.0),max(g,0.35*k)),vA*max(fyld*smoothstep(1.0,0.9,r),max(0.85*k,g))); }';
function bobMat(def,un){ return udenSkygge(new THREE.ShaderMaterial({vertexShader:BOBV,fragmentShader:BOBF,defines:def,uniforms:Object.assign({skala:gasU.skala},un),transparent:true,depthWrite:false,toneMapped:false,clipping:true,clippingPlanes:[gasPlan]})); }
function luft(o){ var g=o.geometry, n=g.attributes.position.count, m=bobMat({LUFT:1},{bred:{value:o.userData.gas6.b},farve:{value:new THREE.Vector3(.80,.90,.98)},fyld:{value:.42}}); g.setAttribute('fart',new THREE.BufferAttribute(new Float32Array(n*3),3)); g.setAttribute('liv',new THREE.BufferAttribute(new Float32Array(n),1)); saet(o,'material',m);
  var e={o:o,g:g,n:n,q:o.userData.gas6,foer:new Float32Array(g.attributes.position.array)}; gasser.push(e); fortryd.push(function(){ m.dispose(); gasser.splice(gasser.indexOf(e),1); }); }
var skummet=null;
function lommeOlie(){ var L=nuKomp.userData.olie6, m=L&&L.film; if(!m||m.blending===THREE.CustomBlending) return; ['transparent','opacity','blending','blendSrc','blendDst','blendEquation','blendSrcAlpha','blendDstAlpha'].forEach(function(k){ saet(m,k,m[k]); }); udenSkygge(m); m.transparent=true; m.opacity=.985; m.needsUpdate=true; }
function skumPynt(){ var L=nuKomp.userData.olie6, far=olieFlade&&olieFlade.parent; if(!L||!far||skummet) return; var u={farve:{value:new THREE.Vector3(.985,.93,.79)},kasse:{value:new THREE.Vector4()},dyb:{value:new THREE.Vector2(.05,.016)},skum:{value:0},ur:drypT,plan:{value:9}};
  function lag(n,def,fyld,orden){ var g=new THREE.BufferGeometry(), a=new Float32Array(n*4), i; for(i=0;i<n*4;i++) a[i]=Math.random(); g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3)); g.setAttribute('r',new THREE.BufferAttribute(a,4)); var m=bobMat(def,Object.assign({fyld:{value:fyld}},u)), p=new THREE.Points(g,m); if(snit&&!def.STIG) m.clippingPlanes=[snit]; p.frustumCulled=false; p.raycast=function(){}; p.renderOrder=orden; p.visible=false; far.add(p); fortryd.push(function(){ far.remove(p); g.dispose(); m.dispose(); skummet=null; }); return p; }
  skummet={u:u,L:[lag(170,{STIG:1},.16,8),lag(mobil?800:1300,{},.72,9)]}; }
/* hvert billede: skummets højde, boblerne og ringene efter dråberne */
function oliePynt(dt,koer){ var L=nuKomp.userData.olie6; if(!L) return; if(koer) drypT.value+=dt; while(L.dryp.length){ var d=L.dryp.shift(), v=drypU.value[drypNr=(drypNr+1)%10], o=olieOv; if(o) v.set((d[0]-o.position.x)/o.scale.x,(d[1]-o.position.z)/o.scale.z,drypT.value); }
  if(olieFlade) olieFlade.material.emissiveIntensity=.30*L.skum; if(!skummet) return; var u=skummet.u, til=L.skum>.02&&!trykket('termoBtn'); skummet.L.forEach(function(p){ p.visible=til; }); if(!til) return; u.kasse.value.set(L.xa+.002,L.xb-.002,L.yb,L.top); u.dyb.value.x=L.hz*.96; u.skum.value=Math.min(1,L.skum); u.plan.value=snit&&snit.normal.z<-.99?snit.constant:9; skummet.L[0].visible=u.plan.value<.06; }
function stroem(o){ var g=o.geometry, n=g.attributes.position.count, q=o.userData.gas6||{}, st=gasMat(o,GASV,q.olie?OLIEF:GASF,{bred:{value:q.b||0.0042},lang:{value:q.l||0.018},styrke:{value:.95}}), di=gasMat(o,DISV,DISF,{bred:{value:q.d||0.024},styrke:{value:q.s||.13}});
  g.setAttribute('fart',new THREE.BufferAttribute(new Float32Array(n*3),3)); g.setAttribute('liv',new THREE.BufferAttribute(new Float32Array(n),1));
  var t=new THREE.Points(g,di); t.frustumCulled=false; t.renderOrder=o.renderOrder+4; t.raycast=function(){}; if(!q.olie&&!q.kundis) o.add(t); saet(o,'renderOrder',o.renderOrder+(q.olie?1:5)); saet(o,'material',q.kundis?di:st);
  var e={o:o,g:g,n:n,q:q,foer:new Float32Array(g.attributes.position.array)}; gasser.push(e); fortryd.push(function(){ o.remove(t); di.dispose(); st.dispose(); gasser.splice(gasser.indexOf(e),1); }); }
/* tågen: regnes gennem rummet fra snittet til bagvæggen. Den tegnes på bagvæggen, så ventiler og stempler foran står rent */
var gasStoej=null, taager=[], TAAGE={value:0};
function lavStoej(){ if(gasStoej||!GL2) return; var N=32, d=new Uint8Array(N*N*N), G=[8,16], T=G.map(function(n){ var a=new Float32Array(n*n*n); for(var i=0;i<a.length;i++) a[i]=Math.random(); return a; }), i=0;
  function v(o,x,y,z){ var n=G[o], a=T[o], q=N/n, X=x/q, Y=y/q, Z=z/q, x0=X|0, y0=Y|0, z0=Z|0, s=0; X-=x0; Y-=y0; Z-=z0; X=X*X*(3-2*X); Y=Y*Y*(3-2*Y); Z=Z*Z*(3-2*Z); for(var k=0;k<8;k++){ var b=k&1, c=k>>1&1, e=k>>2; s+=a[((x0+b)%n)+((y0+c)%n)*n+((z0+e)%n)*n*n]*(b?X:1-X)*(c?Y:1-Y)*(e?Z:1-Z); } return s; }
  for(var z=0;z<N;z++) for(var y=0;y<N;y++) for(var x=0;x<N;x++) d[i++]=255*Math.max(0,Math.min(1,(v(0,x,y,z)*.65+v(1,x,y,z)*.35-.5)*1.9+.5));
  gasStoej=new THREE.Data3DTexture(d,N,N,N); gasStoej.format=THREE.RedFormat; gasStoej.minFilter=gasStoej.magFilter=THREE.LinearFilter; gasStoej.wrapS=gasStoej.wrapT=gasStoej.wrapR=THREE.RepeatWrapping; gasStoej.unpackAlignment=1; gasStoej.needsUpdate=true; }
var TV='varying vec3 vL, vW;\nvoid main(){ vL=position; vec4 w=modelMatrix*vec4(position,1.0); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }';
var TF='varying vec3 vL, vW; uniform vec3 kam, maal, farve, driv; uniform vec4 plan; uniform float tat, uro;\n#ifdef STOEJ\nuniform highp sampler3D st;\n#endif\n'+
  'void main(){ vec3 d=vL-kam; float t0=0.0, f1=dot(plan.xyz,vW)+plan.w, f0=dot(plan.xyz,cameraPosition)+plan.w; if(f1<=0.0) discard;\n'+
  '#ifdef RUND\n float A=dot(d.xz,d.xz), B=dot(kam.xz,d.xz), D=B*B-A*(dot(kam.xz,kam.xz)-maal.x*maal.x); if(A>1e-9&&D>0.0) t0=max(t0,(-B-sqrt(D))/A); if(abs(kam.y)>maal.y) t0=max(t0,(sign(kam.y)*maal.y-kam.y)/d.y);\n'+
  '#else\n vec3 v=1.0/(d+vec3(1e-7)), a=(-maal-kam)*v, b=(maal-kam)*v, m=min(a,b); t0=max(t0,max(m.x,max(m.y,m.z)));\n#endif\n'+
  ' if(f0<0.0) t0=max(t0,f0/(f0-f1)); float l=distance(vW,cameraPosition)*max(0.0,1.0-t0), s=0.5;\n'+
  '#ifdef STOEJ\n s=0.0; for(int i=0;i<4;i++){ vec3 q=mix(cameraPosition,vW,mix(t0,1.0,(float(i)+0.5)*0.25)); s+=texture(st,q*22.0-driv*uro).r; } s*=0.25;\n#endif\n'+
  ' float al=min(0.80,1.0-exp(-tat*l*mix(0.35,1.65,s))); gl_FragColor=vec4(mix(linearToOutputTexel(vec4(farve,1.0)).rgb,vec3(1.0),0.05+0.20*s),al); }';
var RV='varying vec2 vU; varying vec3 vN, vP; void main(){ vU=uv; vN=normalMatrix*normal; vec4 q=modelViewMatrix*vec4(position,1.0); vP=q.xyz; gl_Position=projectionMatrix*q; }';
var RF='varying vec2 vU; varying vec3 vN, vP; uniform vec3 farve; uniform float tat, uro, langde, rad, vej;\n#ifdef STOEJ\nuniform highp sampler3D st;\n#endif\n'+
  'void main(){ float k=abs(dot(normalize(vN),normalize(vP))), s=0.5;\n#ifdef STOEJ\n float a=vU.y*6.2831853; vec3 q=vec3(vU.x*langde-vej*uro,cos(a)*rad,sin(a)*rad)*22.0; s=0.6*texture(st,q).r+0.4*texture(st,q*2.1+0.37).r;\n#endif\n'+
  ' gl_FragColor=vec4(mix(linearToOutputTexel(vec4(farve,1.0)).rgb,vec3(1.0),0.05+0.22*s),1.0-exp(-tat*2.0*rad*k*mix(0.35,1.65,s))); }';
function taage(o,m,un){ udenSkygge(m); m.transparent=true; m.depthWrite=false; m.toneMapped=false; if(gasStoej){ m.defines.STOEJ=1; m.uniforms.st={value:gasStoej}; } m.uniforms.uro=TAAGE; var t=new THREE.Mesh(un.g||o.geometry,m); t.raycast=function(){}; t.renderOrder=4; t.frustumCulled=o.frustumCulled; o.add(t);
  var e={o:o,t:t,m:m,kammer:un.kammer,bank:un.bank}; taager.push(e); fortryd.push(function(){ o.remove(t); m.dispose(); if(un.g) un.g.dispose(); taager.splice(taager.indexOf(e),1); }); return e; }
function gasTaage(){ lavStoej(); nuKomp.traverse(function(o){ if(!o.isMesh||o.userData.taage6) return; var d=o.userData.del, p=o.geometry.parameters||{}, m=o.material, kam=d==='sugekammer'||d==='trykkammer';
    if(d==='kompressionsrum'||kam){ if(!m.isMeshStandardMaterial) return; o.userData.taage6=1; fortryd.push(function(){ o.userData.taage6=0; }); saet(m,'visible',false);
      var rund=!kam, u={kam:{value:new THREE.Vector3()},maal:{value:rund?new THREE.Vector3(p.radiusTop,.5,0):new THREE.Vector3(p.width/2,p.height/2,p.depth/2)},farve:{value:m.color},driv:{value:new THREE.Vector3(kam?-.35:.06,kam?.05:.10,.04)},plan:{value:new THREE.Vector4()},tat:{value:5}};
      var sm=new THREE.ShaderMaterial({vertexShader:TV,fragmentShader:TF,uniforms:u,defines:rund?{RUND:1}:{},side:THREE.BackSide}), e=taage(o,sm,{kammer:kam}), inv=new THREE.Matrix4();
      e.t.onBeforeRender=function(r,sc,c){ u.kam.value.setFromMatrixPosition(c.matrixWorld).applyMatrix4(inv.copy(o.matrixWorld).invert()); u.plan.value.set(snit.normal.x,snit.normal.y,snit.normal.z,snit.constant);
        u.tat.value=rund?5.2*Math.exp((m.opacity-.06)/.5*2.639):d==='trykkammer'?5.2+7.1*(1-(o.userData.af||0)):5.2;      /* 12,3 mod 5,2: trykgassen er 2,4 gange så tæt som sugegassen */ sm.uniformsNeedUpdate=true; }; }
    else if((d==='tilsl:SL'||d==='tilsl:DL')&&o.geometry.type==='TubeGeometry'&&p.path){ o.userData.taage6=1; fortryd.push(function(){ o.userData.taage6=0; }); var sl=d==='tilsl:SL', r=p.radius*.82;
      taage(o,new THREE.ShaderMaterial({vertexShader:RV,fragmentShader:RF,defines:{},uniforms:{farve:{value:new THREE.Color(sl?nuKomp.userData.geo.f.sug:nuKomp.userData.geo.f.tryk)},tat:{value:sl?7:16},langde:{value:p.path.getLength()},rad:{value:r},vej:{value:sl?-1:.42}}}),{g:new THREE.TubeGeometry(p.path,64,r,16,false)}); } }); }
function gasFart(){ var nu=performance.now(), dt=Math.min(.1,(nu-gasTid)/1000), koer=trykket('play'), hop=.6*Math.max(1,(+document.getElementById('fart').value||60)/60); if(dt<.004) return; gasTid=nu; oliePynt(dt,koer); if(koer) TAAGE.value+=dt*.075*Math.max(.25,(+document.getElementById('fart').value||60)/60);
  var synlig=trykket('gasBtn')&&!trykket('termoBtn'), paaPlads=lysU.value.y>.5; taager.forEach(function(e){ e.t.visible=synlig&&(!e.kammer||paaPlads); }); R.getDrawingBufferSize(gasU.skaerm.value); gasU.skala.value=gasU.skaerm.value.y*.5*cam.projectionMatrix.elements[5];
  gasU.tau.value=.25/Math.max(.25,(+document.getElementById('fart').value||60)/60);
  gasser.forEach(function(e){ var vis=true, k; for(k=e.o;k;k=k.parent) if(!k.visible) vis=false; if(!vis){ e.sov=true; return; } var P=e.g.attributes.position.array, F=e.g.attributes.fart, L=e.g.attributes.liv, f=F.array, l=L.array, p=e.foer, i, j, dx, dy, dz, d; if(e.sov){ p.set(P); e.sov=false; } var graense=e.q.hop?hop*e.q.hop/.6:hop, blod=e.q.olie?.55:.3, frem=e.q.olie?14:4;
    for(i=0,j=0;i<e.n;i++,j+=3){ dx=P[j]-p[j]; dy=P[j+1]-p[j+1]; dz=P[j+2]-p[j+2]; d=Math.sqrt(dx*dx+dy*dy+dz*dz)/dt; if(P[j+1]<-9){ l[i]=0; f[j]=f[j+1]=f[j+2]=0; continue; }
      if(d>graense){ l[i]=0; f[j]=f[j+1]=f[j+2]=0; } else if(koer){ f[j]+=(dx/dt-f[j])*blod; f[j+1]+=(dy/dt-f[j+1])*blod; f[j+2]+=(dz/dt-f[j+2])*blod; } l[i]=Math.min(1,l[i]+dt*frem); }
    p.set(P); F.needsUpdate=L.needsUpdate=true; }); }

/* ───────── 4) kontaktskygger ─────────
   Billedet tegnes til en buffer med dybde og stencil (snittets teknik er uændret). Ud fra dybden regnes, hvor lyset har svært
   ved at nå ned – i hjørner, om bolte og inde i snittet – og det mørknes blødt. */
var P=null;
function lavPost(){ var q=new THREE.Mesh(new THREE.PlaneGeometry(2,2)), sc=new THREE.Scene(), oc=new THREE.OrthographicCamera(-1,1,1,-1,0,1); q.frustumCulled=false; sc.add(q);
  function rt(o){ return new THREE.WebGLRenderTarget(4,4,Object.assign({minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false},o||{})); }
  var bil=rt({depthBuffer:true,stencilBuffer:true,samples:4}); bil.depthTexture=new THREE.DepthTexture(4,4,THREE.UnsignedInt248Type); bil.depthTexture.format=THREE.DepthStencilFormat;
  bil.texture.encoding=THREE.sRGBEncoding; bil.texture.internalFormat='RGBA8'; bil.isXRRenderTarget=true;    /* samme farvebehandling (tonemapping + sRGB) som direkte på lærredet */
  var a=rt(), b=rt(), VS='varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.0,1.0); }';
  var DYB='uniform highp sampler2D dy; uniform vec4 pr; uniform vec2 px; varying vec2 u;\nfloat zv(vec2 c){ float d=texture2D(dy,c).x*2.0-1.0; return pr.w/(d+pr.z); }\nvec3 pos(vec2 c){ float z=zv(c); return vec3((c*2.0-1.0)*z/pr.xy,-z); }\n';
  function sm(fs,un){ return new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:fs,uniforms:un,depthTest:false,depthWrite:false,toneMapped:false}); }
  var pr={value:new THREE.Vector4()}, dy={value:bil.depthTexture}, px={value:new THREE.Vector2()};
  var ao=sm(DYB+'uniform float rad;\n#define N 14\nvoid main(){ float z=zv(u); if(z>7.0){ gl_FragColor=vec4(1.0); return; } vec3 p=pos(u);\n'+
    ' vec3 l=p-pos(u-vec2(px.x,0.0)), r=pos(u+vec2(px.x,0.0))-p, n1=p-pos(u-vec2(0.0,px.y)), o=pos(u+vec2(0.0,px.y))-p;\n'+
    ' vec3 dx=abs(l.z)<abs(r.z)?l:r, dyy=abs(n1.z)<abs(o.z)?n1:o; vec3 n=normalize(cross(dx,dyy));\n'+
    ' float st=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(0.06711056,0.00583715))))*6.2831853, s=0.0, s2=0.0;\n'+
    ' float R1=min(rad*pr.y*0.5/z,0.22); vec2 as=vec2(px.y/px.x>0.0?pr.x/pr.y:1.0,1.0);\n'+
    ' for(int i=0;i<N;i++){ float k=(float(i)+0.5)/float(N), an=st+k*24.2; vec2 of=vec2(cos(an),sin(an))*as*R1*k*k; of+=sign(of)*px*0.75; vec2 q=u+of; if(q.x<0.0||q.y<0.0||q.x>1.0||q.y>1.0) continue; vec3 v=pos(q)-p; float d2=dot(v,v), w=max(0.0,1.0-d2/(rad*rad)); s+=max(0.0,(dot(v,n)-0.0012-z*0.0012)/sqrt(d2+1e-7)-0.06-0.05*z)*w; }\n'+
    ' float occ=1.0-clamp(s*3.6/float(N),0.0,0.92); occ=mix(occ,1.0,smoothstep(2.5,6.0,z)); gl_FragColor=vec4(occ,occ,occ,1.0); }',{dy:dy,pr:pr,px:px,rad:{value:0.06}});
  var sl=sm(DYB+'uniform sampler2D ao; uniform vec2 re; void main(){ float z=zv(u), s=0.0, w=0.0; for(int i=-3;i<=3;i++){ vec2 c=u+re*px*float(i); float g=exp(-float(i*i)*0.14)*max(0.0,1.0-abs(zv(c)-z)/(0.006+z*0.012)); s+=texture2D(ao,c).x*g; w+=g; } gl_FragColor=vec4(vec3(s/max(w,1e-4)),1.0); }',{dy:dy,pr:pr,px:px,ao:{value:null},re:{value:new THREE.Vector2()}});
  var slut=sm('uniform sampler2D bi; uniform sampler2D ao; uniform float til; varying vec2 u; float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }\n'+
    'void main(){ vec4 b=texture2D(bi,u); vec3 c=b.rgb; float a=mix(1.0,texture2D(ao,u).x,til*b.a); c*=mix(vec3(0.16,0.19,0.23),vec3(1.0),a);\n'+
    ' vec2 e=u-0.5; c*=1.0-dot(e,e)*0.16*til; c+=(h(gl_FragCoord.xy)-0.5)/255.0; gl_FragColor=vec4(c,1.0); }',{bi:{value:bil.texture},ao:{value:null},til:{value:1}});
  return {q:q,sc:sc,oc:oc,bil:bil,a:a,b:b,ao:ao,sl:sl,slut:slut,pr:pr,px:px,w:0,h:0}; }
var tegn=R.render, str=new THREE.Vector2(), ude=false;
function pas(m,maal){ P.q.material=m; R.setRenderTarget(maal); tegn.call(R,P.sc,P.oc); }
function medPost(){ R.getDrawingBufferSize(str); var w=str.x, h=str.y; if(w<2||h<2) return; var nyStr=P.w!==w||P.h!==h;
  if(P.w!==w||P.h!==h){ P.w=w; P.h=h; P.bil.setSize(w,h); var f=0.5; P.a.setSize(Math.ceil(w*f),Math.ceil(h*f)); P.b.setSize(Math.ceil(w*f),Math.ceil(h*f)); P.px.value.set(1/Math.ceil(w*f),1/Math.ceil(h*f)); }
  var e=cam.projectionMatrix.elements; P.pr.value.set(e[0],e[5],e[10],0);
  /* z = e14/(d+e10) med fortegn: d = (-e10*z+e14)/z*-1 … udledt af projektionsmatricen */
  P.pr.value.z=e[10]; P.pr.value.w=e[14];
  R.setRenderTarget(P.bil);
  if(nyStr&&gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE) throw new Error('billedbufferen kan ikke bruges');
  /* baggrund og tåge skrives lineært i en buffer (three r147): omregnes, så farven er den samme som direkte på lærredet */
  var bg=S.background, fc=S.fog.color, b0=bg.clone(), f0=fc.clone(); bg.convertLinearToSRGB(); fc.convertLinearToSRGB();
  try{ tegn.call(R,S,cam); } finally{ bg.copy(b0); fc.copy(f0); }
  pas(P.ao,P.a); P.sl.uniforms.ao.value=P.a.texture; P.sl.uniforms.re.value.set(1,0); pas(P.sl,P.b); P.sl.uniforms.ao.value=P.b.texture; P.sl.uniforms.re.value.set(0,1); pas(P.sl,P.a);
  P.slut.uniforms.ao.value=P.a.texture; pas(P.slut,null); }

/* ───────── 5) til/fra ───────── */
function trykket(id){ var b=document.getElementById(id); return !!b&&b.getAttribute('aria-pressed')==='true'; }
function scan(){ nuKomp.traverse(function(o){ if(o.isMesh){ if(Array.isArray(o.material)) o.material.forEach(anvendMat); else anvendMat(o.userData.orgM||o.userData.termoOrg||o.material); if(o.userData.orgM&&o.material.isMeshStandardMaterial) anvendMat(o.material); } }); gasPynt(); gasTaage(); skumPynt(); lommeOlie(); visForkl(); }
/* færre tegnekald: stencil-kopierne bruges kun, når der er et snit, og helt små dele kaster ikke skygge */
var stencilDele=[], skyggeNoegle='', skyggeTael=0;
function findStencil(){ stencilDele=[]; nuKomp.traverse(function(o){ if(o.isMesh&&o.material.colorWrite===false&&o.material.stencilWrite) stencilDele.push(o); }); }
function smaaSkygger(){ nuKomp.traverse(function(o){ if(!o.isMesh||o.isInstancedMesh||o.material.colorWrite===false) return; var g=o.geometry; if(!g.boundingSphere) g.computeBoundingSphere(); if(g.boundingSphere.radius>=0.010) return;
  if(o.userData.orgM){ if(o.userData.orgS) saet(o.userData,'orgS',false); } else if(o.castShadow) saet(o,'castShadow',false); }); }
/* skyggerne tegnes kun om, når noget har flyttet sig – og højst hvert andet billede */
function skyggeStyring(th){ var n=[th.toFixed(4),snit?snit.constant.toFixed(4)+snit.normal.z.toFixed(2):'',document.getElementById('spr').value,trykket('rontBtn'),trykket('termoBtn')].join(); skyggeTael++;
  if((n!==skyggeNoegle&&skyggeTael>=2)||skyggeTael>=8){ skyggeNoegle=n; skyggeTael=0; R.shadowMap.needsUpdate=true; } }
var prFoer=0;
function oploesning(v){ if(R.getPixelRatio()>v){ if(!prFoer) prFoer=R.getPixelRatio(); R.setPixelRatio(v); } }
R.domElement.addEventListener('webglcontextrestored',function(){ if(env){ env=studie(); if(aktiv) S.environment=env; } R.shadowMap.needsUpdate=true; });
function taend(){ aktiv=true; if(!env) env=studie(); saet(S,'environment',env);
  saet(sol,'intensity',2.0); saet(kant,'intensity',.7); saet(hemi,'intensity',.22); saet(R,'toneMappingExposure',.80); saet(sol.shadow,'bias',-0.0003); saet(sol.shadow,'normalBias',0.0025);
  skyggekort(!mobil&&R.capabilities.maxTextureSize>=8192?4096:2048,0.95);
  if(gulv.material.isMeshStandardMaterial){ var gm=gulv.material; saet(gm,'roughness',.62); saet(gm,'envMapIntensity',.38); saet(gm,'color',new THREE.Color('#dfe5ea')); }
  saet(grid.material,'opacity',.55); saet(blob.material,'opacity',.8);
  snitflader(); geometri(); rund(); scan(); smaaSkygger(); findStencil(); R.shadowMap.autoUpdate=false; R.shadowMap.needsUpdate=true; nedskaler=0; tSum=tN=0;
  if(mobil&&valg!=='fuld') oploesning(1.5); }
function sluk(doed){ aktiv=false; visForkl(); R.shadowMap.autoUpdate=true; if(prFoer){ R.setPixelRatio(prFoer); prFoer=0; } if(!doed){ var rx=trykket('rontBtn'); stencilDele.forEach(function(m){ m.visible=!rx; }); } stencilDele=[]; geometriTilbage(doed); oliesnit=null; if(foring){ foring.visible=true; foring=null; } tilbageMat(); for(var i=gemt.length-1;i>=0;i--){ var g=gemt[i]; g[0][g[1]]=g[2]; if(g[0].isMaterial) g[0].needsUpdate=true; } gemt=[]; skyggekort(2048,1.1); }
var knap=document.createElement('button'); knap.type='button'; knap.id='grafikBtn'; knap.title='Skift mellem den nye og den oprindelige grafik (kun 6CTEU-50LK)';
/* genvej: snittet lige gennem den lodrette cylinderbank, hvor stempler, bolte og plejlstænger ses skåret op */
var stBtn=document.createElement('button'); stBtn.type='button'; stBtn.id='stempelBtn'; stBtn.textContent='Se stemplerne'; stBtn.title='Topstykket løftes, og snittet går gennem ventilpladens porte: du ser stempler, ventilplade og ventiler';
/* Snittet ligger 11 mm foran akslen – midt gennem trykportene i den lodrette bank (snit 88). Længere inde skæres hele tryksiden af ventilpladen væk.
   aaben: topstykket er løftet, så ventilpladen ses fra oven. Ellers er det samlet (emnet Gassen, hvor gassen skal kunne følges gennem trykkammeret) */
function stempler(aaben){ if(!nuKomp) return; var n=document.getElementById('nulstil'), s=document.getElementById('snit'); if(trykket('rontBtn')) document.getElementById('rontBtn').click(); if(trykket('termoBtn')) document.getElementById('termoBtn').click(); n.click(); s.value=88; s.dispatchEvent(new Event('input'));
  var d=nuKomp.userData.dim, y=nuKomp.position.y+d.ay, x=(d.cxs[0]+d.cxs[1])/2, h=nuKomp.userData.spr.hoveder[1];
  if(aaben){ h.g.position.copy(h.u).multiplyScalar(0.075); if(!aktiv&&D.gas()) D.gas().pts.visible=false; }      /* «Nulstil» og «Skil delene ad» sætter det på plads igen */
  y+=aaben?0.156:0.115; D.ctl.target.set(x,y,0); if(aaben){ D.ctl.target.y-=0.004; cam.position.set(x+0.035,y+0.158,0.250); } else cam.position.set(x+0.05,y+0.045,0.40); D.ctl.update(); }
function erLoeftet(){ return +document.getElementById('spr').value===0&&nuKomp.userData.spr.hoveder[1].g.position.y>0.02; }
/* trykkanalens øverste stykke går op i topstykket: når det er løftet, vises kanalen kun under ventilpladen (det samme gælder i «Skil delene ad», se skil6.js) */
var kanalKort=false;
function kortKanal(ja){ if(ja===kanalKort) return; kanalKort=ja; var ud=nuKomp.userData, b=(ud.broData||[]).filter(function(q){ return q.bi===1; })[0]; if(!b) return; var i=0;
  if(ja||+document.getElementById('spr').value>0){ var c=new THREE.CatmullRomCurve3(b.pts,false,'centripetal'), p=new THREE.Vector3(); while(i<b.seg&&c.getPointAt(i/b.seg,p).y>ud.geo.ay+ud.geo.vpl-0.002) i++; }
  b.mesh.geometry.setDrawRange(i*14*6,Infinity); }
/* knappen løfter topstykket og lægger det på igen. Så står snittet og billedet, hvor man kom fra */
var stFra=null;
function tagNed(){ var s=document.getElementById('snit'), q=stFra; stFra=null; document.getElementById('spr').dispatchEvent(new Event('input')); if(!q) return; s.value=q.s; s.dispatchEvent(new Event('input')); cam.position.copy(q.p); D.ctl.target.copy(q.t); D.ctl.update(); }
stBtn.onclick=function(){ if(!nuKomp) return; if(erLoeftet()){ tagNed(); return; } var q={p:cam.position.clone(),t:D.ctl.target.clone(),s:(trykket('rontBtn')||trykket('termoBtn'))&&document.getElementById('snit').dataset.foer||document.getElementById('snit').value}; stempler(true); stFra=q; };
document.addEventListener('click',function(e){ var b=e.target.closest&&e.target.closest('button'); if(b&&/^(rontBtn|termoBtn|manoBtn|maalBtn|tilslBtn)$/.test(b.id)&&nuKomp&&nuKomp.userData.T.cyl===6&&erLoeftet()) tagNed(); },true);
/* forklaringen under knapperne */
var synSidst='';
function synTip(){ var l=!!nuKomp&&nuKomp.userData.T.cyl===6&&erLoeftet(), r=!!nuKomp&&nuKomp.userData.T.cyl===6&&trykket('rontBtn'), n=l+'|'+r, e=document.getElementById('synTip'); if(n===synSidst||!e) return; synSidst=n; stBtn.setAttribute('aria-pressed',String(l));
  e.textContent=l?'Topstykket er løftet, så du kan se ventilpladen ovenfra. Når det ene stempel suger, presser det andet. Tryk igen for at samle maskinen.':r?'Alt det ydre er gennemsigtigt. Rødt er trykgas, blåt er sugegas, og gult er olie.':''; e.hidden=!e.textContent; }
['rontBtn','termoBtn'].forEach(function(id){ document.getElementById(id).addEventListener('click',function(){ if(nuKomp&&nuKomp.userData.T.cyl===6&&erLoeftet()) document.getElementById('spr').dispatchEvent(new Event('input')); }); });      /* røntgen og varmekamera viser maskinen samlet */
function visKnap(){ stBtn.hidden=!nuKomp||nuKomp.userData.T.cyl!==6; knap.hidden=!nuKomp||nuKomp.userData.T.cyl!==6; knap.textContent=oensket?'Ny grafik':'Oprindelig grafik'; knap.setAttribute('aria-pressed',String(oensket)); }
knap.onclick=function(){ oensket=!oensket; visKnap(); };
(function(){ var n=document.getElementById('nulstil'); if(n&&n.parentNode) { n.parentNode.insertBefore(stBtn,n); n.parentNode.insertBefore(knap,n); } })();

var tael=0, tSidst=0, tSum=0, tN=0, thF=null, fejl=false;
function ramme(){ var k=D.komp(), er=!!k&&!!k.userData.T&&k.userData.T.cyl===6, termo=trykket('termoBtn');
  if(k!==nuKomp){ if(aktiv) sluk(true); nuKomp=k; kanalKort=false; visKnap(); }
  /* skift kun uden for varmekamera, som selv bytter materialer og gulv */
  synTip();
  if(!termo){ if(er&&oensket&&!aktiv) taend(); else if(aktiv&&(!er||!oensket)) sluk(); }
  if(!aktiv) return false;
  if(++tael%45===0){ if(!termo) scan(); findStencil(); }
  var skaaret=D.snitLaag.visible; for(var i=0;i<stencilDele.length;i++) stencilDele[i].visible=skaaret;
  var vis=!termo&&!trykket('rontBtn'); ekstra.forEach(function(m){ m.visible=vis; }); if(vis&&oliesnit) oliesnit();
  if(snit){ gasPlan.normal.copy(snit.normal); gasPlan.constant=snit.constant+0.008; gasU.snitV.value.set(snit.normal.x,snit.normal.y,snit.normal.z,snit.constant); }
  var loeftet=erLoeftet(); gasLoft.constant=loeftet?k.position.y+k.userData.geo.ay+k.userData.geo.vpl+0.003:9; gasU.loft.value=gasLoft.constant; kortKanal(loeftet);
  var hj=+document.getElementById('spr').value===0&&k.userData.spr.hoveder.every(function(h){ return h.g.visible&&h.g.position.lengthSq()<1e-6; })?1:0; lysU.value.y+=(hj-lysU.value.y)*0.2;
  if(foring) foring.visible=!(snit.constant<4&&snit.normal.z<-0.999);   /* de gennemsigtige foringer ligner spøgelsesskiver, når de er skåret over */
  gasFart();
  var th=D.theta(); if(thF!==null) tid.value+=Math.max(-0.5,Math.min(0.5,th-thF))*0.35; thF=th; skyggeStyring(th);
  /* langsom maskine (under ca. 30 billeder i sekundet): 1) opløsning 1,5  2) kontaktskygger fra  3) opløsning 1,25 */
  if(valg!=='fuld'&&!document.hidden){ var t=performance.now(), dt=t-tSidst; tSidst=t; if(dt<1000){ tSum+=dt; tN++; } else { tSum=tN=0; }
    if(tN>=60){ var g=tSum/tN; tSum=tN=0; if(g>34&&nedskaler<3){ nedskaler++; if(nedskaler===1&&R.getPixelRatio()<=1.5) nedskaler=2; if(nedskaler===1) oploesning(1.5); if(nedskaler===3) oploesning(1.25); } } }
  return GL2&&!fejl&&!termo&&nedskaler<2; }
R.render=function(sc,c){ if(sc!==S||c!==cam||ude) return tegn.call(R,sc,c);
  ude=true; try{ if(ramme()){ try{ if(!P) P=lavPost(); medPost(); }catch(e){ fejl=true; R.setRenderTarget(null); console.warn('Kontaktskygger slået fra:',e); tegn.call(R,S,cam); } } else tegn.call(R,S,cam); } finally{ ude=false; } };
D.grafik={gas:gasFart,stempler:stempler,loeftet:function(){ return !!nuKomp&&erLoeftet(); },lys:lysU,status:function(){ return {aktiv:aktiv,post:!!P&&!fejl&&nedskaler<2,nedskaler:nedskaler,materialer:behandlet.length}; }};
})();
