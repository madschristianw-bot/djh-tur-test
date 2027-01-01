/* ── værktøjerne på 6CTEU-50LK: varmekamera, manometersæt og mål ──
   Varmekamera, manometersæt og mål vises ét ad gangen. Manometersættet hænger i en krog over sugerøret, og slangerne går uden om maskinen.
   Målene er fra BITZER KP-130-11 side 14: 752 × 438 × 414 mm uden ventiler og rør, fodhuller 450 × 280 mm */
var vk6={kam:null,kig:null,ekstra:null,snit:0};
function vk6Seks(){ return !!komp&&komp.userData.T.cyl===6; }
/* forklaringen under knapperne */
function vk6Tip(){ var e=document.getElementById('vkTip'); if(!e) return; var t=!vk6Seks()?'':termo&&termo.paa?'Peg eller tryk på en del, så måler du den. Kameraet ser kun ydersiden, så du kan ikke skære i maskinen imens.'
    :mano&&mano.paa?'Manometrene viser overtryk, bar(g). Læg 1 til, så har du bar(a). Begge haner er lukkede, når du kun måler.'
    :visMaal?'Målene gælder kompressoren uden ventiler og rør (Bitzer KP-130-11). Den vejer '+komp.userData.T.kg+' kg.':ly6Tip(); if(e.textContent!==t) e.textContent=t; e.hidden=!t; if(termo&&termo.paa&&vk6Seks()&&document.getElementById('termoKors').hidden) document.getElementById('termoLeg').classList.toggle('pk',!e.getClientRects().length); }   /* teksten i boksen er kun nødvendig, når panelets ikke kan ses */
/* ét værktøj ad gangen */
function vk6Kun(k){ if(!vk6Seks()) return; if(k==='termo'&&!rontgen) vk6Husk(); if(k!=='mano'&&mano&&mano.paa) manoAf(); if(k!=='termo'&&termo&&termo.paa){ termoAf(); vk6Snit(); } if(k!=='maal'&&visMaal) document.getElementById('maalBtn').click(); }
/* varmekameraet lukker snittet. Det åbnes igen, når man selv slår kameraet fra */
/* snittet fra før: også «Se stemplerne» bruger det (kompressor-grafik.js) */
function vk6Husk(){ var e=document.getElementById('snit'); vk6.snit=+e.value; e.dataset.foer=e.value; }
function vk6Snit(){ var e=document.getElementById('snit'); if(vk6Seks()&&vk6.snit>0&&+e.value===0){ e.value=vk6.snit; saetSnit(); } vk6.snit=0; }

/* ── manometersættet ── */
function vk6ManoByg(){ var g=new THREE.Group(), st=mat('#c8d0d6',{m:.85,r:.25}), me=mat('#c9a43a',{m:.75,r:.3}), R=0.0320, z=-0.0185, y=0.1350, pk=[V(0,-0.008,z),V(0,0.050,z),V(0,y-0.012,z)], i, a;
  /* krogen går op bag manometrene og rundt om det isolerede sugerør */
  for(i=0;i<=8;i++){ a=i/8*Math.PI*1.15; pk.push(V(0,y+Math.sin(a)*R,z-R+Math.cos(a)*R)); }
  g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pk,false,'centripetal'),70,0.0022,10,false),st));
  var oe=new THREE.Mesh(rboks(0.018,0.012,0.005,0.0015),st); oe.position.set(0,-0.006,-0.0165); g.add(oe);
  /* midterstudsen bruges ikke ved en måling og er lukket med en hætte */
  var h=new THREE.Mesh(new THREE.CylinderGeometry(0.0078,0.0078,0.010,6),me); h.position.set(0,-0.033,0); g.add(h); var h2=new THREE.Mesh(new THREE.CylinderGeometry(0.0052,0.0068,0.003,20),me); h2.position.set(0,-0.0395,0); g.add(h2);
  g.traverse(function(o){ if(o.isMesh){ o.castShadow=true; o.userData.del='manometersaet'; } }); mano.g.add(g); vk6.ekstra=g; }
function vk6Krog(seks){ if(seks&&!vk6.ekstra) vk6ManoByg(); if(vk6.ekstra) vk6.ekstra.visible=seks; mano.g.children.forEach(function(o){ if(o.isMesh&&o.geometry.type==='TorusGeometry') o.visible=!seks; }); }   /* den gamle krog hang løst i luften */
function vk6Slange(pk,farve,ret){ var c=new THREE.CatmullRomCurve3(pk,false,'centripetal'), m=new THREE.Mesh(new THREE.TubeGeometry(c,140,0.0042,12,false),mat(farve,{r:.55})), e=pk[pk.length-1], ud=[m];
  [[pk[0],V(0,1,0),0.006],[e,ret,0.006]].forEach(function(q){ var o=new THREE.Mesh(new THREE.CylinderGeometry(0.0078,0.0078,0.012,6),mat('#c9a43a',{m:.75,r:.3})); o.position.copy(q[0]).addScaledVector(q[1],q[0]===e?0.004:-0.004); o.quaternion.setFromUnitVectors(V(0,1,0),q[1]); ud.push(o); });
  ud.forEach(function(o){ o.castShadow=true; o.userData.del='manometerslange'; S.add(o); }); vk6.kurver=(vk6.kurver||[]).concat(c); return ud; }
function vk6Mano(tving){ var kp=komp.position, key='6|'+kp.x.toFixed(3)+'|'+kp.y.toFixed(3);
  if(tving||key!==mano.sidst){ mano.sidst=key; vk6Krog(true);
    mano.g.rotation.y=0; mano.g.position.set(kp.x+0.535,kp.y+0.2490,kp.z+0.0510); mano.g.updateMatrixWorld(true); komp.updateMatrixWorld(true);
    mano.slanger.forEach(function(m){ S.remove(m); m.geometry.dispose(); }); vk6.kurver=[];
    var k=function(x,y,z){ return V(x,y,z).add(kp); }, lav=new THREE.Vector3(), hoj=new THREE.Vector3(), SL=new THREE.Vector3(), DL=new THREE.Vector3(), P=komp.userData.port;
    mano.nip.lav.getWorldPosition(lav); mano.nip.hoej.getWorldPosition(hoj); P.SL.o.getWorldPosition(SL); P.DL.o.getWorldPosition(DL);
    /* blå: i en bue ned og ind på serviceporten på sugeventilen. Rød: op over klemkassens låg, forbi CRII-spolen og ned på porten på trykstudsen */
    mano.slanger=vk6Slange([lav,k(0.486,0.165,0.053),k(0.512,0.085,0.062),k(0.580,0.050,0.045),k(0.602,0.095,0.012),k(0.550,0.131,0.001),SL.clone().add(V(0.02,0,0)),SL],'#1F5FA8',V(1,0,0))
      .concat(vk6Slange([hoj,k(0.586,0.172,0.060),k(0.580,0.135,0.100),k(0.520,0.150,0.165),k(0.430,0.270,0.185),k(0.330,0.385,0.160),k(0.235,0.4225,0.120),k(0.150,0.4215,0.098),k(0.040,0.4215,0.085),k(-0.060,0.412,0.078),k(-0.165,0.425,0.062),k(-0.250,0.492,0.010),DL.clone().add(V(0,0.075,0)),DL.clone().add(V(0,0.02,0)),DL],'#C0392B',V(0,1,0))); }
  var T=manoTryk(), ur=spiller?Math.sin(performance.now()/90)*0.15:0; if(Math.abs(mano.lav.v-(T.pe+ur))>0.05) tegnSkive(mano.lav,T.pe+ur); if(Math.abs(mano.hoej.v-(T.pc+ur*2))>0.1) tegnSkive(mano.hoej,T.pc+ur*2); }
/* tæt på manometrene, så tallene kan læses, også på en telefon. Når sættet fjernes, går billedet tilbage til der, hvor man kom fra */
function vk6Kig(){ if(!mano.g) return; if(fokusBank!==null) fokus(false); if(!vk6.kam) vk6.kam={p:cam.position.clone(),t:ctl.target.clone()};
  var w=mano.g.position.clone(), smal=host.clientWidth<560, b=smal?0.275:0.42, h=smal?0.150:0.33, tv=2*Math.tan(cam.fov*Math.PI/360), d=Math.max(b/cam.aspect,h)/tv; w.y+=smal?0.060:0.005; w.x-=smal?0:0.02;
  ctl.target.copy(w); cam.position.copy(w).add(V(0.20,0.16,0.96).normalize().multiplyScalar(d)); ctl.update(); vk6.kig=w; }
function vk6Tilbage(){ var k=vk6.kam, w=vk6.kig; vk6.kam=vk6.kig=null; if(k&&w&&vk6Seks()&&ctl.target.distanceTo(w)<0.35){ cam.position.copy(k.p); ctl.target.copy(k.t); ctl.update(); } }

/* ── mål ── */
function vk6Maal(T){ var g=new THREE.Group(), lbl=[], L=T.L/2000, B=T.B/2000, H=T.H/1000, M=new THREE.MeshBasicMaterial({color:'#14202B',fog:false}), K=new THREE.LineBasicMaterial({color:'#14202B',transparent:true,opacity:.38,fog:false}), xh=0.1695, hz=T.fodB/2000;
  function pind(a,b,r){ var v=b.clone().sub(a), l=v.length(), m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,l,8),M); m.position.copy(a).addScaledVector(v,0.5); m.quaternion.setFromUnitVectors(V(0,1,0),v.normalize()); g.add(m); }
  function spids(p,ret){ var m=new THREE.Mesh(new THREE.ConeGeometry(0.0055,0.022,14),M); m.position.copy(p).addScaledVector(ret,-0.011); m.quaternion.setFromUnitVectors(V(0,1,0),ret); g.add(m); }
  function maalet(a,b,tekst,t){ var v=b.clone().sub(a).normalize(); pind(a.clone().addScaledVector(v,0.02),b.clone().addScaledVector(v,-0.02),0.0013); spids(a,v.clone().negate()); spids(b,v);
    var el=document.createElement('div'), o=new THREE.Object3D(); el.className='lbl maal'; el.textContent=tekst; el.hidden=!visMaal; host.appendChild(el); o.position.copy(a).lerp(b,t); g.add(o); lbl.push({el:el,o:o}); }
  function hjaelp(){ for(var i=1;i<arguments.length;i++) pind(arguments[i-1],arguments[i],0.0006); }
  /* kassen omkring kompressoren: det er den, målene gælder */
  var h=[]; [-1,1].forEach(function(y){ var yy=y<0?0:H; h.push(V(-L,yy,-B),V(L,yy,-B),V(L,yy,-B),V(L,yy,B),V(L,yy,B),V(-L,yy,B),V(-L,yy,B),V(-L,yy,-B)); }); [[-L,-B],[L,-B],[L,B],[-L,B]].forEach(function(q){ h.push(V(q[0],0,q[1]),V(q[0],H,q[1])); });
  g.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(h),K));
  var z=0.245, y1=-0.048, y2=-0.128, x=L+0.125, xv=-L-0.050;
  [-L,L].forEach(function(q){ hjaelp(V(q,0,B+0.004),V(q,0,z),V(q,y2-0.012,z)); }); maalet(V(-L,y2,z),V(L,y2,z),'Længde '+T.L+' mm',0.62);
  [xh-T.fodL/1000,xh].forEach(function(q){ hjaelp(V(q,0.004,hz+0.030),V(q,0.004,z),V(q,y1-0.012,z)); }); maalet(V(xh-T.fodL/1000,y1,z),V(xh,y1,z),'Fodhuller '+T.fodL+' × '+T.fodB+' mm',0.40);
  [-B,B].forEach(function(q){ hjaelp(V(L+0.004,0,q),V(x+0.012,0,q)); }); maalet(V(x,0,-B),V(x,0,B),'Bredde '+T.B+' mm',0.72);
  [0,H].forEach(function(q){ hjaelp(V(-L-0.004,q,B),V(xv-0.012,q,B)); }); maalet(V(xv,0,B),V(xv,H,B),'Højde '+T.H+' mm',0.55);
  g.traverse(function(o){ o.userData.termoSkip=1; if(o.isMesh) o.userData.del='maal'; }); g.visible=visMaal; komp.add(g); maal={g:g,lbl:lbl}; if(visMaal&&window.__menneske) window.__menneske.visible=false; }
/* er målene uden for billedet, flyttes kameraet, så man kan se dem alle. Retningen, man ser fra, bliver den samme */
function vk6Ramme(){ var T=komp.userData.T, L=T.L/2000, B=T.B/2000, P=[], q=new THREE.Vector3(), ly=komp.position.y, c=cv.getBoundingClientRect(), e=document.querySelector('.pbar'), b=e?Math.max(0,c.bottom-e.getBoundingClientRect().top)/c.height:0;
  if(b>0.5) b=0; [-L-0.06,L+0.14].forEach(function(x){ [-B,0.25].forEach(function(z){ [-0.14,T.H/1000+0.02].forEach(function(y){ P.push(V(x,y+ly,z)); }); }); });
  function ser(m){ cam.updateMatrixWorld(true); return P.every(function(p){ q.copy(p).project(cam); return q.z<1&&Math.abs(q.x)<m&&q.y<m&&q.y>2*b-m; }); }
  if(ser(0.97)) return; var r=cam.position.clone().sub(ctl.target).normalize(), d, tv=Math.tan(cam.fov*Math.PI/360); if(r.y<0.2){ r.y=0.2; r.normalize(); }
  for(d=0.9;d<3.2;d+=0.05){ ctl.target.set(0.03,ly+0.16-b*tv*d,0); cam.position.copy(ctl.target).addScaledVector(r,d); ctl.update(); if(ser(0.92)) break; } }
function vk6MaalKlik(){ if(vk6Seks()){ if(window.__menneske) window.__menneske.visible=false; if(visMaal) vk6Ramme(); } vk6Tip(); }

/* ── varmekameraet ── */
/* ledninger i den fri luft har rummets temperatur, og det, der sidder i trykstudsen, er lige så varmt som den */
function vk6Noegle(o,d){ if(!vk6Seks()) return ''; if(o.geometry.type==='TubeGeometry'&&/^(oliesensor|olievagt16|trykgasfoeler|crii|kabel|varmer)$/.test(d)) return 'ledn'; if(d==='trykgasfoeler'||d==='tilsl:1'||d==='tilsl:2') return 'DL'; return ''; }
/* krumtaphus og motorhus er ét stykke støbegods. Varmen ledes i godset, så overgangen er jævn og ikke en skarp kant (skønnet over ca. 14 cm) */
function vk6Varme(T){ if(vk6Seks()){ var d=komp.userData.dim, a=wp(d.xm,0,0).x, b=wp(d.xm+d.Lm+0.03,0,0).x; ['kappe','motor','blok'].forEach(function(k){ var m=termo.mats[k]; if(!m) return; var u=m.uniforms; if(k==='motor'){ var K=termo.mats.kappe; if(K) ['tA','tB'].forEach(function(n){ u[n].value=K.uniforms[n].value; }); if(K){ u.pA.value.copy(K.uniforms.pA.value); u.pB.value.copy(K.uniforms.pB.value); } }
      u.tC.value=T.ss+9; u.tD.value=T.ss+1.5; u.q6.value.set(a-0.075,a+0.065,a,b-a); }); if(termo.mats.ledn) termo.mats.ledn.uniforms.tA.value=termo.mats.ledn.uniforms.tB.value=T.omg+4; }
  vk6Tip(); }
function vk6Felt(u,p,t){ var q=u.q6.value; if(!(q.w>0)) return t; var s=Math.max(0,Math.min(1,(p.x-q.x)/(q.y-q.x))), m=u.tC.value+(u.tD.value-u.tC.value)*Math.max(0,Math.min(1,(p.x-q.z)/q.w)); s=s*s*(3-2*s); return t+(m-t)*s; }
/* skjulte dele kan ikke måles */
function vk6Syn(o){ if(!vk6Seks()) return o.visible; while(o&&o.visible) o=o.parent; return !o; }
/* temperaturen står ved sigtekornet som i et rigtigt varmekamera */
function vk6Chip(t,navn,o){ var leg=document.getElementById('termoLeg'), k=document.getElementById('termoKors'), c=k.firstChild, blank=!!t&&!!o&&/^tilsl:(DL|SL)$/.test(o.userData.del||'')&&o.geometry.type==='TubeGeometry', tip=document.getElementById('vkTip');
  if(!c){ c=document.createElement('span'); k.appendChild(c); } c.hidden=!vk6Seks()||!t; if(!vk6Seks()) return; leg.classList.toggle('pk',t?blank:!(tip&&tip.getClientRects().length)); if(!t) return; if(!navn&&o&&o.userData.del==='isolering') navn='Isolering uden på sugerøret'; if(/^[+−-]0 /.test(t)) t=t.slice(1);
  c.innerHTML='<b>'+t+'</b>'+(navn?' '+navn:''); if(blank) document.getElementById('termoPkt').textContent='Blankt rør spejler varmen fra rummet. Mål på et stykke mat tape.';
  var x=parseFloat(k.style.left), y=parseFloat(k.style.top), w=c.offsetWidth; c.style.left=Math.max(4-x,Math.min(host.clientWidth-w-4-x,-w/2))+11+'px'; c.style.top=(y<52?20:-32)+'px'; }
(function(){ var s=document.createElement('style'); s.textContent='.termoLeg.ht6{left:auto;right:10px;width:170px;padding:7px 10px;pointer-events:none}.termoLeg.ht6 .pkt{display:none}.termoLeg.ht6.pk .pkt{display:block;min-height:0;font-size:12.5px;line-height:1.35}'
  +'.termoKors span{position:absolute;background:#0b0f14e6;color:#fff;font-size:13px;line-height:1.2;padding:4px 8px;border-radius:5px;white-space:nowrap}.termoKors span[hidden]{display:none}.termoKors span b{font-size:15px;font-variant-numeric:tabular-nums}'
  +'@media (max-width:900px){.termoLeg.ht6{width:132px;right:8px;top:8px;padding:5px 8px 6px;font-size:11px}.termoLeg.ht6 b{font-size:11.5px;margin-bottom:4px}.termoLeg.ht6.pk .pkt{font-size:11px;margin-top:4px}}'
  +'@media not all and (max-width:900px) and (orientation:portrait){.pn.termo6 .delkort{margin-top:82px;max-height:calc(100% - 180px)}}'; document.head.appendChild(s); })();   /* forklaringen af en del står under boksen */
