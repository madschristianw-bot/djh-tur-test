/* ── 6CTEU-50LK: oliestrømmen gennem sien, sugekanalen og akslen ──
   Prikkerne her tegnes kun med den nye grafik (kompressor-grafik.js), hvor de bliver til små, blanke strømme af olie.
   Er der for lidt olie, suger pumpen gas med op (servicemanualen: lavt olietryk). Bobler og skum tegnes af kompressor-grafik.js ud fra komp.userData.olie6 */
var os6=null;
function os6Byg(x0,ay){ os6=null; if(!olie||!olie.pumpe) return; var g=olie.g, a6=komp.userData.aks6, geo=komp.userData.geo, S=[], i;
  function pt(n,par,q){ var G=new THREE.BufferGeometry(), A=new Float32Array(n*3); for(var k=0;k<n;k++) A[k*3+1]=-50; G.setAttribute('position',new THREE.BufferAttribute(A,3)); var p=new THREE.Points(G,new THREE.PointsMaterial({color:'#E8A21C',size:0.005,map:gasSprite,transparent:true,depthWrite:false})); p.frustumCulled=false; p.raycast=function(){}; p.visible=false; p.renderOrder=5; p.userData.gas6=q; par.add(p); return p; }
  [[a6.xf,0,a6.rP],[olie.cxs[0],0,geo.rc+geo.Re],[olie.cxs[1],Math.PI,geo.rc+geo.Re],[a6.xm1,0,a6.rJ],[a6.xm2,0,a6.rJ]].forEach(function(k){ S.push({x:k[0],c:Math.cos(k[1]),s:Math.sin(k[1]),r:k[2]}); });
  os6={x0:x0,ay:ay,S:S,t:0,ind:pt(30,g,{olie:1,b:0.0036,l:0.012,hop:1}),sug:pt(44,g,{olie:1,b:0.0030,l:0.013,hop:1}),bor:pt(70,anim.krum,{olie:1,b:0.0026,l:0.013,hop:1}),luft:pt(30,g,{boble:1,b:0.0052,hop:1}),vej:sugevej6(x0,ay).getSpacedPoints(80),q:[],r:[]};
  for(i=0;i<70;i++){ var k=S[i%5]; os6.q.push({k:i%5,s:Math.random()*(k.x-x0+k.r),a:Math.random()*6.28,d:Math.random()}); }
  for(i=0;i<90;i++) os6.r.push(Math.random());
  olie.spr.userData.gas6={olie:1,b:0.0050,l:0.0095,hop:3}; olie.med.userData.gas6={olie:1,b:0.0040,l:0.0075,hop:1}; olie.dis.userData.gas6={kundis:1,d:0.030,s:.10}; ol6.pumpe.pt.userData.gas6={olie:1,b:0.0034,l:0.0070,hop:1};
  komp.userData.olie6={xa:x0+0.0358,xb:olie.xc+olie.lang/2,yb:olie.yb,top:0,hz:0.05,skum:0,dryp:[],film:ol6.film.material}; }
function os6Dryp(x,z){ var L=komp.userData.olie6; if(L&&L.dryp.length<4) L.dryp.push([x,z]); }
function os6Frame(dt,flow,ff,koer,andel){ var O=os6, L=komp.userData.olie6; if(!O||!L) return; L.top=olie.yb+olie.h0*Math.max(0.05,olieNiveau); L.hz=olie.sump.userData.halv?olie.sump.userData.halv[1]:0.05; L.skum=olieSkum; L.koer=koer; L.flow=flow;
  var ny=O.sug.material.isShaderMaterial, F=L.film; if(F){ O.fv=(O.fv||0)+((flow>0.02||(!koer&&!olieStop&&!olieFejl)?.35+.65*Math.min(1,flow+.35):0)-(O.fv||0))*Math.min(1,dt*3); F.color.set('#8a4f0a'); if(ny) F.color.multiplyScalar(.12+.88*O.fv); F.emissive.set('#a8660c'); F.emissiveIntensity=ny?.75*O.fv:0; }   /* pumpens lomme er fuld af olie, så længe der er olie at suge */
  var vis=ny&&(ol6.paa||rontgen)&&!pakke.aktiv, fl=vis&&flow>0.02, x0=O.x0, ys=O.ay-0.1080, i, u, e, A, gas=vis&&koer&&olieFejl&&andel<.9; O.ind.visible=O.sug.visible=O.bor.visible=fl; O.luft.visible=gas; if(!vis) return;
  var zf=clip.normal.z<-0.99&&clip.constant<0.04?clip.constant+0.0012:0, W=O.vej, v=dt*flow*ff;
  function vej(A,i,u,a,b){ var s=u*(W.length-1), k=Math.min(W.length-2,Math.floor(s)), r=s-k, p=W[k], q=W[k+1], dx=q.x-p.x, dy=q.y-p.y, l=Math.hypot(dx,dy)||1; A[i*3]=p.x+dx*r-dy/l*a; A[i*3+1]=p.y+dy*r+dx/l*a; A[i*3+2]=b; }
  if(fl){ O.t+=v;
    /* hen til sien: gennem olien i bunden og ind gennem nettet, hurtigst tæt på */
    A=O.ind.geometry.attributes.position.array; for(i=0;i<30;i++){ u=(O.r[i]+O.t*(.35+.2*O.r[i+30]))%1; e=u*u; var oven=i%3===0, sx=oven?x0+0.058+0.032*O.r[i+60]:x0+0.105+0.075*O.r[i+60], sy=oven?ys+0.032:ys-0.012+0.036*O.r[i+30], tx=oven?sx:x0+0.088, ty=oven?ys+0.010:ys+(O.r[i+30]-.5)*0.016;
      sy=Math.min(sy,L.top-0.004); if(ty>L.top-0.002){ A[i*3+1]=-50; continue; } A[i*3]=sx+(tx-sx)*e; A[i*3+1]=sy+(ty-sy)*e; A[i*3+2]=zf; }
    O.ind.geometry.attributes.position.needsUpdate=true;
    A=O.sug.geometry.attributes.position.array; for(i=0;i<44;i++) vej(A,i,(i/44+O.t*.9)%1,(O.r[i]-.5)*0.0058,(O.r[i+44]-.5)*0.0050); O.sug.geometry.attributes.position.needsUpdate=true;
    /* gennem akslen og ud gennem tværboringerne til lejer og plejlstænger. Prikkerne sidder på akslen og drejer med */
    A=O.bor.geometry.attributes.position.array; O.q.forEach(function(q,i){ var k=O.S[q.k], lx=k.x-x0-0.004, a=Math.cos(q.a)*0.0018*Math.sqrt(q.d), b=Math.sin(q.a)*0.0018*Math.sqrt(q.d); q.s+=v*.115*(.85+.3*q.d); if(q.s>lx+k.r) q.s=0;
      if(q.s<lx){ A[i*3]=x0+0.004+q.s; A[i*3+1]=a; A[i*3+2]=b; } else { u=q.s-lx; A[i*3]=k.x+a*.7; A[i*3+1]=k.c*u-k.s*b*.7; A[i*3+2]=k.s*u+k.c*b*.7; } }); O.bor.geometry.attributes.position.needsUpdate=true; }
  if(gas){ O.t+=dt*ff*.6; A=O.luft.geometry.attributes.position.array; var n=Math.round(30*(1-andel)); for(i=0;i<30;i++){ if(i>=n){ A[i*3+1]=-50; continue; } vej(A,i,(i/n+O.t*.8)%1,(O.r[i]-.5)*0.0050,(O.r[i+30]-.5)*0.0030); } O.luft.geometry.attributes.position.needsUpdate=true; } }
