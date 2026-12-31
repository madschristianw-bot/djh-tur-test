/* ── «Skil delene ad» på 6CTEU-50LK ──
   Krumtaphus og motorhus er ét støbegods, og akslen er ét stykke. Maskinen deles derfor kun dér, hvor den har samlinger: topstykker, ventilplader, klemkasse, pumpens dæksel og motordækslet.
   Rotoren trækkes ud af statoren og af akslen. Rækkefølgen er som på Bitzers sprængtegning af de 4- og 6-cylindrede ECOLINE (KE-151-1, side 4: hus pos. 1, aksel 6, motordæksel 61, rotor 172).
   Tegningen er for søstermodellerne 4JE–6FE. Målene for 6CTEU (KP-130-11) viser heller ingen samling mellem krumtaphus og motor */
var SKIL6={ende:0.375,rotor:0.290,pumpe:0.110,klem:0.240}, skil6={e:0,k:null};
function skil6Hul(){ return komp.userData.aks6.rJ*0.92-0.0003; }
/* rotoren med hul til akslen (før var den en massiv cylinder) */
function rotor6(Rr,Ls,ri){ var h=Ls/2; return new THREE.LatheGeometry([[ri,-h],[Rr,-h],[Rr,-h],[Rr,h],[Rr,h],[ri,h],[ri,h],[ri,-h]].map(function(q){ return new THREE.Vector2(q[0],q[1]); }),96).rotateZ(-Math.PI/2); }
/* støbekanten ses kun ved motordækslet: huset er ikke delt */
function kant6(g){ var P=g.attributes.position, I=g.index?g.index.array:null, n=I?I.length:P.count, ud=[], i, j; function nr(k){ return I?I[k]:k; } for(i=0;i<n;i+=3) if(P.getX(nr(i))>0.2) for(j=0;j<3;j++) ud.push(nr(i+j)); var h=g.clone(); h.setIndex(ud); return h; }
function cirkel6(x,z,r){ var p=new THREE.Path(); p.absarc(x,-z,r,0,Math.PI*2,true); return p; }
function skiver6(L){ return new THREE.ShapeGeometry(L.map(function(q){ var s=new THREE.Shape(); s.absarc(q[0],-q[1],q[2],0,Math.PI*2,false); return s; }),22).rotateX(-Math.PI/2); }
/* blokkens pakflade i bankens egne akser (som BOLT6): planslebet, med huller til boringer, skruer, sugegas og trykgas */
function pakflade6(dx,r){ var s=omr6(-0.0016); [-1,1].forEach(function(q){ s.holes.push(cirkel6(q*dx/2,0,r)); }); var G=new THREE.ShapeGeometry(s,40).rotateX(-Math.PI/2), P=G.attributes.position, U=G.attributes.uv, j; for(j=0;j<P.count;j++) U.setXY(j,(P.getX(j)+0.1)/0.2,(P.getZ(j)+0.08)/0.16); return G; }
function pakhuller6(fl){ return skiver6(BOLT6.map(function(q){ return [q[0],q[1],0.0050]; }).concat([[-0.0705*fl,-0.0330,0.0068],[0.0690*fl,0.0325,0.0073]])); }
function skil6Tip(vis){ var t=document.getElementById('sprTip'); if(t) t.hidden=!vis; }
function skil6Byg(){ skil6={e:0,k:null}; skil6Tip(false); skil6Termo(typeof termo!=='undefined'&&termo&&termo.paa); if(komp.userData.T.cyl!==6) return; var ud=komp.userData, K=skil6.k={flader:[],krop:new THREE.Group(),kanal:[]}, ST=mat('#c6cdd3',{m:.75,r:.34,klip:1}), MO=mat('#15191d',{r:.85,klip:1}), g=ud.geo;
  /* rotoren samles i en gruppe for sig, så akseltappen bliver siddende på krumtapakslen */
  anim.rotor.children.slice().forEach(function(o){ if(o.userData.del!=='aksel') K.krop.add(o); }); anim.rotor.add(K.krop);
  ud.spr.hoveder.forEach(function(H,bi){ var r=new THREE.Group(), a=ud.dim.banker[bi]*Math.PI/180, fl=FL6[bi]; r.position.set((ud.dim.cxs[0]+ud.dim.cxs[1])/2+XO6[bi],g.ay,0).addScaledVector(H.u,g.vpl); r.rotation.set(a,fl<0?Math.PI:0,0); r.visible=false; komp.add(r);
    [[pakflade6(ud.dim.dx,hulR6(ud.dim.hulD)),ST,-0.0013],[pakhuller6(fl),MO,-0.00122]].forEach(function(q){ var m=new THREE.Mesh(q[0],q[1]); m.position.y=q[2]; m.receiveShadow=true; m.userData.del='cylinderblok'; r.add(m); parts.push(m); }); K.flader.push(r); });
  /* hvor langt trykkanalerne når op i topstykket: det stykke vises ikke, når topstykket er løftet */
  (ud.broData||[]).forEach(function(b){ var c=new THREE.CatmullRomCurve3(b.pts,false,'centripetal'), p=new THREE.Vector3(), i=0, u=ud.spr.hoveder[b.bi].u; while(i<b.seg&&c.getPointAt(i/b.seg,p).y*u.y+p.z*u.z-g.ay*u.y>g.vpl-0.0020) i++; K.kanal.push({m:b.mesh,i:i}); }); skil6NavneByg(); }
function skil6Saet(e){ var s=komp.userData.spr, K=skil6.k, fra=e>=0.02; skil6.e=e; skil6Tip(e>0.001); s.motor.position.set(0,0,0); s.ende.position.set(e*SKIL6.ende,0,0); s.klem.position.set(0,e*SKIL6.klem,0); if(ol6.laag&&!ol6.paa) ol6.laag.position.set(-e*SKIL6.pumpe,0,0); if(!K) return;
  K.krop.position.x=e*SKIL6.rotor; K.flader.forEach(function(r){ r.visible=e>0.001; }); K.kanal.forEach(function(k){ k.m.geometry.setDrawRange(e>0.001?k.i*14*6:0,Infinity); });
  /* gassen og olien følger ikke de adskilte dele */
  anim.pistons.forEach(function(p){ p.gas.visible=!fra; }); if(pakke.aktiv) return; if(gas&&gas.vols) gas.vols.forEach(function(v){ v.m.visible=visGas&&!fra; }); if(cylGas) cylGas.pts.visible=visGas&&!fra; }
/* «Se fejlen» ved utæt trykventil: klemkassen er skjult, så man kan se ind til ventilpladen. Den kommer igen sammen med topstykkerne */
function skil6Klem(skjul){ var k=komp.userData.spr.klem; if(skjul){ k.visible=false; k.userData.vaek6=true; } else if(k.userData.vaek6){ k.visible=true; k.userData.vaek6=false; } }
/* rotoren står stille, når den er trukket af akslen */
function skil6Frame(){ var K=skil6.k; if(!K) return; var ude=skil6.e>0.001; K.krop.rotation.x=ude?-anim.rotor.rotation.x:0; if(ude) anim.rotor.userData.skr=0; if(skil6.e>=0.02){ if(olie&&olie.med) olie.med.visible=false; if(ol6.pumpe&&!ol6.paa) ol6.pumpe.pt.visible=false; } }
/* billedet følger med ud, når delene trækkes fra hinanden, og ind igen */
function skil6Kamera(a,b){ if(a===b) return; var f=(1+0.28*b)/(1+0.28*a), r=cam.position.clone().sub(ctl.target).multiplyScalar(f); ctl.target.x+=(b-a)*0.16; ctl.target.y+=(b-a)*0.03; cam.position.copy(ctl.target).add(r); ctl.update(); }
/* mål, manometersæt og varmekamera hører til den samlede maskine, så den samles, når man vælger dem. Trækkes delene fra hinanden bagefter, slås de fra igen */
function skil6Samlet(){ if(!(skil6.e>0)) return; var s=document.getElementById('spr'); s.value=0; s.dispatchEvent(new Event('input')); }
function skil6Skil(foer){ if(foer>0||!(skil6.e>0)) return; if(visMaal) document.getElementById('maalBtn').click(); if(mano&&mano.paa) document.getElementById('manoBtn').click(); }
/* varmekameraet ser kun ydersiden af maskinen: snit og adskillelse er slået fra imens */
function skil6Termo(paa){ paa=!!paa&&!!komp&&komp.userData.T.cyl===6; if(paa) skil6Samlet(); ['snit','spr'].forEach(function(i){ document.getElementById(i).disabled=paa; });
  var n=document.getElementById('termoYder'); if(!n&&paa){ n=document.createElement('div'); n.id='termoYder'; n.className='pkt'; n.textContent='Kameraet ser kun ydersiden. Derfor kan du ikke skære i maskinen imens.'; document.getElementById('termoLeg').appendChild(n); } if(n) n.hidden=!paa; }
/* navnene på delene. Hvert navn har et punkt på sin del og følger den. De to sidste tal: 1 = kun når delene er skilt ad, −1 = kun når maskinen er samlet, og −1/1 = skiltet sidder altid over/under punktet */
function skil6NavneByg(){ var ud=komp.userData, d=ud.dim, g=ud.geo, m=ud.motor, s=ud.spr, H=s.hoveder[1], x=(d.cxs[0]+d.cxs[1])/2+XO6[1], P=anim.pistons.filter(function(p){ return p.bank===1; }), a=g.ay;
  if(!document.getElementById('navn6st')){ var st=document.createElement('style'); st.id='navn6st'; st.textContent='.navn6{position:absolute;pointer-events:none;font-size:12.5px;line-height:1.3;white-space:nowrap}.navn6 span{position:absolute;transform:translate(-50%,-50%);z-index:2;background:#14202B;color:#fff;padding:3px 8px;border-radius:4px}.navn6.lille{font-size:11px}.navn6.lille span{padding:1px 5px}.navn6 u{position:absolute;left:0;top:0;z-index:1;height:2px;margin-top:-1px;background:#14202B;box-shadow:0 0 0 1px #fffc;transform-origin:0 50%}.navn6 u::after{content:"";position:absolute;right:-4px;top:-3px;width:8px;height:8px;border-radius:50%;background:#14202B;box-shadow:0 0 0 1.5px #fff}.navn6.nr6 span{background:#c9a43a;color:#14202B;font-weight:700;border-radius:11px;padding:2px 7px}.navn6.nr6.lille span{padding:0 5px}.navn6.bag{opacity:.6}'; document.head.appendChild(st);
    /* navne og numre på samme tid bliver for tæt: det ene slukker det andet */
    [['navnBtn','tilslBtn'],['tilslBtn','navnBtn']].forEach(function(q){ var a=document.getElementById(q[0]), b=document.getElementById(q[1]); a.addEventListener('click',function(){ if(komp.userData.T.cyl===6&&a.getAttribute('aria-pressed')==='true'&&b.getAttribute('aria-pressed')==='true') b.click(); }); }); }
  labels.forEach(function(l){ l.el.remove(); });
  labels=[['Topstykke',H.g,x-0.030,a+g.vpl+0.045,0.056],['Ventilplade',H.vg,x+0.074,a+g.vpl+0.007,0.050],['Stempel',komp,P[0].cx,a+g.lr,0.020],['Plejlstang',komp,P[1].cx,a+g.lr*0.55,0.010],['Oliesump',komp,x-0.050,a-0.105,0.080],
   ['Elmotor',s.motor,m.mx,a+0.060,m.Rs*0.75,-1],['Stator',s.motor,0.278,a+m.Rs*0.80,0,1,-1],['Rotor',skil6.k.krop,m.mx+0.020,-m.Rr*0.35,m.Rr*0.85,1,1],['Motordæksel',s.ende,0.300,a+0.128,0.030,1,-1],['Oliepumpe',komp,d.x0,a+0.012,0.020,1],
   ['Sugestuds SL',s.ende,ud.slP.x,ud.slP.y+0.020,ud.slP.z],['Trykstuds DL',komp,ud.dlP.x,ud.dlP.y,ud.dlP.z],['Klemkasse',s.klem,0.100,a+0.225,0.148]].map(function(q){ var o=new THREE.Object3D(), e=document.createElement('div'); o.position.set(q[2],q[3],q[4]); q[1].add(o); e.className='navn6'; e.innerHTML='<u></u><span>'+q[0]+'</span>'; e.hidden=!visNavne; host.appendChild(e); return {el:e,o:o,fra:q[5]||0,op:q[6]||0}; }); }
var skV=new THREE.Vector3(), skN=new THREE.Vector3();
/* tilslutningernes numre placeres sammen med navnene. Stregen går hen til selve studsen, og numre på den side, der vender væk, er dæmpede */
function skil6Numre(){ if(!tilsl) return []; if(!tilsl.n6){ tilsl.n6=true; tilsl.lbl.forEach(function(l){ var nr=l.el.textContent; l.el.className='navn6 nr6'; l.el.innerHTML='<u></u><span>'+nr+'</span>'; l.p=new THREE.Object3D(); if(!TIL6[nr]){ l.p.position.copy(l.o.position); l.p.position.y-=0.020; l.o.parent.add(l.p); return; } var q=til6(nr,komp.userData.geo.ay); l.p.position.copy(q[0]); l.o.parent.add(l.p); l.n=q[1]; }); } return tilsl.lbl; }
function skil6Navne(){ var r=cv.getBoundingClientRect(), lille=r.width<560, L=[], mx=0, my=0, i, j, k; labels.concat(skil6Numre()).forEach(function(l){ var fra=skil6.e>=0.02, vis=!l.el.hidden&&(!l.fra||(l.fra>0)===fra); if(vis){ (l.p||l.o).getWorldPosition(skV); if(l.n) l.el.classList.toggle('bag',skN.copy(l.n).transformDirection(l.p.parent.matrixWorld).dot(cam.position.clone().sub(skV))<0); skV.project(cam); vis=skV.z<1&&Math.abs(skV.x)<1.1&&Math.abs(skV.y)<1.1; } l.el.style.display=vis?'':'none'; if(!vis) return;
    if(l.r!==r.width){ l.r=r.width; l.el.classList.toggle('lille',lille); l.b=l.el.lastChild.offsetWidth; l.h=l.el.lastChild.offsetHeight; } l.tx=(skV.x+1)/2*r.width; l.ty=(1-skV.y)/2*r.height; mx+=l.tx; my+=l.ty; L.push(l); });
  /* skiltene flyttes ud fra midten og skubbes op og ned, så de ikke dækker hinanden */
  function ind(v,b,max){ return Math.max(b/2+4,Math.min(max-b/2-4,v)); } mx/=L.length||1; my/=L.length||1; L.forEach(function(l){ l.x=ind(l.tx+(l.tx-mx)*(lille?.45:.30),l.b,r.width); l.y=l.ty+(l.op||(l.ty<my?-1:1))*(lille?22:32); }); L.sort(function(a,b){ return a.y-b.y; });
  for(k=0;k<30;k++){ for(i=0;i<L.length;i++) for(j=i+1;j<L.length;j++){ var a=L[i], b=L[j], v=(a.h+b.h)/2+(lille?3:5)-(b.y-a.y); if(Math.abs(a.x-b.x)<(a.b+b.b)/2+5&&v>0){ a.y-=v/2; b.y+=v/2; } } L.forEach(function(l){ l.y=ind(l.y,l.h,r.height); }); }
  L.forEach(function(l){ var dx=l.tx-l.x, dy=l.ty-l.y, u=l.el.firstChild.style; l.el.style.left=l.x+'px'; l.el.style.top=l.y+'px'; u.width=Math.hypot(dx,dy)+'px'; u.transform='rotate('+Math.atan2(dy,dx)+'rad)'; }); }
