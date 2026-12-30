/* ── 6CTEU-50LK: gas i topstykkernes kamre ──
   Sugegassen kommer ind i den ene ende af sugekammeret og løber hen til den sugeport, der er åben. Trykgassen kommer op gennem trykportene og løber til udløbet i den anden ende.
   Er banken koblet fra, er trykket i trykkammeret kun sugetrykket: gassen er blå og løber tilbage gennem CRII-ventilen (KT-101-3). Gassens veje i kamrene er skønnet */
var gk6=[], GK6=[0.0715,0.0140,0.0160], gkP=new THREE.Vector4();
function gk6Byg(){ gk6=[]; if(!komp||komp.userData.T.cyl!==6) return; var h=komp.userData.geo.hulD;
  komp.userData.spr.hoveder.forEach(function(H,bi){ var cyl=anim.pistons.filter(function(p){ return p.bank===bi; }), fl=FL6[bi];
    H.g.children.slice().forEach(function(k){ var tryk=k.userData.del==='trykkammer'; if(!tryk&&k.userData.del!=='sugekammer') return; var n=tryk?58:36, g=new THREE.BufferGeometry(), i, q=[];
      g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3)); g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(n*3),3));
      var pt=new THREE.Points(g,new THREE.PointsMaterial({size:0.0062,map:molTx,vertexColors:true,transparent:true,alphaTest:0.5})); pt.frustumCulled=false; pt.raycast=function(){}; pt.userData.gas6={b:0.0036,l:0.013,d:0.016,s:.10}; k.add(pt);
      for(i=0;i<n;i++) q.push({t:Math.random(),c:i%2,s:Math.floor(Math.random()*3)-1,a:Math.random()*2-1,b:Math.random()*2-1,d:Math.random()*2-1,f:.75+Math.random()*.5,ph:Math.random()*6.28});
      gk6.push({klods:!tryk&&!!(anim.crii&&anim.crii[bi]),pt:pt,g:g,k:k,q:q,n:n,bi:bi,tryk:tryk,fl:fl,af:0,cyl:cyl,px:cyl.map(function(p){ return p.cx-k.position.x; }),z:tryk?(-0.2*h+0.022)*fl:(0.275*h-0.022)*fl,h:h}); }); }); }
function gk6Frame(dt){ if(!gk6.length) return; var f=komp.userData.geo.f, cS=gk6.cS||(gk6.cS=new THREE.Color(f.sug)), cT=gk6.cT||(gk6.cT=new THREE.Color(f.tryk)), c=gk6.c||(gk6.c=new THREE.Color()), ff=fartFaktor(), helt=+document.getElementById('spr').value===0, tid=performance.now()/1000;
  gk6.forEach(function(K){ var L=K.k.parent; K.pt.visible=visGas&&helt&&!pakke.aktiv&&!ol6.paa&&L.position.lengthSq()<1e-8; if(!K.pt.visible||!K.k.visible||!L.visible) return;
    var A=K.g.attributes.position, C=K.g.attributes.color, af=!!(anim.bankAf&&anim.bankAf[K.bi]), HX=GK6[0], HY=GK6[1], HZ=GK6[2], sn=null, w=spiller?dt*ff:0; K.af+=((af?1:0)-K.af)*Math.min(1,dt*3); c.copy(K.tryk?cT:cS); if(K.tryk) c.lerp(cS,K.af); K.k.material.color.copy(c); K.k.userData.af=K.af;
    sn=gkP; var r=K.k.rotation.x, co=Math.cos(r), si=Math.sin(r), N=clip.normal, p=K.k.position; sn.set(N.x,N.y*co+N.z*si,-N.y*si+N.z*co,clip.constant+N.x*(p.x+komp.position.x)+N.y*(p.y+komp.position.y)+N.z*(p.z+komp.position.z));
    K.q.forEach(function(q,i){ var p=K.cyl[q.c], x, y, z, k, e, aab;
      if(K.tryk){ aab=p.tA; q.t+=w*q.f*(q.t<.3?1.5:.30+(K.cyl[0].tA||K.cyl[1].tA?.35:0)); if(q.t>=1){ if(aab||K.cyl[1-q.c].tA){ if(!aab) q.c=1-q.c; q.t=0; q.s=Math.floor(Math.random()*3)-1; } else { q.t=1; A.setXYZ(i,0,-50,0); return; } }
        k=Math.min(1,q.t/.3); e=q.t<=.3?0:(q.t-.3)/.7; e=e*e*(3-2*e); var ux=af?0:-HX, uy=af?HY:q.b*HY*.6, uz=af?HZ*.8*K.fl:q.d*HZ*.5;
        x=K.px[q.c]+q.s*.35*K.h+q.a*(.0016+.012*k); y=-HY-.003+k*(HY+.003+q.b*HY*.85); z=K.z+q.d*(.0012+.009*k); x+=(ux-x)*e; y+=(uy-y)*e; z+=(uz-z)*e; }
      else { aab=p.sA; if(q.t<.72) q.t+=w*q.f*(.22+(K.cyl[0].sA||K.cyl[1].sA?.30:0)); else if(aab) q.t+=w*q.f*1.5; else if(K.cyl[1-q.c].sA){ q.c=1-q.c; q.t=.45; } if(q.t>=1){ q.t=0; q.c=Math.random()<.5?0:1; q.s=Math.random()<.5?-1:1; }
        k=Math.min(1,q.t/.72); e=q.t<=.72?0:(q.t-.72)/.28; var s=q.s||1; x=HX*.93+(K.px[q.c]+s*.15*K.h-HX*.93)*k+q.a*.012*(1-e); y=q.b*HY*.75*(1-e)-(HY+.004)*e; z=q.d*HZ*.8*(1-k)+(K.z+q.d*.009*(1-e)+q.d*.002*e)*k; }
      var u=.0016*(1-(K.tryk?1-k:e)); x+=Math.sin(tid*1.7+q.ph)*u; y+=Math.sin(tid*1.3+q.ph*2.1)*u; z+=Math.cos(tid*1.5+q.ph*1.4)*u;
      x=Math.max(-HX,Math.min(HX,x)); z=Math.max(-HZ,Math.min(HZ,z)); y=Math.min(HY,y); if(K.klods) y=Math.min(y,-.003+(HY+.003)*Math.max(0,Math.min(1,(Math.abs(x)-.0185)/.0095)));
      A.setXYZ(i,x,sn.x*x+sn.y*y+sn.z*z+sn.w<0?-50:y,z); C.setXYZ(i,c.r,c.g,c.b); });
    A.needsUpdate=C.needsUpdate=true; }); }
